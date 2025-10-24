import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, CheckCircle2, Clock, AlertCircle, Circle } from "@/lib/icons"
import Link from "next/link"
import { notFound } from "next/navigation"

export default async function DepartmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return <div>Please log in</div>
  }

  const { data: department } = await supabase
    .from("departments")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single()

  if (!department) {
    notFound()
  }

  const { data: tasks } = await supabase
    .from("tasks")
    .select("*")
    .eq("department_id", id)
    .eq("user_id", user.id)
    .order("priority", { ascending: false })
    .order("due_date", { ascending: true })

  const priorityColors = {
    critical: "bg-destructive text-destructive-foreground",
    high: "bg-warning text-warning-foreground",
    medium: "bg-primary/20 text-primary",
    low: "bg-muted text-muted-foreground",
  }

  const statusIcons = {
    completed: CheckCircle2,
    in_progress: Clock,
    pending: AlertCircle,
    blocked: Circle,
  }

  return (
    <div className="p-8">
      <Link href="/dashboard/departments">
        <Button variant="ghost" size="sm" className="mb-6 gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Departments
        </Button>
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-foreground mb-2">{department.name}</h1>
        <p className="text-muted-foreground">{department.description}</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">Tasks</h2>

        {tasks && tasks.length > 0 ? (
          <div className="space-y-3">
            {tasks.map((task) => {
              const StatusIcon = statusIcons[task.status as keyof typeof statusIcons]
              return (
                <Card key={task.id} className="p-4 bg-card border hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <StatusIcon className="w-5 h-5 text-muted-foreground mt-1 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h3 className="font-semibold text-foreground">{task.title}</h3>
                        <Badge className={priorityColors[task.priority as keyof typeof priorityColors]}>
                          {task.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{task.description}</p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                        {task.assigned_to && (
                          <span>
                            <strong>Assigned:</strong> {task.assigned_to}
                          </span>
                        )}
                        {task.due_date && (
                          <span>
                            <strong>Due:</strong> {new Date(task.due_date).toLocaleDateString()}
                          </span>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {task.status.replace("_", " ")}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card className="p-12 text-center bg-card">
            <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Tasks Yet</h3>
            <p className="text-muted-foreground">Tasks for this department will appear here.</p>
          </Card>
        )}
      </div>
    </div>
  )
}
