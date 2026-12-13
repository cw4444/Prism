import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generateTimelines, parseTimelines } from './api.js'
import { rankModels, detectProvider } from './providers.js'
import handler from '../api/provider.js'

const models = (...ids) => ({ data: ids.map(id => ({ id })) })
const timelines = [...'ABCDE'].map(id => ({
  timeline_id: id, title: 'Title '+id, place: 'Place '+id, entry: 'Page '+id, mood: 'quiet',
}))
const text = JSON.stringify(timelines)
const reading = { date: '2026-12-13', traits: 'wry', entry: 'PRIVATE' }
test('recognises provider key prefixes and leaves ambiguous keys alone', () => {
  assert.equal(detectProvider(' sk-ant-example '), 'anthropic')
  assert.equal(detectProvider('xai-example'), 'xai')
  assert.equal(detectProvider('sk-proj-example'), 'openai')
  assert.equal(detectProvider('sk-svcacct-example'), 'openai')
  assert.equal(detectProvider('sk-example'), null)
  assert.equal(detectProvider(''), null)
})
const outputs = {
  anthropic: { content: [{ type: 'thinking', thinking: '...' }, { type: 'text', text }] },
  openai: { output: [{ type: 'reasoning' }, { type: 'message', content: [{ type: 'output_text', text }] }] },
  xai: { choices: [{ message: { content: text } }] },
}

function mockRequests(t, responses) {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, ...JSON.parse(options.body) })
    assert.ok(responses.length, 'Unexpected extra provider request')
    const response = responses.shift()
    return new Response(JSON.stringify(typeof response.status === 'number' ? response.data : response), { status: response.status || 200 })
  })
  return calls
}

test('ranks future versions numerically and excludes specialist models', () => {
  assert.equal(rankModels('openai', models('gpt-9', 'gpt-10', 'gpt-11-pro', 'gpt-11-mini', 'gpt-11-codex', 'gpt-image-12').data)[0], 'gpt-10')
  assert.equal(rankModels('anthropic', models('claude-opus-12', 'claude-sonnet-9', 'claude-sonnet-10').data)[0], 'claude-sonnet-10')
  assert.equal(rankModels('xai', models('grok-9', 'grok-10', 'grok-11-heavy', 'grok-imagine-image').data)[0], 'grok-10')
  assert.equal(rankModels('openai', models('gpt-9-2026-01-01', 'gpt-9').data)[0], 'gpt-9')
})

for (const [provider, model] of [['anthropic', 'claude-sonnet-10'], ['openai', 'gpt-10'], ['xai', 'grok-10']]) {
  test(`${provider}: discovers model and parses generation`, async t => {
    const calls = mockRequests(t, [models(model), outputs[provider]])
    assert.deepEqual(await generateTimelines(reading, { provider, apiKey: ' test-key ' }), timelines)
    assert.equal(calls[0].action, 'models')
    assert.equal(calls[1].body.model, model)
    assert.equal(calls[1].provider, provider)
    const sent = JSON.stringify(calls[1].body)
    assert.doesNotMatch(sent, /PRIVATE/)
    assert.match(sent, /causally isolated/)
    assert.match(sent, /wry/)
    assert.equal(calls[1].apiKey, 'test-key')
    assert.ok(calls.every(c => c.url === '/api/provider'))
    if (provider === 'openai') {
      assert.equal(calls[1].body.store, false)
      assert.equal(calls[1].body.max_tokens, undefined)
    }
  })
}

test('custom override bypasses discovery', async t => {
  const calls = mockRequests(t, [outputs.xai])
  await generateTimelines(reading, { provider: 'xai', apiKey: 'test', model: ' custom-model ' })
  assert.equal(calls.length, 1)
  assert.equal(calls[0].body.model, 'custom-model')
})

test('Anthropic model listing follows pagination', async t => {
  const calls = mockRequests(t, [{ ...models('claude-haiku-10'), has_more: true, last_id: 'cursor' }, models('claude-sonnet-10'), outputs.anthropic])
  await generateTimelines(reading, { provider: 'anthropic', apiKey: 'test' })
  assert.equal(calls[1].after, 'cursor')
  assert.equal(calls[2].body.model, 'claude-sonnet-10')
})

test('retired automatic model falls back, but explicit overrides do not', async t => {
  const unavailable = { status: 404, data: { error: { code: 'model_not_found', message: 'Model retired' } } }
  const calls = mockRequests(t, [models('gpt-10', 'gpt-9'), unavailable, outputs.openai, unavailable])
  await generateTimelines(reading, { provider: 'openai', apiKey: 'test' })
  assert.equal(calls[2].body.model, 'gpt-9')
  await assert.rejects(generateTimelines(reading, { provider: 'openai', apiKey: 'test', model: 'gpt-10' }), /retired/)
  assert.equal(calls.length, 4)
})

