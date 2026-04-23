"use client"

import { useEffect, useMemo, useState } from "react"
import { getJavaApiBaseUrl } from "@/lib/java-api-base"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { ArrowDownRight, ArrowUpRight, LineChart, RefreshCw } from "lucide-react"

/** Java API 미연결 시 표시용 (네이버 금융과 동일 레이아웃) */
const INDEX_SNAPSHOT_FALLBACK = [
  { label: "코스피", value: 2650.12, change: 18.45, changePercent: 0.7 },
  { label: "코스닥", value: 842.33, change: -4.12, changePercent: -0.49 },
  { label: "코스피200", value: 345.67, change: 1.23, changePercent: 0.36 },
] as const

const INVESTOR_FLOW_FALLBACK = [
  { label: "외국인", value: 1240, unit: "억원", note: "순매수" },
  { label: "기관", value: -452, unit: "억원", note: "순매도" },
  { label: "개인", value: -788, unit: "억원", note: "순매도" },
] as const

const LEADING_STOCKS_FALLBACK = [
  { name: "삼성전자", code: "005930", price: 71200, change: 800, changePercent: 1.14, volume: 12450 },
  { name: "SK하이닉스", code: "000660", price: 198500, change: -2500, changePercent: -1.25, volume: 3210 },
  { name: "LG에너지솔루션", code: "373220", price: 385000, change: 5000, changePercent: 1.32, volume: 890 },
  { name: "현대차", code: "005380", price: 228500, change: 1500, changePercent: 0.66, volume: 1560 },
  { name: "NAVER", code: "035420", price: 201000, change: -1000, changePercent: -0.5, volume: 720 },
] as const

function formatIndex(n: number) {
  return n.toLocaleString("ko-KR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatWon(n: number) {
  return n.toLocaleString("ko-KR")
}

type Top10Item = {
  rank?: number
  code: string
  name: string
  price: number
  change: number
  changePercent: number
  volume: number
}

type Top100Response = {
  asOf: string
  items: Top10Item[]
}

type MarketIndex = {
  name: string
  value: number
  change: number
  changePercent: number
}

type InvestorFlow = {
  label: string
  valueEok: number
  note: string
}

type TodayOverviewResponse = {
  asOf: string
  market: string
  tradeValueMillion: number
  riseCount: number
  fallCount: number
  indices: MarketIndex[]
  investors: InvestorFlow[]
}

type OverviewState =
  | { status: "idle" | "loading"; data?: undefined; error?: undefined }
  | { status: "success"; data: TodayOverviewResponse; error?: undefined }
  | { status: "error"; data?: undefined; error: string }

type TopState =
  | { status: "idle" | "loading"; data?: undefined; error?: undefined }
  | { status: "success"; data: Top100Response; error?: undefined }
  | { status: "error"; data?: undefined; error: string }

type SortKey = "rank" | "change" | "changePercent" | "volume"
type SortDir = "asc" | "desc"

function formatAsOf(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d)
}

/** tradeValueMillion: 네이버 코스피 페이지의 거래대금(백만원) → 조 단위 문자열 */
function formatTradeValueFromMillionWon(million: number) {
  if (!million || million <= 0) return "—"
  const jo = million / 1_000_000
  return `약 ${jo.toLocaleString("ko-KR", { maximumFractionDigits: 2, minimumFractionDigits: 1 })}조 원`
}

