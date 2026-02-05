'use client'

import { useState, useRef, type KeyboardEvent, type ChangeEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { 
  Send, 
  Paperclip, 
  ImageIcon, 
  Video, 
  Music,
  FileText,
  X
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface ChatInputProps {
  onSendMessage: (content: string, type?: 'text' | 'image' | 'video' | 'audio' | 'file', fileUrl?: string, fileName?: string) => void
  disabled?: boolean
}

export function ChatInput({ onSendMessage, disabled }: ChatInputProps) {
  const [message, setMessage] = useState('')
  const [attachmentUrl, setAttachmentUrl] = useState('')
  const [attachmentType, setAttachmentType] = useState<'image' | 'video' | 'audio' | 'file' | null>(null)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSend = () => {
    if (message.trim() || attachmentUrl.trim()) {
      if (attachmentUrl.trim() && attachmentType) {
        onSendMessage(message.trim() || attachmentType, attachmentType, attachmentUrl.trim())
        setAttachmentUrl('')
        setAttachmentType(null)
        setShowUrlInput(false)
      } else if (message.trim()) {
        onSendMessage(message.trim(), 'text')
      }
      setMessage('')
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleAttachmentSelect = (type: 'image' | 'video' | 'audio' | 'file') => {
    setAttachmentType(type)
    setShowUrlInput(true)
  }

  const getAttachmentPlaceholder = () => {
    switch (attachmentType) {
      case 'image': return 'Enter image URL (e.g., https://example.com/image.png)'
      case 'video': return 'Enter video URL (e.g., https://example.com/video.mp4)'
      case 'audio': return 'Enter audio URL (e.g., https://example.com/audio.mp3)'
      case 'file': return 'Enter file URL (e.g., https://example.com/document.pdf)'
      default: return 'Enter URL...'
    }
  }

  const getAttachmentIcon = () => {
    switch (attachmentType) {
      case 'image': return <ImageIcon className="w-4 h-4 text-green-500" />
      case 'video': return <Video className="w-4 h-4 text-blue-500" />
      case 'audio': return <Music className="w-4 h-4 text-orange-500" />
      case 'file': return <FileText className="w-4 h-4 text-muted-foreground" />
      default: return null
    }
  }

  return (
    <div className="border-t border-border bg-card p-2.5 sm:p-4">
      {/* Attachment URL input */}
      {showUrlInput && (
        <div className="flex items-center gap-2 mb-2 sm:mb-3 p-2 bg-secondary rounded-lg">
          {getAttachmentIcon()}
          <Input
            value={attachmentUrl}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setAttachmentUrl(e.target.value)}
            placeholder={getAttachmentPlaceholder()}
            className="flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm"
          />
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={() => {
              setShowUrlInput(false)
              setAttachmentType(null)
              setAttachmentUrl('')
            }}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Attachment dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" disabled={disabled} className="w-9 h-9 sm:w-10 sm:h-10 shrink-0">
              <Paperclip className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={() => handleAttachmentSelect('image')}>
              <ImageIcon className="w-4 h-4 mr-2 text-green-500" />
              Image URL
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAttachmentSelect('video')}>
              <Video className="w-4 h-4 mr-2 text-blue-500" />
              Video URL
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAttachmentSelect('audio')}>
              <Music className="w-4 h-4 mr-2 text-orange-500" />
              Audio URL
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAttachmentSelect('file')}>
              <FileText className="w-4 h-4 mr-2" />
              File/Document URL
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Message input */}
        <div className="flex-1 relative min-w-0">
          <Input
            ref={inputRef}
            value={message}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            disabled={disabled}
            className={cn(
              "pr-4 rounded-full bg-secondary border-0 text-sm sm:text-base h-9 sm:h-10",
              "focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-0",
              "placeholder:text-muted-foreground"
            )}
          />
        </div>

        {/* Send button */}
        <Button
          onClick={handleSend}
          disabled={disabled || (!message.trim() && !attachmentUrl.trim())}
          size="icon"
          className="rounded-full w-9 h-9 sm:w-10 sm:h-10 shrink-0"
        >
          <Send className="w-4 h-4 sm:w-5 sm:h-5" />
        </Button>
      </div>
    </div>
  )
}
