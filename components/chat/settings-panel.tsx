'use client'

import type { ChatSettings } from '@/lib/chat-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Settings, Wifi, WifiOff, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SettingsPanelProps {
  settings: ChatSettings
  onSettingsChange: (settings: ChatSettings) => void
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error'
}

export function SettingsPanel({ 
  settings, 
  onSettingsChange,
  connectionStatus 
}: SettingsPanelProps) {
  const updateSetting = <K extends keyof ChatSettings>(
    key: K, 
    value: ChatSettings[K]
  ) => {
    onSettingsChange({ ...settings, [key]: value })
  }

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'text-green-500'
      case 'connecting': return 'text-yellow-500'
      case 'error': return 'text-red-500'
      default: return 'text-muted-foreground'
    }
  }

  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Connected'
      case 'connecting': return 'Connecting...'
      case 'error': return 'Connection Error'
      default: return 'Disconnected'
    }
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon">
          <Settings className="w-5 h-5" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[340px] sm:w-[400px]">
        <SheetHeader>
          <SheetTitle>Chat Settings</SheetTitle>
          <SheetDescription>
            Configure your chat experience and connection settings.
          </SheetDescription>
        </SheetHeader>
        
        <div className="mt-6 space-y-6">
          {/* Connection Status */}
          <div className="p-4 rounded-lg bg-secondary">
            <div className="flex items-center gap-3">
              {connectionStatus === 'connected' ? (
                <Wifi className={cn("w-5 h-5", getConnectionStatusColor())} />
              ) : (
                <WifiOff className={cn("w-5 h-5", getConnectionStatusColor())} />
              )}
              <div>
                <p className="font-medium text-sm">Connection Status</p>
                <p className={cn("text-sm", getConnectionStatusColor())}>
                  {getConnectionStatusText()}
                </p>
              </div>
            </div>
          </div>

          {/* Simulation Mode */}
          <div className="flex items-center justify-between p-4 rounded-lg border border-border">
            <div className="flex items-center gap-3">
              <div className={cn(
                "p-2 rounded-lg",
                settings.simulationMode ? "bg-primary/10" : "bg-secondary"
              )}>
                <Zap className={cn(
                  "w-5 h-5",
                  settings.simulationMode ? "text-primary" : "text-muted-foreground"
                )} />
              </div>
              <div>
                <Label htmlFor="simulation-mode" className="font-medium">
                  Simulation Mode
                </Label>
                <p className="text-xs text-muted-foreground">
                  Simulate chat responses for testing
                </p>
              </div>
            </div>
            <Switch
              id="simulation-mode"
              checked={settings.simulationMode}
              onCheckedChange={(checked) => updateSetting('simulationMode', checked)}
            />
          </div>

          {/* WebSocket URL */}
          <div className="space-y-2">
            <Label htmlFor="websocket-url">WebSocket URL</Label>
            <Input
              id="websocket-url"
              value={settings.websocketUrl}
              onChange={(e) => updateSetting('websocketUrl', e.target.value)}
              placeholder="ws://localhost:8000/ws"
              disabled={settings.simulationMode}
            />
            <p className="text-xs text-muted-foreground">
              FastAPI WebSocket endpoint for real-time communication
            </p>
          </div>

          {/* Username */}
          <div className="space-y-2">
            <Label htmlFor="username">Display Name</Label>
            <Input
              id="username"
              value={settings.username}
              onChange={(e) => updateSetting('username', e.target.value)}
              placeholder="Your name"
            />
          </div>

          {/* Preferences */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium">Preferences</h4>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-scroll" className="text-sm">
                Auto-scroll to new messages
              </Label>
              <Switch
                id="auto-scroll"
                checked={settings.autoScroll}
                onCheckedChange={(checked) => updateSetting('autoScroll', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="show-timestamps" className="text-sm">
                Show timestamps
              </Label>
              <Switch
                id="show-timestamps"
                checked={settings.showTimestamps}
                onCheckedChange={(checked) => updateSetting('showTimestamps', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="sound-enabled" className="text-sm">
                Sound notifications
              </Label>
              <Switch
                id="sound-enabled"
                checked={settings.soundEnabled}
                onCheckedChange={(checked) => updateSetting('soundEnabled', checked)}
              />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
