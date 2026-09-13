export const PROVIDERS = {
  anthropic: {
    label: 'Anthropic',
    keyPlaceholder: 'sk-ant-...',
  },
  openai: {
    label: 'OpenAI',
    keyPlaceholder: 'sk-...',
  },
  xai: {
    label: 'xAI (Grok)',
    keyPlaceholder: 'xai-...',
  },
}

export function getProvider(provider) {
  if (!Object.hasOwn(PROVIDERS, provider)) throw new Error('Unknown AI provider')
  return PROVIDERS[provider]
}

export function detectProvider(apiKey) {
  const key = apiKey.trim()
  if (key.startsWith('sk-ant-')) return 'anthropic'
  if (key.startsWith('xai-')) return 'xai'
  if (key.startsWith('sk-proj-') || key.startsWith('sk-svcacct-')) return 'openai'
  // A plain sk- prefix is shared by other services; keep the user's selection.
  return null
}

// Model lists do not identify a provider-recommended default. Prefer standard
// text families, then rank their versions numerically (not by upload date).
export function rankModels(provider, models) {
  getProvider(provider)
  const specialty = /(?:^|-)(?:codex|code|coder|image|imagine|audio|realtime|transcribe|tts|search|research|embedding|moderation|pro|heavy|multiagent|vision)(?:-|$)/i
  const candidates = models.filter(m => typeof m.id === 'string' &&
    !specialty.test(m.id) && !/preview|experimental/.test(m.id) &&
    (provider === 'anthropic' ? /^claude-/.test(m.id) :
      provider === 'openai' ? /^gpt-\d/.test(m.id) : /^grok-\d/.test(m.id)))
  const tier = id => provider === 'anthropic'
    ? (/sonnet/.test(id) ? 0 : /haiku/.test(id) ? 1 : 2)
    : (/mini|nano/.test(id) ? 1 : 0)
  const version = id => (id.replace(/\d{8}|\d{4}-\d{2}-\d{2}/g, '').match(/\d+/g) || []).map(Number)
  return candidates.sort((a, b) => {
    const tierDifference = tier(a.id) - tier(b.id)
    if (tierDifference) return tierDifference
    const av = version(a.id), bv = version(b.id)
    for (let i = 0; i < Math.max(av.length, bv.length); i++) {
      if ((av[i] || 0) !== (bv[i] || 0)) return (bv[i] || 0) - (av[i] || 0)
    }
    const dated = id => /\d{8}|\d{4}-\d{2}-\d{2}/.test(id) ? 1 : 0
    return dated(a.id) - dated(b.id) ||
      (Number(b.created) || Date.parse(b.created_at) || 0) - (Number(a.created) || Date.parse(a.created_at) || 0) ||
      a.id.localeCompare(b.id)
  }).map(m => m.id)
}
