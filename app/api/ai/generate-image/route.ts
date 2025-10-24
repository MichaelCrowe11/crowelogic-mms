import * as fal from "@fal-ai/serverless-client"
import { auth } from "@clerk/nextjs/server"

fal.config({
  credentials: process.env.FAL_KEY,
})

export const maxDuration = 60

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) {
    return new Response("Unauthorized", { status: 401 })
  }

  const { prompt, model = "fal-ai/flux/schnell", aspectRatio = "16:9" } = await req.json()

  try {
    const result: any = await fal.subscribe(model, {
      input: {
        prompt,
        image_size: aspectRatio,
        num_inference_steps: 4,
        num_images: 1,
      },
      logs: true,
      onQueueUpdate: (update) => {
        console.log("[v0] Image generation queue update:", update.status)
      },
    })

    return Response.json({
      images: result.images,
      prompt: result.prompt,
      seed: result.seed,
    })
  } catch (error: any) {
    console.error("[v0] Image generation error:", error)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
