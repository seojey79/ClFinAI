"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { useState } from "react"

const data = [
  { month: "Jan", spending: 4200, income: 6500 },
  { month: "Feb", spending: 3800, income: 6800 },
  { month: "Mar", spending: 5100, income: 7200 },
  { month: "Apr", spending: 4600, income: 6900 },
  { month: "May", spending: 4100, income: 7500 },
  { month: "Jun", spending: 5400, income: 8200 },
  { month: "Jul", spending: 4800, income: 7800 },
  { month: "Aug", spending: 5200, income: 8100 },
  { month: "Sep", spending: 4900, income: 7600 },
  { month: "Oct", spending: 5300, income: 8500 },
  { month: "Nov", spending: 4700, income: 8200 },
  { month: "Dec", spending: 5600, income: 9100 },
]

const periods = ["1W", "1M", "3M", "6M", "1Y", "All"]

export function SpendingChart() {
  const [activePeriod, setActivePeriod] = useState("1Y")

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold text-foreground">Financial Overview</CardTitle>
        <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
          {periods.map((period) => (
            <Button
              key={period}
              variant={activePeriod === period ? "default" : "ghost"}
              size="sm"
              className={`h-7 px-3 text-xs ${
                activePeriod === period
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActivePeriod(period)}
            >
              {period}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.72 0.14 155)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="oklch(0.72 0.14 155)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="spendingGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.55 0.12 250)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="oklch(0.55 0.12 250)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.01 80)" vertical={false} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "oklch(0.45 0.01 60)", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "oklch(0.45 0.01 60)", fontSize: 12 }}
                tickFormatter={(value) => `$${value / 1000}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "oklch(1 0 0)",
                  border: "1px solid oklch(0.88 0.01 80)",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, ""]}
              />
              <Area
                type="monotone"
                dataKey="income"
                stroke="oklch(0.72 0.14 155)"
                strokeWidth={2}
                fill="url(#incomeGradient)"
                name="Income"
              />
              <Area
                type="monotone"
                dataKey="spending"
                stroke="oklch(0.55 0.12 250)"
                strokeWidth={2}
                fill="url(#spendingGradient)"
                name="Spending"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center justify-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-accent" />
            <span className="text-sm text-muted-foreground">Income</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-chart-2" />
            <span className="text-sm text-muted-foreground">Spending</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
