import type {Remark} from './resident-chatter.ts'
import {homeCaught,homeClosers,homeMoments,homeReplies,homeScenes,homeStories} from './home-talk.ts'
import {isleTalk} from './isle-talk.ts'
import type {Region} from './terrain.ts'

// Puts a conversation together from the moment (hour, season, weather, what
// the player has been up to), a scene that belongs to exactly these friends,
// and a parting line. Whatever was heard lately is left out, so the same talk
// only returns after everything else has had its turn.
export type Moment={hour:'morning'|'day'|'sunset'|'night',season:'봄'|'여름'|'가을'|'겨울',weekend:boolean,storm?:boolean,again?:boolean,news?:{kind:'travel'|'fish'|'harvest'|'monster',island?:string}}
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
// Which small talk fits right now, the rarer occasions first.
function occasion(now:Moment,home:boolean,random:()=>number){
 if(now.storm&&!home&&random()<.75)return 'weather'
 if(now.news&&random()<.5)return home?now.news.kind:'news'
 if(now.again&&random()<.45)return 'again'
 if(home&&random()<.4)return now.weekend&&random()<.4?'weekend':seasons[now.season]
 return now.hour
}
const pick=(lines:readonly string[]|string,id:string,memory:Memory,random:()=>number)=>typeof lines==='string'?lines:choose(lines,(_,i)=>id+i,memory,random)!
function small(id:Region,who:number,now:Moment,memory:Memory,random:()=>number){
 const kind=occasion(now,id==='home',random)
 const lines=id==='home'?homeMoments[kind]![who]!:isleTalk[id].moments[kind as keyof typeof isleTalk.lava.moments][who]!
 return pick(lines,id+'.m.'+kind+who+'.',memory,random).replace('{섬}',now.news?.island??'먼 섬')
}
const reply=(id:Region,who:number,memory:Memory,random:()=>number)=>pick(id==='home'?homeReplies[who]!:isleTalk[id].replies[who]!,id+'.r.'+who+'.',memory,random)
const caught=['어? 언제부터 듣고 있었어?','같이 얘기하자! 이리 와!','다 들었지? 비밀이야!','거기 있지 말고 이리 와!']

// Friends overheard together. `place` picks scenes that only fit one spot.
export function overhearing(id:Region,members:readonly number[],now:Moment,memory:Memory,random=Math.random,place=''):readonly Remark[]{
 const pair=[...members].sort((a,b)=>a-b),key=pair.join('-')
 const book:Record<string,readonly string[]>=id==='home'?homeScenes:isleTalk[id].scenes
 const pool=[...(place?book[key+'-'+place]??[]:[]),...(book[key]??[])]
 const scene=choose(place&&random()<.7?pool.slice(0,book[key+'-'+place]?.length||pool.length):pool,text=>id+'.s.'+text.slice(0,18),memory,random)
 if(!scene)return []
 const talk=readScene(scene),first=talk[0]!.who,lines:Remark[]=[]
 // Now and then they are already in the middle of it.
 if(random()<.72){
  const starter=pair.find(i=>i!==first)!
  lines.push({who:starter,text:small(id,starter,now,memory,random)},{who:first,text:reply(id,first,memory,random)})
 }
 lines.push(...talk)
 const last=talk.at(-1)!.who,other=pair.find(i=>i!==last)!
 if(id==='home'&&random()<.45){
  lines.push({who:other,text:pick(homeClosers[other]!,'home.c.'+other+'.',memory,random)},{who:last,text:pick(homeCaught,'home.x.',memory,random)})
 }else lines.push({who:other,text:pick(id==='home'?homeCaught:caught,'x.',memory,random)})
 return lines
}
// One neighbour telling the player something: a word about now, then a story.
export function telling(id:Region,who:number,now:Moment,memory:Memory,random=Math.random):readonly string[]{
 const pool=id==='home'?homeStories[who]!:isleTalk[id].stories[who]!
 const story=choose(pool,text=>id+'.t.'+text.slice(0,18),memory,random)!.split('|')
 return random()<.7||now.storm?[small(id,who,now,memory,random),...story]:story
}
