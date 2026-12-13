import { Landscape, Postcard } from './Landscape.jsx'
import { sample } from './sample.js'
import { useState } from 'react'
import { generateTimelines } from './api'
import { PROVIDERS, getProvider, detectProvider } from './providers'
import './App.css'

const REALITY_DISTORTIONS = [
  { value: 'time_shift', label: 'Time Shift', desc: 'Past or future is altered' },
  { value: 'identity_swap', label: 'Identity Swap', desc: 'You ≠ you' },
  { value: 'motivation_inversion', label: 'Motivation Inversion', desc: 'You want the opposite' },
  { value: 'physics_tweak', label: 'Physics Tweak', desc: 'Something subtle is off' },
  { value: 'observer_change', label: 'Observer Change', desc: "You're not the main POV" },
]

const CONSTRAINTS = [
  { value: 'cant_speak', label: "Can't Speak", desc: 'You are unable to speak' },
  { value: 'know_outcome', label: 'Know the Outcome', desc: 'You already know how it ends' },
  { value: 'external_control', label: 'External Control', desc: 'Someone else is controlling events' },
  { value: 'unreliable_memory', label: 'Unreliable Memory', desc: 'Memory cannot be trusted' },
  { value: 'being_watched', label: 'Being Watched', desc: "You're being observed" },
]

const OUTCOME_STYLES = [
  { value: 'quiet_tragedy', label: 'Quiet Tragedy' },
  { value: 'cosmic_horror', label: 'Cosmic Horror' },
  { value: 'absurd_comedy', label: 'Absurd Comedy' },
  { value: 'bittersweet_acceptance', label: 'Bittersweet Acceptance' },
  { value: 'inevitable', label: 'This Was Inevitable' },
]

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

const STORAGE_KEY = 'prism-history'
const SETTINGS_KEY = 'prism-settings'

const offline = location.protocol === 'file:'
const demo = { id: 'sample', worlds: sample, date: 'Sample collection', entry: '' }
const options = [
  ['distortion', 'Reality distortion', REALITY_DISTORTIONS],
  ['constraint', 'Constraint', CONSTRAINTS],
  ['outcomeStyle', 'Tone', OUTCOME_STYLES],
]

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback }
  catch { return fallback }
}

function legacy(record) {
  if (record.worlds) return record
  return { ...record, legacy: true, worlds: record.timelines.map(t => [t]) }
}

