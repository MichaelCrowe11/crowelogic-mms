import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ShieldCheck, AlertTriangle, FileText } from "@/lib/icons"

export default async function FoodSafetyPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return <div>Please log in to view food safety plans</div>
  }

  const { data: plans } = await supabase
    .from("food_safety_plans")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const activePlan = plans?.find((p) => p.status === "active")

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck className="w-8 h-8 text-foreground" />
          <h1 className="text-3xl font-semibold text-foreground">Food Safety Plan</h1>
        </div>
        <p className="text-muted-foreground">Comprehensive food safety management and HACCP compliance</p>
      </div>

      {activePlan ? (
        <div className="space-y-6">
          <Card className="p-6 bg-card border">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-semibold text-foreground mb-1">{activePlan.title}</h2>
                <p className="text-sm text-muted-foreground">Version {activePlan.version}</p>
              </div>
              <Badge className="bg-success text-success-foreground">Active</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card className="p-4 bg-muted/50 border-0">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-warning" />
                  <h3 className="font-semibold text-foreground">Hazard Analysis</h3>
                </div>
                <p className="text-sm text-muted-foreground">Biological, chemical, and physical hazards identified</p>
              </Card>
              <Card className="p-4 bg-muted/50 border-0">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldCheck className="w-5 h-5 text-success" />
                  <h3 className="font-semibold text-foreground">Control Measures</h3>
                </div>
                <p className="text-sm text-muted-foreground">Critical control points established and monitored</p>
              </Card>
              <Card className="p-4 bg-muted/50 border-0">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-foreground">Documentation</h3>
                </div>
                <p className="text-sm text-muted-foreground">Complete record keeping and verification procedures</p>
              </Card>
            </div>

            <div className="space-y-6">
              {activePlan.hazard_analysis && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Hazard Analysis</h3>
                  <Card className="p-4 bg-background border">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{activePlan.hazard_analysis}</p>
                  </Card>
                </div>
              )}

              {activePlan.biological_hazards && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Biological Hazards</h3>
                  <Card className="p-4 bg-background border">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{activePlan.biological_hazards}</p>
                  </Card>
                </div>
              )}

              {activePlan.chemical_hazards && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Chemical Hazards</h3>
                  <Card className="p-4 bg-background border">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{activePlan.chemical_hazards}</p>
                  </Card>
                </div>
              )}

              {activePlan.physical_hazards && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Physical Hazards</h3>
                  <Card className="p-4 bg-background border">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{activePlan.physical_hazards}</p>
                  </Card>
                </div>
              )}

              {activePlan.control_measures && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Control Measures</h3>
                  <Card className="p-4 bg-background border">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{activePlan.control_measures}</p>
                  </Card>
                </div>
              )}

              {activePlan.critical_control_points && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Critical Control Points (CCPs)</h3>
                  <Card className="p-4 bg-background border">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{activePlan.critical_control_points}</p>
                  </Card>
                </div>
              )}

              {activePlan.monitoring_procedures && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Monitoring Procedures</h3>
                  <Card className="p-4 bg-background border">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{activePlan.monitoring_procedures}</p>
                  </Card>
                </div>
              )}

              {activePlan.corrective_actions && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Corrective Actions</h3>
                  <Card className="p-4 bg-background border">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{activePlan.corrective_actions}</p>
                  </Card>
                </div>
              )}

              {activePlan.verification_procedures && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Verification Procedures</h3>
                  <Card className="p-4 bg-background border">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{activePlan.verification_procedures}</p>
                  </Card>
                </div>
              )}

              {activePlan.record_keeping && (
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Record Keeping</h3>
                  <Card className="p-4 bg-background border">
                    <p className="text-sm text-foreground whitespace-pre-wrap">{activePlan.record_keeping}</p>
                  </Card>
                </div>
              )}
            </div>
          </Card>
        </div>
      ) : (
        <Card className="p-12 text-center bg-card">
          <ShieldCheck className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No Food Safety Plan Yet</h3>
          <p className="text-muted-foreground mb-4">
            A comprehensive food safety plan will be automatically created during onboarding.
          </p>
        </Card>
      )}
    </div>
  )
}
