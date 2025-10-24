"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ImageIcon, Code, Loader2, Download } from "@/lib/icons"
import Image from "next/image"

export default function AIToolsPage() {
  const [imagePrompt, setImagePrompt] = useState("")
  const [generatedImages, setGeneratedImages] = useState<string[]>([])
  const [generatingImage, setGeneratingImage] = useState(false)

  const [code, setCode] = useState("")
  const [language, setLanguage] = useState("typescript")
  const [codeTask, setCodeTask] = useState("review")
  const [codeAnalysis, setCodeAnalysis] = useState("")
  const [analyzingCode, setAnalyzingCode] = useState(false)

  async function generateImage() {
    if (!imagePrompt.trim()) return

    setGeneratingImage(true)
    try {
      const response = await fetch("/api/ai/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: imagePrompt }),
      })

      const data = await response.json()
      if (data.images) {
        setGeneratedImages(data.images.map((img: any) => img.url))
      }
    } catch (error) {
      console.error("Image generation failed:", error)
    }
    setGeneratingImage(false)
  }

  async function analyzeCode() {
    if (!code.trim()) return

    setAnalyzingCode(true)
    setCodeAnalysis("")

    const response = await fetch("/api/ai/analyze-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, language, task: codeTask }),
    })

    const reader = response.body?.getReader()
    if (!reader) return

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const text = new TextDecoder().decode(value)
      setCodeAnalysis((prev) => prev + text)
    }

    setAnalyzingCode(false)
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-foreground tracking-tight">AI Tools</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Advanced AI capabilities: image generation, code analysis, and more
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Image Generation */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <ImageIcon className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold">Image Generation</h2>
          </div>

          <div className="space-y-4">
            <Textarea
              value={imagePrompt}
              onChange={(e) => setImagePrompt(e.target.value)}
              placeholder="Describe the image you want to generate..."
              rows={4}
            />

            <Button onClick={generateImage} disabled={generatingImage || !imagePrompt.trim()} className="w-full">
              {generatingImage ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                "Generate Image"
              )}
            </Button>

            {generatedImages.length > 0 && (
              <div className="space-y-3">
                {generatedImages.map((url, idx) => (
                  <div key={idx} className="relative aspect-video rounded-lg overflow-hidden border">
                    <Image src={url || "/placeholder.svg"} alt="Generated" fill className="object-cover" />
                    <a
                      href={url}
                      download
                      className="absolute top-2 right-2 p-2 bg-background/80 rounded-lg hover:bg-background"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Code Analysis */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Code className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold">Code Analysis</h2>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="typescript">TypeScript</SelectItem>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                  <SelectItem value="python">Python</SelectItem>
                  <SelectItem value="sql">SQL</SelectItem>
                  <SelectItem value="rust">Rust</SelectItem>
                </SelectContent>
              </Select>

              <Select value={codeTask} onValueChange={setCodeTask}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="review">Review</SelectItem>
                  <SelectItem value="explain">Explain</SelectItem>
                  <SelectItem value="optimize">Optimize</SelectItem>
                  <SelectItem value="debug">Debug</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code here..."
              rows={8}
              className="font-mono text-sm"
            />

            <Button onClick={analyzeCode} disabled={analyzingCode || !code.trim()} className="w-full">
              {analyzingCode ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Analyze Code"
              )}
            </Button>

            {codeAnalysis && (
              <div className="p-4 bg-muted/50 rounded-lg border">
                <h3 className="text-sm font-semibold mb-2">Analysis:</h3>
                <div className="text-sm text-foreground whitespace-pre-wrap">{codeAnalysis}</div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
