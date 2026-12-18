import "server-only";
import { z } from "zod";
import { bankToday, isBankDate } from "./banking";
import { stationName } from "./rail-trip";
import { metroFare } from "./metro-fares";

const station = z.string().max(60).transform(stationName).pipe(z.string().min(1).regex(/^[\p{L}\p{N}ー・() .-]+$/u));
export const fareQuery = z.object({
  from: station, to: station, ticket: z.enum(["IC", "TICKET"]),
  date: z.string().refine((s) => isBankDate(s) && s <= bankToday()),
}).refine(({ from, to }) => from !== to);
type Query = z.output<typeof fareQuery>;
const many = <T extends z.ZodType>(item: T) => z.union([z.array(item), item.transform((value) => [value])]);
const courseSchema = z.object({
  Price: many(z.object({
    kind: z.string(), selected: z.union([z.string(), z.boolean()]).optional(),
    Type: z.string().optional(), Oneway: z.coerce.number().int().optional(),
  })),
  Route: z.object({
    Point: z.array(z.object({ Station: z.object({ Name: z.string() }) })).min(2),
    Line: many(z.object({ Name: z.string(), Type: z.union([z.string(), z.object({ text: z.string() }).transform((v) => v.text)]) })),
  }),
});

export function readCourses(result: unknown, query: Query) {
  const courses = many(z.unknown()).parse(result);
  for (const value of courses) {
    const course = courseSchema.safeParse(value);
    if (!course.success) continue;
    const { Route, Price } = course.data;
    if (stationName(Route.Point[0].Station.Name) !== query.from || stationName(Route.Point.at(-1)!.Station.Name) !== query.to) continue;
    if (!Route.Line.length || Route.Line.some((line) => line.Type !== "train" && line.Type !== "walk")) continue;
    const oneWay = Price.find((price) => price.kind === "FareSummary")?.Oneway;
    if (!oneWay || oneWay < 1 || Price.some((p) => p.kind === "ChargeSummary" && p.Oneway !== 0)) continue;
    const selected = Price.filter((p) => p.kind === "Fare" && String(p.selected) === "true");
    if (query.ticket === "IC" && (!selected.length || selected.some((p) => p.Type !== "FareICCard"))) continue;
    const route = Route.Line.filter((line) => line.Type === "train").map((line) => line.Name).join(" / ");
    if (route && route.length <= 100) return { oneWay, route, source: "駅すぱあと" };
  }
}

export async function findRailFare(query: Query) {
  const key = process.env.EKISPERT_API_KEY?.trim();
  const metro = metroFare(query.from, query.to, query.ticket, query.date);
  if (key) {
    const signal = AbortSignal.timeout(7000);
    async function request(path: string, params: Record<string, string>) {
      const url = new URL("https://api.ekispert.jp/v1/json/" + path);
      url.search = new URLSearchParams({ key: key!, ...params }).toString();
      const response = await fetch(url, { signal, cache: "no-store", redirect: "error" });
      if (!response.ok) throw new Error("運賃検索エラー");
      return (await response.json()).ResultSet;
    }
    try {
      const params: Record<string, string> = { viaList: query.from + ":" + query.to, searchType: "plain",
        date: query.date.replaceAll("-", ""), sort: "price", answerCount: "5" };
      if (query.ticket === "IC") {
        const { Condition } = await request("toolbox/course/condition", { ticketSystemType: "ic", preferredTicketOrder: "ic" });
        params.conditionDetail = z.string().min(1).parse(Condition);
      }
      const match = readCourses((await request("search/course/extreme", params)).Course, query);
      if (match) return match;
    } catch {
      // Provider URLs include the key. Never log the request or exception.
    }
  }
  if (metro) return { oneWay: metro, route: "東京メトロ", source: "東京メトロ運賃表" };
  return { message: key ? "該当する運賃が見つかりません。実費を入力してください。"
    : "東京メトロの運賃表に該当しない区間・日付です。実費を入力してください。" };
}
