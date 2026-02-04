'use client'

import { useState, useCallback, useEffect, useMemo } from 'react'
import type { ChatMessage, ChatSettings } from '@/lib/chat-types'
import { defaultSettings, getFileType } from '@/lib/chat-types'
import { useWebSocket } from '@/hooks/use-websocket'
import { useSimulation } from '@/hooks/use-simulation'
import { ChatHeader } from './chat-header'
import { MessageList } from './message-list'
import { ChatInput } from './chat-input'

export function ChatContainer() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [settings, setSettings] = useState<ChatSettings>(defaultSettings)
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')

  // Handle incoming messages
  const handleIncomingMessage = useCallback((message: ChatMessage) => {
    console.log('[v0] ChatContainer received message:', message)
    setMessages((prev) => {
      console.log('[v0] ChatContainer updating messages, prev count:', prev.length)
      return [...prev, message]
    })
  }, [])

  // Memoize WebSocket config to prevent unnecessary reconnections
  const wsEnabled = useMemo(() => !settings.simulationMode, [settings.simulationMode])
  const wsUrl = useMemo(() => settings.websocketUrl, [settings.websocketUrl])

  // WebSocket connection - only connects when NOT in simulation mode
  const { connectionStatus, sendMessage } = useWebSocket({
    url: wsUrl,
    enabled: wsEnabled,
    onMessage: handleIncomingMessage,
  })

  // Simulation
  const { simulateResponse, stopSimulation } = useSimulation(handleIncomingMessage)

  // Theme toggle
  const handleThemeToggle = useCallback(() => {
    setTheme((prev) => {
      const newTheme = prev === 'dark' ? 'light' : 'dark'
      document.documentElement.classList.toggle('dark', newTheme === 'dark')
      return newTheme
    })
  }, [])

  // Initialize theme
  useEffect(() => {
    document.documentElement.classList.add('dark')
  }, [])

  // Stop simulation when mode changes
  useEffect(() => {
    if (!settings.simulationMode) {
      stopSimulation()
    }
  }, [settings.simulationMode, stopSimulation])

  // Send message handler
  const handleSendMessage = useCallback((
    content: string,
    type: 'text' | 'image' | 'video' | 'audio' | 'file' = 'text',
    fileUrl?: string,
    fileName?: string
  ) => {
    // Determine file type from URL if provided
    const messageType = fileUrl ? getFileType(fileUrl) : type

    const message: ChatMessage = {
      id: crypto.randomUUID(),
      content,
      sender: 'user',
      senderName: settings.username,
      timestamp: new Date(),
      type: messageType,
      fileUrl,
      fileName: fileName || (fileUrl ? fileUrl.split('/').pop() : undefined),
    }

    // Add message locally
    setMessages((prev) => [...prev, message])

    // Send via WebSocket if not in simulation mode
    if (!settings.simulationMode) {
      sendMessage({
        type: messageType,
        content,
        fileUrl,
        fileName: message.fileName,
        username: settings.username,
      })
    } else {
      // Simulate response in simulation mode
      simulateResponse()
    }
  }, [settings.username, settings.simulationMode, sendMessage, simulateResponse])

  // Clear chat handler
  const handleClearChat = useCallback(() => {
    setMessages([])
  }, [])

  // Determine effective connection status - simulation always shows as connected
  const effectiveStatus = settings.simulationMode ? 'connected' : connectionStatus

  return (
    <div className="flex flex-col h-screen bg-background">
      <ChatHeader
        settings={settings}
        onSettingsChange={setSettings}
        connectionStatus={effectiveStatus}
        onClearChat={handleClearChat}
        theme={theme}
        onThemeToggle={handleThemeToggle}
      />
      <MessageList
        messages={messages}
        showTimestamps={settings.showTimestamps}
        autoScroll={settings.autoScroll}
      />
      <ChatInput
        onSendMessage={handleSendMessage}
        disabled={!settings.simulationMode && connectionStatus !== 'connected'}
      />
    </div>
  )
}
