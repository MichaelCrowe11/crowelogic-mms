"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Upload, File, Trash2, Download, Search, FolderOpen } from "@/lib/icons"
import { Input } from "@/components/ui/input"
import { put } from "@vercel/blob"

interface Document {
  id: string
  name: string
  type: string
  category: string
  size: number
  blob_url: string
  created_at: string
}

const CATEGORIES = ["SOPs", "Reports", "Images", "Data", "Other"]

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const supabase = createClient()

  useEffect(() => {
    loadDocuments()
  }, [selectedCategory])

  async function loadDocuments() {
    setLoading(true)
    let query = supabase.from("documents").select("*").order("created_at", { ascending: false })

    if (selectedCategory !== "all") {
      query = query.eq("category", selectedCategory)
    }

    const { data } = await query
    if (data) setDocuments(data)
    setLoading(false)
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const blob = await put(file.name, file, { access: "public" })

      const {
        data: { user },
      } = await supabase.auth.getUser()

      await supabase.from("documents").insert([
        {
          name: file.name,
          type: file.type,
          category: "Other",
          size: file.size,
          blob_url: blob.url,
          uploaded_by: user?.id,
        },
      ])

      loadDocuments()
    } catch (error) {
      console.error("Upload failed:", error)
    }
    setUploading(false)
  }

  async function handleDelete(id: string) {
    if (confirm("Delete this document?")) {
      await supabase.from("documents").delete().eq("id", id)
      loadDocuments()
    }
  }

  const filteredDocs = documents.filter((doc) => doc.name.toLowerCase().includes(searchTerm.toLowerCase()))

  function formatFileSize(bytes: number) {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-foreground tracking-tight">Document Manager</h1>
          <p className="text-sm text-muted-foreground mt-1">Upload and manage files for your operations</p>
        </div>
        <label>
          <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
          <Button as="span" className="gap-2 cursor-pointer" disabled={uploading}>
            <Upload className="w-4 h-4" />
            {uploading ? "Uploading..." : "Upload File"}
          </Button>
        </label>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search documents..."
            className="pl-10"
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant={selectedCategory === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory("all")}
          >
            All
          </Button>
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map((doc) => (
          <Card key={doc.id} className="p-5 hover:shadow-md transition-all duration-180">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <File className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground truncate">{doc.name}</h3>
                <p className="text-xs text-muted-foreground">{formatFileSize(doc.size)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <Badge variant="secondary" className="text-xs">
                {doc.category}
              </Badge>
              <span className="text-xs text-muted-foreground">{new Date(doc.created_at).toLocaleDateString()}</span>
            </div>

            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="flex-1 gap-1.5 bg-transparent"
                onClick={() => window.open(doc.blob_url, "_blank")}
              >
                <Download className="w-3 h-3" />
                Download
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleDelete(doc.id)} className="gap-1.5">
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {filteredDocs.length === 0 && !loading && (
        <Card className="p-12 text-center">
          <FolderOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-base font-semibold text-foreground mb-2">No documents found</h3>
          <p className="text-sm text-muted-foreground">Upload your first document to get started.</p>
        </Card>
      )}
    </div>
  )
}
