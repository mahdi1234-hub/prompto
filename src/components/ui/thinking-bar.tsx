"use client"

import { cn } from "@/lib/utils"
import { TextShimmer } from "./text-shimmer"

export type ThinkingBarProps = {
  text?: string
  className?: string
}

export function ThinkingBar({ text = "Thinking", className }: ThinkingBarProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2",
        className
      )}
    >
      <div className="flex space-x-1">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
      </div>
      <TextShimmer className="text-sm">{text}</TextShimmer>
    </div>
  )
}
