"use client"

import { ArrowUpRight, ArrowDownRight, Wallet, CreditCard, PiggyBank, TrendingUp } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const accounts = [
  {
    title: "Total Balance",
    amount: "$124,589.00",
    change: "+12.5%",
    isPositive: true,
    icon: Wallet,
    color: "bg-primary",
  },
  {
    title: "Monthly Spending",
    amount: "$8,432.00",
    change: "-3.2%",
    isPositive: false,
    icon: CreditCard,
    color: "bg-accent",
  },
  {
    title: "Savings",
    amount: "$45,230.00",
    change: "+8.1%",
    isPositive: true,
    icon: PiggyBank,
    color: "bg-chart-3",
  },
  {
    title: "Investment",
    amount: "$32,145.00",
    change: "+15.3%",
    isPositive: true,
    icon: TrendingUp,
    color: "bg-chart-2",
  },
]

export function AccountSummary() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {accounts.map((account) => (
        <Card key={account.title} className="bg-card border-border hover:shadow-md transition-shadow">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className={`p-2.5 rounded-xl ${account.color}`}>
                <account.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className={`flex items-center gap-1 text-sm font-medium ${
                account.isPositive ? "text-accent" : "text-destructive"
              }`}>
                {account.isPositive ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" />
                )}
                {account.change}
              </div>
            </div>
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">{account.title}</p>
              <p className="text-2xl font-bold text-foreground mt-1">{account.amount}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
