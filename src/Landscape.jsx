import { memo, useId, useRef } from 'react'
import { sceneFor, seedFor } from './landscape'

// Zenith, middle sky, horizon, sun, distant land, near land, shadow, reflection.
const palettes = {
  dawn: ['#443c84','#e2869c','#ffcf98','#fff1bd','#a95d84','#613c72','#241f49','#f9a291'],
  day: ['#135888','#5cbaca','#ffe1ae','#fff5cb','#508697','#236276','#10374b','#73cfcb'],
  dusk: ['#312453','#b24c73','#ffae68','#ffeaa0','#a24961','#582c59','#211935','#f99573'],
  night: ['#080e32','#293771','#858cca','#fff1c7','#3b4784','#202852','#0c122f','#9294dd'],
  mist: ['#47758c','#aac6c9','#ffe3ba','#ffffe0','#729299','#3e6877','#163846','#a7c9c1'],
  golden: ['#753b61','#ee7954','#ffda77','#fff3b0','#c4543b','#822d42','#351833','#ffc064'],
}

const series = (length, draw) => Array.from({ length }, (_, i) => draw(i))

// A pure coordinate hash keeps each skyline fixed through React renders and repeat visits.
function field(seed) {
  return n => {
    let x = Math.imul(seed + n, 0x45d9f3b)
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b)
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296
  }
}

function Pine({ x, y, size }) {
  return <path transform={`translate(${x} ${y}) scale(${size})`}
    d="M-2 0v-15h-23l12-19-8 1 12-20-6 2 10-21-6 3L0-106 12-69 6-72 16-51 10-54 21-32 13-35 26-15H2V0Z"/>
}

function Buildings({ rand, windows, tall, lit }) {
  const width = tall ? 25 : 32
  return series(tall ? 26 : 21, i => {
    const x = width*i-16
    const height = tall ? 25+125*rand(i+45) : 18+24*rand(i+45)
    return <g key={i} transform={`translate(${x} ${270-height})`}>
      <rect width={width+1} height={height+3}/>
      {tall ? <path d="M5 1v-6h12v6M10-4v-14" stroke="currentColor"/> :
        <path d="M-3 2L14-13 35 2ZM22-5v-9h4v12Z"/>}
      <path d={`M0 0h6v${height}H0Z`} fill={windows} opacity=".14"/>
      {series(Math.floor(height/10), j => <path key={j} fill={windows}
        opacity={rand(i*33+j+10)>(lit ? .48 : .79) ? .88 : .09}
        d={`M8 ${j*10+4}h4v5H8Zm9 0h4v5h-4Z`}/>)}
    </g>
  })
}

function Landmark({ kind, ink, sun, mid, rand, night }) {
  switch (kind) {
    case 'lighthouse': return <>
      <path fill={sun} opacity=".24" d="M5-113L540-182V-73Z"/>
      <path fill={sun} d="M-11-102h22L19 0h-38Z"/>
      <path fill={mid} d="M-13-78h26l2 18h-30ZM-16-39H16l2 18h-36Z"/>
      <path opacity=".45" d="M-11-101H0L-3 0h-16Z"/>
      <path d="M-17-103h34v5h-34ZM-16-119L0-133 16-119Z M-12-120h24v18h-24Z"/>
      <path fill={sun} d="M-8-116H8v11H-8Z"/><path d="M-4 0v-15h8V0ZM-42 0v-21l14-10 14 10V0Z"/>
    </>
    case 'sailboat': return <>
      <path d="M-40-9Q0-5 46-11L30 1H-29Z"/>
      <path stroke={ink} strokeWidth="2" d="M0-8v-81"/>
      <path fill={sun} d="M-3-83Q-34-48-36-15L-3-16ZM4-69L32-18H4Z"/>
    </>
    case 'bridge': return <>
      <path d="M-99 12V-79H-91V12M91 12V-79H99V12M-320-21H320V-15H-320Z"/>
      <path fill="none" stroke={ink} strokeWidth="3" d="M-320-20Q-162-20-95-74Q0 23 95-74Q160-20 320-20"/>
      {series(19,i=><rect key={i} x={i*10-90} y={-25-49*((i-9)/9.5)**2} width="1.5" height={6+49*((i-9)/9.5)**2}/>)}
    </>
    case 'pines': return series(13,i=><Pine key={i} x={i*17-93} y={8} size={.4+rand(i+41)*1.1}/>)
    case 'palms': return [0,1,2].map(i=><g key={i} transform={`translate(${i*40-40} 0) rotate(${i*12-12}) scale(${i===1?1.12:.83})`}>
      <path d="M-5 4Q5-60-2-112Q10-64 5 4Z"/>
      {series(8,j=><path key={j} transform={`translate(0 -110) rotate(${j*38-150})`} d="M0 0Q41-24 60 19Q39 0 0 0Z"/>)}
    </g>)
    case 'acacia': return <path d="M-11 4L-4-57-64-94-12-73-38-104 3-72 54-106 10-60 9 4Z M-9-95Q-104-71-104-97Q-98-119-62-115Q-32-147 13-128Q44-137 65-114Q95-117 103-98Q90-79 43-96Q22-80-9-95Z"/>
    case 'windmill': return <>
      <path d="M-22 0L-12-78 0-95 12-78 22 0Z"/>
      {series(4,i=><path key={i} transform={`translate(0 -70) rotate(${30+90*i})`} d="M-2 0v-65h13v41H2V0Z"/>)}
      <path fill={sun} d="M-3-41H3v9h-6Z"/>
    </>
    case 'cabin': return <>
      <path d="M-43 1v-43H43V1ZM-52-40L-20-71H22L52-40ZM14-56v-23h8v23Z"/>
      <path fill={sun} d="M-33-31h14v15h-14Zm49 0h16v15H16Z"/>
      <path fill="none" stroke={sun} strokeWidth="5" opacity=".45" d="M18-83q20-7 6-18t12-19"/>
    </>
    case 'skyline': case 'village': return <Buildings rand={rand} tall={kind==='skyline'} windows={sun} lit={night}/>
    default: return null
  }
}

