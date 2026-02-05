'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { ChatMessage } from '@/lib/chat-types'
import { formatFileSize, getFileIcon } from '@/lib/chat-types'
import { 
  FileText, 
  FileSpreadsheet, 
  FileIcon, 
  Download, 
  Play,
  Pause,
  Maximize2,
  X
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface MessageBubbleProps {
  message: ChatMessage
  showTimestamp?: boolean
}

export function MessageBubble({ message, showTimestamp = true }: MessageBubbleProps) {
  const [isImageExpanded, setIsImageExpanded] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const isUser = message.sender === 'user'

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const getDocumentIcon = (fileName: string) => {
    const iconType = getFileIcon(fileName)
    const iconClass = "w-8 h-8"
    
    switch (iconType) {
      case 'pdf':
        return <FileText className={cn(iconClass, "text-red-500")} />
      case 'word':
        return <FileText className={cn(iconClass, "text-blue-500")} />
      case 'excel':
        return <FileSpreadsheet className={cn(iconClass, "text-green-500")} />
      case 'powerpoint':
        return <FileText className={cn(iconClass, "text-orange-500")} />
      default:
        return <FileIcon className={cn(iconClass, "text-muted-foreground")} />
    }
  }

  const renderContent = () => {
    switch (message.type) {
      case 'image':
        return (
          <div className="space-y-2">
            {message.content && <p className="text-sm">{message.content}</p>}
            <div className="relative group">
              <img
                src={message.fileUrl || "/placeholder.svg"}
                alt={message.content || 'Shared image'}
                className="rounded-lg max-w-xs cursor-pointer transition-transform hover:scale-[1.02]"
                onClick={() => setIsImageExpanded(true)}
                crossOrigin="anonymous"
              />
              <button
                onClick={() => setIsImageExpanded(true)}
                className="absolute top-2 right-2 p-1.5 bg-foreground/80 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Maximize2 className="w-4 h-4 text-background" />
              </button>
            </div>
            
            {/* Image modal */}
            {isImageExpanded && (
              <div 
                className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/90 backdrop-blur-sm"
                onClick={() => setIsImageExpanded(false)}
              >
                <button 
                  className="absolute top-4 right-4 p-2 bg-background rounded-full"
                  onClick={() => setIsImageExpanded(false)}
                >
                  <X className="w-6 h-6 text-foreground" />
                </button>
                <img
                  src={message.fileUrl || "/placeholder.svg"}
                  alt={message.content || 'Shared image'}
                  className="max-w-[90vw] max-h-[90vh] rounded-lg object-contain"
                  crossOrigin="anonymous"
                />
              </div>
            )}
          </div>
        )

      case 'video':
        return (
          <div className="space-y-2">
            {message.content && <p className="text-sm">{message.content}</p>}
            <div className="relative rounded-lg overflow-hidden max-w-sm">
              <video
                src={message.fileUrl}
                controls
                className="w-full rounded-lg"
                preload="metadata"
                crossOrigin="anonymous"
              >
                <track kind="captions" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        )

      case 'audio':
        return (
          <div className="space-y-2">
            {message.content && <p className="text-sm">{message.content}</p>}
            <div className={cn(
              "flex items-center gap-3 p-3 rounded-lg min-w-[250px]",
              isUser ? "bg-primary-foreground/20" : "bg-secondary"
            )}>
              <button
                onClick={() => {
                  const audio = document.getElementById(`audio-${message.id}`) as HTMLAudioElement
                  if (audio) {
                    if (isPlaying) {
                      audio.pause()
                    } else {
                      audio.play()
                    }
                    setIsPlaying(!isPlaying)
                  }
                }}
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                  isUser ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground"
                )}
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </button>
              <div className="flex-1">
                <audio
                  id={`audio-${message.id}`}
                  src={message.fileUrl}
                  onEnded={() => setIsPlaying(false)}
                  className="hidden"
                  crossOrigin="anonymous"
                >
                  <track kind="captions" />
                </audio>
                <div className="h-1 bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-1/3 bg-current rounded-full" />
                </div>
                <p className="text-xs mt-1 opacity-70">
                  {message.fileName || 'Audio file'}
                </p>
              </div>
            </div>
          </div>
        )

      case 'file':
        return (
          <div className="space-y-2">
            {message.content && <p className="text-sm">{message.content}</p>}
            <div className={cn(
              "flex items-center gap-3 p-3 rounded-lg min-w-[250px]",
              isUser ? "bg-primary-foreground/20" : "bg-secondary"
            )}>
              {getDocumentIcon(message.fileName || 'file')}
              <div className="flex-1 min-w-0">
                <p className={cn(
                  "font-medium text-sm truncate",
                  isUser ? "text-primary-foreground" : "text-foreground"
                )}>
                  {message.fileName || 'Document'}
                </p>
                {message.fileSize && (
                  <p className="text-xs opacity-70">
                    {formatFileSize(message.fileSize)}
                  </p>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0"
                asChild
              >
                <a 
                  href={message.fileUrl} 
                  download={message.fileName}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="w-4 h-4" />
                </a>
              </Button>
            </div>
          </div>
        )

      default:
        return <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
    }
  }

  return (
    <div
      className={cn(
        "flex gap-2 sm:gap-3 max-w-[95%] sm:max-w-[85%]",
        isUser ? "ml-auto flex-row-reverse" : "mr-auto"
      )}
    >
      {/* Avatar - smaller on mobile */}
      <div className={cn(
        "w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0",
        isUser 
          ? "bg-primary text-primary-foreground" 
          : "bg-accent text-accent-foreground"
      )}>
        {message.senderName.charAt(0).toUpperCase()}
      </div>

      {/* Message content */}
      <div className={cn(
        "flex flex-col gap-1 min-w-0",
        isUser ? "items-end" : "items-start"
      )}>
        {/* Sender name */}
        <span className="text-[11px] sm:text-xs text-muted-foreground font-medium px-1">
          {message.senderName}
        </span>
        
        {/* Bubble */}
        <div className={cn(
          "px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl max-w-full",
          isUser 
            ? "bg-primary text-primary-foreground rounded-br-md" 
            : "bg-card border border-border text-card-foreground rounded-bl-md"
        )}>
          {renderContent()}
        </div>

        {/* Timestamp */}
        {showTimestamp && (
          <span className="text-[10px] text-muted-foreground px-1">
            {formatTime(message.timestamp)}
          </span>
        )}
      </div>
    </div>
  )
}
