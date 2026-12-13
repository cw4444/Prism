import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sceneFor, seedFor, cleanScene } from './landscape.js'

test('home uses model details before text clues', () => {
  const landscape = { terrain: 'mountains', landmark: 'cabin', light: 'night' }
  assert.deepEqual(sceneFor({ place: 'London', entry: 'holiday in the desert', landscape }), landscape)
  assert.deepEqual(cleanScene({terrain:'hills', landmark:'unknown', light:'odd'}),
    { terrain:'hills', landmark:'none', light:'dusk' })
})

test('older archives use place first, then diary clues, then a landscape fallback', () => {
  assert.equal(sceneFor({ place:'Lake District', entry:'My trip to London' }).terrain,'lake')
  assert.equal(sceneFor({ entry:'The desert at midnight' }).light,'night')
  assert.equal(sceneFor({}).terrain,'hills')
})

test('the same home can be redrawn after archiving without relying on tab position', () => {
  const w = { title:'First day', place:'Lima', timeline_id:'C' }
  assert.equal(seedFor(w),seedFor(JSON.parse(JSON.stringify(w))))
  assert.notEqual(seedFor(w),seedFor({...w,place:'Leeds'}))
})
