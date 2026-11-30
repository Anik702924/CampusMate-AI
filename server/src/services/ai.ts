export async function completeJson(prompt: string, system = 'You are a helpful academic AI assistant.') {
  const apiKey = process.env.AI_API_KEY
  const baseUrl = process.env.AI_API_BASE_URL || 'https://api.openai.com/v1'
  const model = process.env.AI_MODEL || 'gpt-4o-mini'
  if (!apiKey) return null
  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    }),
  })
  if (!response.ok) {
    throw Object.assign(
      new Error(`AI provider request failed (${response.status}). Check AI_API_KEY, AI_API_BASE_URL, and AI_MODEL.`),
      { status: 502 },
    )
  }
  const payload = await response.json() as { choices?: Array<{ message?: { content?: string } }> }
  const content = payload.choices?.[0]?.message?.content
  if (!content) throw new Error('AI provider returned no content')
  return JSON.parse(content)
}
