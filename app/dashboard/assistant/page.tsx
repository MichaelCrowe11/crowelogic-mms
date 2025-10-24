"use client"

import type React from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Send, Loader2, Sparkles, ChevronDown, AlertCircle } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"
import { useState, useEffect, useRef } from "react"
import { useUser } from "@clerk/nextjs"
import { AI_MODELS, getUsageLimits, canUseModel, type SubscriptionTier } from "@/lib/ai-limits"
import Link from "next/link"

export default function AssistantPage() {
  const [input, setInput] = useState("")
  const [selectedModel, setSelectedModel] = useState("xai/grok-beta")
  const [userTier, setUserTier] = useState<SubscriptionTier>("free")
  const [usageCount, setUsageCount] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  const { user, isLoaded } = useUser()

  const limits = getUsageLimits(userTier)
  const usagePercent = limits.dailyQueries === -1 ? 0 : (usageCount / limits.dailyQueries) * 100

  useEffect(() => {
    if (isLoaded && user) {
      const tier = user.publicMetadata?.subscriptionTier as SubscriptionTier
      if (tier) {
        setUserTier(tier)
      }
    }
  }, [isLoaded, user])

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      headers: {
        "X-Model-ID": selectedModel,
      },
    }),
  })

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || status === "in_progress") return

    if (limits.dailyQueries !== -1 && usageCount >= limits.dailyQueries) {
      alert(`Daily limit reached (${limits.dailyQueries} queries). Upgrade to continue.`)
      return
    }

    if (!canUseModel(selectedModel, userTier)) {
      alert("This model requires a higher subscription tier.")
      return
    }

    sendMessage({ text: input })
    setInput("")
    setUsageCount((prev) => prev + 1)
  }

  const availableModels = AI_MODELS.filter((model) => canUseModel(model.id, userTier))
  const selectedModelInfo = AI_MODELS.find((m) => m.id === selectedModel)

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-background">
      <div className="flex items-center gap-4 px-6 py-4 border-b border-border backdrop-blur-xl bg-background/80">
        <div className="relative w-10 h-10 rounded-full overflow-hidden ring-1 ring-primary/20 shadow-sm">
          <Image src="/images/crowe-logic-logo.png" alt="Crowe Logic AI" fill className="object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-semibold text-foreground tracking-tight">Crowe Logic AI</h1>
          <p className="text-xs text-muted-foreground">Expert mycology advisor</p>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2 text-xs font-medium bg-transparent">
              {selectedModelInfo?.name || "Select Model"}
              <ChevronDown className="w-3 h-3 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel className="text-xs">Available Models</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {availableModels.map((model) => (
              <DropdownMenuItem
                key={model.id}
                onClick={() => setSelectedModel(model.id)}
                className="flex flex-col items-start gap-1 py-2"
              >
                <div className="flex items-center gap-2 w-full">
                  <span className="text-sm font-medium">{model.name}</span>
                  {model.id === selectedModel && (
                    <Badge variant="secondary" className="ml-auto text-xs">
                      Active
                    </Badge>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <span className="text-xs text-muted-foreground">{model.provider}</span>
                  {model.tags.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs px-1.5 py-0">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Sparkles className="w-5 h-5 text-primary" />
      </div>

      {limits.dailyQueries !== -1 && usagePercent >= 80 && (
        <div className="px-6 py-2.5 bg-warning/10 border-b border-warning/20 flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 text-warning" />
          <span className="text-xs text-warning-foreground">
            {usageCount}/{limits.dailyQueries} queries used.{" "}
            <Link href="/pricing" className="underline font-medium hover:text-warning">
              Upgrade
            </Link>
          </span>
        </div>
      )}

      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="py-8 space-y-6 max-w-3xl mx-auto px-6">
          {messages.length === 0 && (
            <div className="text-center py-16 animate-in fade-in duration-500">
              <div className="relative w-16 h-16 mx-auto mb-6 rounded-full overflow-hidden ring-1 ring-primary/20 shadow-lg">
                <Image src="/images/crowe-logic-logo.png" alt="Crowe Logic AI" fill className="object-cover" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2 tracking-tight">Welcome to Crowe Logic AI</h2>
              <p className="text-sm text-muted-foreground mb-8 max-w-md mx-auto leading-relaxed">
                Expert guidance for cultivation protocols, strain selection, environmental optimization, and
                troubleshooting.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-w-2xl mx-auto">
                {[
                  "Optimal conditions for Lion's Mane?",
                  "Show active cultivation batches",
                  "Quality control SOP?",
                  "Troubleshoot low yields",
                ].map((suggestion, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(suggestion)}
                    className="px-4 py-3 text-xs text-left text-muted-foreground bg-muted/50 rounded-xl hover:bg-muted hover:text-foreground transition-all duration-180 border border-transparent hover:border-border"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, idx) => (
            <div
              key={message.id}
              className={`flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300 ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              {message.role === "assistant" && (
                <div className="relative w-7 h-7 rounded-full overflow-hidden ring-1 ring-primary/20 flex-shrink-0 mt-1">
                  <Image src="/images/crowe-logic-logo.png" alt="AI" fill className="object-cover" />
                </div>
              )}

              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/50 text-foreground border border-border/50"
                }`}
              >
                {message.parts.map((part, index) => {
                  if (part.type === "text") {
                    return (
                      <div key={index} className="text-sm leading-relaxed whitespace-pre-wrap">
                        {part.text}
                      </div>
                    )
                  }

                  if (part.type.startsWith("tool-")) {
                    const toolName = part.type.replace("tool-", "")
                    if (part.state === "input-available") {
                      return (
                        <div
                          key={index}
                          className="text-xs text-muted-foreground italic mb-1.5 flex items-center gap-1.5"
                        >
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Checking {toolName}...
                        </div>
                      )
                    }
                  }

                  return null
                })}
              </div>

              {message.role === "user" && (
                <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-1 text-xs font-medium text-muted-foreground">
                  You
                </div>
              )}
            </div>
          ))}

          {status === "in_progress" && (
            <div className="flex gap-3 animate-in fade-in duration-200">
              <div className="relative w-7 h-7 rounded-full overflow-hidden ring-1 ring-primary/20 flex-shrink-0 mt-1">
                <Image src="/images/crowe-logic-logo.png" alt="AI" fill className="object-cover" />
                <div className="absolute inset-0 bg-primary/10 animate-pulse" />
              </div>
              <div className="bg-muted/50 rounded-2xl px-4 py-2.5 border border-border/50">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                  <span className="text-xs text-muted-foreground">Thinking...</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="border-t border-border backdrop-blur-xl bg-background/80 px-6 py-4">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about cultivation, strains, SOPs..."
              disabled={status === "in_progress" || (limits.dailyQueries !== -1 && usageCount >= limits.dailyQueries)}
              className="flex-1 bg-muted/50 border-border/50 focus:border-primary focus:ring-1 focus:ring-primary/20 text-sm"
            />
            <Button
              type="submit"
              disabled={
                !input.trim() ||
                status === "in_progress" ||
                (limits.dailyQueries !== -1 && usageCount >= limits.dailyQueries)
              }
              className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
              size="sm"
            >
              {status === "in_progress" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
