"use client"

import { useState } from "react"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Zap } from "lucide-react"
import { PluginsTab } from "./plugins-tab"

export function LeftPanel() {
  const [activeTab, setActiveTab] = useState("plugins") // Declare activeTab and setActiveTab

  return (
    <div className="h-full flex flex-col">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
        <TabsList className="grid grid-cols-7 gap-1 p-2 h-auto">
          {/* ... existing tabs ... */}

          <TabsTrigger value="plugins" className="flex flex-col items-center gap-1 h-auto py-2">
            <Zap className="h-4 w-4" />
            <span className="text-xs">Plugins</span>
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-hidden">
          {/* ... existing tab contents ... */}

          <TabsContent value="plugins" className="h-full mt-0">
            <PluginsTab />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
