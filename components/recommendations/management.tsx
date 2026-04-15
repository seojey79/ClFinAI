"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { 
  Settings, 
  Bell, 
  Shield, 
  CreditCard, 
  Target, 
  Bookmark, 
  Clock, 
  ChevronRight,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2
} from "lucide-react"
import { useState } from "react"

const savedCards = [
  { id: 1, name: "Premium Visa", last4: "4532", type: "Visa", isDefault: true },
  { id: 2, name: "Shopping Card", last4: "8921", type: "Mastercard", isDefault: false },
  { id: 3, name: "Business Card", last4: "1247", type: "Amex", isDefault: false },
]

const budgetGoals = [
  { id: 1, category: "Shopping", current: 2450, limit: 3000, color: "bg-accent" },
  { id: 2, category: "Food & Dining", current: 1820, limit: 2000, color: "bg-chart-3" },
  { id: 3, category: "Entertainment", current: 380, limit: 500, color: "bg-chart-2" },
]

const savedMalls = [
  { id: 1, name: "CoupangMart", addedDate: "Apr 10, 2026" },
  { id: 2, name: "Olive Young", addedDate: "Apr 8, 2026" },
  { id: 3, name: "SSG.COM", addedDate: "Apr 5, 2026" },
]

export function Management() {
  const [notifications, setNotifications] = useState(true)
  const [autoSave, setAutoSave] = useState(true)
  const [privacyMode, setPrivacyMode] = useState(false)

  return (
    <div className="space-y-6">
      {/* Quick Settings */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Quick Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center">
                <Bell className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">Push Notifications</p>
                <p className="text-xs text-muted-foreground">Get alerts for deals and cashback</p>
              </div>
            </div>
            <Switch checked={notifications} onCheckedChange={setNotifications} />
          </div>
          
          <div className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-chart-2/10 flex items-center justify-center">
                <CreditCard className="h-4 w-4 text-chart-2" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">Auto-save Cashback</p>
                <p className="text-xs text-muted-foreground">Automatically save earned cashback</p>
              </div>
            </div>
            <Switch checked={autoSave} onCheckedChange={setAutoSave} />
          </div>
          
          <div className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-chart-3/10 flex items-center justify-center">
                <Shield className="h-4 w-4 text-chart-3" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">Privacy Mode</p>
                <p className="text-xs text-muted-foreground">Hide sensitive information</p>
              </div>
            </div>
            <Switch checked={privacyMode} onCheckedChange={setPrivacyMode} />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Budget Goals */}
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Target className="h-5 w-5" />
              Budget Goals
            </CardTitle>
            <Button variant="outline" size="sm" className="gap-1">
              <Plus className="h-3 w-3" />
              Add Goal
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {budgetGoals.map((goal) => {
              const percentage = Math.round((goal.current / goal.limit) * 100)
              const isNearLimit = percentage >= 80
              
              return (
                <div key={goal.id} className="p-3 rounded-xl bg-secondary/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-foreground text-sm">{goal.category}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${
                        isNearLimit ? "text-destructive" : "text-foreground"
                      }`}>
                        ${goal.current.toLocaleString()}
                      </span>
                      <span className="text-xs text-muted-foreground">/ ${goal.limit.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${goal.color}`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className={`text-xs ${
                      isNearLimit ? "text-destructive" : "text-muted-foreground"
                    }`}>
                      {percentage}% used
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ${(goal.limit - goal.current).toLocaleString()} remaining
                    </span>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Saved Malls */}
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Bookmark className="h-5 w-5" />
              Saved Malls
            </CardTitle>
            <Badge variant="secondary" className="text-xs">{savedMalls.length} saved</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {savedMalls.map((mall) => (
              <div 
                key={mall.id} 
                className="flex items-center justify-between p-3 rounded-xl bg-secondary/30 hover:bg-secondary/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-4 w-4 text-accent" />
                  <div>
                    <p className="font-medium text-foreground text-sm">{mall.name}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      Added {mall.addedDate}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                    <Edit3 className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
            <Button variant="outline" className="w-full mt-2 gap-2">
              <Plus className="h-4 w-4" />
              Add New Mall
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Payment Methods */}
      <Card className="bg-card border-border">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Payment Methods
          </CardTitle>
          <Button variant="outline" size="sm" className="gap-1">
            <Plus className="h-3 w-3" />
            Add Card
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {savedCards.map((card) => (
              <div 
                key={card.id}
                className={`relative p-4 rounded-xl border transition-all cursor-pointer hover:shadow-md ${
                  card.isDefault 
                    ? "bg-primary text-primary-foreground border-primary" 
                    : "bg-secondary/30 border-border hover:border-accent/30"
                }`}
              >
                {card.isDefault && (
                  <Badge className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs">
                    Default
                  </Badge>
                )}
                <div className="flex items-center justify-between mb-4">
                  <span className={`text-xs font-medium ${
                    card.isDefault ? "text-primary-foreground/80" : "text-muted-foreground"
                  }`}>
                    {card.type}
                  </span>
                  <ChevronRight className={`h-4 w-4 ${
                    card.isDefault ? "text-primary-foreground/60" : "text-muted-foreground"
                  }`} />
                </div>
                <p className={`font-medium mb-1 ${
                  card.isDefault ? "text-primary-foreground" : "text-foreground"
                }`}>
                  {card.name}
                </p>
                <p className={`text-sm ${
                  card.isDefault ? "text-primary-foreground/80" : "text-muted-foreground"
                }`}>
                  •••• •••• •••• {card.last4}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
