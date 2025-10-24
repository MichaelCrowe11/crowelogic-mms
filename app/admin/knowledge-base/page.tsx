"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Edit, Trash2, Eye, BookOpen, Filter } from "@/lib/icons"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface KnowledgeArticle {
  id: string
  title: string
  content: string
  category: string
  status: string
  view_count: number
  helpful_count: number
  tags: string[]
  created_at: string
  author: string
}

const CATEGORIES = [
  "Cultivation",
  "Contamination",
  "Equipment",
  "Strains",
  "Environment",
  "Harvesting",
  "Safety",
  "Business",
]

export default function KnowledgeBasePage() {
  const [articles, setArticles] = useState<KnowledgeArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [isCreating, setIsCreating] = useState(false)
  const [editingArticle, setEditingArticle] = useState<KnowledgeArticle | null>(null)

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "Cultivation",
    tags: "",
    status: "published",
  })

  const supabase = createClient()

  useEffect(() => {
    loadArticles()
  }, [selectedCategory])

  async function loadArticles() {
    setLoading(true)
    let query = supabase.from("knowledge_base").select("*").order("created_at", { ascending: false })

    if (selectedCategory !== "all") {
      query = query.eq("category", selectedCategory)
    }

    const { data } = await query
    if (data) setArticles(data)
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const articleData = {
      ...formData,
      tags: formData.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      author: "Admin",
    }

    if (editingArticle) {
      await supabase.from("knowledge_base").update(articleData).eq("id", editingArticle.id)
    } else {
      await supabase.from("knowledge_base").insert([articleData])
    }

    setFormData({ title: "", content: "", category: "Cultivation", tags: "", status: "published" })
    setIsCreating(false)
    setEditingArticle(null)
    loadArticles()
  }

  async function handleDelete(id: string) {
    if (confirm("Delete this article?")) {
      await supabase.from("knowledge_base").delete().eq("id", id)
      loadArticles()
    }
  }

  function handleEdit(article: KnowledgeArticle) {
    setEditingArticle(article)
    setFormData({
      title: article.title,
      content: article.content,
      category: article.category,
      tags: article.tags.join(", "),
      status: article.status,
    })
    setIsCreating(true)
  }

  const filteredArticles = articles.filter(
    (article) =>
      article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.content.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-foreground tracking-tight">Knowledge Base</h1>
          <p className="text-sm text-muted-foreground mt-1">Curate expert knowledge for AI-enhanced responses</p>
        </div>
        <Button onClick={() => setIsCreating(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          New Article
        </Button>
      </div>

      {isCreating && (
        <Card className="p-6 mb-8 border-primary/20">
          <h2 className="text-lg font-semibold mb-4">{editingArticle ? "Edit Article" : "Create New Article"}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Title</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Article title..."
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Category</label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">Status</label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Content</label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Article content..."
                rows={8}
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Tags (comma-separated)</label>
              <Input
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="cultivation, best-practices, advanced"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit">{editingArticle ? "Update" : "Create"} Article</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsCreating(false)
                  setEditingArticle(null)
                  setFormData({ title: "", content: "", category: "Cultivation", tags: "", status: "published" })
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search articles..."
            className="pl-10"
          />
        </div>

        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredArticles.map((article) => (
          <Card key={article.id} className="p-5 hover:shadow-md transition-all duration-180">
            <div className="flex items-start justify-between mb-3">
              <Badge variant="secondary" className="text-xs">
                {article.category}
              </Badge>
              <Badge variant={article.status === "published" ? "default" : "outline"} className="text-xs">
                {article.status}
              </Badge>
            </div>

            <h3 className="font-semibold text-foreground mb-2 line-clamp-2">{article.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{article.content}</p>

            <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {article.view_count || 0}
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="w-3 h-3" />
                {article.helpful_count || 0} helpful
              </span>
            </div>

            <div className="flex gap-2 pt-3 border-t border-border">
              <Button size="sm" variant="outline" onClick={() => handleEdit(article)} className="flex-1 gap-1.5">
                <Edit className="w-3 h-3" />
                Edit
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleDelete(article.id)} className="gap-1.5">
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {filteredArticles.length === 0 && !loading && (
        <Card className="p-12 text-center">
          <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-base font-semibold text-foreground mb-2">No articles found</h3>
          <p className="text-sm text-muted-foreground">Create your first knowledge base article to get started.</p>
        </Card>
      )}
    </div>
  )
}