for (const status of [401, 429, 500]) {
  test(`does not retry ${status} errors`, async t => {
    const calls = mockRequests(t, [models('gpt-10', 'gpt-9'), { status, data: { error: { message: 'Provider refused request' } } }])
    await assert.rejects(generateTimelines(reading, { provider: 'openai', apiKey: 'test' }), /refused/)
    assert.equal(calls.length, 2)
  })
}

test('empty model lists and truncated output give actionable errors', async t => {
  mockRequests(t, [models(), { status: 200, data: { status: 'incomplete' } }])
  await assert.rejects(generateTimelines(reading, { provider: 'openai', apiKey: 'test' }), /override/)
  await assert.rejects(generateTimelines(reading, { provider: 'openai', apiKey: 'test', model: 'custom' }), /another model/)
})

async function relay(input, method = 'POST') {
  const result = { headers: {} }
  await handler({ method, body: input }, {
    setHeader(name, value) { result.headers[name] = value },
    set statusCode(value) { result.status = value },
    end(value) { result.data = JSON.parse(value) },
  })
  return result
}

test('relay uses fixed provider URLs and provider-specific authentication', async t => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, ...options })
    return new Response(JSON.stringify(models('example')))
  })
  for (const provider of ['anthropic', 'openai', 'xai']) {
    const result = await relay({ provider, apiKey: 'test', action: 'models', after: 'a/b' })
    assert.equal(result.status, 200)
    assert.equal(result.headers['Cache-Control'], 'no-store')
  }
  assert.equal(calls[0].url, 'https://api.anthropic.com/v1/models?after_id=a%2Fb')
  assert.equal(calls[0].headers['x-api-key'], 'test')
  assert.equal(calls[1].url, 'https://api.openai.com/v1/models')
  assert.equal(calls[2].url, 'https://api.x.ai/v1/models')
  assert.equal(calls[2].headers.Authorization, 'Bearer test')
  await relay({ provider: 'openai', apiKey: 'test', action: 'generate', body: { model: 'custom' } })
  assert.equal(calls[3].url, 'https://api.openai.com/v1/responses')
  assert.equal(calls[3].method, 'POST')
})

test('relay rejects invalid providers and methods before contacting upstream', async () => {
  assert.equal((await relay({ provider: 'https://evil.example', apiKey: 'test', action: 'models' })).status, 400)
  assert.equal((await relay({ provider: 'constructor', apiKey: 'test', action: 'models' })).status, 400)
  assert.equal((await relay({}, 'GET')).status, 405)
})

test('only the chosen life travels with a revisit request', async t => {
  const again = [{ ...timelines[2], entry: 'A later day.' }]
  const calls = mockRequests(t, [{ content: [{ type: 'text', text: JSON.stringify(again) }] }])
  const result = await generateTimelines({
    pages: [{ ...timelines[2], model: 'OLD', hidden: 'PRIVATE' }],
    entry: 'PRIVATE', worlds: timelines, interval: 'One year later',
  }, { provider: 'anthropic', model: 'test', apiKey: 'test', distortion: 'time_shift' })
  assert.deepEqual(result, again)
  const body = calls[0].body
  assert.match(body.system, /Time Shift/)
  assert.deepEqual(JSON.parse(body.messages[0].content), {
    pages: [timelines[2]], interval: 'One year later',
  })
})

test('invalid, duplicate, incomplete and misdirected pages are rejected', () => {
  for (const rows of [[], timelines.slice(1), [...timelines, timelines[0]],
    timelines.map(t => ({ ...t, entry: 'same' })),
    timelines.map(t => ({ ...t, title: null }))]) {
    assert.throws(() => parseTimelines(JSON.stringify(rows)), /Incomplete/)
  }
  assert.throws(() => parseTimelines(JSON.stringify([timelines[1]]), 'A'), /Incomplete/)
  assert.deepEqual(parseTimelines('```json\n' + text + '\n```'), timelines)
})

test('home art accepts only known scene fields and stays out of diary text', () => {
  const landscape = { terrain: 'coast', light: 'mist', landmark: 'sailboat' }
  const rows = timelines.map(t => ({ ...t, landscape: { ...landscape, svg: '<foreignObject/>' } }))
  assert.deepEqual(parseTimelines(JSON.stringify(rows))[0].landscape, landscape)
  assert.equal(parseTimelines(JSON.stringify([rows[0]]), 'A')[0].landscape, undefined)
  rows[0].landscape = { terrain: 'invalid' }
  assert.deepEqual(parseTimelines(JSON.stringify(rows))[0], timelines[0])
})
