'use client'

import type { ChatSettings } from '@/lib/chat-types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SettingsPanel } from './settings-panel'
import { MessageSquare, Trash2, Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ChatHeaderProps {
  settings: ChatSettings
  onSettingsChange: (settings: ChatSettings) => void
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error'
  onClearChat: () => void
  theme: 'light' | 'dark'
  onThemeToggle: () => void
}

export function ChatHeader({
  settings,
  onSettingsChange,
  connectionStatus,
  onClearChat,
  theme,
  onThemeToggle,
}: ChatHeaderProps) {
  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'bg-green-500'
      case 'connecting':
        return 'bg-yellow-500 animate-pulse'
      case 'error':
        return 'bg-red-500'
      default:
        return 'bg-muted-foreground'
    }
  }

  return (
    <header className="flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 border-b border-border bg-card">
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary flex items-center justify-center">
          <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-semibold text-foreground text-sm sm:text-base">SparkShort</h1>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className={cn("w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full", getStatusColor())} />
            <span className="text-[10px] sm:text-xs text-muted-foreground">
              {settings.simulationMode ? 'Simulation' : connectionStatus}
            </span>
            {settings.simulationMode && (
              <Badge variant="secondary" className="text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0 hidden sm:inline-flex">
                Demo
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-0.5 sm:gap-1">
        <Button variant="ghost" size="icon" onClick={onThemeToggle} className="w-8 h-8 sm:w-9 sm:h-9">
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 sm:w-5 sm:h-5" />
          ) : (
            <Moon className="w-4 h-4 sm:w-5 sm:h-5" />
          )}
        </Button>
        <Button variant="ghost" size="icon" onClick={onClearChat} className="w-8 h-8 sm:w-9 sm:h-9">
          <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
        </Button>
        <SettingsPanel
          settings={settings}
          onSettingsChange={onSettingsChange}
          connectionStatus={connectionStatus}
        />
      </div>
    </header>
  )
}
