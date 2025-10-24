import { createServiceClient } from "@/lib/supabase/service"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Plus, AlertTriangle } from "lucide-react"
import { auth } from "@clerk/nextjs/server"

export default async function InventoryPage() {
  const { userId } = await auth()
  if (!userId) return null

  const supabase = createServiceClient()

  const { data: items } = await supabase
    .from("inventory_items")
    .select("*")
    .eq("user_id", userId)
    .order("name", { ascending: true })

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      substrate: "bg-teal-600 text-white",
      spawn: "bg-green-600 text-white",
      equipment: "bg-gray-600 text-white",
      supplies: "bg-gray-700 text-white",
      packaging: "bg-gray-600 text-white",
      other: "bg-gray-500 text-white",
    }
    return colors[category] || "bg-gray-500 text-white"
  }

  const isLowStock = (item: any) => {
    return item.reorder_level && item.quantity <= item.reorder_level
  }

  const lowStockItems = items?.filter(isLowStock) || []

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Inventory Management</h1>
          <p className="text-muted-foreground">Track supplies, materials, and equipment</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/inventory/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Link>
        </Button>
      </div>

      {lowStockItems.length > 0 && (
        <Card className="mb-6 border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Low Stock Alert
            </CardTitle>
            <CardDescription>{lowStockItems.length} items need reordering</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {lowStockItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Current: {item.quantity} {item.unit} | Reorder at: {item.reorder_level} {item.unit}
                    </p>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/dashboard/inventory/${item.id}`}>View</Link>
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {!items || items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="mb-4 text-muted-foreground">No inventory items yet</p>
            <Button asChild>
              <Link href="/dashboard/inventory/new">Add Your First Item</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{item.name}</CardTitle>
                    <CardDescription className="capitalize">{item.category}</CardDescription>
                  </div>
                  <Badge className={getCategoryColor(item.category)}>{item.category}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Quantity:</span>
                    <span className={`font-medium ${isLowStock(item) ? "text-destructive" : ""}`}>
                      {item.quantity} {item.unit}
                    </span>
                  </div>
                  {item.reorder_level && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Reorder Level:</span>
                      <span className="font-medium">
                        {item.reorder_level} {item.unit}
                      </span>
                    </div>
                  )}
                  {item.cost_per_unit && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Cost per Unit:</span>
                      <span className="font-medium">${item.cost_per_unit}</span>
                    </div>
                  )}
                  {item.supplier && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Supplier:</span>
                      <span className="font-medium">{item.supplier}</span>
                    </div>
                  )}
                  {item.location && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Location:</span>
                      <span className="font-medium">{item.location}</span>
                    </div>
                  )}
                </div>
                <Button asChild className="mt-4 w-full bg-transparent" variant="outline">
                  <Link href={`/dashboard/inventory/${item.id}`}>View Details</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
