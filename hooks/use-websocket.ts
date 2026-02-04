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
        console.log('[v0] WebSocket raw message received:', event.data)
        if (!enabledRef.current) {
          console.log('[v0] WebSocket message ignored - not enabled')
          return
        }
        
        // Handle both JSON and plain text messages
        let data: Record<string, unknown>
        try {
          data = JSON.parse(event.data)
          console.log('[v0] WebSocket parsed JSON:', data)
        } catch {
          // If not JSON, treat as plain text message
          console.log('[v0] WebSocket message is plain text, wrapping as message')
          data = {
            content: event.data,
            type: 'text',
            sender: 'other',
          }
        }
        
        const message: ChatMessage = {
          id: data.id as string || crypto.randomUUID(),
          content: (data.content || data.message || data.text || '') as string,
          sender: (data.sender as 'user' | 'other') || 'other',
          senderName: (data.senderName || data.username || data.user || 'Server') as string,
          timestamp: new Date((data.timestamp as string | number) || Date.now()),
          type: (data.type as ChatMessage['type']) || 'text',
          fileUrl: (data.fileUrl || data.file_url || data.url) as string | undefined,
          fileName: (data.fileName || data.file_name) as string | undefined,
          fileSize: (data.fileSize || data.file_size) as number | undefined,
          mimeType: (data.mimeType || data.mime_type) as string | undefined,
        }
        
        console.log('[v0] WebSocket constructed message:', message)
        console.log('[v0] WebSocket onMessageRef.current exists:', !!onMessageRef.current)
        
        if (onMessageRef.current) {
          onMessageRef.current(message)
          console.log('[v0] WebSocket message callback invoked')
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
