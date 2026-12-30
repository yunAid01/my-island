import type {Remark} from '../residents/dialogue/resident-chatter.ts'
import {homeCaught,homeClosers,homeGossip,homeMoments,homeReplies,homeStories} from '../residents/dialogue/home-talk.ts'
import {homeScenes} from '../residents/dialogue/home-scenes.ts'
import {isleTalk,toElder,type IsleBook} from './isle-talk.ts'
import {newTalk} from '../residents/newcomers/talk/index.ts'
import {bottaTalk,type BottaBook,type Topic} from './botta-talk.ts'
import type {Region} from '../land/terrain.ts'

// Puts a conversation together from the moment (hour, season, weather, what
// the player has been up to), a scene that belongs to exactly these friends,
// and a parting line. Whatever was heard lately is left out, so the same talk
// only returns after everything else has had its turn.
export type Moment={hour:'morning'|'day'|'sunset'|'night',season:'봄'|'여름'|'가을'|'겨울',weekend:boolean,storm?:boolean,again?:boolean,news?:{kind:'travel'|'fish'|'harvest'|'monster',island?:string}}
// 보따 live on the main island but keep a book of their own, and so do the
// newcomers of every travel island ('lava+').
type Isle=Exclude<Region,'home'>
export type Circle=Region|'botta'|`${Isle}+`
export type Memory={heard:string[]}
const moods={'*':'laugh','~':'shy','_':'gloom','^':'shine'} as const
export function readScene(scene:string):Remark[]{
 return scene.split('|').map(line=>{
  const mood=moods[line[1] as keyof typeof moods],text=line.slice(mood?2:1)
  return mood?{who:Number(line[0]),text,mood}:{who:Number(line[0]),text}
 })
}
const capacity=900
// Prefer what was never heard, then whatever was heard longest ago.
export function choose<Item>(pool:readonly Item[],key:(item:Item,index:number)=>string,memory:Memory,random:()=>number):Item|undefined{
 if(!pool.length)return
 const keys=pool.map(key),last=keys.map(k=>memory.heard.lastIndexOf(k)),fresh=keys.flatMap((_,i)=>last[i]!<0?[i]:[])
 // Of a fully heard pool only the older half is open, so nothing comes straight back.
 const old=keys.map((_,i)=>i).sort((a,b)=>last[a]!-last[b]!).slice(0,Math.ceil(pool.length/2))
 const open=fresh.length?fresh:old,i=open[Math.min(open.length-1,Math.floor(random()*open.length))]!
 const known=memory.heard.indexOf(keys[i]!)
 if(known>=0)memory.heard.splice(known,1)
 memory.heard.push(keys[i]!)
 if(memory.heard.length>capacity)memory.heard.splice(0,memory.heard.length-capacity)
 return pool[i]
}
const seasons={봄:'spring',여름:'summer',가을:'autumn',겨울:'winter'} as const
// Which small talk fits right now, the rarer occasions first. Friends among
// themselves never greet the player or ask about their day.
function occasion(now:Moment,home:boolean,random:()=>number,among:boolean){
 if(now.storm&&!home&&random()<.75)return 'weather'
 if(!among&&now.news&&random()<.5)return home?now.news.kind:'news'
 if(!among&&now.again&&random()<.45)return 'again'
 if(home&&random()<.4)return now.weekend&&random()<.4?'weekend':seasons[now.season]
 return now.hour
}
const pick=(lines:readonly string[]|string,id:string,memory:Memory,random:()=>number)=>typeof lines==='string'?lines:choose(lines,(_,i)=>id+i,memory,random)!
function small(id:Circle,who:number,now:Moment,memory:Memory,random:()=>number,among=false){
 const place=now.news?.island??'먼 섬'
 if(among&&now.news&&random()<.4)return id==='home'?homeGossip[now.news.kind][who]!.replace('{섬}',place):pick(bookOf(id).gossip[who]!,id+'.g.'+who+'.',memory,random)
 const kind=occasion(now,id==='home',random,among)
 const lines=id==='home'?homeMoments[kind]![who]!:bookOf(id).moments[kind as keyof typeof isleTalk.lava.moments][who]!
 return pick(lines,id+'.m.'+kind+who+'.',memory,random).replace('{섬}',place)
}
const bookOf=(id:Exclude<Circle,'home'>):BottaBook|IsleBook=>id==='botta'?bottaTalk:id.endsWith('+')?newTalk[id.slice(0,-1) as Isle]:isleTalk[id as Isle]
const elderOf=(id:Circle)=>toElder[id as Region]
const reply=(id:Circle,who:number,to:number,memory:Memory,random:()=>number)=>elderOf(id)?.elder===to&&elderOf(id)!.lines[who]||pick(id==='home'?homeReplies[who]!:bookOf(id).replies[who]!,id+'.r.'+who+'.',memory,random)
const noticed=(id:Circle,who:number,memory:Memory,random:()=>number)=>pick(id==='home'?homeCaught[who]!:bookOf(id).caught[who]!,id+'.x.'+who+'.',memory,random)

// Friends overheard together. `place` picks scenes that only fit one spot.
export function overhearing(id:Circle,members:readonly number[],now:Moment,memory:Memory,random=Math.random,place=''):readonly Remark[]{
 const pair=[...members].sort((a,b)=>a-b),key=pair.join('-')
 const book:Record<string,readonly string[]>=id==='home'?homeScenes:bookOf(id).scenes
 const pool=[...(place?book[key+'-'+place]??[]:[]),...(book[key]??[])]
 const scene=choose(place&&random()<.7?pool.slice(0,book[key+'-'+place]?.length||pool.length):pool,text=>id+'.s.'+text.slice(0,18),memory,random)
 if(!scene)return []
 const talk=readScene(scene),first=talk[0]!.who,lines:Remark[]=[]
 // Now and then they are already in the middle of it.
 if(random()<.72){
  const starter=pair.find(i=>i!==first)!
  lines.push({who:starter,text:small(id,starter,now,memory,random,true)},{who:first,text:reply(id,first,starter,memory,random)})
 }
 lines.push(...talk)
 const last=talk.at(-1)!.who,other=pair.find(i=>i!==last)!
 if(id==='home'&&random()<.45){
  lines.push({who:other,text:pick(homeClosers[other]!,'home.c.'+other+'.',memory,random)},{who:last,text:noticed(id,last,memory,random)})
 }else lines.push({who:other,text:noticed(id,other,memory,random)})
 return lines
}
// One neighbour telling the player something: a word about now, then a story.
export function telling(id:Circle,who:number,now:Moment,memory:Memory,random=Math.random):readonly string[]{
 const pool=id==='home'?homeStories[who]!:bookOf(id).stories[who]!
 const story=choose(pool,text=>id+'.t.'+text.slice(0,18),memory,random)!.split('|')
 return random()<.7||now.storm?[small(id,who,now,memory,random),...story]:story
}
// Three things to ask one of 보따, different ones on every visit.
export function topics(who:number,own:readonly Topic[],memory:Memory,random=Math.random):readonly Topic[]{
 const code=(t:Topic)=>'botta.q.'+who+t[0]
 // A first visit opens with the three questions everyone knows them by.
 if(own.every(t=>!memory.heard.includes(code(t)))){memory.heard.push(...own.map(code));return own}
 const left=[...own,...bottaTalk.topics[who]!],chosen:Topic[]=[]
 while(chosen.length<3){
  const next=choose(left,code,memory,random)!
  chosen.push(next);left.splice(left.indexOf(next),1)
 }
 return chosen
}
