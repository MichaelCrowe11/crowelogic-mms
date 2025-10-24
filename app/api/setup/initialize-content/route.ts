import { createServiceClient } from "@/lib/supabase/service"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const { userId } = await req.json()

    const supabase = createServiceClient()

    console.log("[v0] Initializing content for user:", userId)

    // Create default departments
    const departments = [
      {
        name: "Operations",
        description: "Daily cultivation operations and production management",
      },
      {
        name: "Quality Control",
        description: "Quality assurance, testing, and compliance",
      },
      {
        name: "Administration",
        description: "Business operations, HR, and administrative tasks",
      },
      {
        name: "Research & Development",
        description: "Strain development and process optimization",
      },
      {
        name: "Food Safety",
        description: "HACCP compliance and food safety management",
      },
      {
        name: "Inventory Management",
        description: "Supply chain and inventory control",
      },
    ]

    const { data: createdDepartments, error: deptError } = await supabase
      .from("departments")
      .insert(
        departments.map((dept) => ({
          user_id: userId,
          ...dept,
        })),
      )
      .select()

    if (deptError) {
      console.error("[v0] Error creating departments:", deptError)
      throw deptError
    }

    console.log("[v0] Created departments:", createdDepartments?.length)

    // Create default tasks for each department
    if (createdDepartments && createdDepartments.length > 0) {
      const tasks = [
        // Operations tasks
        {
          department_id: createdDepartments[0].id,
          title: "Daily Environmental Monitoring",
          description: "Check and record temperature, humidity, and CO2 levels in all grow rooms",
          priority: "high",
          status: "pending",
        },
        {
          department_id: createdDepartments[0].id,
          title: "Substrate Preparation",
          description: "Prepare substrate batches according to standard protocols",
          priority: "medium",
          status: "pending",
        },
        {
          department_id: createdDepartments[0].id,
          title: "Batch Inoculation",
          description: "Inoculate prepared substrate with spawn cultures",
          priority: "high",
          status: "pending",
        },
        // Quality Control tasks
        {
          department_id: createdDepartments[1].id,
          title: "Weekly Contamination Inspection",
          description: "Inspect all active batches for signs of contamination",
          priority: "critical",
          status: "pending",
        },
        {
          department_id: createdDepartments[1].id,
          title: "Harvest Quality Grading",
          description: "Grade harvested mushrooms according to quality standards",
          priority: "high",
          status: "pending",
        },
        {
          department_id: createdDepartments[1].id,
          title: "Equipment Calibration",
          description: "Calibrate environmental sensors and monitoring equipment",
          priority: "medium",
          status: "pending",
        },
        // Administration tasks
        {
          department_id: createdDepartments[2].id,
          title: "Inventory Audit",
          description: "Conduct monthly inventory count and reconciliation",
          priority: "medium",
          status: "pending",
        },
        {
          department_id: createdDepartments[2].id,
          title: "Supplier Order Review",
          description: "Review and place orders for low-stock items",
          priority: "medium",
          status: "pending",
        },
        // R&D tasks
        {
          department_id: createdDepartments[3].id,
          title: "Strain Performance Analysis",
          description: "Analyze yield data and biological efficiency for all active strains",
          priority: "low",
          status: "pending",
        },
        {
          department_id: createdDepartments[3].id,
          title: "New Substrate Testing",
          description: "Test alternative substrate formulations for cost optimization",
          priority: "low",
          status: "pending",
        },
        // Food Safety tasks
        {
          department_id: createdDepartments[4].id,
          title: "HACCP Plan Review",
          description: "Review and update HACCP critical control points",
          priority: "high",
          status: "pending",
        },
        {
          department_id: createdDepartments[4].id,
          title: "Sanitation Verification",
          description: "Verify cleaning and sanitation procedures are followed",
          priority: "critical",
          status: "pending",
        },
        // Inventory tasks
        {
          department_id: createdDepartments[5].id,
          title: "Reorder Point Check",
          description: "Review inventory levels and trigger reorders",
          priority: "medium",
          status: "pending",
        },
        {
          department_id: createdDepartments[5].id,
          title: "Supplier Performance Review",
          description: "Evaluate supplier quality and delivery performance",
          priority: "low",
          status: "pending",
        },
      ]

      const { error: tasksError } = await supabase.from("tasks").insert(
        tasks.map((task) => ({
          user_id: userId,
          ...task,
        })),
      )

      if (tasksError) {
        console.error("[v0] Error creating tasks:", tasksError)
      } else {
        console.log("[v0] Created tasks:", tasks.length)
      }
    }

    const sops = [
      {
        title: "Standard Substrate Sterilization Protocol",
        category: "sterilization",
        version: "1.0",
        content: `# Standard Substrate Sterilization Protocol

## Purpose
To ensure complete sterilization of substrate materials before inoculation.

## Scope
Applies to all substrate preparation for cultivation batches.

## Procedure
1. Load substrate into autoclavable bags
2. Seal bags with filter patches
3. Place in autoclave/pressure cooker
4. Sterilize at 15 PSI for 2.5 hours
5. Allow to cool to room temperature (18-24 hours)
6. Verify sterility before inoculation

## Critical Control Points
- Temperature must reach and maintain 250°F (121°C)
- Pressure must maintain 15 PSI throughout cycle
- Cooling must occur in clean environment`,
      },
      {
        title: "Quality Control Grading Standards",
        category: "quality_control",
        version: "1.0",
        content: `# Quality Control Grading Standards

## Purpose
To establish consistent quality grading criteria for harvested mushrooms.

## Grading Criteria

### A+ Grade (Premium)
- Uniform cap size and color
- No visible defects or blemishes
- Optimal moisture content
- Intact veil (if applicable)

### A Grade (Standard)
- Minor variations in size/color acceptable
- No significant defects
- Good overall appearance

### B Grade (Secondary)
- Visible minor defects
- Size variations
- Suitable for processing

### C Grade (Reject)
- Significant defects
- Contamination signs
- Not suitable for sale`,
      },
      {
        title: "Environmental Monitoring and Control",
        category: "operations",
        version: "1.0",
        content: `# Environmental Monitoring and Control

## Purpose
Maintain optimal growing conditions for mushroom cultivation.

## Parameters
- Temperature: 65-75°F (18-24°C)
- Humidity: 85-95%
- CO2: <1000 ppm
- Fresh Air Exchange: 4-8 exchanges/hour

## Monitoring Schedule
- Continuous automated monitoring
- Manual verification every 4 hours
- Daily log review and analysis

## Corrective Actions
- Temperature out of range: Adjust HVAC settings
- Humidity too low: Increase misting frequency
- CO2 elevated: Increase FAE rate`,
      },
    ]

    const { error: sopsError } = await supabase.from("sops").insert(
      sops.map((sop) => ({
        user_id: userId,
        ...sop,
      })),
    )

    if (sopsError) {
      console.error("[v0] Error creating SOPs:", sopsError)
    } else {
      console.log("[v0] Created SOPs:", sops.length)
    }

    // Create default food safety plan
    const { error: fspError } = await supabase.from("food_safety_plans").insert([
      {
        user_id: userId,
        title: "Crowe Logic Mycology Food Safety Plan",
        version: "1.0",
        hazard_analysis:
          "This food safety plan identifies and controls potential hazards in mushroom cultivation and processing operations.",
        biological_hazards: `- Bacterial contamination (E. coli, Salmonella, Listeria)
- Mold contamination (non-target fungi)
- Pathogenic organisms in substrate or environment`,
        chemical_hazards: `- Cleaning chemical residues
- Pesticide contamination
- Heavy metals from substrate materials`,
        physical_hazards: `- Foreign objects (metal, plastic, wood fragments)
- Substrate particles in final product
- Packaging material contamination`,
        control_measures: `1. Strict sterilization protocols for all substrate materials
2. Environmental monitoring and control (temperature, humidity, air quality)
3. Personal hygiene requirements for all handlers
4. Regular equipment cleaning and sanitization
5. Supplier verification and material testing
6. Proper storage conditions (temperature, humidity control)`,
        critical_control_points: `1. Substrate Sterilization (CCP-1)
   - Critical Limit: 15 PSI, 250°F for 2.5 hours
   - Monitoring: Temperature and pressure logs
   
2. Environmental Control (CCP-2)
   - Critical Limit: Temperature 60-75°F, Humidity 80-95%, CO2 <1000ppm
   - Monitoring: Continuous sensor data logging
   
3. Harvest Handling (CCP-3)
   - Critical Limit: Clean hands/gloves, sanitized tools
   - Monitoring: Visual inspection and hygiene checklist`,
        monitoring_procedures: `- Daily environmental readings recorded in system
- Sterilization cycle logs maintained for each batch
- Quality control inspections at harvest
- Regular equipment calibration (monthly)`,
        corrective_actions: `- Contaminated batches immediately isolated and disposed
- Equipment failures trigger immediate maintenance
- Out-of-spec environmental conditions trigger alerts
- Failed sterilization cycles require re-processing`,
        verification_procedures: `- Weekly review of monitoring records
- Monthly internal audits
- Quarterly third-party testing (if applicable)
- Annual food safety plan review and update`,
        record_keeping: `All records maintained for minimum 2 years:
- Batch production records
- Environmental monitoring logs
- Quality control inspection reports
- Sterilization cycle logs
- Corrective action reports
- Training records`,
        status: "active",
      },
    ])

    if (fspError) {
      console.error("[v0] Error creating food safety plan:", fspError)
    } else {
      console.log("[v0] Created food safety plan")
    }

    return NextResponse.json({
      success: true,
      message: "Content initialized successfully",
      details: {
        departments: createdDepartments?.length || 0,
        tasks: 14,
        sops: 3,
        foodSafetyPlan: 1,
      },
    })
  } catch (error) {
    console.error("[v0] Error initializing content:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to initialize content",
      },
      { status: 500 },
    )
  }
}
