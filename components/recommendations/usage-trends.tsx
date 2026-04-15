"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts"
import { ArrowUpRight, ArrowDownRight, ShoppingBag, Utensils, Car, Zap, Smartphone, Film } from "lucide-react"

const categoryData = [
  { name: "Shopping", value: 2450, percentage: 35, trend: "+12%", icon: ShoppingBag, color: "oklch(0.72 0.14 155)" },
  { name: "Food", value: 1820, percentage: 26, trend: "+5%", icon: Utensils, color: "oklch(0.65 0.18 30)" },
  { name: "Transport", value: 980, percentage: 14, trend: "-8%", icon: Car, color: "oklch(0.55 0.12 250)" },
  { name: "Utilities", value: 650, percentage: 9, trend: "+2%", icon: Zap, color: "oklch(0.75 0.15 85)" },
  { name: "Digital", value: 720, percentage: 10, trend: "+18%", icon: Smartphone, color: "oklch(0.60 0.16 320)" },
  { name: "Entertainment", value: 380, percentage: 6, trend: "-3%", icon: Film, color: "oklch(0.50 0.10 200)" },
]

const weeklyData = [
  { day: "Mon", amount: 420 },
  { day: "Tue", amount: 380 },
  { day: "Wed", amount: 560 },
  { day: "Thu", amount: 290 },
  { day: "Fri", amount: 680 },
  { day: "Sat", amount: 890 },
  { day: "Sun", amount: 450 },
]

const pieData = categoryData.map((item) => ({
  name: item.name,
  value: item.value,
  color: item.color,
}))

export function UsageTrends() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <div>
          <CardTitle className="text-lg font-semibold text-foreground">Usage Trends</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">Your spending patterns and insights</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">This Week</Button>
          <Button variant="ghost" size="sm">This Month</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Breakdown */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-4">Category Breakdown</h4>
            <div className="space-y-3">
              {categoryData.map((category) => (
                <div key={category.name} className="flex items-center gap-3">
                  <div 
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${category.color}20` }}
                  >
                    <category.icon className="h-4 w-4" style={{ color: category.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-foreground">{category.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">${category.value}</span>
                        <Badge 
                          variant="secondary" 
                          className={`text-xs ${
                            category.trend.startsWith("+") 
                              ? "bg-accent/10 text-accent" 
                              : "bg-destructive/10 text-destructive"
                          }`}
                        >
                          {category.trend.startsWith("+") ? (
                            <ArrowUpRight className="h-3 w-3 mr-0.5" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3 mr-0.5" />
                          )}
                          {category.trend}
                        </Badge>
                      </div>
                    </div>
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500"
                        style={{ 
                          width: `${category.percentage}%`,
                          backgroundColor: category.color
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Spending Chart */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-4">Weekly Spending</h4>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.01 80)" vertical={false} />
                  <XAxis 
                    dataKey="day" 
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fill: "oklch(0.45 0.01 60)", fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false}
                    tick={{ fill: "oklch(0.45 0.01 60)", fontSize: 12 }}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(1 0 0)",
                      border: "1px solid oklch(0.88 0.01 80)",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                    }}
                    formatter={(value: number) => [`$${value}`, "Spent"]}
                  />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                    {weeklyData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`}
                        fill={entry.amount > 600 ? "oklch(0.72 0.14 155)" : "oklch(0.85 0.05 155)"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Insights */}
        <div className="mt-6 p-4 rounded-xl bg-accent/5 border border-accent/20">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
              <ArrowUpRight className="h-4 w-4 text-accent" />
            </div>
            <div>
              <h4 className="font-medium text-foreground">Spending Insight</h4>
              <p className="text-sm text-muted-foreground mt-0.5">
                Your shopping expenses increased by 12% this month. Consider using cashback offers from recommended malls to save more.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
