"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowDownRight, ArrowUpRight, LineChart } from "lucide-react"

/** 데모용 시세·거래 정보 (실서비스에서는 API로 교체) */
const INDEX_SNAPSHOT = [
  { label: "코스피", value: 2650.12, change: 18.45, changePercent: 0.7 },
  { label: "코스닥", value: 842.33, change: -4.12, changePercent: -0.49 },
  { label: "코스피200", value: 345.67, change: 1.23, changePercent: 0.36 },
] as const

const INVESTOR_FLOW = [
  { label: "외국인", value: 1240, unit: "억원", note: "순매수" },
  { label: "기관", value: -452, unit: "억원", note: "순매도" },
  { label: "개인", value: -788, unit: "억원", note: "순매도" },
] as const

const LEADING_STOCKS = [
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

export function KoreanStockOverview() {
  const asOfLabel = new Date().toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  })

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
              <CardDescription className="mt-0.5">{asOfLabel ? `기준일 · ${asOfLabel}` : "기준일 로딩 중…"}</CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="w-fit text-xs font-normal">
            장 마감 기준 요약
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">주요 지수</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {INDEX_SNAPSHOT.map((idx) => {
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
              <p className="text-xs text-muted-foreground">당일 거래대금 (유가증권)</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">약 12.5조 원</p>
            </div>
            <div className="rounded-xl border border-border bg-secondary/20 p-4">
              <p className="text-xs text-muted-foreground">상승 종목 / 하락 종목</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">428 / 412</p>
            </div>
            <div className="rounded-xl border border-border bg-secondary/20 p-4 sm:col-span-2">
              <p className="text-xs text-muted-foreground">투자자별 순매매 (추정치)</p>
              <div className="mt-2 flex flex-wrap gap-3">
                {INVESTOR_FLOW.map((f) => {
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
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">주요 종목 시세</h3>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[140px]">종목명</TableHead>
                <TableHead className="text-right">종가</TableHead>
                <TableHead className="text-right">전일대비</TableHead>
                <TableHead className="text-right">등락률</TableHead>
                <TableHead className="hidden text-right sm:table-cell">거래량 (만주)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {LEADING_STOCKS.map((s) => {
                const up = s.change >= 0
                return (
                  <TableRow key={s.code}>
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
                      {s.volume.toLocaleString("ko-KR")}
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

