'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChatMessage } from '@/lib/chat-types'

interface UseWebSocketProps {
  url: string
  enabled: boolean
  onMessage?: (message: ChatMessage) => void
}

export function useWebSocket({ url, enabled, onMessage }: UseWebSocketProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected')
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const enabledRef = useRef(enabled)
  const onMessageRef = useRef(onMessage)

  // Keep refs in sync
  useEffect(() => {
    enabledRef.current = enabled
  }, [enabled])

  useEffect(() => {
    onMessageRef.current = onMessage
  }, [onMessage])

  const clearReconnectTimeout = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }
  }, [])

  const disconnect = useCallback(() => {
    clearReconnectTimeout()
    if (wsRef.current) {
      wsRef.current.onopen = null
      wsRef.current.onmessage = null
      wsRef.current.onerror = null
      wsRef.current.onclose = null
      wsRef.current.close()
      wsRef.current = null
    }
    setIsConnected(false)
    setConnectionStatus('disconnected')
  }, [clearReconnectTimeout])

  const connect = useCallback(() => {
    // Don't connect if not enabled or no URL
    if (!enabledRef.current || !url) {
      return
    }

    // Close existing connection first
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }

    setConnectionStatus('connecting')
    
    try {
      const ws = new WebSocket(url)
      wsRef.current = ws

      ws.onopen = () => {
        if (!enabledRef.current) {
          ws.close()
          return
        }
        setIsConnected(true)
        setConnectionStatus('connected')
      }

      ws.onmessage = (event) => {
        if (!enabledRef.current) {
          return
        }
        
        // Handle both JSON and plain text messages
        let data: Record<string, unknown>
        try {
          data = JSON.parse(event.data)
        } catch {
          // If not JSON, treat as plain text message
          data = {
            content: event.data,
            type: 'text',
            sender: 'other',
          }
        }
        
        // Handle FastAPI progress message format:
        // { task_id, step: "research", status: "processing", message: "...", data: {...} }
        // Detect progress by presence of step and status fields (type field is optional)
        const isProgressMessage = data.type === 'progress' || 
          (data.step && data.status && ['research', 'generation', 'editing', 'delivery', 'complete'].includes(data.step as string))
        
        // Parse progress data which may contain URLs or table data
        let progressData: Record<string, unknown> | undefined
        if (isProgressMessage && data.data) {
          progressData = typeof data.data === 'string' 
            ? JSON.parse(data.data as string) 
            : data.data as Record<string, unknown>
        }
        
        const message: ChatMessage = {
          id: (data.id as string) || crypto.randomUUID(),
          content: (data.message || data.content || data.text || '') as string,
          sender: (data.sender as 'user' | 'other') || 'other',
          senderName: (data.senderName || data.username || data.user || 'Server') as string,
          timestamp: new Date((data.timestamp as string | number) || Date.now()),
          type: isProgressMessage ? 'progress' : ((data.type as ChatMessage['type']) || 'text'),
          fileUrl: (data.fileUrl || data.file_url || data.url) as string | undefined,
          fileName: (data.fileName || data.file_name) as string | undefined,
          fileSize: (data.fileSize || data.file_size) as number | undefined,
          mimeType: (data.mimeType || data.mime_type) as string | undefined,
          // Progress specific fields
          step: (data.step as string) || undefined,
          status: (data.status as 'processing' | 'success' | 'error') || undefined,
          progressData: progressData as ChatMessage['progressData'],
        }
        
        if (onMessageRef.current) {
          onMessageRef.current(message)
        }
      }

      ws.onerror = () => {
        if (!enabledRef.current) return
        setConnectionStatus('error')
      }

      ws.onclose = () => {
        setIsConnected(false)
        
        // Only attempt reconnect if still enabled
        if (enabledRef.current) {
          setConnectionStatus('disconnected')
          clearReconnectTimeout()
          reconnectTimeoutRef.current = setTimeout(() => {
            if (enabledRef.current) {
              connect()
            }
          }, 3000)
        }
      }
    } catch {
      setConnectionStatus('error')
    }
  }, [url, clearReconnectTimeout])

  const sendMessage = useCallback((message: object) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message))
      return true
    }
    return false
  }, [])

  // Effect to handle enable/disable and URL changes
  useEffect(() => {
    if (enabled && url) {
      connect()
    } else {
      disconnect()
    }

    return () => {
      disconnect()
    }
  }, [enabled, url, connect, disconnect])

  return {
    isConnected,
    connectionStatus,
    sendMessage,
    connect,
    disconnect,
  }
}
