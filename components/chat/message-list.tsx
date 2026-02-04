'use client'

import { useEffect, useRef } from 'react'
import type { ChatMessage } from '@/lib/chat-types'
import { MessageBubble } from './message-bubble'
import { ProgressBubble } from './progress-bubble'
import { MessageSquareDashed } from 'lucide-react'

interface MessageListProps {
  messages: ChatMessage[]
  showTimestamps?: boolean
  autoScroll?: boolean
}

export function MessageList({ 
  messages, 
  showTimestamps = true,
  autoScroll = true 
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (autoScroll && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, autoScroll])

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8">
        <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
          <MessageSquareDashed className="w-8 h-8" />
        </div>
        <h3 className="font-medium text-foreground mb-1">No messages yet</h3>
        <p className="text-sm text-center max-w-xs">
          Start a conversation by sending a message. You can share text, images, videos, audio, and documents.
        </p>
      </div>
    )
  }

  return (
    <div 
      ref={containerRef}
      className="flex-1 overflow-y-auto p-4 space-y-4"
    >
      {messages.map((message, index) => {
        const prevMessage = messages[index - 1]
        const showDate = !prevMessage || 
          new Date(message.timestamp).toDateString() !== new Date(prevMessage.timestamp).toDateString()

        return (
          <div key={message.id}>
            {showDate && (
              <div className="flex items-center justify-center my-4">
                <span className="px-3 py-1 text-xs text-muted-foreground bg-secondary rounded-full">
                  {new Date(message.timestamp).toLocaleDateString(undefined, {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric'
                  })}
                </span>
              </div>
            )}
            {message.type === 'progress' ? (
              <ProgressBubble 
                message={message} 
                showTimestamp={showTimestamps}
              />
            ) : (
              <MessageBubble 
                message={message} 
                showTimestamp={showTimestamps}
              />
            )}
          </div>
        )
      })}
      <div ref={bottomRef} />
    </div>
  )
}
