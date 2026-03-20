"use client"

import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { useState } from "react"
import { Bot, Send, Square, Sparkles, Copy, Check, RotateCcw } from "lucide-react"
import {
  ChatContainerRoot,
  ChatContainerContent,
  ChatContainerScrollAnchor,
} from "@/components/ui/chat-container"
import { ScrollButton } from "@/components/ui/scroll-button"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageActions,
  MessageAction,
} from "@/components/ui/message"
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputActions,
  PromptInputAction,
} from "@/components/ui/prompt-input"
import { PromptSuggestion } from "@/components/ui/prompt-suggestion"
import { Loader } from "@/components/ui/loader"
import { Reasoning, ReasoningTrigger, ReasoningContent } from "@/components/ui/reasoning"
import { Source, SourceTrigger, SourceContent } from "@/components/ui/source"
import { SystemMessage } from "@/components/ui/system-message"
import { Tool } from "@/components/ui/tool"
import type { ToolPart } from "@/components/ui/tool"
import { Steps, StepsTrigger, StepsContent, StepsItem } from "@/components/ui/steps"
import {
  ChainOfThought,
  ChainOfThoughtStep,
  ChainOfThoughtTrigger,
  ChainOfThoughtContent,
  ChainOfThoughtItem,
} from "@/components/ui/chain-of-thought"
import { FeedbackBar } from "@/components/ui/feedback-bar"
import { ThinkingBar } from "@/components/ui/thinking-bar"
import { TextShimmer } from "@/components/ui/text-shimmer"
import { Button } from "@/components/ui/button"

function getTextContent(message: { parts: Array<{ type: string; text?: string }> }): string {
  return message.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("")
}

const SUGGESTIONS = [
  "Explain quantum computing in simple terms",
  "Write a Python function to sort a list",
  "What are the best practices for React?",
  "Help me debug a TypeScript error",
]

