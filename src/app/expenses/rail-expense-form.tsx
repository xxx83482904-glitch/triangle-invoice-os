"use client";

import { ArrowLeftRight, LoaderCircle, TrainFront } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { metroStations } from "@/lib/metro-stations";
import { stationName } from "@/lib/rail-trip";
import type { ExpenseClaim, RailTrip } from "@/lib/types";
import type { Option } from "./expense-form";

type Row = Pick<ExpenseClaim, "id" | "updatedAt" | "spentOn" | "rail" | "purpose" | "payee" | "categoryId" | "projectId" | "memo" | "status"> & { paidWith?: ExpenseClaim["paidWith"] | "" };
type Query = Pick<RailTrip, "from" | "to" | "ticket"> & { date: string };
type Quote = { oneWay?: number; route?: string; message?: string; source?: string };
const field = "grid min-w-0 gap-1.5 text-sm font-medium";
const control = "h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base font-normal";
const unavailable = "運賃を取得できません。実費を入力してください。";

function FareAmount({ query, saved, roundTrip, submit }: {
  query: Query; saved?: Row; roundTrip: boolean; submit: string;
}) {
  const [quote, setQuote] = useState<Quote | null>(saved?.rail
    ? { oneWay: saved.rail.oneWay, route: saved.payee, source: "申請時の運賃" } : null);
  const [manual, setManual] = useState(false);
  const [amount, setAmount] = useState("");
  const [route, setRoute] = useState("");
  const { from, to, date, ticket } = query;
  const ready = Boolean(from && to && from !== to && date);
  useEffect(() => {
    if (!ready || manual || quote) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/uploads/expenses/fare", {
          method: "POST", headers: { "Content-Type": "application/json" }, signal: controller.signal,
          body: JSON.stringify({ from, to, date, ticket }),
        });
        const body: Quote = await response.json();
        if (!controller.signal.aborted) setQuote(body.oneWay ? body : { message: body.message || unavailable });
      } catch {
        if (!controller.signal.aborted) setQuote({ message: unavailable });
      }
    }, 450);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [ready, manual, quote, from, to, date, ticket]);

  const editing = manual || Boolean(quote?.message);
  const price = editing ? amount : String(quote?.oneWay ?? "");
  const operator = editing ? route : quote?.route ?? "";
  const total = Number(price) * (roundTrip ? 2 : 1);
  const searching = ready && !editing && !quote;
  return <>
    <div className="space-y-2 rounded-lg border bg-muted/25 p-3">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="flex items-center gap-1.5 font-medium"><TrainFront className="size-4" />交通費</span>
        {ready && <div className="flex flex-wrap justify-end gap-1">
          {(editing || saved) && <Button type="button" size="sm" variant="outline" className="min-h-11" onClick={() => { setQuote(null); setManual(false); }}>再検索</Button>}
          {!editing && <Button type="button" size="sm" variant="outline" className="min-h-11" onClick={() => {
            setRoute(operator); setAmount(price); setManual(true);
          }}>実費を入力</Button>}
        </div>}
      </div>
      <div aria-live="polite" className="space-y-1 text-sm">
        {!ready ? <p>{from && from === to ? "出発駅と到着駅が同じです。" : "利用日と区間を入力してください。"}</p>
          : searching ? <p className="flex items-center gap-2"><LoaderCircle className="size-4 animate-spin" />運賃を検索中</p>
          : editing ? <p>{quote?.message || "実費で申請"}</p>
          : <><p className="break-words font-medium">{operator}</p><p className="text-xs text-muted-foreground">{quote?.source} · 大人片道 {price}円</p></>}
        <p className="flex items-baseline justify-between gap-2"><span>{roundTrip ? "往復合計" : "片道合計"}</span>
          <strong className="break-all text-2xl tabular-nums">{total > 0 ? total.toLocaleString("ja-JP") + "円" : "未入力"}</strong></p>
      </div>
      {editing ? <>
        <label className={field}>路線・交通機関<Input required maxLength={100} className={control} value={route} onChange={(e) => setRoute(e.target.value)} /></label>
        <label className={field}>片道運賃（円）<Input type="number" inputMode="numeric" required min="1" step="1" className={control} value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
      </> : null}
    </div>
    <input type="hidden" name="oneWay" value={price} />
    <input type="hidden" name="payee" value={operator} />
    <input type="hidden" name="amount" value={total} />
    <Button className="order-last h-12 w-full" type="submit" disabled={!ready || searching || !operator.trim() || !Number.isSafeInteger(total) || total <= 0}>{submit}</Button>
  </>;
}