export const Landscape = memo(function Landscape({ world }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g,'')
  const { terrain, light, landmark } = sceneFor(world)
  const rand = field(seedFor(world))
  const [top,sky,glow,sun,far,near,ink,reflection] = palettes[light]
  const night = light==='night'
  const water = ['lake','coast','islands','wetlands'].includes(terrain)
  const kind = landmark==='none' && terrain==='city' ? 'skyline' : landmark
  const flat = ['city','wetlands','plains'].includes(terrain)
  const side = rand(3)>.5
  const sx = (side ? 355 : 117)+rand(2)*115
  const sy = 109+rand(1)*82
  const x = side ? 132+rand(5)*83 : 386+rand(5)*83
  const ridge = (row,base,height) => 'M0 405 '+series(49,i=>{
    const y=base-height*(.45+.3*Math.sin(i*.26+row)+.15*Math.cos(i*.54+rand(row)*6)+.1*rand(i+row))
    return 'L'+(i*12.5)+' '+y.toFixed(1)
  }).join(' ')+' L600 405Z'
  const buildings = ['village','skyline'].includes(kind)
  const floating = kind==='sailboat'||kind==='bridge'
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="1200" height="800"
    preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${world.place || 'Home'} · ${terrain} · ${light}`}>
    <defs>
      <linearGradient id={id+'sky'} x2="0" y2="1">
        <stop stopColor={top}/><stop offset=".47" stopColor={sky}/><stop offset=".72" stopColor={glow}/>
      </linearGradient>
      <radialGradient id={id+'halo'}>
        <stop stopColor={sun} stopOpacity=".52"/><stop offset="1" stopColor={sun} stopOpacity="0"/>
      </radialGradient>
      <linearGradient id={id+'water'} x2="0" y2="1">
        <stop stopColor={reflection}/><stop offset="1" stopColor={near}/>
      </linearGradient>
    </defs>
    <path fill={`url(#${id}sky)`} d="M0 0H600V400H0Z"/>
    <circle cx={sx} cy={sy} r="170" fill={`url(#${id}halo)`}/>
    {light!=='day' && light!=='mist' && <g fill={sun}>
      {series(night?95:38,i=><circle key={i} cx={600*rand(101+i)} cy={155*rand(222+i)} r={.45+rand(i+76)*1.35} opacity={.3+rand(i+44)*.6}/>)}
    </g>}
    <circle fill={sun} cx={sx} cy={sy} r={(night?25:39)+rand(6)*28}/>
    {series(7,i=><path key={i} transform={`translate(${rand(i+3)*700-140} ${65+rand(i+35)*152}) scale(${.5+rand(i+71)})`}
      fill={glow} opacity={light==='mist' ? .52 : .26} d="M0 0q18-5 52-5q17-12 41-6q12 0 27 7l69 4Z"/>)}
    {terrain==='mountains' ? series(6,i=><g key={i} transform={`translate(${i*113+rand(i+97)*38} ${84+rand(i+74)*103})`}>
      <path fill={far} d="M-190 202L-80 81-48 67 0 0 32 33 48 37 169 202Z"/>
      <path fill={near} opacity=".63" d="M0 0L32 33 48 37 169 202 11 115-9 60 7 47Z"/>
      <path fill={sun} opacity=".85" d="M-48 67L0 0 32 33 48 37 70 68 31 47 24 51 5 25-10 46-13 36Z"/>
    </g>) : terrain==='desert' ? <path fill={far} d="M0 247Q60 209 133 199T292 232Q399 236 484 191Q533 179 600 206V400H0Z"/> :
      <path fill={far} d={ridge(21,257,flat?32:water?60:103)}/>}
    {terrain==='forest'&&<g fill={near}>{series(68,i=><Pine key={i} x={i*9} y={277} size={rand(i+9)*.95+.26}/>)}</g>}
    {terrain==='city'&&<g color={far} fill={far} transform="translate(0 46) scale(1 .8)">
      <Buildings rand={field(seedFor(world)+12)} tall windows={glow} lit={night}/>
    </g>}
    {terrain==='desert'?<path fill={near} d="M0 304Q114 202 302 250T600 235V400H0Z"/>:
      <path fill={near} d={ridge(5,279,flat?21:water?44:72)}/>}
    {water && <g>
      <path fill={`url(#${id}water)`} d="M0 263H600V400H0Z"/>
      {series(72,i=><rect key={i} x={rand(50+i)*600} y={265+rand(i+150)*126} width={9+rand(i+238)*60} height="1.8" fill={near} opacity=".44"/>)}
      {series(30,i=><rect key={i} x={sx-30+rand(i+33)*34} y={264+i*4} width={rand(i)*40+5} height="2.6" rx="1" fill={sun} opacity=".72"/>)}
    </g>}
    {!water&&<path fill={far} opacity=".62" d="M0 305Q127 249 278 283T600 277V400H0Z"/>}
    <g fill={ink} color={ink}>
      {kind==='pines'&&<ellipse cx={x+10} cy="267" rx="139" ry="14"/>}
      {water&&!floating&&!buildings&&kind!=='none'&&<path d={`M${x-140} 291q55-29 108-31h77l96 31Z`}/>}
      <g transform={buildings?'translate(0 -6)':`translate(${kind==='bridge'?300:x} ${floating?298:266})`}>
        <Landmark kind={kind} ink={ink} sun={sun} mid={far} rand={rand} night={night}/>
      </g>
      {!water&&<path d="M0 260Q124 254 237 260T600 260V305Q430 278 292 312T0 329Z"/>}
      {terrain==='wetlands' && series(35,i=><path key={i} transform={`translate(${rand(i)*600} ${322+rand(i+10)*87})`} d="M0 0l-10-42L1-13 4-65 7-12 21-42 11 0Z"/>)}
      <path d={side?'M0 310Q117 342 250 390Q495 360 600 314V400H0Z':'M0 277Q120 364 449 384L600 333V400H0Z'}/>
      {['mountains','forest','lake'].includes(terrain)&&series(15,i=><Pine key={i} x={i%2?i*6:600-i*6} y={396} size={.57+1.2*rand(77+i)}/>)}
    </g>
    {series(4,i=><path key={i} fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round"
      transform={`translate(${255+rand(i+40)*90} ${88+rand(i+17)*50}) scale(${.46+rand(i+94)*.47})`}
      d="M-15-5Q-5-5 0 3Q6-6 16-7"/>)}
  </svg>
})

export function Postcard({ world }) {
  const dialog = useRef(null)
  function save() {
    const svg = dialog.current.querySelector('svg')
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], {type:'image/svg+xml'}))
    const a = document.createElement('a')
    a.href = url
    a.download = 'Prism-' + (world.place || 'home').replace(/[^\p{L}\p{N}-]/gu,'-') + '.svg'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(url), 30000)
  }
  return <>
    <button className="postcard" onClick={()=>dialog.current.showModal()}>View landscape ↗</button>
    <dialog ref={dialog} aria-label="Home landscape">
      <Landscape world={world}/>
      <div className="bar"><strong>{world.place}</strong>
        <div className="bar"><button onClick={save}>Save picture ↓</button>
        <button onClick={()=>dialog.current.close()}>Close</button></div>
      </div>
    </dialog>
  </>
}