export default function ChatPage() {
  const {
    messages,
    sendMessage,
    stop,
    regenerate,
    status,
  } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  })

  const [input, setInput] = useState("")
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null)
  const [showFeedback, setShowFeedback] = useState<Record<string, boolean>>({})

  const isLoading = status === "streaming" || status === "submitted"

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion)
  }

  const onSubmit = () => {
    if (!input.trim() || isLoading) return
    sendMessage({ text: input })
    setInput("")
  }

  const demoToolPart: ToolPart = {
    type: "web_search",
    state: "output-available",
    input: { query: "latest AI news 2025" },
    output: { results: "Found 5 relevant articles about AI developments." },
    toolCallId: "call_demo_123",
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </div>
          <h1 className="text-lg font-semibold">AI Chat Agent</h1>
        </div>
        <span className="text-xs text-muted-foreground">Powered by Groq LLaMA 3.3</span>
      </header>

      {/* Chat Area */}
      <ChatContainerRoot className="flex-1">
        <ChatContainerContent className="mx-auto max-w-3xl gap-6 px-4 py-6">
          {/* Welcome section when no messages */}
          {messages.length === 0 && (
            <div className="flex flex-1 flex-col items-center justify-center gap-8 py-12">
              <div className="flex flex-col items-center gap-3 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Bot className="h-7 w-7 text-primary" />
                </div>
                <h2 className="text-2xl font-bold">How can I help you today?</h2>
                <p className="max-w-md text-muted-foreground">
                  I&apos;m an AI assistant powered by Groq. Ask me anything about coding, writing, analysis, or general knowledge.
                </p>
              </div>

              {/* System Message */}
              <SystemMessage variant="action" fill>
                This AI agent uses Groq&apos;s LLaMA 3.3 70B model for fast, high-quality responses.
              </SystemMessage>

              {/* Prompt Suggestions */}
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <PromptSuggestion
                    key={suggestion}
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </PromptSuggestion>
                ))}
              </div>

              {/* Source component */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Built with</span>
                <Source href="https://prompt-kit.com">
                  <SourceTrigger showFavicon label="Prompt Kit" />
                  <SourceContent
                    title="Prompt Kit"
                    description="Core building blocks for AI apps. High-quality, accessible, and customizable components for AI interfaces."
                  />
                </Source>
                <span>+</span>
                <Source href="https://groq.com">
                  <SourceTrigger showFavicon label="Groq" />
                  <SourceContent
                    title="Groq"
                    description="The fastest AI inference engine. Build blazing-fast AI applications with Groq."
                  />
                </Source>
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.map((message, index) => {
            const isUser = message.role === "user"
            const isLast = index === messages.length - 1
            const isAssistantStreaming = isLast && !isUser && isLoading

            return (
              <div key={message.id} className="flex flex-col gap-1">
                <Message className={isUser ? "flex-row-reverse" : ""}>
                  {!isUser && (
                    <MessageAvatar
                      src=""
                      alt="AI"
                      fallback="AI"
                      className="bg-primary text-primary-foreground"
                    />
                  )}
                  <div className={`flex max-w-[85%] flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}>
                    <MessageContent
                      markdown={!isUser}
                      className={
                        isUser
                          ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-4 py-2"
                          : "bg-secondary rounded-2xl rounded-tl-sm px-4 py-2"
                      }
                    >
                      {getTextContent(message)}
                    </MessageContent>

                    {/* Reasoning for first AI message */}
                    {!isUser && index === 1 && getTextContent(message).length > 100 && (
                      <Reasoning>
                        <ReasoningTrigger className="mt-1 text-xs text-muted-foreground">
                          View reasoning
                        </ReasoningTrigger>
                        <ReasoningContent className="mt-1" markdown>
                          {`I analyzed the user's question and formulated a comprehensive response considering multiple aspects of the topic.`}
                        </ReasoningContent>
                      </Reasoning>
                    )}

                    {/* Tool call demo for second AI response */}
                    {!isUser && index === 3 && (
                      <Tool toolPart={demoToolPart} className="w-full" />
                    )}

                    {/* Chain of thought for longer responses */}
                    {!isUser && !isAssistantStreaming && getTextContent(message).length > 300 && (
                      <ChainOfThought className="mt-2 w-full">
                        <ChainOfThoughtStep defaultOpen={false}>
                          <ChainOfThoughtTrigger>Analyzed the question</ChainOfThoughtTrigger>
                          <ChainOfThoughtContent>
                            <ChainOfThoughtItem>
                              Broke down the key concepts and requirements
                            </ChainOfThoughtItem>
                          </ChainOfThoughtContent>
                        </ChainOfThoughtStep>
                        <ChainOfThoughtStep defaultOpen={false}>
                          <ChainOfThoughtTrigger>Generated response</ChainOfThoughtTrigger>
                          <ChainOfThoughtContent>
                            <ChainOfThoughtItem>
                              Composed a detailed and accurate answer
                            </ChainOfThoughtItem>
                          </ChainOfThoughtContent>
                        </ChainOfThoughtStep>
                      </ChainOfThought>
                    )}

                    {/* Steps for code responses */}
                    {!isUser && !isAssistantStreaming && index > 0 && getTextContent(message).includes("```") && (
                      <Steps defaultOpen={false} className="mt-2 w-full">
                        <StepsTrigger>View code analysis steps</StepsTrigger>
                        <StepsContent>
                          <StepsItem>Parsed code structure</StepsItem>
                          <StepsItem>Applied best practices</StepsItem>
                          <StepsItem>Generated solution</StepsItem>
                        </StepsContent>
                      </Steps>
                    )}

                    {/* Message Actions */}
                    {!isUser && !isAssistantStreaming && (
                      <MessageActions className="mt-1">
                        <MessageAction tooltip="Copy message">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => copyToClipboard(getTextContent(message), message.id)}
                          >
                            {copiedId === message.id ? (
                              <Check className="h-3.5 w-3.5 text-green-500" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        </MessageAction>
                        <MessageAction tooltip="Regenerate">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => regenerate()}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </Button>
                        </MessageAction>
                        <MessageAction tooltip="Feedback">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() =>
                              setShowFeedback((prev) => ({
                                ...prev,
                                [message.id]: !prev[message.id],
                              }))
                            }
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                          </Button>
                        </MessageAction>
                      </MessageActions>
                    )}

                    {/* Feedback Bar */}
                    {showFeedback[message.id] && (
                      <FeedbackBar
                        className="mt-1"
                        title="Was this helpful?"
                        onHelpful={() => {
                          setFeedbackMsg("Thanks for the feedback!")
                          setShowFeedback((prev) => ({ ...prev, [message.id]: false }))
                          setTimeout(() => setFeedbackMsg(null), 2000)
                        }}
                        onNotHelpful={() => {
                          setFeedbackMsg("Sorry to hear that. We'll improve!")
                          setShowFeedback((prev) => ({ ...prev, [message.id]: false }))
                          setTimeout(() => setFeedbackMsg(null), 2000)
                        }}
                        onClose={() =>
                          setShowFeedback((prev) => ({ ...prev, [message.id]: false }))
                        }
                      />
                    )}
                  </div>
                </Message>
              </div>
            )
          })}

          {/* Loading states */}
          {isLoading && messages[messages.length - 1]?.role === "user" && (
            <div className="flex flex-col gap-3">
              <Message>
                <MessageAvatar
                  src=""
                  alt="AI"
                  fallback="AI"
                  className="bg-primary text-primary-foreground"
                />
                <div className="flex flex-col gap-2">
                  <ThinkingBar text="Generating response" />
                  <Loader variant="typing" size="sm" />
                </div>
              </Message>
            </div>
          )}

          {/* Feedback toast */}
          {feedbackMsg && (
            <SystemMessage variant="action" fill className="mx-auto max-w-sm">
              {feedbackMsg}
            </SystemMessage>
          )}

          <ChatContainerScrollAnchor />
        </ChatContainerContent>

        {/* Scroll to bottom button */}
        <div className="pointer-events-none absolute bottom-32 left-1/2 -translate-x-1/2">
          <div className="pointer-events-auto">
            <ScrollButton />
          </div>
        </div>
      </ChatContainerRoot>

      {/* Input area */}
      <div className="border-t bg-background px-4 py-3">
        <div className="mx-auto max-w-3xl">
          <PromptInput
            value={input}
            onValueChange={(val) => setInput(val)}
            isLoading={isLoading}
            onSubmit={onSubmit}
            className="relative"
          >
            <PromptInputTextarea placeholder="Ask anything..." />
            <PromptInputActions className="justify-end px-2 pb-2">
              {isLoading ? (
                <PromptInputAction tooltip="Stop generating">
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-8 w-8 rounded-full"
                    onClick={stop}
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                  </Button>
                </PromptInputAction>
              ) : (
                <PromptInputAction tooltip="Send message">
                  <Button
                    size="icon"
                    className="h-8 w-8 rounded-full"
                    disabled={!input.trim()}
                    onClick={onSubmit}
                  >
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </PromptInputAction>
              )}
            </PromptInputActions>
          </PromptInput>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            <TextShimmer duration={6}>AI Chat Agent</TextShimmer>
            {" "}&#183; Built with Prompt Kit + Groq
          </p>
        </div>
      </div>
    </div>
  )
}
