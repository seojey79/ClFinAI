"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, ArrowDownLeft, MoreHorizontal } from "lucide-react"

const transactions = [
  {
    id: 1,
    name: "Amazon Shopping",
    category: "Shopping",
    amount: -156.99,
    date: "Today, 2:30 PM",
    icon: "🛒",
  },
  {
    id: 2,
    name: "Salary Deposit",
    category: "Income",
    amount: 5200.00,
    date: "Today, 9:00 AM",
    icon: "💰",
  },
  {
    id: 3,
    name: "Netflix Subscription",
    category: "Entertainment",
    amount: -15.99,
    date: "Yesterday",
    icon: "🎬",
  },
  {
    id: 4,
    name: "Coffee Shop",
    category: "Food & Drink",
    amount: -8.50,
    date: "Yesterday",
    icon: "☕",
  },
  {
    id: 5,
    name: "Freelance Payment",
    category: "Income",
    amount: 850.00,
    date: "Apr 12",
    icon: "💼",
  },
]

export function RecentTransactions() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold text-foreground">Recent Transactions</CardTitle>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
          View All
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
