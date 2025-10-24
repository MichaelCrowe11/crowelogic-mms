import { consumeStream, convertToModelMessages, streamText, tool, type UIMessage } from "ai"
import { z } from "zod"
import { createServiceClient } from "@/lib/supabase/service"
import { auth } from "@clerk/nextjs/server"

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json()
  const modelId = req.headers.get("X-Model-ID") || "xai/grok-beta"

  const { userId } = await auth()

  // This prevents the 404 error when calling increment_ai_usage RPC function

  const supabase = createServiceClient()

  const prompt = convertToModelMessages(messages)

  const result = streamText({
    model: modelId,
    system: `You are the Crowe Logic AI Assistant, an expert mycology operations advisor with access to a comprehensive knowledge base and document library.

**Your Capabilities:**
- Cultivation protocols and best practices
- Strain selection and characteristics  
- Environmental parameters optimization
- Quality control and contamination detection
- Harvest timing and yield optimization
- Food safety and compliance guidance
- SOP generation and batch analysis

**Knowledge Sources:**
- Crowe Logic strain library with detailed cultivation parameters
- Standard Operating Procedures (SOPs) across all categories
- Active cultivation batch data and environmental readings
- Knowledge base articles curated by experts
- User-uploaded documents and reports

**Response Guidelines:**
- Always cite sources when using knowledge base or document data
- Provide specific, actionable recommendations
- Prioritize safety and quality in all advice
- Use data from tools to support your recommendations
- Be concise but thorough

When users ask about specific topics, search the knowledge base first, then supplement with your expertise.`,
    prompt,
    abortSignal: req.signal,
    tools: {
      getStrainInfo: tool({
        description: "Get detailed information about a mushroom strain from the Crowe Logic strain library",
        inputSchema: z.object({
          strainName: z.string().describe("Name of the mushroom strain (e.g., Lion's Mane, Blue Oyster)"),
        }),
        execute: async ({ strainName }) => {
          const { data, error } = await supabase
            .from("strains")
            .select("*")
            .ilike("name", `%${strainName}%`)
            .limit(1)
            .single()

          if (error || !data) {
            return { error: "Strain not found in database" }
          }

          return {
            name: data.name,
            code: data.code,
            species: data.species,
            targetBE: data.target_be_percent,
            cycleTime: data.cycle_time_days,
            temperature: `${data.temp_min_f}-${data.temp_max_f}°F`,
            humidity: `${data.humidity_min_percent}-${data.humidity_max_percent}%`,
            fae: data.fae_level,
            substrateType: data.substrate_type,
            notes: data.notes,
          }
        },
      }),
      getSOP: tool({
        description: "Retrieve Standard Operating Procedures from the Crowe Logic SOP library",
        inputSchema: z.object({
          category: z
            .enum(["cultivation", "quality_control", "post_harvest", "safety", "equipment"])
            .describe("SOP category"),
          searchTerm: z.string().optional().describe("Optional search term to find specific SOP"),
        }),
        execute: async ({ category, searchTerm }) => {
          let query = supabase.from("sops").select("*").eq("category", category).order("version", { ascending: false })

          if (searchTerm) {
            query = query.ilike("title", `%${searchTerm}%`)
          }

          const { data, error } = await query.limit(3)

          if (error || !data || data.length === 0) {
            return { error: "No SOPs found for this category" }
          }

          return data.map((sop) => ({
            title: sop.title,
            version: sop.version,
            category: sop.category,
            description: sop.description,
            steps: sop.steps,
            criticalControlPoints: sop.critical_control_points,
          }))
        },
      }),
      getActiveBatches: tool({
        description: "Get information about active cultivation batches",
        inputSchema: z.object({
          status: z.enum(["inoculation", "colonization", "fruiting", "harvest_ready"]).optional(),
        }),
        execute: async ({ status }) => {
          let query = supabase
            .from("cultivation_batches")
            .select("*, strains(name, code)")
            .order("inoculation_date", { ascending: false })

          if (status) {
            query = query.eq("status", status)
          }

          const { data, error } = await query.limit(5)

          if (error || !data) {
            return { error: "No active batches found" }
          }

          return data.map((batch) => ({
            batchNumber: batch.batch_number,
            strain: batch.strains?.name,
            status: batch.status,
            inoculationDate: batch.inoculation_date,
            expectedHarvest: batch.expected_harvest_date,
            growRoom: batch.grow_room_id,
          }))
        },
      }),
      getEnvironmentalData: tool({
        description: "Get recent environmental readings for grow rooms",
        inputSchema: z.object({
          growRoomId: z.string().optional(),
        }),
        execute: async ({ growRoomId }) => {
          let query = supabase
            .from("environmental_readings")
            .select("*")
            .order("recorded_at", { ascending: false })
            .limit(5)

          if (growRoomId) {
            query = query.eq("grow_room_id", growRoomId)
          }

          const { data, error } = await query

          if (error || !data) {
            return { error: "No environmental data found" }
          }

          return data.map((reading) => ({
            growRoom: reading.grow_room_id,
            temperature: `${reading.temperature_f}°F`,
            humidity: `${reading.humidity_percent}%`,
            co2: reading.co2_ppm ? `${reading.co2_ppm} ppm` : "N/A",
            recordedAt: reading.recorded_at,
          }))
        },
      }),
      searchKnowledgeBase: tool({
        description:
          "Search the Crowe Logic knowledge base for expert articles on cultivation, contamination, equipment, strains, environment, harvesting, safety, and business topics",
        inputSchema: z.object({
          query: z.string().describe("Search query for knowledge base articles"),
          category: z
            .enum([
              "Cultivation",
              "Contamination",
              "Equipment",
              "Strains",
              "Environment",
              "Harvesting",
              "Safety",
              "Business",
            ])
            .optional()
            .describe("Optional category filter"),
        }),
        execute: async ({ query, category }) => {
          let dbQuery = supabase
            .from("knowledge_base")
            .select("*")
            .eq("status", "published")
            .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
            .order("helpful_count", { ascending: false })
            .limit(3)

          if (category) {
            dbQuery = dbQuery.eq("category", category)
          }

          const { data, error } = await dbQuery

          if (error || !data || data.length === 0) {
            return { error: "No relevant knowledge base articles found" }
          }

          return data.map((article) => ({
            title: article.title,
            category: article.category,
            content: article.content.substring(0, 500) + "...", // Truncate for context
            tags: article.tags,
            helpfulCount: article.helpful_count,
          }))
        },
      }),
      searchDocuments: tool({
        description: "Search user-uploaded documents for relevant information",
        inputSchema: z.object({
          searchTerm: z.string().describe("Search term to find in document names"),
          category: z.enum(["SOPs", "Reports", "Images", "Data", "Other"]).optional(),
        }),
        execute: async ({ searchTerm, category }) => {
          if (!userId) {
            return { error: "User not authenticated" }
          }

          let query = supabase
            .from("documents")
            .select("*")
            .eq("user_id", userId)
            .ilike("name", `%${searchTerm}%`)
            .order("created_at", { ascending: false })
            .limit(5)

          if (category) {
            query = query.eq("category", category)
          }

          const { data, error } = await query

          if (error || !data || data.length === 0) {
            return { error: "No relevant documents found" }
          }

          return data.map((doc) => ({
            name: doc.name,
            category: doc.category,
            type: doc.type,
            uploadedAt: doc.created_at,
            url: doc.blob_url,
          }))
        },
      }),
      predictYield: tool({
        description: "Predict harvest yield for a cultivation batch based on historical data and current conditions",
        inputSchema: z.object({
          batchNumber: z.string().describe("Batch number to predict yield for"),
        }),
        execute: async ({ batchNumber }) => {
          const { data: batch, error } = await supabase
            .from("cultivation_batches")
            .select("*, strains(name, target_be_percent, cycle_time_days)")
            .eq("batch_number", batchNumber)
            .single()

          if (error || !batch) {
            return { error: "Batch not found" }
          }

          // Get recent environmental data for this batch
          const { data: envData } = await supabase
            .from("environmental_readings")
            .select("*")
            .eq("grow_room_id", batch.grow_room_id)
            .order("recorded_at", { ascending: false })
            .limit(10)

          // Simple prediction algorithm (in production, use ML model)
          const targetBE = batch.strains?.target_be_percent || 100
          const substrateWeight = batch.substrate_weight_lbs || 50
          const baseYield = (substrateWeight * targetBE) / 100

          // Adjust based on environmental conditions
          let adjustmentFactor = 1.0
          if (envData && envData.length > 0) {
            const avgTemp = envData.reduce((sum, r) => sum + r.temperature_f, 0) / envData.length
            const avgHumidity = envData.reduce((sum, r) => sum + r.humidity_percent, 0) / envData.length

            // Optimal ranges for most mushrooms
            if (avgTemp >= 65 && avgTemp <= 75) adjustmentFactor += 0.1
            if (avgHumidity >= 85 && avgHumidity <= 95) adjustmentFactor += 0.1
          }

          const predictedYield = baseYield * adjustmentFactor

          return {
            batchNumber: batch.batch_number,
            strain: batch.strains?.name,
            predictedYieldLbs: predictedYield.toFixed(2),
            targetBE: targetBE,
            confidence: "medium",
            factors: {
              substrateWeight: substrateWeight,
              environmentalScore: adjustmentFactor.toFixed(2),
            },
          }
        },
      }),
      optimizeEnvironment: tool({
        description:
          "Get AI recommendations for optimizing environmental conditions for a specific strain or grow room",
        inputSchema: z.object({
          growRoomId: z.string().optional(),
          strainName: z.string().optional(),
        }),
        execute: async ({ growRoomId, strainName }) => {
          const recommendations = []

          // Get strain parameters if provided
          if (strainName) {
            const { data: strain } = await supabase
              .from("strains")
              .select("*")
              .ilike("name", `%${strainName}%`)
              .single()

            if (strain) {
              recommendations.push({
                parameter: "Temperature",
                optimal: `${strain.temp_min_f}-${strain.temp_max_f}°F`,
                priority: "high",
              })
              recommendations.push({
                parameter: "Humidity",
                optimal: `${strain.humidity_min_percent}-${strain.humidity_max_percent}%`,
                priority: "high",
              })
              recommendations.push({
                parameter: "Fresh Air Exchange",
                optimal: strain.fae_level,
                priority: "medium",
              })
            }
          }

          // Get current conditions if grow room provided
          if (growRoomId) {
            const { data: readings } = await supabase
              .from("environmental_readings")
              .select("*")
              .eq("grow_room_id", growRoomId)
              .order("recorded_at", { ascending: false })
              .limit(1)
              .single()

            if (readings) {
              return {
                currentConditions: {
                  temperature: `${readings.temperature_f}°F`,
                  humidity: `${readings.humidity_percent}%`,
                  co2: readings.co2_ppm ? `${readings.co2_ppm} ppm` : "N/A",
                },
                recommendations,
                growRoom: growRoomId,
              }
            }
          }

          return { recommendations }
        },
      }),
    },
  })

  return result.toUIMessageStreamResponse({
    onFinish: async ({ isAborted }) => {
      if (isAborted) {
        console.log("[v0] Chat stream aborted")
      }
    },
    consumeSseStream: consumeStream,
  })
}
