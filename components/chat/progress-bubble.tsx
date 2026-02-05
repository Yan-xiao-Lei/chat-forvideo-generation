'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { ChatMessage, ProgressData } from '@/lib/chat-types'
import { getFileType } from '@/lib/chat-types'
import { 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Brain, 
  Sparkles,
  FileCheck,
  Play,
  Pause,
  Download,
  Maximize2,
  X,
  FileText,
  ImageIcon,
  Video,
  Music,
  Table,
  Film
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ProgressBubbleProps {
  message: ChatMessage
  showTimestamp?: boolean
}

const stepIcons: Record<string, typeof Search> = {
  research: Search,
  analysis: Brain,
  generation: Sparkles,
  editing: Film,
  delivery: FileCheck,
  complete: FileCheck,
}

const stepLabels: Record<string, string> = {
  research: 'Researching',
  analysis: 'Analyzing',
  generation: 'Generating',
  editing: 'Editing',
  delivery: 'Delivering',
  complete: 'Complete',
}

export function ProgressBubble({ message, showTimestamp = true }: ProgressBubbleProps) {
  const [expandedImage, setExpandedImage] = useState<string | null>(null)
  const [playingAudio, setPlayingAudio] = useState<string | null>(null)

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const StepIcon = message.step ? stepIcons[message.step] || Sparkles : Sparkles
  const stepLabel = message.step ? stepLabels[message.step] || message.step : 'Processing'

  const renderStatusIcon = () => {
    switch (message.status) {
      case 'processing':
        return <Loader2 className="w-4 h-4 animate-spin text-primary" />
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />
      case 'error':
        return <XCircle className="w-4 h-4 text-destructive" />
      default:
        return <Loader2 className="w-4 h-4 animate-spin text-primary" />
    }
  }

  const renderMediaFromUrls = (urls: string[]) => {
    return urls.map((url, index) => {
      const fileType = getFileType(url)
      const fileName = url.split('/').pop() || 'file'
      
      switch (fileType) {
        case 'image':
          return (
            <div key={`${url}-${index}`} className="relative group">
              <img
                src={url || "/placeholder.svg"}
                alt={`Media ${index + 1}`}
                className="rounded-lg max-w-full max-h-48 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => setExpandedImage(url)}
                crossOrigin="anonymous"
              />
              <button
                onClick={() => setExpandedImage(url)}
                className="absolute top-2 right-2 p-1.5 bg-foreground/70 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Maximize2 className="w-3 h-3 text-background" />
              </button>
            </div>
          )
        
        case 'video':
          return (
            <div key={`${url}-${index}`} className="relative rounded-lg overflow-hidden">
              <video
                src={url}
                controls
                className="max-w-full max-h-64 rounded-lg"
                preload="metadata"
                crossOrigin="anonymous"
              >
                <track kind="captions" />
              </video>
            </div>
          )
        
        case 'audio':
          return (
            <div key={`${url}-${index}`} className="flex items-center gap-3 p-3 bg-secondary rounded-lg">
              <button
                onClick={() => {
                  const audio = document.getElementById(`progress-audio-${index}-${message.id}`) as HTMLAudioElement
                  if (audio) {
                    if (playingAudio === url) {
                      audio.pause()
                      setPlayingAudio(null)
                    } else {
                      audio.play()
                      setPlayingAudio(url)
                    }
                  }
                }}
                className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center"
              >
                {playingAudio === url ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </button>
              <audio
                id={`progress-audio-${index}-${message.id}`}
                src={url}
                onEnded={() => setPlayingAudio(null)}
                className="hidden"
                crossOrigin="anonymous"
              >
                <track kind="captions" />
              </audio>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{fileName}</p>
                <div className="h-1 bg-muted rounded-full mt-1">
                  <div className="h-full w-0 bg-primary rounded-full" />
                </div>
              </div>
              <Music className="w-4 h-4 text-muted-foreground" />
            </div>
          )
        
        default:
          return (
            <div key={`${url}-${index}`} className="flex items-center gap-3 p-3 bg-secondary rounded-lg">
              <FileText className="w-8 h-8 text-muted-foreground" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{fileName}</p>
                <p className="text-xs text-muted-foreground">Document</p>
              </div>
              <Button variant="ghost" size="icon" asChild>
                <a href={url} download={fileName} target="_blank" rel="noopener noreferrer">
                  <Download className="w-4 h-4" />
                </a>
              </Button>
            </div>
          )
      }
    })
  }

  // Render table data
  const renderTable = (columns: string[], rows: unknown[]) => {
    // Normalize rows: handle both array of arrays and array of objects
    const normalizedRows: (string | number | null)[][] = rows.map((row) => {
      if (Array.isArray(row)) {
        return row.map((cell) => (cell != null ? String(cell) : null))
      }
      if (row && typeof row === 'object') {
        // If row is an object, extract values in column order or by keys
        return columns.map((col) => {
          const value = (row as Record<string, unknown>)[col]
          return value != null ? String(value) : null
        })
      }
      return columns.map(() => null)
    })

    return (
      <div className="mt-3 overflow-hidden rounded-lg border border-border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50">
                {columns.map((col, idx) => (
                  <th 
                    key={idx} 
                    className="px-3 py-2 text-left font-medium text-foreground whitespace-nowrap border-b border-border"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {normalizedRows.map((row, rowIdx) => (
                <tr 
                  key={rowIdx} 
                  className={cn(
                    "transition-colors hover:bg-muted/30",
                    rowIdx % 2 === 0 ? "bg-card" : "bg-muted/20"
                  )}
                >
                  {row.map((cell, cellIdx) => (
                    <td 
                      key={cellIdx} 
                      className="px-3 py-2 text-muted-foreground border-b border-border/50 max-w-[200px]"
                    >
                      <div className="truncate" title={String(cell ?? '-')}>
                        {cell ?? '-'}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-3 py-2 bg-muted/30 border-t border-border flex items-center gap-2 text-xs text-muted-foreground">
          <Table className="w-3 h-3" />
          <span>{normalizedRows.length} rows x {columns.length} columns</span>
        </div>
      </div>
    )
  }

  const renderProgressData = (data: ProgressData) => {
    // Check if data is table format
    if (data.format === 'table' && data.columns && Array.isArray(data.rows)) {
      return renderTable(data.columns, data.rows)
    }

    const allUrls: string[] = [
      ...(data.urls || []),
      ...(data.images || []),
      ...(data.videos || []),
      ...(data.audios || []),
      ...(data.files || []),
    ]
    
    if (allUrls.length === 0) return null
    
    // Categorize URLs by type
    const categorized = {
      images: [] as string[],
      videos: [] as string[],
      audios: [] as string[],
      files: [] as string[],
    }
    
    for (const url of allUrls) {
      const type = getFileType(url)
      switch (type) {
        case 'image':
          categorized.images.push(url)
          break
        case 'video':
          categorized.videos.push(url)
          break
        case 'audio':
          categorized.audios.push(url)
          break
        default:
          categorized.files.push(url)
      }
    }
    
    return (
      <div className="mt-3 space-y-3">
        {/* Images Grid */}
        {categorized.images.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ImageIcon className="w-3 h-3" />
              <span>Images ({categorized.images.length})</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {renderMediaFromUrls(categorized.images)}
            </div>
          </div>
        )}
        
        {/* Videos */}
        {categorized.videos.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Video className="w-3 h-3" />
              <span>Videos ({categorized.videos.length})</span>
            </div>
            <div className="space-y-2">
              {renderMediaFromUrls(categorized.videos)}
            </div>
          </div>
        )}
        
        {/* Audio */}
        {categorized.audios.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Music className="w-3 h-3" />
              <span>Audio ({categorized.audios.length})</span>
            </div>
            <div className="space-y-2">
              {renderMediaFromUrls(categorized.audios)}
            </div>
          </div>
        )}
        
        {/* Documents/Files */}
        {categorized.files.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <FileText className="w-3 h-3" />
              <span>Files ({categorized.files.length})</span>
            </div>
            <div className="space-y-2">
              {renderMediaFromUrls(categorized.files)}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      <div className="flex gap-2 max-w-[85%] mr-auto">
        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-xs font-semibold shrink-0">
          <StepIcon className="w-4 h-4" />
        </div>

        {/* Message content */}
        <div className="flex flex-col gap-1 items-start">
          {/* Step label */}
          <span className="text-xs text-muted-foreground font-medium px-1">
            {stepLabel}
          </span>
          
          {/* Bubble */}
          <div className={cn(
            "px-4 py-3 rounded-2xl rounded-bl-md bg-card border border-border",
            message.status === 'error' && "border-destructive/50 bg-destructive/5"
          )}>
            {/* Status header */}
            <div className="flex items-center gap-2 mb-1">
              {renderStatusIcon()}
              <span className={cn(
                "text-xs font-medium capitalize",
                message.status === 'processing' && "text-primary",
                message.status === 'success' && "text-green-500",
                message.status === 'error' && "text-destructive"
              )}>
                {message.status || 'processing'}
              </span>
            </div>
            
            {/* Message content */}
            <p className="text-sm text-card-foreground whitespace-pre-wrap break-words">
              {message.content}
            </p>
            
            {/* Render media from progressData */}
            {message.progressData && renderProgressData(message.progressData)}
          </div>

          {/* Timestamp */}
          {showTimestamp && (
            <span className="text-[10px] text-muted-foreground px-1">
              {formatTime(message.timestamp)}
            </span>
          )}
        </div>
      </div>

      {/* Image modal */}
      {expandedImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/90 backdrop-blur-sm"
          onClick={() => setExpandedImage(null)}
        >
          <button 
            className="absolute top-4 right-4 p-2 bg-background rounded-full"
            onClick={() => setExpandedImage(null)}
          >
            <X className="w-6 h-6 text-foreground" />
          </button>
          <img
            src={expandedImage || "/placeholder.svg"}
            alt="Expanded view"
            className="max-w-[90vw] max-h-[90vh] rounded-lg object-contain"
            crossOrigin="anonymous"
          />
        </div>
      )}
    </>
  )
}
