"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, ArrowDownLeft } from "lucide-react"

const transactions = [
  {
    id: 1,
    name: "아마존 쇼핑",
    category: "쇼핑",
    amount: -156.99,
    date: "오늘 오후 2:30",
    icon: "🛒",
  },
  {
    id: 2,
    name: "급여 입금",
    category: "수입",
    amount: 5200.00,
    date: "오늘 오전 9:00",
    icon: "💰",
  },
  {
    id: 3,
    name: "넷플릭스 구독",
    category: "엔터테인먼트",
    amount: -15.99,
    date: "어제",
    icon: "🎬",
  },
  {
    id: 4,
    name: "카페",
    category: "식음료",
    amount: -8.50,
    date: "어제",
    icon: "☕",
  },
  {
    id: 5,
    name: "프리랜서 정산",
    category: "수입",
    amount: 850.00,
    date: "4월 12일",
    icon: "💼",
  },
]

export function RecentTransactions() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold text-foreground">최근 거래</CardTitle>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
          전체 보기
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {transactions.map((transaction) => (
          <div
            key={transaction.id}
            className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-card flex items-center justify-center text-lg border border-border">
                {transaction.icon}
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">{transaction.name}</p>
                <p className="text-xs text-muted-foreground">{transaction.category}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className={`font-semibold text-sm ${
                  transaction.amount > 0 ? "text-accent" : "text-foreground"
                }`}>
                  {transaction.amount > 0 ? "+" : ""}{transaction.amount.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">{transaction.date}</p>
              </div>
              <div className={`p-1 rounded-full ${
                transaction.amount > 0 ? "bg-accent/10" : "bg-destructive/10"
              }`}>
                {transaction.amount > 0 ? (
                  <ArrowDownLeft className="h-3 w-3 text-accent" />
                ) : (
                  <ArrowUpRight className="h-3 w-3 text-destructive" />
                )}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
