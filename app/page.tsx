"use client"

import { useState } from "react"
import { FinancialHeader } from "@/components/financial/header"
import { AccountSummary } from "@/components/financial/account-summary"
import { SpendingChart } from "@/components/financial/spending-chart"
import { RecentTransactions } from "@/components/financial/recent-transactions"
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
              <span className="hidden sm:inline">Financial Info</span>
              <span className="sm:hidden">Finance</span>
            </TabsTrigger>
            <TabsTrigger 
              value="recommendations"
              className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-4 py-2.5"
            >
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">Recommendations</span>
              <span className="sm:hidden">For You</span>
            </TabsTrigger>
          </TabsList>

          {/* Financial Information Tab */}
          <TabsContent value="financial" className="space-y-6 mt-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Financial Overview</h1>
              <p className="text-muted-foreground mt-1">Track your accounts and spending in real-time</p>
            </div>
            
            <AccountSummary />
            
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <div className="lg:col-span-3">
                <SpendingChart />
              </div>
              <div className="lg:col-span-2">
                <RecentTransactions />
              </div>
            </div>
          </TabsContent>

          {/* User Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6 mt-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Personalized Recommendations</h1>
              <p className="text-muted-foreground mt-1">Discover deals, track trends, and manage your preferences</p>
            </div>

            {/* Sub-tabs for Recommendations */}
            <Tabs value={activeRecommendationTab} onValueChange={setActiveRecommendationTab}>
              <TabsList className="bg-secondary/50 border border-border p-1 h-auto w-full sm:w-auto justify-start">
                <TabsTrigger 
                  value="malls" 
                  className="gap-2 data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-2"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span className="hidden sm:inline">Shopping Malls</span>
                  <span className="sm:hidden">Malls</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="trends"
                  className="gap-2 data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-2"
                >
                  <TrendingUp className="h-4 w-4" />
                  <span className="hidden sm:inline">Usage Trends</span>
                  <span className="sm:hidden">Trends</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="management"
                  className="gap-2 data-[state=active]:bg-card data-[state=active]:shadow-sm px-4 py-2"
                >
                  <Settings2 className="h-4 w-4" />
                  <span>Management</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="malls" className="mt-6">
                <RecommendedMalls />
              </TabsContent>

              <TabsContent value="trends" className="mt-6">
                <UsageTrends />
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
