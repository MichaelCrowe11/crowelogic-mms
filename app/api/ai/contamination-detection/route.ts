import { streamText } from "ai"
import { createClient } from "@/lib/supabase/server"

export const maxDuration = 30

export async function POST(req: Request) {
  const { batchId, imageUrl, symptoms } = await req.json()
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  // Get batch details
  const { data: batch } = await supabase
    .from("cultivation_batches")
    .select("*, strains(name, species)")
    .eq("id", batchId)
    .single()

  // Get environmental history
  const { data: envReadings } = await supabase
    .from("environmental_readings")
    .select("*")
    .eq("grow_room_id", batch?.grow_room_id)
    .order("recorded_at", { ascending: false })
    .limit(10)

  const prompt = `Analyze potential contamination in mushroom cultivation batch:

Strain: ${batch?.strains?.name} (${batch?.strains?.species})
Status: ${batch?.status}
Days since inoculation: ${batch?.inoculation_date ? Math.floor((Date.now() - new Date(batch.inoculation_date).getTime()) / (1000 * 60 * 60 * 24)) : "unknown"}

Reported Symptoms: ${symptoms}

Recent Environmental Conditions:
${envReadings?.map((r) => `- Temp: ${r.temperature_f}°F, Humidity: ${r.humidity_percent}%, CO2: ${r.co2_ppm}ppm`).join("\n")}

${imageUrl ? `Visual inspection image: ${imageUrl}` : "No image provided"}

Provide:
1. Contamination likelihood (0-100%)
2. Most probable contaminant type (bacterial, mold, yeast, etc.)
3. Root cause analysis
4. Immediate action steps
5. Prevention recommendations

Be specific and actionable.`

  const result = streamText({
    model: "xai/grok-2-vision",
    prompt,
    temperature: 0.3, // Lower temperature for more consistent analysis
  })

  // Store insight
  const stream = result.toTextStreamResponse()
  const reader = stream.body?.getReader()
  let fullText = ""

  if (reader) {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      fullText += new TextDecoder().decode(value)
    }

    // Extract confidence from response (simplified)
    const confidenceMatch = fullText.match(/(\d+)%/)
    const confidence = confidenceMatch ? Number.parseInt(confidenceMatch[1]) / 100 : 0.5

    await supabase.from("ai_insights").insert({
      user_id: user.id,
      title: `Contamination Analysis: ${batch?.batch_number}`,
      description: fullText.substring(0, 200),
      category: "alert",
      confidence,
      impact: confidence > 0.7 ? "high" : confidence > 0.4 ? "medium" : "low",
      source_data: { batchId, symptoms, imageUrl },
    })
  }

  return result.toTextStreamResponse()
}
