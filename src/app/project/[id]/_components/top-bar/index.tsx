"use client"

import { Hotkey } from "@/components/hotkey"
import { useEditorEngine } from "@/components/store/editor"
import { useStateManager } from "@/components/store/state"
import { CurrentUserAvatar } from "@/components/ui/avatar-dropdown"
import { SettingsTabValue } from "@/components/ui/settings-modal/helpers"
import { useFeatureFlags } from "@/hooks/use-feature-flags"
import { transKeys } from "@/i18n/keys"
import { Button } from "@elyrax/ui/button"
import { HotkeyLabel } from "@elyrax/ui/hotkey-label"
import { Icons } from "@elyrax/ui/icons"
import { Tooltip, TooltipContent, TooltipTrigger } from "@elyrax/ui/tooltip"
import { observer } from "mobx-react-lite"
import { motion } from "motion/react"
import { useTranslations } from "next-intl"
import { useChatContext } from "../../_hooks/use-chat"
import { cn } from "@elyrax/ui/utils"
import { Members } from "../members"
import { ModeToggle } from "./mode-toggle"
import { MusicButton } from "./music-player/music-button"
import { ProjectBreadcrumb } from "./project-breadcrumb"
import { PublishButton } from "./publish"
import { VoiceControls } from "@/components/collaboration/voice-controls"
import { VoiceUserList } from "@/components/collaboration/voice-user-list"
import { VoicePermissionModal } from "@/components/collaboration/voice-permission-modal"
import { useVoiceCollaboration } from "@/hooks/use-voice-collaboration"
import { useEffect } from "react"
import { collaborationManager } from "@/lib/collaboration/collaboration-manager"
import { CommentOverlay } from "@/components/collaboration/comment-overlay"
import Image from "next/image"

export const TopBar = observer(() => {
  const stateManager = useStateManager()
  const editorEngine = useEditorEngine()
  const { isWaiting } = useChatContext()
  const { isEnabled } = useFeatureFlags()
  const t = useTranslations()

  const { showPermissionModal, handlePermissionAllow, handlePermissionDeny } = useVoiceCollaboration()

  useEffect(() => {
    if (isEnabled("NEXT_PUBLIC_FEATURE_COLLABORATION") && editorEngine.projectId) {
      // Get current user info (this would typically come from auth context)
      const currentUser = {
        id: "current-user-id", // This should come from your auth system
        name: "Current User", // This should come from your auth system
        avatar: undefined,
      }

      collaborationManager.initialize(editorEngine.projectId, currentUser)
    }

    return () => {
      collaborationManager.cleanup()
    }
  }, [editorEngine.projectId, isEnabled])

  const UNDO_REDO_BUTTONS = [
    {
      click: () => editorEngine.action.undo(),
      isDisabled: !editorEngine.history.canUndo || isWaiting,
      hotkey: Hotkey.UNDO,
      icon: <Icons.Reset className="h-4 w-4 mr-1" />,
    },
    {
      click: () => editorEngine.action.redo(),
      isDisabled: !editorEngine.history.canRedo || isWaiting,
      hotkey: Hotkey.REDO,
      icon: <Icons.Reset className="h-4 w-4 mr-1 scale-x-[-1]" />,
    },
  ]

  return (
    <div className="bg-background-primary/20 backdrop-blur-md flex flex-row h-10 p-0 justify-center items-center">
      <div className="flex flex-row flex-grow basis-0 space-x-1 justify-start items-center">
        <ProjectBreadcrumb />
      </div>
      <ModeToggle />
      <div className="flex flex-grow basis-0 justify-end items-center gap-2 mr-2">
        {isEnabled("NEXT_PUBLIC_FEATURE_COLLABORATION") && stateManager.isCollaborationEnabled && <Members />}
        <motion.div
          className="space-x-0 hidden lg:block"
          layout
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 30,
            delay: 0,
          }}
        >
          {UNDO_REDO_BUTTONS.map(({ click, hotkey, icon, isDisabled }) => (
            <Tooltip key={hotkey.description}>
              <TooltipTrigger asChild>
                <span>
                  <Button variant="ghost" size="icon" className="h-8" onClick={click} disabled={isDisabled}>
                    {icon}
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="bottom" hideArrow className="mt-2">
                <HotkeyLabel hotkey={hotkey} />
              </TooltipContent>
            </Tooltip>
          ))}
          {isEnabled("NEXT_PUBLIC_FEATURE_COLLABORATION") && stateManager.isCollaborationEnabled && (
            <CommentOverlay
              projectId={editorEngine.projectId || ""}
              user={{
                id: "current-user-id", // This should match the user ID used in initialize
                name: "Current User",
                avatar: undefined,
              }}
              renderToggleButton={({ isCreatingComment, onClick }) => (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span>
                      <Button
                        variant={isCreatingComment ? "default" : "ghost"}
                        size="icon"
                        onClick={onClick}
                        className={cn(
                          "h-8 w-8",
                          isCreatingComment && "bg-blue-500 hover:bg-blue-600 text-white"
                        )}
                      >
                        <Image src="/icons/message.svg" width={16} height={16} alt="Message" />
                      </Button>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" hideArrow className="mt-2">
                    {isCreatingComment ? "Exit Comments" : "Add Comments"}
                  </TooltipContent>
                </Tooltip>
              )}
            />
          )}
        </motion.div>

        {isEnabled("NEXT_PUBLIC_FEATURE_COLLABORATION") && stateManager.isCollaborationEnabled && (
          <motion.div
            className="flex items-center gap-1"
            layout
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
              delay: 0,
            }}
          >
            <VoiceControls />
            <VoiceUserList />
          </motion.div>
        )}

        <MusicButton />
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8"
              onClick={() => {
                stateManager.settingsTab = SettingsTabValue.VERSIONS
                stateManager.isSettingsModalOpen = true
              }}
            >
              <Icons.CounterClockwiseClock className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">{t(transKeys.editor.toolbar.versionHistory)}</TooltipContent>
        </Tooltip>
        <PublishButton />
        <CurrentUserAvatar className="size-8 cursor-pointer hover:opacity-80" />
      </div>

      <VoicePermissionModal
        isOpen={showPermissionModal}
        onClose={handlePermissionDeny}
        onAllow={handlePermissionAllow}
        onDeny={handlePermissionDeny}
      />
    </div>
  )
})
