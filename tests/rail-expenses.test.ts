import assert from "node:assert/strict";
import test from "node:test";
import { applyExpenseMutation, expenseClaimViews } from "../src/lib/expense-claim-edits";
import { metroFare } from "../src/lib/metro-fares";
import { metroStations } from "../src/lib/metro-stations";
import { fareQuery, readCourses } from "../src/lib/rail-fares";
import { expensesFixture, expenseDesigner, expenseAdmin } from "./expense-claims-fixture";

const date = "2026-03-14";
test("metro fare bands, direction, transfer pairs and revision date", () => {
  assert.equal(metroFare("東京", "新宿", "IC", date), 209);
  assert.equal(metroFare("新宿", "東京", "TICKET", date), 210);
  assert.equal(metroFare("綾瀬", "北千住", "IC", date), 155);
  assert.equal(metroFare("浅草", "渋谷", "IC", date), 252);
  assert.equal(metroFare("銀座", "銀座一丁目", "IC", date), undefined);
  assert.equal(metroFare("新宿", "東京", "IC", "2026-03-13"), undefined);
  assert.equal(metroFare("新宿", "大阪", "IC", date), undefined);
  let pairs = 0;
  for (const [i, from] of metroStations.entries()) {
    for (const to of metroStations.slice(i + 1)) {
      const cost = metroFare(from, to, "IC", date);
      if (cost) pairs++;
      assert.equal(cost, metroFare(to, from, "IC", date));
      if (cost) assert.equal(metroFare(from, to, "TICKET", date), Math.ceil(cost / 10) * 10);
    }
  }
  assert.equal(pairs, 144 * 143 / 2 - 9);
});

test("only matching rail routes with selected IC fares and no surcharges qualify", () => {
  const query = fareQuery.parse({ from: " 東京駅 ", to: "新宿駅", date, ticket: "IC" });
  assert.equal(query.from, "東京");
  assert.equal(fareQuery.safeParse({ ...query, to: "東京駅" }).success, false);
  assert.equal(fareQuery.safeParse({ ...query, to: "銀座:新宿" }).success, false);
  const course = {
    Price: [{ kind: "FareSummary", Oneway: "209" }, { kind: "Fare", selected: "true", Type: "FareICCard" }],
    Route: { Point: ["東京", "新宿"].map((Name) => ({ Station: { Name } })), Line: { Name: "テスト線", Type: "train" } },
  };
  assert.equal(readCourses([course], query)?.oneWay, 209);
  assert.equal(readCourses(course, { ...query, to: "銀座" }), undefined);
  assert.equal(readCourses({ ...course, Price: course.Price.slice(0, 1) }, query), undefined);
  assert.equal(readCourses({ ...course, Price: [...course.Price, { kind: "ChargeSummary", Oneway: "300" }] }, query), undefined);
});

test("rail claims validate totals, preserve route on resubmission and enter normal approval", () => {
  const data = expensesFixture();
  const rail = { from: "東京駅", to: "新宿", oneWay: 209, ticket: "IC" as const, roundTrip: true };
  const input = { action: "submit" as const, spentOn: date, payee: "東京メトロ", amount: 418, purpose: "現地確認", rail };
  const submit = (value: typeof input) => applyExpenseMutation(data, expenseDesigner, "JAPAN", value);
  assert.throws(() => submit({ ...input, amount: 209 }), /運賃/);
  assert.throws(() => submit({ ...input, rail: { ...rail, to: "東京" } }), /異なる/);
  const result = submit(input);
  assert.ok("id" in result);
  const id = result.id;
  const read = () => expenseClaimViews(data, expenseAdmin, "JAPAN").find((row) => row.id === id)!;
  assert.equal(read().rail?.from, "東京");
  applyExpenseMutation(data, expenseAdmin, "JAPAN", { action: "return", id, version: read().updatedAt, note: "片道" });
  applyExpenseMutation(data, expenseDesigner, "JAPAN", { ...input, action: "update", id, version: read().updatedAt, amount: 209, rail: { ...rail, roundTrip: false } });
  applyExpenseMutation(data, expenseAdmin, "JAPAN", { action: "approve", id, version: read().updatedAt });
  assert.equal(read().status, "APPROVED");
  assert.equal(read().rail?.roundTrip, false);
  assert.equal(read().amount, 209);
});
