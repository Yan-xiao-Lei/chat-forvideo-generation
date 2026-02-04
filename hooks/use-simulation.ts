'use client'

import { useCallback, useRef } from 'react'
import type { ChatMessage, ProgressData } from '@/lib/chat-types'

interface SimulatedResponse {
  type: 'text' | 'image' | 'video' | 'audio' | 'file' | 'progress'
  content: string
  fileUrl?: string
  fileName?: string
  fileSize?: number
  step?: string
  status?: 'processing' | 'success' | 'error'
  progressData?: ProgressData
}

const simulatedResponses: SimulatedResponse[] = [
  { type: 'text', content: 'Hey! Let me process your request...' },
  { 
    type: 'progress', 
    content: 'Analyzing your request and searching for relevant information...', 
    step: 'research', 
    status: 'processing' 
  },
  { 
    type: 'progress', 
    content: 'Found relevant resources. Processing data...', 
    step: 'research', 
    status: 'success' 
  },
  { 
    type: 'progress', 
    content: 'Analyzing content and preparing response...', 
    step: 'analysis', 
    status: 'processing' 
  },
  { 
    type: 'progress', 
    content: 'Analysis complete. Generating output...', 
    step: 'analysis', 
    status: 'success' 
  },
  { 
    type: 'progress', 
    content: 'Generating media content...', 
    step: 'generation', 
    status: 'processing',
    progressData: {
      urls: [
        'https://store.coinminer.one/start_image.png',
        'https://store.coinminer.one/1-product.mp4',
      ]
    }
  },
  { 
    type: 'progress', 
    content: 'Content generated successfully!', 
    step: 'generation', 
    status: 'success',
    progressData: {
      urls: [
        'https://store.coinminer.one/start_image.png',
        'https://store.coinminer.one/1-product.mp4',
        'https://store.coinminer.one/gang.mp3',
      ]
    }
  },
  { 
    type: 'progress', 
    content: 'Task completed. All resources are ready.', 
    step: 'complete', 
    status: 'success' 
  },
  { type: 'text', content: 'Here are the results! Check out the media above.' },
  { type: 'image', content: 'Sample generated image:', fileUrl: 'https://store.coinminer.one/start_image.png' },
  { type: 'video', content: 'Product demo video:', fileUrl: 'https://store.coinminer.one/1-product.mp4' },
  { type: 'audio', content: 'Audio track:', fileUrl: 'https://store.coinminer.one/gang.mp3' },
  { type: 'file', content: 'Documentation:', fileUrl: 'https://example.com/report.pdf', fileName: 'project-report.pdf', fileSize: 2456789 },
  { type: 'text', content: 'What do you think? Let me know if you need anything else!' },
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
        senderName: response.type === 'progress' ? 'System' : botName,
        timestamp: new Date(),
        type: response.type,
        fileUrl: response.fileUrl,
        fileName: response.fileName,
        fileSize: response.fileSize,
        step: response.step,
        status: response.status,
        progressData: response.progressData,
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
