import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Sparkles } from "lucide-react"

interface AIAssistantProps {
  messages: { role: "assistant" | "user"; content: string }[]
  chatOpen: boolean
  onAnalyze: () => void
  onSendMessage: (msg: string) => void
}

export function AIAssistant({ messages, chatOpen, onAnalyze, onSendMessage }: AIAssistantProps) {
  const [draft, setDraft] = useState("")

  function handleSend() {
    const msg = draft.trim()
    if (!msg) return
    onSendMessage(msg)
    setDraft("")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>AI Assistant</span>
          <Button size="sm" variant="secondary" onClick={onAnalyze} className="gap-1">
            <Sparkles className="w-4 h-4" />
            Analyze
          </Button>
        </CardTitle>
      </CardHeader>
      {chatOpen && (
        <CardContent className="space-y-3">
          <div className="h-64 overflow-auto border rounded-lg p-3 bg-neutral-50 space-y-2">
            {messages.map((m, i) => (
              <div key={i} className={`text-sm ${m.role === "assistant" ? "text-gray-900" : "text-teal-700"}`}>
                <span className="font-semibold">{m.role === "assistant" ? "Assistant" : "You"}:</span> {m.content}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Ask about airflow, capacity, safety…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  handleSend()
                }
              }}
            />
            <Button onClick={handleSend}>Send</Button>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
