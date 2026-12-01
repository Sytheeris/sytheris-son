const XAI_URL = 'https://api.x.ai/v1/chat/completions'

type Msg = { role: 'user' | 'assistant'; content: string }

export async function grokStream(messages: Msg[], systemPrompt: string) {
  const key = process.env.XAI_API_KEY
  if (!key) throw new Error('XAI_API_KEY tanimli degil')
  const models = [process.env.XAI_MODEL, 'grok-4-1-fast', 'grok-3-mini'].filter(Boolean) as string[]
  let lastError = ''
  for (const model of models) {
    const res = await fetch(XAI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        stream: true,
        temperature: 0.8,
        max_tokens: 1200,
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
      }),
    })
    if (!res.ok || !res.body) {
      lastError = `Grok ${res.status}: ${(await res.text()).slice(0, 200)}`
      continue
    }
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    const encoder = new TextEncoder()
    return new ReadableStream<Uint8Array>({
      async start(controller) {
        let buffer = ''
        try {
          while (true) {
            const { value, done } = await reader.read()
            if (done) break
            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split('\n')
            buffer = lines.pop() ?? ''
            for (const line of lines) {
              if (!line.startsWith('data:')) continue
              const payload = line.slice(5).trim()
              if (!payload || payload === '[DONE]') continue
              try {
                const json = JSON.parse(payload)
                const text = json.choices?.[0]?.delta?.content ?? ''
                if (text) controller.enqueue(encoder.encode(text))
              } catch {}
            }
          }
        } finally {
          controller.close()
        }
      },
    })
  }
  throw new Error(lastError || 'Grok yanit vermedi')
}