import { createGroq } from "@ai-sdk/groq";
import { streamText, createUIMessageStreamResponse } from "ai";

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
});

interface UIMessagePart {
  type: string;
  text?: string;
}

interface IncomingMessage {
  role: "user" | "assistant" | "system";
  content?: string;
  parts?: UIMessagePart[];
}

function convertMessages(messages: IncomingMessage[]) {
  return messages.map((msg) => {
    if (msg.content !== undefined) {
      return { role: msg.role, content: msg.content };
    }
    if (msg.parts) {
      const text = msg.parts
        .filter((p) => p.type === "text" && p.text)
        .map((p) => p.text)
        .join("");
      return { role: msg.role, content: text };
    }
    return { role: msg.role, content: "" };
  });
}

export async function POST(req: Request) {
  const { messages } = await req.json();

  const converted = convertMessages(messages);

  const result = streamText({
    model: groq("llama-3.3-70b-versatile"),
    system: `You are a helpful, knowledgeable AI assistant. You can help with coding, writing, analysis, math, and general questions. 
When providing code, use markdown code blocks with the language specified.
Be concise but thorough. Use markdown formatting for readability.`,
    messages: converted,
  });

  return createUIMessageStreamResponse({
    stream: result.toUIMessageStream(),
  });
}
