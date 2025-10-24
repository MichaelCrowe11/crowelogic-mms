import { streamText } from "ai"
import { createClient } from "@/lib/supabase/server"

export const maxDuration = 30

export async function POST(req: Request) {
  const { category, title, context } = await req.json()
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  // Generate SOP using AI
  const result = streamText({
    model: "openai/gpt-4o",
    system: `You are an expert mycology operations consultant specializing in creating Standard Operating Procedures (SOPs) for mushroom cultivation facilities.

Create a comprehensive, professional SOP that includes:
1. Purpose and Scope
2. Responsibilities
3. Required Materials/Equipment
4. Safety Precautions
5. Detailed Step-by-Step Procedures
6. Critical Control Points (CCPs)
7. Quality Checks
8. Documentation Requirements
9. Troubleshooting Guide

Format the output as structured JSON with these fields:
- title: string
- category: string
- description: string (brief overview)
- steps: array of objects with { stepNumber, title, description, duration, criticalControlPoint }
- materials: array of strings
- safetyNotes: array of strings
- qualityChecks: array of strings`,
    prompt: `Create a detailed SOP for: ${title}
Category: ${category}
Additional Context: ${context || "Standard mycology cultivation facility"}

Ensure the SOP follows food safety standards and industry best practices.`,
  })

  return result.toTextStreamResponse()
}