function download(record) {
  const lines = ['# Prism', record.date]
  if (record.entry) lines.push('## Private entry', record.entry)
  if (record.traits) lines.push('## Dispositions', record.traits)
  if (record.options) lines.push(Object.values(record.options).filter(Boolean).join(' · '))
  for (const pages of record.worlds) {
    for (const page of pages) {
      lines.push('## ' + [page.timeline_id, page.place, page.title, page.elapsed].filter(Boolean).join(' · '),
        [page.mood, page.provider, page.model].filter(Boolean).join(' · '), page.branch_point, page.entry)
    }
  }
  const a = document.createElement('a')
  a.download = 'Prism-' + record.id + '.md'
  a.href = URL.createObjectURL(new Blob([lines.filter(Boolean).join('\n\n')], { type: 'text/markdown' }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}

function App() {
  const [history, setHistory] = useState(() => read(STORAGE_KEY, []))
  const [record, setRecord] = useState(demo)
  const [view, setView] = useState(offline ? 'read' : 'write')
  const [index, setIndex] = useState(0)
  const [page, setPage] = useState(0)
  const [entry, setEntry] = useState('')
  const [traits, setTraits] = useState('')
  const [effects, setEffects] = useState({})
  const [interval, setIntervalChoice] = useState('One month later')
  const [provider, setProvider] = useState(() => {
    const saved = read(SETTINGS_KEY, {})
    return Object.hasOwn(PROVIDERS, saved.provider) ? saved.provider : 'anthropic'
  })
  const [overrides, setOverrides] = useState(() => read(SETTINGS_KEY, {}).modelOverrides || {})
  const [keys, setKeys] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [warning, setWarning] = useState('')
  const [used, setUsed] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const key = keys[provider] || ''
  const pages = record.worlds[index]
  const current = pages[page]
  const isDemo = record.id === demo.id
  const config = getProvider(provider)

  function navigate(next) {
    setView(next)
    setError('')
    setSettingsOpen(false)
  }

  function open(item, worldIndex = 0) {
    setRecord(item)
    setIndex(worldIndex)
    setPage(0)
    navigate('read')
  }

  function store(items) {
    setHistory(items)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
      setWarning('')
    } catch {
      setWarning('Could not save the archive. Export your pages before closing this tab.')
    }
  }

  function clearSavedKeys() {
    try {
      localStorage.removeItem(SETTINGS_KEY)
      setKeys({})
      setOverrides({})
      setError('')
    } catch { setError('Could not clear saved settings. Check browser storage permissions.') }
  }

  async function generate(revisit) {
    if (busy || offline || !key.trim()) return
    const choices = revisit ? record.choices : Object.fromEntries(options.map(([id,,values]) =>
      [id, effects[id] === 'random' ? pickRandom(values).value : effects[id] || '']))
    const now = new Date()
    const date = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    setBusy(true)
    setError('')
    setUsed('')
    let model
    try {
      const result = await generateTimelines(revisit ? { pages, interval } : { date, traits: traits.trim() }, {
        ...choices, provider, apiKey: key, model: overrides[provider],
        onModel: name => { model = name; setUsed(name) },
      })
      const attribution = { provider: config.label, model }
      let next
      if (revisit) {
        const additional = { ...result[0], ...attribution, elapsed: interval }
        next = { ...record, worlds: record.worlds.map((w, i) => i === index ? [...w, additional] : w) }
        setRecord(next)
        setPage(pages.length)
      } else {
        next = {
          id: now.getTime(), date, entry, traits, choices,
          options: Object.fromEntries(options.map(([id,,values]) => [id, values.find(v => v.value === choices[id])?.label])),
          worlds: result.map(t => [{ ...t, ...attribution }]),
        }
        open(next)
        setEntry('')
      }
      store([next, ...history.filter(r => r.id !== next.id)])
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  const settings = <>
      <div className="grid">
        <label>Provider<select disabled={busy} value={provider} onChange={e => setProvider(e.target.value)}>
          {Object.entries(PROVIDERS).map(([v,c]) => <option key={v} value={v}>{c.label}</option>)}
        </select></label>
        <label>API key · this tab only<input type="password" aria-label="API key" autoComplete="off" disabled={busy}
          value={key} placeholder={config.keyPlaceholder} onChange={e => {
            const selected = detectProvider(e.target.value) || provider
            setKeys({ ...keys, [selected]: e.target.value })
            setProvider(selected)
          }}/></label>
        <label>Model override<input disabled={busy} placeholder="Automatic" value={overrides[provider] || ''}
          onChange={e => setOverrides({ ...overrides, [provider]: e.target.value })}/></label>
      </div>
      <div className="bar"><small>Automatic chooses a supported model on your selected provider. Provider charges apply.</small>
        <button disabled={busy} onClick={clearSavedKeys}>Clear keys & old settings</button></div>
  </>

  return <main>
    <header className="bar">
      <button className="logo" disabled={busy} onClick={() => offline ? open(demo) : navigate('write')}>
        <svg viewBox="0 0 48 42" width="42" aria-hidden="true">
          <path d="M2 38L22 3L42 38Z" fill="none" stroke="#e7dfff" strokeWidth="2"/>
          {['#f7b376','#f48fae','#b89af4','#87ddec'].map((c,i)=>
            <path key={c} d={'M0 23L21 20L48 '+(12+i*6)} fill="none" stroke={c} strokeWidth="1.6"/>)}
        </svg>PRISM
      </button>
      <nav>
        {!isDemo && <button disabled={busy} aria-pressed={view==='read'} onClick={() => navigate('read')}>Current reading</button>}
        <button disabled={busy} aria-pressed={view==='read' && isDemo} onClick={() => open(demo)}>Sample diaries</button>
        {!offline && <button disabled={busy} aria-pressed={view==='archive'} onClick={() => navigate('archive')}>Archive ({history.length})</button>}
        {!offline && view!=='write' && <button disabled={busy} onClick={() => setSettingsOpen(!settingsOpen)} aria-expanded={settingsOpen}>Settings</button>}
        {!offline && <button disabled={busy} className="primary" aria-current={view==='write' ? 'page' : undefined} onClick={() => navigate('write')}>+ New reading</button>}
        {offline && <button onClick={() => download(demo)}>Export Markdown ↓</button>}
      </nav>
    </header>

    {view==='write' && <section className="welcome">
      <div className="intro">
        <div className="kicker">New reading</div>
        <h1>Elsewhere, <i>today.</i></h1>
        <p>Five lives with their own histories. What might you recognise in each of them?</p>
      </div>
      <div className="worlds" role="group" aria-label="Sample diaries">
        {sample.map(([world], i) =>
          <button key={world.place} className="world" disabled={busy} onClick={() => open(demo, i)}
            aria-label={`Read the ${world.place} sample diary`} title={`Read the ${world.place} sample diary`}>
            <Landscape world={world}/>
            <strong>{world.place}</strong>
          </button>
        )}
      </div>
    </section>}
    {!offline && settingsOpen && <section className="panel">{settings}</section>}
    {warning && <p role="alert">{warning}</p>}
    {error && <p role="alert">{error}</p>}
    {busy && <p role="status">Writing with {used || config.label}…</p>}

    {view==='write' && <section className="compose reading-form">
      <label>Your diary · kept here<textarea disabled={busy} value={entry} rows="5" placeholder="What happened here today? Optional. This stays in your browser." onChange={e=>setEntry(e.target.value)}/></label>
      <label>Family resemblance · shared with the model<input disabled={busy} maxLength="400" value={traits} onChange={e=>setTraits(e.target.value)}
        placeholder="Optional. Dry humour, fiercely curious, always notices who’s been left out…"/></label>
      <div className="grid">{options.map(([id,title,values])=><label key={id}>{title}
        <select disabled={busy} value={effects[id] || ''} onChange={e=>setEffects({...effects,[id]:e.target.value})}>
          <option value="">None</option><option value="random">Roll the dice</option>
          {values.map(v=><option key={v.value} value={v.value}>{v.label}</option>)}
        </select></label>)}</div>
      <div className="connection">{settings}</div>
      <p className="fine">Prism sends the date, dispositions and creative settings via its relay to {config.label}. The archive in this browser includes your diary in plain text.</p>
      <button className="primary" disabled={busy || !key.trim()} onClick={()=>generate(false)}>Open five worlds →</button>
    </section>}

    {view==='archive' && <section className="compose">
      <h1>Archive</h1>
      <p>Saved in this browser. Export a copy before clearing site data.</p>
      <button onClick={()=>open(demo)}>Read the sample collection →</button>
      {history.map(item=><div className="bar saved" key={item.id}>
        <button onClick={()=>open(legacy(item))}>{item.worlds ? item.worlds[0][0].title : 'Legacy reading'} · {item.date}</button>
        <button onClick={()=>{
          if (!confirm('Delete this reading and all its pages from the archive?')) return
          if (record.id===item.id) open(demo)
          store(history.filter(r=>r.id!==item.id))
        }}>Delete</button>
      </div>)}
    </section>}

    {view==='read' && <>
      <section className="intro">
        <div className="kicker">{isDemo ? 'Sample collection  /  Fiction' : record.date}</div>
        <h1>Elsewhere, <i>today.</i></h1>
        <p>Five counterparts. Each has a life of her own. None has ever heard of the others.</p>
      </section>
      <div className="worlds">{record.worlds.map(([world], i) =>
        <button className="world" key={i} disabled={busy} aria-pressed={index===i} onClick={()=>{
          setIndex(i);setPage(0);setError('')
        }}>
          <Landscape world={world}/>
          <span className="number">0{i+1}</span>
          <strong>{world.place || world.timeline_id}</strong>
        </button>
      )}</div>
      <article>
        <div className="bar">
          <div className="kicker">{current.place || current.timeline_id} &nbsp; / &nbsp; {current.elapsed || current.mood}</div>
          <div className="bar">
            <button disabled={busy||!page} aria-label="Previous page" onClick={()=>setPage(page-1)}>←</button>
            <small>Page {page+1} of {pages.length}</small>
            <button disabled={busy||page===pages.length-1} aria-label="Next page" onClick={()=>setPage(page+1)}>→</button>
          </div>
        </div>
        <div className="bar story-title">
          <h2>{current.title || current.branch_point}</h2>
          <Postcard world={pages[0]}/>
        </div>
        <div className="prose">{current.entry}</div>
        {current.model && <small>{current.provider} · {current.model}</small>}
        {page<pages.length-1 && <button className="more" disabled={busy} onClick={()=>setPage(page+1)}>Read on · {pages[page+1].elapsed} →</button>}
        {!record.legacy && !isDemo && page===pages.length-1 && <section className="return">
          <p className="fine">A return sends only this life’s diary pages, the interval and creative settings to {config.label}. Provider charges apply.</p>
          <div className="bar"><select aria-label="Time elapsed" disabled={busy} value={interval} onChange={e=>setIntervalChoice(e.target.value)}>
            {['One day later','One month later','One year later','Ten years later'].map(v=><option key={v}>{v}</option>)}
          </select>
          {key.trim()?<button className="primary" disabled={busy} onClick={()=>generate(true)}>Revisit with {config.label} →</button>:
            <button onClick={()=>{setSettingsOpen(true);window.scrollTo(0,0)}}>Add a key to revisit</button>}</div>
        </section>}
      </article>
      {!isDemo && <div className="bar metadata">
        <details><summary>Reading details</summary>
          <p>{Object.values(record.options||{}).filter(Boolean).join(' · ')}</p>
          <p>{record.traits}</p><p>{record.entry}</p>
        </details>
        <button disabled={busy} onClick={()=>download(record)}>Export including diary ↓</button>
      </div>}
    </>}
    <footer>{offline ? 'Offline edition · Ten prewritten pages. Live readings require the Prism app.' : 'Fictional counterpart diaries · Inspired by Ted Chiang’s “Anxiety Is the Dizziness of Freedom”'}</footer>
  </main>
}

export default App
