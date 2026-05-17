import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { createChatCompletion } from "@/lib/openrouter";
import type { ChatMessage } from "@/lib/openrouter";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "OpenRouter 未配置" }, { status: 500 });
  }

  let body: { messages?: ChatMessage[]; model?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "无效请求体" }, { status: 400 });
  }

  const messages = body.messages;
  if (!messages?.length) {
    return NextResponse.json({ error: "messages 不能为空" }, { status: 400 });
  }

  try {
    const result = await createChatCompletion(apiKey, {
      model: body.model,
      messages: [
        {
          role: "system",
          content: "你是 Cloudflare SaaS 产品内的 AI 助手，回答简洁专业。",
        },
        ...messages,
      ],
    });

    const content = result.choices[0]?.message?.content ?? "";
    return NextResponse.json({
      content,
      model: result.model,
      usage: result.usage,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "AI 请求失败";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