export function KoreanStockOverview() {
  const asOfLabel = new Date().toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  })

  const [topState, setTopState] = useState<TopState>({ status: "idle" })
  const [overviewState, setOverviewState] = useState<OverviewState>({ status: "idle" })
  const [manualRefreshPending, setManualRefreshPending] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>("volume")
  const [sortDir, setSortDir] = useState<SortDir>("desc")

  useEffect(() => {
    let cancelled = false

    const loadTop = async () => {
      if (!cancelled) setTopState((s) => (s.status === "idle" ? { status: "loading" } : s))
      try {
        const res = await fetch(`${getJavaApiBaseUrl()}/api/stock/top100`, { cache: "no-store" })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json = (await res.json()) as Top100Response
        if (!cancelled) setTopState({ status: "success", data: json })
      } catch (e) {
        const message = e instanceof Error ? e.message : "unknown error"
        if (!cancelled) setTopState({ status: "error", error: message })
      }
    }

    loadTop()
    const id = window.setInterval(loadTop, 5 * 60 * 1000)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [])

  /** 지수·거래대금은 네이버 폴링 API 기준이라 짧은 주기로 갱신 */
  useEffect(() => {
    let cancelled = false

    const loadOverview = async () => {
      if (!cancelled) setOverviewState((s) => (s.status === "idle" ? { status: "loading" } : s))
      try {
        const res = await fetch(`${getJavaApiBaseUrl()}/api/stock/today`, { cache: "no-store" })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json = (await res.json()) as TodayOverviewResponse
        if (json.indices?.length >= 3 && json.investors?.length >= 3) {
          if (!cancelled) setOverviewState({ status: "success", data: json })
        } else if (!cancelled) {
          setOverviewState({ status: "error", error: "empty overview" })
        }
      } catch (e) {
        const message = e instanceof Error ? e.message : "unknown error"
        if (!cancelled) setOverviewState({ status: "error", error: message })
      }
    }

    loadOverview()
    const id = window.setInterval(loadOverview, 20 * 1000)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [])

  const indexRows = useMemo(() => {
    if (overviewState.status === "success" && overviewState.data.indices.length) {
      return overviewState.data.indices.map((i) => ({
        label: i.name,
        value: i.value,
        change: i.change,
        changePercent: i.changePercent,
      }))
    }
    return [...INDEX_SNAPSHOT_FALLBACK]
  }, [overviewState])

  const investorRows = useMemo(() => {
    if (overviewState.status === "success" && overviewState.data.investors.length) {
      return overviewState.data.investors.map((i) => ({
        label: i.label,
        value: i.valueEok,
        unit: "억원" as const,
        note: i.note,
      }))
    }
    return [...INVESTOR_FLOW_FALLBACK]
  }, [overviewState])

  const allItems = useMemo(() => {
    return topState.status === "success" && topState.data.items.length
      ? topState.data.items
      : [...LEADING_STOCKS_FALLBACK]
  }, [topState])

  const top10 = useMemo(() => {
    const sorted = [...allItems].sort((a, b) => {
      const av = a[sortKey] ?? 0
      const bv = b[sortKey] ?? 0
      return sortDir === "asc" ? av - bv : bv - av
    })
    return sorted.slice(0, 10)
  }, [allItems, sortKey, sortDir])

  const setSort = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    else {
      setSortKey(key)
      setSortDir("desc")
    }
  }

  const sortLabel = (key: SortKey) => {
    if (key !== sortKey) return "정렬"
    return sortDir === "asc" ? "오름차순" : "내림차순"
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <LineChart className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-foreground">금일 한국 주식 거래 정보</CardTitle>
              <CardDescription className="mt-0.5">
                {overviewState.status === "success"
                  ? `기준: ${formatAsOf(overviewState.data.asOf)} · 네이버 금융`
                  : topState.status === "success"
                    ? `기준: ${formatAsOf(topState.data.asOf)}`
                    : asOfLabel
                      ? `기준일: ${asOfLabel}`
                      : "기준일 로딩 중…"}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="w-fit text-xs font-normal">
              {manualRefreshPending
                ? "즉시 갱신 중…"
                : topState.status === "loading" || overviewState.status === "loading"
                  ? "시세 불러오는 중…"
                  : topState.status === "error" && overviewState.status === "error"
                  ? "Java API 연결 실패(임시 데이터)"
                  : topState.status === "error"
                    ? "시총 상위·임시 데이터"
                    : overviewState.status === "error"
                      ? "지수·시장요약·임시 데이터"
                      : topState.status === "success" && overviewState.status === "success"
                        ? "5분마다 자동 갱신 · 네이버 금융"
                        : "대기 중"}
            </Badge>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 gap-2"
              disabled={manualRefreshPending}
              onClick={async () => {
                setManualRefreshPending(true)
                try {
                  try {
                    const res = await fetch(`${getJavaApiBaseUrl()}/api/stock/top100`, { cache: "no-store" })
                    if (!res.ok) throw new Error(`HTTP ${res.status}`)
                    const json = (await res.json()) as Top100Response
                    setTopState({ status: "success", data: json })
                  } catch (e) {
                    const message = e instanceof Error ? e.message : "unknown error"
                    setTopState({ status: "error", error: message })
                  }
                  try {
                    const res = await fetch(`${getJavaApiBaseUrl()}/api/stock/today`, { cache: "no-store" })
                    if (!res.ok) throw new Error(`HTTP ${res.status}`)
                    const json = (await res.json()) as TodayOverviewResponse
                    if (json.indices?.length >= 3 && json.investors?.length >= 3) {
                      setOverviewState({ status: "success", data: json })
                    } else {
                      setOverviewState({ status: "error", error: "empty overview" })
                    }
                  } catch (e) {
                    const message = e instanceof Error ? e.message : "unknown error"
                    setOverviewState({ status: "error", error: message })
                  }
                } finally {
                  setManualRefreshPending(false)
                }
              }}
            >
              <RefreshCw className={`h-4 w-4 ${manualRefreshPending ? "animate-spin" : ""}`} />
              즉시 갱신
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">주요 지수</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {indexRows.map((idx) => {
              const up = idx.change >= 0
              return (
                <div
                  key={idx.label}
                  className="rounded-xl border border-border bg-secondary/30 p-4 transition-colors hover:bg-secondary/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">{idx.label}</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">{formatIndex(idx.value)}</p>
                  <div
                    className={`mt-1 flex items-center gap-1 text-sm font-medium tabular-nums ${
                      up ? "text-accent" : "text-destructive"
                    }`}
                  >
                    {up ? <ArrowUpRight className="h-4 w-4 shrink-0" /> : <ArrowDownRight className="h-4 w-4 shrink-0" />}
                    <span>
                      {idx.change > 0 ? "+" : ""}
                      {idx.change.toFixed(2)} ({idx.changePercent > 0 ? "+" : ""}
                      {idx.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">시장 요약</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-secondary/20 p-4">
              <p className="text-xs text-muted-foreground">당일 거래대금 (유가증권 · 코스피)</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                {overviewState.status === "success"
                  ? formatTradeValueFromMillionWon(overviewState.data.tradeValueMillion)
                  : "—"}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-secondary/20 p-4">
              <p className="text-xs text-muted-foreground">상승 종목 / 하락 종목 (코스피)</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">
                {overviewState.status === "success"
                  ? `${overviewState.data.riseCount.toLocaleString("ko-KR")} / ${overviewState.data.fallCount.toLocaleString("ko-KR")}`
                  : "— / —"}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-secondary/20 p-4 sm:col-span-2">
              <p className="text-xs text-muted-foreground">투자자별 순매매 (코스피 · 네이버 금융)</p>
              <div className="mt-2 flex flex-wrap gap-3">
                {investorRows.map((f) => {
                  const up = f.value >= 0
                  return (
                    <div
                      key={f.label}
                      className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-sm tabular-nums ${
                        up ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      <span className="font-medium text-foreground">{f.label}</span>
                      <span>
                        {f.value > 0 ? "+" : ""}
                        {f.value.toLocaleString("ko-KR")}
                        {f.unit}
                      </span>
                      <span className="text-xs opacity-80">({f.note})</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">
            주요 종목 시세 (시총 상위 100개 기준 · 정렬 후 상위 10개 표시)
          </h3>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[72px] text-right">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-right text-sm font-medium text-foreground/90 hover:text-foreground"
                    onClick={() => setSort("rank")}
                    title={`시총순위 ${sortLabel("rank")}`}
                  >
                    시총순위
                    {sortKey === "rank" ? (sortDir === "asc" ? " ▲" : " ▼") : ""}
                  </button>
                </TableHead>
                <TableHead className="w-[140px]">종목명</TableHead>
                <TableHead className="text-right">종가</TableHead>
                <TableHead className="text-right">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-right text-sm font-medium text-foreground/90 hover:text-foreground"
                    onClick={() => setSort("change")}
                    title={`전일대비 ${sortLabel("change")}`}
                  >
                    전일대비
                    {sortKey === "change" ? (sortDir === "asc" ? " ▲" : " ▼") : ""}
                  </button>
                </TableHead>
                <TableHead className="text-right">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-right text-sm font-medium text-foreground/90 hover:text-foreground"
                    onClick={() => setSort("changePercent")}
                    title={`등락률 ${sortLabel("changePercent")}`}
                  >
                    등락률
                    {sortKey === "changePercent" ? (sortDir === "asc" ? " ▲" : " ▼") : ""}
                  </button>
                </TableHead>
                <TableHead className="hidden text-right sm:table-cell">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-right text-sm font-medium text-foreground/90 hover:text-foreground"
                    onClick={() => setSort("volume")}
                    title={`거래량 ${sortLabel("volume")}`}
                  >
                    거래량
                    {sortKey === "volume" ? (sortDir === "asc" ? " ▲" : " ▼") : ""}
                  </button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {top10.map((s) => {
                const up = s.change >= 0
                return (
                  <TableRow key={s.code}>
                    <TableCell className="text-right tabular-nums text-muted-foreground">
                      {s.rank ?? "-"}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground">{s.name}</div>
                      <div className="text-xs text-muted-foreground">{s.code}</div>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{formatWon(s.price)}원</TableCell>
                    <TableCell className={`text-right font-medium tabular-nums ${up ? "text-accent" : "text-destructive"}`}>
                      {s.change > 0 ? "+" : ""}
                      {formatWon(s.change)}
                    </TableCell>
                    <TableCell className={`text-right font-medium tabular-nums ${up ? "text-accent" : "text-destructive"}`}>
                      {s.changePercent > 0 ? "+" : ""}
                      {s.changePercent.toFixed(2)}%
                    </TableCell>
                    <TableCell className="hidden text-right tabular-nums text-muted-foreground sm:table-cell">
                      {(s.volume ?? 0).toLocaleString("ko-KR")}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

