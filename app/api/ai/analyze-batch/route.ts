import { generateText } from "ai"
import { createClient } from "@/lib/supabase/server"

export const maxDuration = 30

export async function POST(req: Request) {
  const { batchId } = await req.json()
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  // Get batch data with all related information
  const { data: batch } = await supabase
    .from("cultivation_batches")
    .select(
      `
      *,
      strains(name, code, target_be_percent, cycle_time_days, temp_min_f, temp_max_f, humidity_min_percent, humidity_max_percent),
      quality_checks(*)
    `,
    )
    .eq("id", batchId)
    .single()

  if (!batch) {
    return new Response("Batch not found", { status: 404 })
  }

  // Get environmental data for this batch
  const { data: envData } = await supabase
    .from("environmental_readings")
    .select("*")
    .eq("grow_room_id", batch.grow_room_id)
    .gte("recorded_at", batch.inoculation_date)
    .order("recorded_at", { ascending: false })

  // Generate AI analysis
  const { text } = await generateText({
    model: "openai/gpt-4o",
    system: `You are an expert mycology consultant analyzing cultivation batch performance. Provide detailed insights on:
- Batch health and progress
- Environmental condition analysis
- Yield predictions
- Risk factors and recommendations
- Optimization opportunities`,
    prompt: `Analyze this cultivation batch:

Batch: ${batch.batch_number}
Strain: ${batch.strains?.name} (${batch.strains?.code})
Status: ${batch.status}
Inoculation Date: ${batch.inoculation_date}
Expected Harvest: ${batch.expected_harvest_date}
Substrate Weight: ${batch.substrate_weight_lbs} lbs
Target BE: ${batch.strains?.target_be_percent}%

Environmental Data Summary:
${envData
  ?.slice(0, 10)
  .map((r) => `- ${r.recorded_at}: ${r.temperature_f}°F, ${r.humidity_percent}% RH, ${r.co2_ppm || "N/A"} ppm CO2`)
  .join("\n")}

Quality Checks: ${batch.quality_checks?.length || 0} performed

Provide a comprehensive analysis with specific recommendations.`,
  })

  // Store the insight
  await supabase.from("ai_insights").insert({
    user_id: user.id,
    title: `Batch Analysis: ${batch.batch_number}`,
    description: text,
    category: "prediction",
    confidence: 0.85,
    impact: "high",
    source_data: { batch_id: batchId },
  })

  return new Response(JSON.stringify({ analysis: text }), {
    headers: { "Content-Type": "application/json" },
  })
}
