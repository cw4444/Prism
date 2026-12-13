// Only these enums can reach the drawing code. No model-authored SVG, URLs or styles.
export const terrain = ['coast', 'islands', 'mountains', 'forest', 'desert', 'city', 'hills', 'wetlands', 'plains', 'lake']
export const landmarks = ['lighthouse', 'sailboat', 'village', 'skyline', 'bridge', 'pines', 'palms', 'acacia', 'windmill', 'cabin', 'none']
export const light = ['dawn', 'day', 'dusk', 'night', 'mist', 'golden']
export const scenePrompt = `- "landscape": an object describing the view where this counterpart LIVES, even if she is travelling today. Choose plausible local geography and architecture. Use exactly these fields and allowed strings:
  "terrain": ${terrain.join(', ')}
  "landmark": ${landmarks.join(', ')}
  "light": ${light.join(', ')}
Use varied settings across the five homes. Prefer geographic accuracy over variety. Use sailboat only with water, lighthouse on a coast. No code or image links.`

export function cleanScene(scene) {
  if (!terrain.includes(scene?.terrain)) return undefined
  return {
    terrain: scene.terrain,
    landmark: landmarks.includes(scene.landmark) ? scene.landmark : 'none',
    light: light.includes(scene.light) ? scene.light : 'dusk',
  }
}

// Older readings have only prose. Look for geographical clues before falling back to hills.
const clues = [
  [/\b(harbour|harbor|coast|coastal|ocean|beach|seaside|lighthouse|cliffs|shetland|essaouira)\b/i,'coast','lighthouse'],
  [/\b(islands?|archipelago|hawaii|bali|maldives)\b/i,'islands','sailboat'],
  [/\b(mountain[s]?|alps|andes|himalayas|hokkaido|alpine|peaks?)\b/i,'mountains','pines'],
  [/\b(dunes?|sahara|desert|namib|wadi)\b/i,'desert','none'],
  [/\b(marsh|swamp|wetlands?|delta|kakadu|billabong)\b/i,'wetlands','none'],
  [/\b(lakes?|lakeside|loch|fjord)\b/i,'lake','cabin'],
  [/\b(forest|woods|woodland|pines)\b/i,'forest','cabin'],
  [/\b(savanna|savannah|plains|prairie|grassland)\b/i,'plains','none'],
  [/\b(city|downtown|skyline|london|paris|tokyo|berlin|new york|sydney|chicago|mumbai)\b/i,'city','skyline'],
]

export function sceneFor(world) {
  const scene = cleanScene(world.landscape)
  if (scene) return scene
  const clue = clues.find(([re]) => re.test(world.place)) || clues.find(([re]) => re.test(world.entry))
  const [, terrain, landmark] = clue || [null,'hills','village']
  return { terrain, landmark, light: /\b(night|midnight|moon)\b/i.test(world.entry) ? 'night' : 'dusk' }
}

export function seedFor(world) {
  let seed = 2166136261
  for (const char of [world.place, world.title, world.timeline_id].join('|')) {
    seed = Math.imul(seed ^ char.codePointAt(0), 16777619)
  }
  return seed >>> 0
}
