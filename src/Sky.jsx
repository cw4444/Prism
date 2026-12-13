// Five decorative miniature landscapes, independent of the generated location.
const palettes = [
  ['#152347','#497da6','#ffbd87','#254161','#0e1e3c'],
  ['#482853','#cc6071','#ffcf8a','#8c4059','#341e43'],
  ['#1a1949','#785eb6','#ffbfb4','#5e5095','#211e54'],
  ['#10424d','#36a7a0','#fbe3a1','#1f7176','#093943'],
  ['#602b4b','#ee7756','#ffe2a1','#b54843','#50213c'],
]

export default function Sky({ index }) {
  const [top,mid,light,back,dark] = palettes[index]
  return <svg viewBox="0 0 240 182" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id={'sky'+index} x2="0" y2="1">
        <stop stopColor={top}/><stop offset=".53" stopColor={mid}/><stop offset=".83" stopColor={light}/>
      </linearGradient>
    </defs>
    <path fill={'url(#sky'+index+')'} d="M0 0h240v182H0z"/>
    {Array.from({length:44},(_,i)=><circle key={i} cx={(i*i*17+19*i+index*59)%239} cy={(i*29+index*i*i)%86} r={i%7===0?1:.5} fill="#fffce2" opacity=".72"/>)}
    <circle cx={[158,83,177,129,73][index]} cy={[76,94,55,76,96][index]} r={[29,43,20,32,47][index]} fill={light}/>
    <g fill={back}>
      {index===0 && <path d="M0 137L53 101 69 110 99 79 139 120 169 102 240 133V182H0Z"/>}
      {index===1 && Array.from({length:14},(_,i)=><rect key={i} x={i*19} y={126-(i*27%35)} width="20" height="80"/>)}
      {index===2 && <path d="M0 126L57 94 70 97 116 51 132 75 141 78 181 119 199 97 240 126V182H0Z"/>}
      {index===3 && <path d="M0 114Q56 90 112 122L173 142 240 112V182H0Z"/>}
      {index===4 && <path d="M0 131L101 125 149 85 161 86 168 100 187 99 211 122 240 119V182H0Z"/>}
    </g>
    {index===2&&<path fill="#efe3ff" d="M81 86L116 51 132 75 141 78 152 91 125 76 122 82 114 68 97 86 99 75Z"/>}
    <g fill={dark}>
      {index===0&&<><path d="M0 100L56 127 98 151 136 182H0ZM240 115L189 143 174 182H240Z M43 125L49 73H61L68 135ZM42 73L55 61 68 73Z"/><path fill={light} d="M50 75h10v7H50Z"/><path d="M49 75L0 61V86L49 82Z" fill={light} opacity=".33"/></>}
      {index===1&&<>{Array.from({length:11},(_,i)=><g key={i} transform={'translate('+i*24+' '+(147-i*4-i*37%21)+')'}><path d="M0 0L12-10 25 0V92H0Z"/><path fill={light} d="M5 6h4v7H5Zm9 0h4v7h-4ZM5 20h4v7H5Z"/></g>)}<path stroke={dark} fill="none" d="M0 57Q120 128 240 42M0 60Q139 152 240 54"/></>}
      {index===2&&<>{Array.from({length:40},(_,i)=><path key={i} transform={'translate('+i*6+' '+(133+Math.sin(i*.12)*22-i*19%26)+')'} d="M0 0L-9 30H-5L-13 48H-7L-16 98H15L7 48H13L5 30H9Z"/>)}</>}
      {index===3&&<><path d="M0 156Q73 160 122 133Q187 98 240 112V182H0Z M160 129V61H173V129ZM157 64L166 49 176 64ZM128 142V107A23 19 0 0 1 174 107V142Z"/><path d="M163 68h7v6h-7Z" fill={light}/></>}
      {index===4&&<path d="M0 150Q94 130 240 142V182H0Z M176 151L178 104 151 85 177 99 163 71 184 98 207 83 188 105 192 151Z M142 87Q106 86 123 70Q140 58 155 60Q167 39 199 60Q237 52 234 78Q229 91 191 89Z"/>}
    </g>
  </svg>
}
