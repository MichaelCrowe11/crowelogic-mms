import { HeroMetric } from "@/components/hero-metric"
import { AlertCard } from "@/components/alert-card"
import { Sprout, Package, TrendingUp, Sparkles, Brain, Target } from "@/lib/icons"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { auth } from "@clerk/nextjs/server"
import { createServiceClient } from "@/lib/supabase/service"

export default async function DashboardPage() {
  const { userId } = await auth()
  if (!userId) return null

  const supabase = createServiceClient()

  // Fetch real active batches
  const { data: activeBatches } = await supabase
    .from("cultivation_batches")
    .select("*, strains(name)")
    .eq("user_id", userId)
    .in("status", ["inoculation", "colonization", "fruiting"])
    .order("inoculation_date", { ascending: false })
    .limit(3)

  // Fetch real inventory with low stock
  const { data: inventory } = await supabase
    .from("inventory_items")
    .select("*")
    .eq("user_id", userId)
    .order("quantity", { ascending: true })
    .limit(3)

  const lowStockItems = inventory?.filter((item) => item.quantity <= item.reorder_level) || []

  // Calculate real KPIs
  const { data: harvests } = await supabase
    .from("harvest_logs")
    .select("fresh_weight_lbs, cultivation_batches(substrate_weight_lbs)")
    .eq("user_id", userId)
    .gte("harvest_date", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())

  const totalYield = harvests?.reduce((sum, h) => sum + (h.fresh_weight_lbs || 0), 0) || 0
  const totalSubstrate = harvests?.reduce((sum, h) => sum + (h.cultivation_batches?.substrate_weight_lbs || 0), 0) || 1
  const avgBE = (totalYield / totalSubstrate) * 100

  return (
    <div className="p-8">
      {/* Header with AI Features CTA */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">Command Center</h1>
          <p className="text-gray-600">Real-time operational metrics and AI-powered insights</p>
        </div>
        <Link href="/dashboard/ai-hub">
          <Button className="bg-teal-500 hover:bg-teal-600 text-white gap-2">
            <Sparkles className="w-4 h-4" />
            Explore AI Features
          </Button>
        </Link>
      </div>

      {/* AI Features Highlight Banner */}
      <div className="mb-8 bg-gradient-to-r from-teal-100 to-teal-200 border border-teal-300 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-lg bg-teal-100 flex items-center justify-center flex-shrink-0">
            <Brain className="w-6 h-6 text-teal-500" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">AI-Powered Intelligence Available</h3>
            <p className="text-gray-600 mb-4">
              Access contamination detection, yield prediction, environmental optimization, image generation, code
              analysis, and 85+ AI models
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/dashboard/quality">
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <Target className="w-4 h-4" />
                  Quality Control
                </Button>
              </Link>
              <Link href="/dashboard/assistant">
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <Sparkles className="w-4 h-4" />
                  AI Assistant
                </Button>
              </Link>
              <Link href="/admin/knowledge-base">
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <Brain className="w-4 h-4" />
                  Knowledge Base
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <HeroMetric label="Biological Efficiency" value={avgBE.toFixed(1)} suffix="%" trend="up" change={avgBE} />
        <HeroMetric label="Active Batches" value={activeBatches?.length || 0} />
        <HeroMetric label="Total Yield (30d)" value={totalYield.toFixed(1)} suffix=" lbs" />
        <HeroMetric label="Low Stock Items" value={lowStockItems.length} />
      </div>

      {/* Alerts */}
      {lowStockItems.length > 0 && (
        <div className="mb-8">
          <AlertCard
            type="warning"
            title="Low Inventory Alert"
            message={`${lowStockItems.length} item(s) are below reorder level and need restocking.`}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Batches */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Sprout className="w-5 h-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">Active Cultivation Batches</h2>
          </div>
          <div className="space-y-3">
            {activeBatches && activeBatches.length > 0 ? (
              activeBatches.map((batch) => (
                <div
                  key={batch.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors duration-150"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900">{batch.batch_number}</div>
                    <div className="text-sm text-gray-600">{batch.strains?.name}</div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      batch.status === "fruiting"
                        ? "bg-green-100 text-green-700"
                        : batch.status === "colonization"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {batch.status}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">No active batches</p>
            )}
          </div>
        </div>

        {/* Inventory Status */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Package className="w-5 h-5 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">Inventory Status</h2>
          </div>
          <div className="space-y-3">
            {inventory && inventory.length > 0 ? (
              inventory.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900">{item.name}</div>
                    <div className="text-sm text-gray-600">
                      {item.quantity} {item.unit}
                      {item.quantity <= item.reorder_level && " • Below reorder level"}
                    </div>
                  </div>
                  {item.quantity <= item.reorder_level && (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                      Low Stock
                    </span>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">No inventory items</p>
            )}
          </div>
        </div>
      </div>

      {/* Production Stats */}
      <div className="mt-8 bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-gray-700" />
          <h2 className="text-lg font-semibold text-gray-900">Monthly Production</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-gray-500 mb-1">Total Production (30d)</div>
            <div className="text-2xl font-semibold text-gray-900">
              {totalYield.toFixed(1)} <span className="text-base text-gray-500">lbs</span>
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500 mb-1">Average BE</div>
            <div className="text-2xl font-semibold text-gray-900">{avgBE.toFixed(1)}%</div>
          </div>
          <div>
            <div className="text-sm text-gray-500 mb-1">Active Batches</div>
            <div className="text-2xl font-semibold text-gray-900">{activeBatches?.length || 0}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
