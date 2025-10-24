import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, AlertTriangle } from "lucide-react"

export default async function InventoryItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: item } = await supabase
    .from("inventory_items")
    .select("*")
    .eq("id", id)
    .eq("user_id", user!.id)
    .single()

  if (!item) {
    notFound()
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      substrate: "bg-amber-600 text-white",
      spawn: "bg-green-600 text-white",
      equipment: "bg-gray-600 text-white",
      supplies: "bg-gray-700 text-white",
      packaging: "bg-gray-600 text-white",
      other: "bg-gray-500 text-white",
    }
    return colors[category] || "bg-gray-500 text-white"
  }

  const isLowStock = item.reorder_level && item.quantity <= item.reorder_level

  return (
    <div>
      <div className="mb-8">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/dashboard/inventory">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Inventory
          </Link>
        </Button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">{item.name}</h1>
            <p className="text-muted-foreground capitalize">{item.category}</p>
          </div>
          <Badge className={getCategoryColor(item.category)}>{item.category}</Badge>
        </div>
      </div>

      {isLowStock && (
        <Card className="mb-6 border-destructive">
          <CardContent className="flex items-center gap-3 pt-6">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <div>
              <p className="font-medium text-destructive">Low Stock Alert</p>
              <p className="text-sm text-muted-foreground">
                Current quantity ({item.quantity} {item.unit}) is at or below reorder level ({item.reorder_level}{" "}
                {item.unit})
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Item Details</CardTitle>
            <CardDescription>Basic information about this inventory item</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Category:</span>
              <span className="font-medium capitalize">{item.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Current Quantity:</span>
              <span className={`font-medium ${isLowStock ? "text-destructive" : ""}`}>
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
            {item.cost_per_unit && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Value:</span>
                <span className="font-medium">${(item.quantity * item.cost_per_unit).toFixed(2)}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
            <CardDescription>Supplier and storage details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {item.supplier && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Supplier:</span>
                <span className="font-medium">{item.supplier}</span>
              </div>
            )}
            {item.location && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Storage Location:</span>
                <span className="font-medium">{item.location}</span>
              </div>
            )}
            {item.expiration_date && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expiration Date:</span>
                <span className="font-medium">{new Date(item.expiration_date).toLocaleDateString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Added:</span>
              <span className="font-medium">{new Date(item.created_at).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last Updated:</span>
              <span className="font-medium">{new Date(item.updated_at).toLocaleDateString()}</span>
            </div>
          </CardContent>
        </Card>

        {item.notes && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{item.notes}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
