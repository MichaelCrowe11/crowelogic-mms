import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Building2, Users, CheckCircle2, Clock, AlertCircle } from "@/lib/icons"
import Link from "next/link"

export default async function DepartmentsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return <div>Please log in to view departments</div>
  }

  const { data: departments } = await supabase
    .from("departments")
    .select(
      `
      *,
      tasks:tasks(count)
    `,
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })

  const { data: allTasks } = await supabase.from("tasks").select("status, department_id").eq("user_id", user.id)

  const getTaskStats = (deptId: string) => {
    const deptTasks = allTasks?.filter((t) => t.department_id === deptId) || []
    return {
      total: deptTasks.length,
      completed: deptTasks.filter((t) => t.status === "completed").length,
      inProgress: deptTasks.filter((t) => t.status === "in_progress").length,
      pending: deptTasks.filter((t) => t.status === "pending").length,
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Building2 className="w-8 h-8 text-foreground" />
          <h1 className="text-3xl font-semibold text-foreground">Departments</h1>
        </div>
        <p className="text-muted-foreground">Organizational structure and department management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments?.map((dept) => {
          const stats = getTaskStats(dept.id)
          const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0

          return (
            <Link key={dept.id} href={`/dashboard/departments/${dept.id}`}>
              <Card className="p-6 hover:shadow-lg transition-all duration-200 hover:scale-[1.02] bg-card border">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {stats.total} tasks
                  </Badge>
                </div>

                <h3 className="text-lg font-semibold text-foreground mb-2">{dept.name}</h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{dept.description}</p>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Completion Rate</span>
                    <span className="font-medium text-foreground">{completionRate}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${completionRate}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <div className="flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-success" />
                      <span className="text-xs text-muted-foreground">{stats.completed}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-warning" />
                      <span className="text-xs text-muted-foreground">{stats.inProgress}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{stats.pending}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          )
        })}
      </div>

      {(!departments || departments.length === 0) && (
        <Card className="p-12 text-center bg-card">
          <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No Departments Yet</h3>
          <p className="text-muted-foreground mb-4">
            Departments will be automatically created when you complete the onboarding process.
          </p>
        </Card>
      )}
    </div>
  )
}
