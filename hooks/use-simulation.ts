'use client'

import { useCallback, useRef } from 'react'
import type { ChatMessage } from '@/lib/chat-types'

const simulatedResponses = [
  { type: 'text' as const, content: 'Hey! How are you doing today?' },
  { type: 'text' as const, content: 'That sounds great! Let me share something with you.' },
  { type: 'image' as const, content: 'Check out this image!', fileUrl: 'https://store.coinminer.one/start_image.png' },
  { type: 'text' as const, content: 'Here\'s an interesting video I found:' },
  { type: 'video' as const, content: 'Product demo video', fileUrl: 'https://store.coinminer.one/1-product.mp4' },
  { type: 'text' as const, content: 'And listen to this amazing track!' },
  { type: 'audio' as const, content: 'Cool audio track', fileUrl: 'https://store.coinminer.one/gang.mp3' },
  { type: 'text' as const, content: 'I also have some documents to share.' },
  { type: 'file' as const, content: 'Project Report', fileUrl: 'https://example.com/report.pdf', fileName: 'project-report.pdf', fileSize: 2456789 },
  { type: 'file' as const, content: 'Meeting Notes', fileUrl: 'https://example.com/notes.docx', fileName: 'meeting-notes.docx', fileSize: 156432 },
  { type: 'text' as const, content: 'What do you think about all this?' },
  { type: 'text' as const, content: 'Feel free to share your thoughts!' },
  { type: 'image' as const, content: 'Another cool image', fileUrl: 'https://picsum.photos/800/600' },
  { type: 'text' as const, content: 'This is really exciting stuff, isn\'t it?' },
  { type: 'text' as const, content: 'Let me know if you need anything else!' },
]

const botNames = ['Alex', 'Jordan', 'Sam', 'Taylor', 'Casey', 'Riley']

export function useSimulation(onMessage: (message: ChatMessage) => void) {
  const responseIndexRef = useRef(0)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  const simulateResponse = useCallback(() => {
    const response = simulatedResponses[responseIndexRef.current % simulatedResponses.length]
    const botName = botNames[Math.floor(Math.random() * botNames.length)]
    
    const delay = Math.random() * 2000 + 1000 // 1-3 seconds delay
    
    timeoutRef.current = setTimeout(() => {
      const message: ChatMessage = {
        id: crypto.randomUUID(),
        content: response.content,
        sender: 'other',
        senderName: botName,
        timestamp: new Date(),
        type: response.type,
        fileUrl: response.fileUrl,
        fileName: response.fileName,
        fileSize: response.fileSize,
      }
      
      onMessage(message)
      responseIndexRef.current++
    }, delay)
  }, [onMessage])

  const stopSimulation = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  return {
    simulateResponse,
    stopSimulation,
  }
}
