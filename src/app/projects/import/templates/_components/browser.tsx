"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@elyrax/ui/card"
import { Button } from "@elyrax/ui/button"
import { Input } from "@elyrax/ui/input"
import { Badge } from "@elyrax/ui/badge"
import { Icons } from "@elyrax/ui/icons"
import { useTemplates } from "../_context/context"
import templatesData from "@/data/templates.json"

interface Template {
  id: string
  name: string
  description: string
  category: string
  imageUrl: string
  githubUrl: string
  tags: string[]
  difficulty: string
}

export const TemplatesBrowser = () => {
  const {
    selectedTemplate,
    setSelectedTemplate,
    isImporting,
    importTemplate,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
  } = useTemplates()

  const [templates, setTemplates] = useState<Template[]>([])
  const [categories, setCategories] = useState<string[]>([])

  useEffect(() => {
    setTemplates(templatesData.templates)
    setCategories(["All", ...templatesData.categories])
  }, [])

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesCategory = selectedCategory === "All" || template.category === selectedCategory

    return matchesSearch && matchesCategory
  })

  const handleImport = async (template: Template) => {
    await importTemplate(template)
  }

  return (
    <div className="w-full h-full flex flex-col bg-background/80 backdrop-blur-xl rounded-lg border border-foreground-tertiary/50">
      {/* Header */}
      <div className="p-6 border-b border-foreground-tertiary/50">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-semibold">Prebuilt Templates</h1>
            <p className="text-foreground-secondary">Choose from our curated collection of project templates</p>
          </div>
          <Button variant="outline" onClick={() => window.history.back()}>
            <Icons.ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-foreground-tertiary/50 rounded-md bg-background"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="flex-1 overflow-auto p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <Card
              key={template.id}
              className="cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
              onClick={() => setSelectedTemplate(template)}
            >
              <CardHeader className="p-0">
                <div className="aspect-video w-full bg-muted rounded-t-lg overflow-hidden">
                  <img
                    src={template.imageUrl || "/placeholder.svg"}
                    alt={template.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <Badge variant="secondary" className="text-xs">
                    {template.difficulty}
                  </Badge>
                </div>
                <CardDescription className="text-sm mb-3">{template.description}</CardDescription>
                <div className="flex flex-wrap gap-1 mb-3">
                  {template.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <Button
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleImport(template)
                  }}
                  disabled={isImporting}
                >
                  {isImporting ? (
                    <>
                      <img
                      src="/assets/loader-icon.svg"
                      alt="Loading"
                      className="w-4 h-4 mr-2 animate-spin"
                      />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Icons.Download className="w-4 h-4 mr-2" />
                      Use Template
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredTemplates.length === 0 && (
            <div className="text-center py-12">
            <img
              src="/assets/search-icon.svg"
              alt="Search"
              className="w-12 h-12 mx-auto text-muted-foreground mb-4"
            />
            <h3 className="text-lg font-medium mb-2">No templates found</h3>
            <p className="text-foreground-secondary">Try adjusting your search or filter criteria</p>
            </div>
        )}
      </div>
    </div>
  )
}
