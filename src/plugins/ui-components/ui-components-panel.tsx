"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, Copy, ExternalLink, Palette, Sparkles, Zap } from "lucide-react"
import { Input } from "@/components/ui/input"

const componentLibraries = [
  {
    id: "shadcn",
    name: "Shadcn/ui",
    icon: Palette,
    description: "Beautiful, accessible components built with Radix UI and Tailwind CSS",
    color: "bg-slate-900",
    components: [
      { name: "Button", category: "Form", preview: "Interactive button component" },
      { name: "Card", category: "Layout", preview: "Flexible content container" },
      { name: "Dialog", category: "Overlay", preview: "Modal dialog component" },
      { name: "Input", category: "Form", preview: "Text input field" },
      { name: "Select", category: "Form", preview: "Dropdown selection" },
      { name: "Table", category: "Data", preview: "Data table component" },
      { name: "Tabs", category: "Navigation", preview: "Tabbed interface" },
      { name: "Avatar", category: "Display", preview: "User profile image" },
      { name: "Badge", category: "Display", preview: "Status indicator" },
      { name: "Progress", category: "Feedback", preview: "Progress indicator" },
      { name: "Skeleton", category: "Feedback", preview: "Loading placeholder" },
      { name: "Toast", category: "Feedback", preview: "Notification message" },
    ],
  },
  {
    id: "once-ui",
    name: "Once UI",
    icon: Sparkles,
    description: "Modern React components with beautiful animations and interactions",
    color: "bg-purple-600",
    components: [
      { name: "AnimatedButton", category: "Interactive", preview: "Button with smooth animations" },
      { name: "GlassCard", category: "Layout", preview: "Glassmorphism card design" },
      { name: "FloatingInput", category: "Form", preview: "Floating label input" },
      { name: "GradientText", category: "Typography", preview: "Gradient text effect" },
      { name: "ParallaxSection", category: "Layout", preview: "Parallax scrolling section" },
      { name: "MorphingIcon", category: "Display", preview: "Animated icon transitions" },
      { name: "FluidNavigation", category: "Navigation", preview: "Smooth navigation bar" },
      { name: "PulseLoader", category: "Feedback", preview: "Animated loading indicator" },
    ],
  },
  {
    id: "aceternity",
    name: "Aceternity UI",
    icon: Zap,
    description: "Next-generation UI components with advanced animations and effects",
    color: "bg-gradient-to-r from-cyan-500 to-blue-500",
    components: [
      { name: "HeroParallax", category: "Hero", preview: "Stunning parallax hero section" },
      { name: "BentoGrid", category: "Layout", preview: "Modern bento box layout" },
      { name: "TextGenerateEffect", category: "Typography", preview: "Typewriter text animation" },
      { name: "BackgroundGradient", category: "Background", preview: "Animated gradient background" },
      { name: "FloatingNav", category: "Navigation", preview: "Floating navigation bar" },
      { name: "CardHoverEffect", category: "Interactive", preview: "3D card hover effects" },
      { name: "WavyBackground", category: "Background", preview: "Animated wavy background" },
      { name: "SparklesCore", category: "Effects", preview: "Particle sparkle effects" },
      { name: "TypewriterEffect", category: "Typography", preview: "Typewriter text animation" },
      { name: "AuroraBackground", category: "Background", preview: "Aurora borealis effect" },
    ],
  },
]

export function UIComponentsPanel() {
  const [selectedLibrary, setSelectedLibrary] = useState("shadcn")
  const [searchTerm, setSearchTerm] = useState("")
  const [draggedComponent, setDraggedComponent] = useState<string | null>(null)

  const selectedLibraryData = componentLibraries.find((lib) => lib.id === selectedLibrary)

  const filteredComponents =
    selectedLibraryData?.components.filter(
      (component) =>
        component.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        component.category.toLowerCase().includes(searchTerm.toLowerCase()),
    ) || []

  const handleDragStart = (componentName: string) => {
    setDraggedComponent(componentName)
    // Create drag data for the editor
    const dragData = {
      type: "ui-component",
      library: selectedLibrary,
      component: componentName,
      data: selectedLibraryData?.components.find((c) => c.name === componentName),
    }

    // Store in sessionStorage for the editor to access
    sessionStorage.setItem("draggedComponent", JSON.stringify(dragData))
  }

  const handleDragEnd = () => {
    setDraggedComponent(null)
    sessionStorage.removeItem("draggedComponent")
  }

  const copyComponentCode = (componentName: string) => {
    // Generate component import code based on library
    let importCode = ""
    switch (selectedLibrary) {
      case "shadcn":
        importCode = `import { ${componentName} } from "@/components/ui/${componentName.toLowerCase()}"`
        break
      case "once-ui":
        importCode = `import { ${componentName} } from "@once-ui/react"`
        break
      case "aceternity":
        importCode = `import { ${componentName} } from "@/components/ui/${componentName.toLowerCase()}"`
        break
    }

    navigator.clipboard.writeText(importCode)
  }

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center gap-2 mb-2">
          <Palette className="h-5 w-5" />
          <h3 className="font-semibold text-sm">UI Components</h3>
        </div>
        <p className="text-xs text-muted-foreground">Drag and drop components into your project</p>
      </div>

      {/* Search */}
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search components..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 text-sm"
          />
        </div>
      </div>

      {/* Library Tabs */}
      <Tabs value={selectedLibrary} onValueChange={setSelectedLibrary} className="flex-1 flex flex-col">
        <TabsList className="grid grid-cols-3 gap-1 p-2 mx-4 mt-2">
          {componentLibraries.map((library) => {
            const Icon = library.icon
            return (
              <TabsTrigger
                key={library.id}
                value={library.id}
                className="flex flex-col items-center gap-1 h-auto py-2 text-xs"
              >
                <Icon className="h-4 w-4" />
                <span className="truncate">{library.name.split(" ")[0]}</span>
              </TabsTrigger>
            )
          })}
        </TabsList>

        {/* Component Grid */}
        <div className="flex-1 overflow-hidden">
          {componentLibraries.map((library) => {
            const Icon = library.icon
            return (
              <TabsContent key={library.id} value={library.id} className="h-full mt-0">
                <div className="p-4">
                  {/* Library Info */}
                  <Card className="mb-4">
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-lg ${library.color}`}>
                          <Icon className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-sm">{library.name}</CardTitle>
                          <CardDescription className="text-xs">{library.description}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>

                  {/* Components Grid */}
                  <ScrollArea className="h-[calc(100vh-300px)]">
                    <div className="grid grid-cols-1 gap-3">
                      {filteredComponents.map((component) => (
                        <Card
                          key={component.name}
                          className={`cursor-grab hover:shadow-md transition-all duration-200 ${
                            draggedComponent === component.name ? "opacity-50 scale-95" : ""
                          }`}
                          draggable
                          onDragStart={() => handleDragStart(component.name)}
                          onDragEnd={handleDragEnd}
                        >
                          <CardContent className="p-3">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <h4 className="font-medium text-sm">{component.name}</h4>
                                <Badge variant="secondary" className="text-xs">
                                  {component.category}
                                </Badge>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0"
                                  onClick={() => copyComponentCode(component.name)}
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                                <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                                  <ExternalLink className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground">{component.preview}</p>

                            {/* Component Preview */}
                            <div className="mt-2 p-2 bg-muted/30 rounded border-2 border-dashed border-muted-foreground/20">
                              <div className="text-xs text-center text-muted-foreground">Drag to add to project</div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </TabsContent>
            )
          })}
        </div>
      </Tabs>
    </div>
  )
}
