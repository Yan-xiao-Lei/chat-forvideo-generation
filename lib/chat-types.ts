export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file' | 'progress'

export type ProgressStep = 'research' | 'analysis' | 'generation' | 'complete' | 'init' | string
export type ProgressStatus = 'processing' | 'success' | 'error' | 'start'

export interface TableData {
  format: 'table'
  columns: string[]
  rows: (string | number | null)[][]
}

export interface ProgressData {
  urls?: string[]
  images?: string[]
  videos?: string[]
  audios?: string[]
  files?: string[]
  // Table format support
  format?: 'table' | string
  columns?: string[]
  rows?: (string | number | null)[][]
  [key: string]: unknown
}

export interface ChatMessage {
  id: string
  content: string
  sender: 'user' | 'other'
  senderName: string
  timestamp: Date
  type: MessageType
  fileUrl?: string
  fileName?: string
  fileSize?: number
  mimeType?: string
  // Progress message fields
  step?: ProgressStep
  status?: ProgressStatus
  progressData?: ProgressData
}

export interface ChatSettings {
  websocketUrl: string
  simulationMode: boolean
  username: string
  autoScroll: boolean
  showTimestamps: boolean
  soundEnabled: boolean
}

export const defaultSettings: ChatSettings = {
  websocketUrl: 'ws://localhost:8000/ws',
  simulationMode: true,
  username: 'You',
  autoScroll: true,
  showTimestamps: true,
  soundEnabled: true,
}

export function getFileType(url: string, mimeType?: string): MessageType {
  const extension = url.split('.').pop()?.toLowerCase()
  
  if (mimeType) {
    if (mimeType.startsWith('image/')) return 'image'
    if (mimeType.startsWith('video/')) return 'video'
    if (mimeType.startsWith('audio/')) return 'audio'
  }
  
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp']
  const videoExtensions = ['mp4', 'webm', 'ogg', 'mov', 'avi', 'mkv']
  const audioExtensions = ['mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac']
  
  if (imageExtensions.includes(extension || '')) return 'image'
  if (videoExtensions.includes(extension || '')) return 'video'
  if (audioExtensions.includes(extension || '')) return 'audio'
  
  return 'file'
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function getFileIcon(fileName: string): string {
  const extension = fileName.split('.').pop()?.toLowerCase()
  
  switch (extension) {
    case 'pdf':
      return 'pdf'
    case 'doc':
    case 'docx':
      return 'word'
    case 'xls':
    case 'xlsx':
      return 'excel'
    case 'ppt':
    case 'pptx':
      return 'powerpoint'
    case 'txt':
      return 'text'
    case 'zip':
    case 'rar':
    case '7z':
      return 'archive'
    default:
      return 'file'
  }
}
