import test from 'node:test'
import assert from 'node:assert/strict'
import {scores} from '../../../src/world/music/scores.ts'
import {arrange,readTune} from '../../../src/world/music/arrange.ts'
import {musicPlace,playlists,nowPlaying} from '../../../src/world/music/repertoire.ts'
import {capes} from '../../../src/world/homestead/capes.ts'

test('four homes have their own themes, with a buffer against switching back and forth at the bridge',()=>{
 const yards=capes.map(p=>musicPlace('home',p))
 assert.equal(new Set(yards).size,4)
 for(const [i,c] of capes.entries()){
  assert.notEqual(yards[i],'home')
  const p={...c}
  while(musicPlace('home',p)!=='home')p.x-=Math.sign(p.x)
  assert.equal(musicPlace('home',p,yards[i]),yards[i])
  assert.equal(musicPlace('home',{x:0,z:0},yards[i]),'home')
  assert.equal(musicPlace('ice',c,yards[i]),'ice')
 }
 assert.deepEqual(Object.keys(playlists).sort(),[...Object.keys(scores),...yards].sort())
})

test('every destination alternates distinct melodies and keeps its own place in the rotation',()=>{
 const tunes=new Set()
 for(const [place,list] of Object.entries(playlists)){
  assert.ok(list.length>=2)
  if(place in scores)assert.ok(list.includes(scores[place]))
  let ms=0
  for(const s of list){
   const song=nowPlaying(place,ms,0)
   assert.equal(song.score,s)
   assert.deepEqual(nowPlaying(place,ms+3700,0),song)
   ms=song.until+1
   assert.ok(!tunes.has(s.a.tune),place)
   tunes.add(s.a.tune)
  }
  assert.equal(nowPlaying(place,ms,0).score,list[0])
  for(const night of [0,1]){
   const at=1789151153999
   const a=nowPlaying(place,at,night)
   assert.ok(a.start<=at&&at<a.until)
   assert.notEqual(nowPlaying(place,a.until+1,night).score,a.score)
  }
 }
})

test('all new music fits the island player, chord and mobile density limits, by day and night',()=>{
 for(const [place,list] of Object.entries(playlists))for(const s of list){
  if(s===scores[place])continue
  for(const pattern of [s.arp,s.bass,s.beat])assert.equal(pattern.length,s.bar,place)
  for(const part of [s.a,s.b]){
   assert.equal(part.chords.length,8,place)
   const bars=readTune(part.tune)
   assert.equal(bars.length,8,place)
   bars.forEach((bar,i)=>{
    const where=place+' '+part.tune.slice(0,10)+' bar '+(i+1)
    assert.equal(bar.reduce((n,x)=>n+x.length,0),s.bar,where)
    for(const n of bar)if(n.length>=4&&n.step)
     assert.ok([0,2,4,6,1].includes(((n.step-Number(part.chords[i]))%7+7)%7),where+' note '+n.step)
   })
  }
  for(const night of [0,1])for(let pass=0;pass<3;pass++){
   const {notes,seconds}=arrange(s,pass,night)
   assert.ok(seconds>40&&seconds<165,place)
   for(const [i,n] of notes.entries()){
    assert.ok(n.at>=0&&n.at<seconds&&n.length>0&&n.loud>0&&n.loud<1,place)
    if(n.voice!=='shaker')assert.ok(n.pitch>=33&&n.pitch<=93,place+' '+n.voice+' '+n.pitch)
    else assert.equal(night,0)
    if(i>=22)assert.ok(n.at-notes[i-22].at>=1,place+' too many notes at '+n.at)
   }
  }
 }
})