export function RailExpenseForm({ row, today, projects, categories, pending, save }: {
  row?: Row; today: string; projects: Option[]; categories: Option[]; pending: boolean; save: (data: FormData) => void;
}) {
  const id = useId();
  const [from, setFrom] = useState(row?.rail?.from ?? ""), [to, setTo] = useState(row?.rail?.to ?? "");
  const [date, setDate] = useState(row?.spentOn ?? today);
  const [ticket, setTicket] = useState<RailTrip["ticket"]>(row?.rail?.ticket ?? "IC");
  const [roundTrip, setRoundTrip] = useState(row?.rail?.roundTrip ?? false);
  const query = { from: stationName(from), to: stationName(to), date, ticket };
  const saved = row?.rail && row.rail.from === query.from && row.rail.to === query.to && row.spentOn === date && row.rail.ticket === ticket ? row : undefined;
  const category = categories.find((c) => c.label === "旅費交通費") ?? categories.find((c) => c.label.includes("交通費"));
  const choices = (options: Option[]) => options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>);
  return <form onSubmit={(event) => { event.preventDefault(); save(new FormData(event.currentTarget)); }}>
    <fieldset disabled={pending} className="flex min-w-0 flex-col gap-3">
      <input type="hidden" name="kind" value="rail" /><input type="hidden" name="company" value="JAPAN" />
      {row && <><input type="hidden" name="claimId" value={row.id} /><input type="hidden" name="version" value={row.updatedAt} /></>}
      <label className={field}>利用日<Input name="spentOn" type="date" className={control} required max={today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-1">
        <label className={field}>出発駅<Input className={control} name="from" list={id} required maxLength={60} value={from} placeholder="例：渋谷" onChange={(e) => setFrom(e.target.value)} /></label>
        <Button type="button" size="icon" variant="ghost" className="size-11" aria-label="出発駅と到着駅を入れ替え" title="出発駅と到着駅を入れ替え" onClick={() => { setFrom(to); setTo(from); }}><ArrowLeftRight /></Button>
        <label className={field}>到着駅<Input className={control} name="to" list={id} required maxLength={60} value={to} placeholder="例：銀座" onChange={(e) => setTo(e.target.value)} /></label>
        <datalist id={id}>{metroStations.map((name) => <option key={name} value={name} />)}</datalist>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div role="group" aria-label="乗車券" className="flex rounded-md border bg-muted/40 p-0.5">
          {(["IC", "TICKET"] as const).map((t) => <Button className="h-11 flex-1 px-1" type="button" key={t} aria-pressed={ticket === t} variant={ticket === t ? "default" : "ghost"} onClick={() => setTicket(t)}>{t === "IC" ? "IC" : "きっぷ"}</Button>)}
        </div>
        <div role="group" aria-label="区間種別" className="flex rounded-md border bg-muted/40 p-0.5">
          {[false, true].map((v) => <Button className="h-11 flex-1 px-1" type="button" key={String(v)} aria-pressed={roundTrip === v} variant={roundTrip === v ? "default" : "ghost"} onClick={() => setRoundTrip(v)}>{v ? "往復" : "片道"}</Button>)}
        </div>
      </div>
      <input type="hidden" name="ticket" value={ticket} /><input type="hidden" name="roundTrip" value={String(roundTrip)} />
      <FareAmount key={JSON.stringify(query)} query={query} saved={saved} roundTrip={roundTrip}
        submit={pending ? "保存中…" : !row ? "交通費を申請する" : row.status === "RETURNED" ? "再提出する" : "変更を保存"} />
      <label className={field}>用途<Input className={control} name="purpose" required maxLength={200} defaultValue={row?.purpose} placeholder="例：現場打ち合わせ" /></label>
      <label className={field}>案件<select className={control} name="projectId" defaultValue={row?.projectId ?? ""}><option value="">共通経費（案件なし）</option>{choices(projects)}</select></label>
      <details open={Boolean(row?.memo)}>
        <summary className="min-h-11 cursor-pointer py-2 text-sm">支払い方法・科目・メモ・領収書</summary>
        <div className="space-y-3 pt-2">
          <label className={field}>支払い方法<select className={control} key={ticket} name="paidWith" defaultValue={saved?.paidWith || (ticket === "IC" ? "PERSONAL_CARD" : "CASH")}>
            <option value="CASH">現金</option><option value="PERSONAL_CARD">個人カード・電子マネー</option><option value="OTHER">その他</option>
          </select></label>
          <label className={field}>勘定科目<select className={control} name="categoryId" defaultValue={row?.categoryId ?? category?.value ?? ""}><option value="">未設定</option>{choices(categories)}</select></label>
          <label className={field}>メモ<Input className={control} name="memo" maxLength={1000} defaultValue={row?.memo} /></label>
          <label className={field}>{row ? "領収書を添付・差し替え" : "領収書"}<Input type="file" name="file" accept="application/pdf,image/jpeg,image/png" /></label>
        </div>
      </details>
    </fieldset>
  </form>;
}
