import { type NextRequest, NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { createServiceClient } from "@/lib/supabase/service"

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = createServiceClient()

    // Create departments for the user
    const departments = [
      { name: "Operations", description: "Daily cultivation operations and batch management" },
      { name: "Quality Control", description: "Quality assurance and contamination monitoring" },
      { name: "Administration", description: "Administrative tasks and compliance" },
      { name: "R&D", description: "Research and development of new strains" },
      { name: "Food Safety", description: "Food safety compliance and HACCP" },
      { name: "Inventory Management", description: "Supply chain and inventory control" },
    ]

    const { data: createdDepartments, error: deptError } = await supabase
      .from("departments")
      .insert(departments.map((d) => ({ ...d, user_id: userId })))
      .select()

    if (deptError) throw deptError

    // Create tasks for each department
    const tasks = [
      // Operations
      { department_id: createdDepartments[0].id, title: "Daily batch inspection", priority: "high", status: "pending" },
      {
        department_id: createdDepartments[0].id,
        title: "Environmental monitoring",
        priority: "high",
        status: "pending",
      },
      {
        department_id: createdDepartments[0].id,
        title: "Substrate preparation",
        priority: "medium",
        status: "pending",
      },

      // Quality Control
      {
        department_id: createdDepartments[1].id,
        title: "Contamination screening",
        priority: "high",
        status: "pending",
      },
      { department_id: createdDepartments[1].id, title: "Yield analysis", priority: "medium", status: "pending" },
      {
        department_id: createdDepartments[1].id,
        title: "Quality documentation",
        priority: "medium",
        status: "pending",
      },

      // Administration
      { department_id: createdDepartments[2].id, title: "Compliance review", priority: "high", status: "pending" },
      { department_id: createdDepartments[2].id, title: "Staff training", priority: "medium", status: "pending" },

      // R&D
      { department_id: createdDepartments[3].id, title: "Strain testing", priority: "medium", status: "pending" },
      { department_id: createdDepartments[3].id, title: "Growth optimization", priority: "low", status: "pending" },

      // Food Safety
      { department_id: createdDepartments[4].id, title: "HACCP monitoring", priority: "high", status: "pending" },
      {
        department_id: createdDepartments[4].id,
        title: "Sanitation verification",
        priority: "high",
        status: "pending",
      },

      // Inventory
      { department_id: createdDepartments[5].id, title: "Stock level check", priority: "medium", status: "pending" },
      { department_id: createdDepartments[5].id, title: "Supply ordering", priority: "low", status: "pending" },
    ]

    const { error: tasksError } = await supabase.from("tasks").insert(tasks.map((t) => ({ ...t, user_id: userId })))

    if (tasksError) throw tasksError

    // Create sample SOPs
    const sops = [
      {
        title: "Sterile Technique Protocol",
        category: "safety",
        content: "Standard operating procedure for maintaining sterile conditions during cultivation...",
        version: "1.0",
        user_id: userId,
      },
      {
        title: "Contamination Response",
        category: "quality",
        content: "Procedures for identifying and responding to contamination events...",
        version: "1.0",
        user_id: userId,
      },
      {
        title: "Harvest and Storage",
        category: "operations",
        content: "Guidelines for proper harvesting, handling, and storage of mushrooms...",
        version: "1.0",
        user_id: userId,
      },
    ]

    const { error: sopsError } = await supabase.from("sops").insert(sops)
    if (sopsError) throw sopsError

    // Create food safety plan
    const foodSafetyPlan = {
      title: "Comprehensive Food Safety Plan",
      description: "HACCP-compliant food safety management system",
      hazards: ["Biological contamination", "Chemical contamination", "Physical contamination", "Temperature abuse"],
      controls: ["Environmental monitoring", "Sanitation procedures", "Temperature control", "Personnel hygiene"],
      monitoring: "Daily inspections and weekly audits",
      verification: "Monthly third-party verification",
      user_id: userId,
    }

    const { error: fspError } = await supabase.from("food_safety_plans").insert(foodSafetyPlan)

    if (fspError) throw fspError

    return NextResponse.json({
      success: true,
      message: "User initialized successfully",
      departments: createdDepartments.length,
      tasks: tasks.length,
      sops: sops.length,
    })
  } catch (error) {
    console.error("[v0] Initialization error:", error)
    return NextResponse.json(
      { error: "Failed to initialize user", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
