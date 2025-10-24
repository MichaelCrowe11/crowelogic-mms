import { streamText } from "ai"
import { auth } from "@clerk/nextjs/server"

export const maxDuration = 30

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) {
    return new Response("Unauthorized", { status: 401 })
  }

  const { code, language, task = "review" } = await req.json()

  const systemPrompts = {
    review: `You are an expert code reviewer. Analyze the code for:
- Bugs and potential issues
- Performance optimizations
- Security vulnerabilities
- Best practices violations
- Code quality improvements

Provide specific, actionable feedback.`,
    explain: `You are an expert programmer. Explain this code in detail:
- What it does
- How it works
- Key concepts used
- Potential use cases

Make it clear and educational.`,
    optimize: `You are a performance optimization expert. Analyze this code and:
- Identify performance bottlenecks
- Suggest optimizations
- Provide refactored code examples
- Explain the improvements`,
    debug: `You are a debugging expert. Help identify and fix issues in this code:
- Find bugs and errors
- Explain why they occur
- Provide corrected code
- Suggest testing strategies`,
  }

  const result = streamText({
    model: "anthropic/claude-3.5-sonnet",
    system: systemPrompts[task as keyof typeof systemPrompts] || systemPrompts.review,
    prompt: `Language: ${language}\n\nCode:\n\`\`\`${language}\n${code}\n\`\`\``,
    temperature: 0.3,
  })

  return result.toTextStreamResponse()
}
