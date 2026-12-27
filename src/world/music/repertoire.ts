import {capes,capeGap} from '../homestead/capes.ts'
import {scores,type Place,type Score} from './scores.ts'
import {encores,porches} from './encores.ts'

const yards=['cove','cape','heart','creek'] as const
export type MusicPlace=Place|typeof yards[number]
export function musicPlace(place:Place,p:{x:number,z:number},last?:MusicPlace):MusicPlace{
 if(place!=='home')return place
 const {x,z}=p
 if(capeGap(x,z)<(last&&last in porches?-6:-1))return 'home'
 let best=Infinity,at=0
 capes.forEach((c,i)=>{
  const d=(x-c.x)**2+(z-c.z)**2
  if(d<best){best=d;at=i}
 })
 return yards[at]!
}

export const playlists:Record<MusicPlace,readonly [Score,Score]>={
 ...Object.fromEntries((Object.keys(scores) as Place[]).map(k=>[k,[encores[k],scores[k]]])) as Record<Place,[Score,Score]>,
 ...porches
}

// Anchor the broadcast to a common epoch. Joining, unmuting or crossing a
// bridge midway through a song resumes the same bar everyone else hears.
export function nowPlaying(place:MusicPlace,ms:number,night:number){
 const [a,b]=playlists[place]
 const duration=(s:Score)=>Math.round(32*s.bar*30000/(s.bpm*(1-.12*night)))+4200
 const first=duration(a),pair=first+duration(b),round=Math.floor(ms/pair)
 const change=round*pair+first,second=ms>=change
 return {score:second?b:a,start:second?change:round*pair,until:second?(round+1)*pair:change,
  pass:(round%3)*2+(second?0:1)}
}
