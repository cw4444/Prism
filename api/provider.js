const endpoints = {
  anthropic: { base: 'https://api.anthropic.com/v1', generate: '/messages' },
  openai: { base: 'https://api.openai.com/v1', generate: '/responses' },
  xai: { base: 'https://api.x.ai/v1', generate: '/chat/completions' },
}

// Vercel handler, also mounted by Vite for local development/preview.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', 'application/json')
  const send = (status, data) => {
    res.statusCode = status
    res.end(JSON.stringify(data))
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return send(405, { error: { message: 'Use POST for provider requests.' } })
  }
  let input
  try {
    if (req.body) input = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    else {
      let raw = ''
      for await (const chunk of req) {
        raw += chunk
        if (raw.length > 1_000_000) return send(413, { error: { message: 'Entry is too large.' } })
      }
      input = JSON.parse(raw)
    }
  } catch {
    return send(400, { error: { message: 'Invalid request.' } })
  }
  const { provider, apiKey, action, body, after } = input || {}
  if (!Object.hasOwn(endpoints, provider) || !['models', 'generate'].includes(action) ||
      typeof apiKey !== 'string' || !apiKey.trim() ||
      (action === 'generate' && (typeof body?.model !== 'string' || !body.model.trim()))) {
    return send(400, { error: { message: 'Choose a provider and supply an API key and model.' } })
  }
  const config = endpoints[provider]
  const headers = provider === 'anthropic'
    ? { 'x-api-key': apiKey.trim(), 'anthropic-version': '2023-06-01' }
    : { Authorization: `Bearer ${apiKey.trim()}` }
  headers['Content-Type'] = 'application/json'
  const path = action === 'models' ? '/models' : config.generate
  const cursor = action === 'models' && provider === 'anthropic' && typeof after === 'string'
    ? `?after_id=${encodeURIComponent(after)}` : ''
  try {
    const response = await fetch(`${config.base}${path}${cursor}`, {
      method: action === 'models' ? 'GET' : 'POST',
      headers,
      ...(action === 'generate' ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(120_000),
    })
    const data = await response.json().catch(() => ({ error: { message: `Provider error: ${response.status}` } }))
    return send(response.status, data)
  } catch {
    return send(502, { error: { message: 'Could not reach the provider, or the request timed out. Please try again.' } })
  }
}
