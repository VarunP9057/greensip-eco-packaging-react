import config from '../../config/environment.js'

export async function callLLM({ systemPrompt, messages, temperature = 0.3 }) {
  // 1. Google Gemini Provider
  if (config.geminiApiKey) {
    try {
      const model = config.chatModel.includes('gemini') ? config.chatModel : 'gemini-1.5-flash'
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.geminiApiKey}`

      const contents = []
      for (const m of messages) {
        contents.push({
          role: m.sender === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }],
        })
      }

      const body = {
        systemInstruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
        contents,
        generationConfig: {
          temperature,
          maxOutputTokens: 1024,
        },
      }

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (res.ok) {
        const data = await res.json()
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text
        if (text) return text.trim()
      }
    } catch (err) {
      console.warn('[LLMService] Gemini call failed, falling back:', err.message)
    }
  }

  // 2. OpenAI Provider
  if (config.openaiApiKey) {
    try {
      const model = config.chatModel.includes('gpt') ? config.chatModel : 'gpt-4o-mini'
      const formatted = []
      if (systemPrompt) {
        formatted.push({ role: 'system', content: systemPrompt })
      }
      for (const m of messages) {
        formatted.push({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text,
        })
      }

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.openaiApiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: formatted,
          temperature,
          max_tokens: 1024,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        const text = data.choices?.[0]?.message?.content
        if (text) return text.trim()
      }
    } catch (err) {
      console.warn('[LLMService] OpenAI call failed, falling back:', err.message)
    }
  }

  // 3. Fallback deterministic generator
  return null
}

export default { callLLM }
