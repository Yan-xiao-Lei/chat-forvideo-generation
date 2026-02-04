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
  { type: 'text', content: 'Hey! Let me process your video generation request...' },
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
    content: 'Generating storyboard based on your requirements...', 
    step: 'generation', 
    status: 'processing' 
  },
  { 
    type: 'progress', 
    content: 'Storyboard generated successfully! Here is the scene breakdown:', 
    step: 'generation', 
    status: 'success',
    progressData: {
      format: 'table',
      columns: [
        '序号', 'Scene ID', '画面描述', '字幕',
        '主体', '风格', '背景', '镜头', '姿态',
        '镜头运动', '动作延续'
      ],
      rows: [
        ['1', 'scene_001', '一位年轻女性站在城市天台上', '清晨的阳光洒在她的脸上', '女性, 25岁', '电影感', '城市天际线', '中景', '站立, 望向远方', '缓慢推进', '是'],
        ['2', 'scene_002', '她转身面向镜头微笑', '新的一天开始了', '女性, 25岁', '电影感', '城市天际线', '特写', '微笑, 转身', '固定镜头', '是'],
        ['3', 'scene_003', '俯瞰整个城市的繁华景象', '这座城市从不睡觉', '城市景观', '航拍感', '高楼大厦', '大全景', '无', '向下俯冲', '否'],
        ['4', 'scene_004', '街道上行人匆匆走过', '每个人都有自己的故事', '行人群体', '纪实风格', '繁忙街道', '全景', '行走', '横向跟随', '是'],
        ['5', 'scene_005', '咖啡店内温馨的画面', '在忙碌中寻找片刻宁静', '咖啡师', '暖色调', '咖啡店内景', '中景', '制作咖啡', '固定镜头', '否'],
      ]
    }
  },
  { 
    type: 'progress', 
    content: 'Editing video clips based on storyboard...', 
    step: 'editing', 
    status: 'processing' 
  },
  { 
    type: 'progress', 
    content: 'Video editing complete. Generating final output...', 
    step: 'editing', 
    status: 'success' 
  },
  { 
    type: 'progress', 
    content: 'Preparing delivery with generated media...', 
    step: 'delivery', 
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
    content: 'All content delivered successfully!', 
    step: 'delivery', 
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
    content: 'Task completed. All resources are ready for download.', 
    step: 'complete', 
    status: 'success' 
  },
  { type: 'text', content: 'Here are your generated results! The storyboard and media files are displayed above.' },
  { type: 'video', content: 'Final video output:', fileUrl: 'https://store.coinminer.one/1-product.mp4' },
  { type: 'audio', content: 'Background music track:', fileUrl: 'https://store.coinminer.one/gang.mp3' },
  { type: 'text', content: 'What do you think? Let me know if you need any modifications!' },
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
