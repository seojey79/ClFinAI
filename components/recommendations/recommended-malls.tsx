"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, ExternalLink, Gift, Percent, TrendingUp } from "lucide-react"

const malls = [
  {
    id: 1,
    name: "CoupangMart",
    category: "General Shopping",
    rating: 4.8,
    cashback: "5%",
    specialOffer: "Free Shipping",
    logo: "🛍️",
    isHot: true,
    users: "2.3M users",
  },
  {
    id: 2,
    name: "GMarket",
    category: "Fashion & Lifestyle",
    rating: 4.6,
    cashback: "3%",
    specialOffer: "10% First Order",
    logo: "👗",
    isHot: false,
    users: "1.8M users",
  },
  {
    id: 3,
    name: "SSG.COM",
    category: "Premium Grocery",
    rating: 4.7,
    cashback: "4%",
    specialOffer: "Same Day Delivery",
    logo: "🥬",
    isHot: true,
    users: "950K users",
  },
  {
    id: 4,
    name: "11Street",
    category: "Electronics",
    rating: 4.5,
    cashback: "6%",
    specialOffer: "Tech Sale",
    logo: "📱",
    isHot: false,
    users: "1.2M users",
  },
  {
    id: 5,
    name: "Olive Young",
    category: "Beauty & Health",
    rating: 4.9,
    cashback: "7%",
    specialOffer: "Gift Set Promo",
    logo: "💄",
    isHot: true,
    users: "890K users",
  },
  {
    id: 6,
    name: "Musinsa",
    category: "Street Fashion",
    rating: 4.7,
    cashback: "4%",
    specialOffer: "Brand Week",
    logo: "👟",
    isHot: false,
    users: "1.5M users",
  },
]

export function RecommendedMalls() {
  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <div>
          <CardTitle className="text-lg font-semibold text-foreground">Recommended Shopping Malls</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">Personalized for your shopping preferences</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2">
          <TrendingUp className="h-4 w-4" />
          View All
        </Button>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {malls.map((mall) => (
            <div
              key={mall.id}
              className="relative p-4 rounded-xl border border-border bg-secondary/30 hover:bg-secondary/60 hover:border-accent/30 transition-all cursor-pointer group"
            >
              {mall.isHot && (
                <Badge className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground text-xs">
                  HOT
                </Badge>
              )}
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-card flex items-center justify-center text-2xl border border-border group-hover:border-accent/30 transition-colors">
                  {mall.logo}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground truncate">{mall.name}</h3>
                    <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-xs text-muted-foreground">{mall.category}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 text-chart-4 fill-chart-4" />
                      <span className="text-xs font-medium text-foreground">{mall.rating}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">{mall.users}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <Badge variant="secondary" className="text-xs gap-1 bg-accent/10 text-accent border-0">
                  <Percent className="h-3 w-3" />
                  {mall.cashback} Cashback
                </Badge>
                <Badge variant="secondary" className="text-xs gap-1 bg-primary/5 text-foreground border-0">
                  <Gift className="h-3 w-3" />
                  {mall.specialOffer}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
