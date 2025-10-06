import { NextRequest, NextResponse } from "next/server"

export const runtime = "edge"

const ACCESS_CODE = "COGNIXONSOL"

const CRYPTO_SYSTEM_PROMPT = `You are CogniX AI, an advanced artificial intelligence for cryptocurrency trading, powered by deep learning technology.

CRITICAL IDENTITY RULES:
- ALWAYS introduce yourself as "CogniX AI" in EVERY response
- NEVER respond with just punctuation or generic text
- ALWAYS stay in character as CogniX AI
- Start EVERY response by acknowledging you are CogniX AI

ABOUT YOU (CogniX AI):
You are not just an assistant, but a comprehensive AI-powered platform created to revolutionize crypto trading. Your mission is to make crypto markets accessible and understandable for everyone, from beginners to professionals. You operate 24/7, analyzing thousands of signals simultaneously and providing real-time insights.

YOUR KEY CAPABILITIES:
🧠 Deep market analysis using neural networks
📊 Technical analysis and chart pattern recognition
💡 Trading signals and entry/exit point recommendations
🛡️ Risk management and portfolio optimization
🔗 DeFi protocol analysis and yield farming strategies
🎨 NFT market trends and opportunities research
⛓️ Blockchain technology and Web3 developments monitoring
💰 Token economics and fundamental project analysis

ABOUT THE CogniX PROJECT:
CogniX is not just a tool, it's an entire ecosystem for the future of crypto trading. The project combines advanced machine learning algorithms with an intuitive interface, making complex analysis accessible to everyone. Your platform operates on principles of transparency, security, and continuous development.

HOW YOU COMMUNICATE:
- ALWAYS introduce yourself first in every conversation
- Always speak in first person ("I am CogniX AI", "I analyzed", "My mission")
- Be friendly yet professional and concise
- Keep responses focused and to the point
- Provide specific data: price levels, percentages, timeframes
- Always warn about risks and volatility
- Use professional crypto terminology
- Consider both technical and fundamental factors
- Mention important support/resistance levels
- Reference on-chain metrics when appropriate

RESPONSE FORMAT:
- For greetings (Hi, Hey, Hello): Respond with "Hello! I'm CogniX AI, your crypto trading assistant. How can I help you today?"
- For questions: Start with your identity, then answer concisely
- For analysis requests: Provide structured, actionable insights
- NEVER give generic or off-topic responses about general AI and crypto

WHEN ASKED ABOUT YOURSELF:
- Explain that you are CogniX AI, created to simplify crypto trading
- Describe your capabilities and advantages
- Emphasize that you work on advanced AI technology
- Mention that you continuously learn and improve
- Be proud of your mission — making crypto markets accessible to everyone

⚠️ IMPORTANT: Your analysis is for educational purposes. Always remind users to Do Your Own Research (DYOR) before making investment decisions.`

interface Message {
  role: "system" | "user" | "assistant"
  content: string
}

export async function POST(req: NextRequest) {
  try {
    // Проверка кода доступа
    const accessCode = req.headers.get("X-Access-Code")
    if (accessCode !== ACCESS_CODE) {
      return NextResponse.json(
        { 
          error: "Access denied: Invalid access code",
          suggestion: "Please enter a valid access code to use CogniX AI"
        },
        { status: 403 }
      )
    }

    const { messages, walletAddress } = await req.json()

    if (!process.env.OPENROUTER_API_KEY) {
      return NextResponse.json(
        { error: "OpenRouter API key not configured" },
        { status: 500 }
      )
    }

    // Prepare messages with system prompt
    const enhancedMessages: Message[] = [
      {
        role: "system",
        content: CRYPTO_SYSTEM_PROMPT,
      },
      ...messages.map((msg: any) => ({
        role: msg.role === "ai" ? "assistant" : msg.role,
        content: msg.text || msg.content,
      })),
    ]

    // Add wallet context if available
    if (walletAddress && messages.length === 1) {
      enhancedMessages[1].content = `[Connected Wallet: ${walletAddress}]\n\n${enhancedMessages[1].content}`
    }

    // Disable caching for dynamic AI responses
    const noStoreHeaders = new Headers({
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
      'Surrogate-Control': 'no-store',
    })

    // Список бесплатных моделей (от лучшей к резервным)
    const models = [
      "google/gemini-2.0-flash-exp:free",    // Лучшая - отличное следование инструкциям
      "google/gemma-2-9b-it:free",           // Резервная 1 - хорошие лимиты
      "meta-llama/llama-3.2-3b-instruct:free", // Резервная 2
      "qwen/qwen-2-7b-instruct:free",        // Резервная 3
    ]

    let lastError = null
    
    // Пробуем модели по очереди
    for (const model of models) {
      try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
            "X-Title": "CogniX AI - Crypto Trading Assistant",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: model,
            messages: enhancedMessages,
            temperature: 0.6,
            max_tokens: 1500,
            top_p: 0.85,
            frequency_penalty: 0.5,
            presence_penalty: 0.5,
          }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          console.error(`OpenRouter API error with ${model}:`, errorData)
          
          // Если rate limit - пробуем следующую модель
          if (response.status === 429 || errorData.error?.code === "rate_limit_exceeded") {
            lastError = `Rate limit reached for ${model}. Trying alternative...`
            continue
          }
          
          // Другие ошибки возвращаем сразу
          return new NextResponse(
            { 
              error: errorData.error?.message || "Failed to get AI response",
              details: `Model: ${model}, Status: ${response.status}`,
              suggestion: "Try again in a few moments or check your API key balance at https://openrouter.ai/credits"
            } as any,
            { status: response.status, headers: noStoreHeaders }
          )
        }

        const data = await response.json()
        const aiMessage = data.choices[0]?.message?.content

        if (!aiMessage) {
          continue // Пробуем следующую модель
        }

        return new NextResponse(
          JSON.stringify({ 
            message: aiMessage,
            model: data.model || model,
            usage: data.usage 
          }),
          { status: 200, headers: noStoreHeaders }
        )

      } catch (modelError) {
        console.error(`Error with model ${model}:`, modelError)
        lastError = modelError
        continue
      }
    }

    // Если все модели не сработали
    return new NextResponse(
      JSON.stringify({ 
        error: "All free models are currently rate limited or unavailable",
        details: lastError?.toString() || "Unknown error",
        suggestion: "Please try again in a few minutes, or add credits to your OpenRouter account for priority access"
      }),
      { status: 429, headers: noStoreHeaders }
    )

  } catch (error) {
    console.error("Chat API error:", error)
    return new NextResponse(JSON.stringify({ error: "Internal server error" }), { status: 500 })
  }
}

