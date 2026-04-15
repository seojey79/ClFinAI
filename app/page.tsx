"use client"

import { useState } from "react"
import { FinancialHeader } from "@/components/financial/header"
import { AccountSummary } from "@/components/financial/account-summary"
import { SpendingChart } from "@/components/financial/spending-chart"
import { RecentTransactions } from "@/components/financial/recent-transactions"
import { KoreanStockOverview } from "@/components/financial/korean-stock-overview"
import { RecommendedMalls } from "@/components/recommendations/recommended-malls"
import { UsageTrends } from "@/components/recommendations/usage-trends"
import { Management } from "@/components/recommendations/management"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  LayoutDashboard, 
  Sparkles, 
  TrendingUp, 
  Settings2,
  ShoppingBag 
} from "lucide-react"

export default function FinancialDashboard() {
  const [activeRecommendationTab, setActiveRecommendationTab] = useState("malls")

  return (
    <div className="min-h-screen bg-background">
      <FinancialHeader />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs defaultValue="financial" className="space-y-6">
          {/* Main Tab Navigation */}
          <TabsList className="bg-card border border-border p-1 h-auto">
            <TabsTrigger 
              value="financial" 
              className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-4 py-2.5"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">금융 정보</span>
              <span className="sm:hidden">금융</span>
            </TabsTrigger>
            <TabsTrigger 
              value="recommendations"
              className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-4 py-2.5"
            >
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">맞춤 추천</span>
              <span className="sm:hidden">추천</span>
            </TabsTrigger>
          </TabsList>

          {/* Financial Information Tab */}
          <TabsContent value="financial" className="space-y-6 mt-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">금융 현황</h1>
              <p className="text-muted-foreground mt-1">
                금일 국내 증시 요약과 지출 흐름을 함께 확인하세요
              </p>
            </div>

            <KoreanStockOverview />
            
            {/* 개인 금융 요약/거래/지출 흐름은 '맞춤 추천 > 이용 추이'로 이동 */}
          </TabsContent>

          {/* User Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6 mt-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">맞춤 추천</h1>
              <p className="text-muted-foreground mt-1">할인 정보와 이용 추이를 확인하고 설정을 관리하세요</p>
            </div>

            {/* Sub-tabs for Recommendations */}
            <Tabs value={activeRecommendationTab} onValueChange={setActiveRecommendationTab}>
              <TabsList className="bg-secondary/50 border border-border p-1 h-auto w-full sm:w-auto justify-start">
                <TabsTrigger 
                  value="malls" 
                  className="gap-2 data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-2"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span className="hidden sm:inline">쇼핑몰</span>
                  <span className="sm:hidden">몰</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="trends"
                  className="gap-2 data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-2"
                >
                  <TrendingUp className="h-4 w-4" />
                  <span className="hidden sm:inline">이용 추이</span>
                  <span className="sm:hidden">추이</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="management"
                  className="gap-2 data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-2"
                >
                  <Settings2 className="h-4 w-4" />
                  <span>관리</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="malls" className="mt-6">
                <RecommendedMalls />
              </TabsContent>

              <TabsContent value="trends" className="mt-6">
                <div className="space-y-6">
                  <AccountSummary />
                  <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    <div className="lg:col-span-3">
                      <SpendingChart />
                    </div>
                    <div className="lg:col-span-2">
                      <RecentTransactions />
                    </div>
                  </div>
                  <UsageTrends />
                </div>
              </TabsContent>

              <TabsContent value="management" className="mt-6">
                <Management />
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
