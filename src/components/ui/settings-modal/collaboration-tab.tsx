"use client"

import { useStateManager } from "@/components/store/state"
import { Label } from "@elyrax/ui/label"
import { Switch } from "@elyrax/ui/switch"
import { observer } from "mobx-react-lite"

export const CollaborationTab = observer(() => {
  const stateManager = useStateManager()

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Collaboration Settings</h3>
        <p className="text-sm text-muted-foreground">
          Control collaboration features like comments and voice chat.
        </p>
      </div>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="collaboration">Enable Collaboration</Label>
            <p className="text-sm text-muted-foreground">
              Show collaboration tools in the toolbar
            </p>
          </div>
          <Switch
            id="collaboration"
            checked={stateManager.isCollaborationEnabled}
            onCheckedChange={stateManager.toggleCollaboration}
          />
        </div>
      </div>
    </div>
  )
})
