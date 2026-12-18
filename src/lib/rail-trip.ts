import type { RailTrip } from "./types";
import { metroStations } from "./metro-stations";

export function stationName(input: string) {
  const name = input.normalize("NFKC").trim().replace(/駅$/, "").trim().replace("麴町", "麹町");
  return metroStations.find((station) => station.replaceAll("ケ", "ヶ") === name.replaceAll("ケ", "ヶ")) ?? name;
}

export function railLabel(trip: RailTrip) {
  return [trip.from, trip.to].join(trip.roundTrip ? " ↔ " : " → ");
}

export function railDetails(trip: RailTrip) {
  return [railLabel(trip), trip.ticket === "IC" ? "IC" : "きっぷ", trip.roundTrip ? "往復" : "片道",
    trip.oneWay.toLocaleString("ja-JP") + (trip.roundTrip ? "円 × 2" : "円")].join(" · ");
}
