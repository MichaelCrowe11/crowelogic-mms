import { streamText } from "ai"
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

  // Get current batch
  const { data: batch } = await supabase.from("cultivation_batches").select("*, strains(*)").eq("id", batchId).single()

  // Get historical data for same strain
  const { data: historicalBatches } = await supabase
    .from("cultivation_batches")
    .select("*, harvest_logs(*)")
    .eq("strain_id", batch?.strain_id)
    .eq("status", "harvested")
    .limit(10)

  // Get current environmental conditions
  const { data: currentEnv } = await supabase
    .from("environmental_readings")
    .select("*")
    .eq("grow_room_id", batch?.grow_room_id)
    .order("recorded_at", { ascending: false })
    .limit(20)

  const historicalYields = historicalBatches
    ?.map((b) => {
      const totalYield = b.harvest_logs?.reduce((sum: number, h: any) => sum + (h.fresh_weight_lbs || 0), 0)
      return {
        substrate_weight: b.substrate_weight_lbs,
        yield: totalYield,
        be_percent: totalYield && b.substrate_weight_lbs ? (totalYield / b.substrate_weight_lbs) * 100 : null,
      }
    })
    .filter((y) => y.yield && y.be_percent)

  const avgBE = historicalYields?.reduce((sum, y) => sum + (y.be_percent || 0), 0) / (historicalYields?.length || 1)

  const prompt = `Predict yield for mushroom cultivation batch:

Current Batch:
- Strain: ${batch?.strains?.name} (Target BE: ${batch?.strains?.target_be_percent}%)
- Substrate: ${batch?.substrate_weight_lbs} lbs ${batch?.substrate_type}
- Days in cultivation: ${batch?.inoculation_date ? Math.floor((Date.now() - new Date(batch.inoculation_date).getTime()) / (1000 * 60 * 60 * 24)) : "unknown"}
- Status: ${batch?.status}

Historical Performance (same strain):
- Average BE: ${avgBE?.toFixed(1)}%
- Sample size: ${historicalYields?.length || 0} batches
${historicalYields
  ?.slice(0, 5)
  .map(
    (y) => `- ${y.substrate_weight} lbs substrate → ${y.yield?.toFixed(1)} lbs yield (${y.be_percent?.toFixed(1)}% BE)`,
  )
  .join("\n")}

Current Environmental Conditions:
- Avg Temp: ${(currentEnv?.reduce((sum, r) => sum + (r.temperature_f || 0), 0) / (currentEnv?.length || 1)).toFixed(1)}°F
- Avg Humidity: ${(currentEnv?.reduce((sum, r) => sum + (r.humidity_percent || 0), 0) / (currentEnv?.length || 1)).toFixed(1)}%
- Avg CO2: ${(currentEnv?.reduce((sum, r) => sum + (r.co2_ppm || 0), 0) / (currentEnv?.length || 1)).toFixed(0)} ppm

Provide:
1. Predicted total yield (lbs) with confidence interval
2. Expected Biological Efficiency (BE%)
3. Predicted flush breakdown (1st, 2nd, 3rd flush yields)
4. Key factors affecting prediction
5. Optimization recommendations to maximize yield

Use historical data and current conditions for accurate prediction.`

  const result = streamText({
    model: "anthropic/claude-3.5-sonnet",
    prompt,
    temperature: 0.2,
  })

  // Store prediction insight
  const stream = result.toTextStreamResponse()
  const reader = stream.body?.getReader()
  let fullText = ""

  if (reader) {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      fullText += new TextDecoder().decode(value)
    }

    await supabase.from("ai_insights").insert({
      user_id: user.id,
      title: `Yield Prediction: ${batch?.batch_number}`,
      description: fullText.substring(0, 200),
      category: "prediction",
      confidence: historicalYields && historicalYields.length > 3 ? 0.8 : 0.5,
      impact: "high",
      source_data: { batchId, historicalCount: historicalYields?.length },
    })
  }

  return result.toTextStreamResponse()
}
