import {residentName} from './community.ts'
import {ids,names,type Region} from './terrain.ts'
import {stories,type Island} from './island-stories.ts'

export const finale='한 땅에 살던 일곱 마을이 산 위 호수에 잠기려던 밤, 일곱 번째 종이 울렸어. 모두가 거목의 여섯 뿌리를 따라 파 둔 물길을 열었지. 물살이 그 길을 바다까지 넓히면서 땅은 일곱 섬으로 갈라졌어. 그날 밤, 나무 위에서 세어 본 마을의 불빛은 여전히 일곱이었단다.'
export const epilogue='편지를 뒤집자 삐뚤빼뚤한 그림이 나타났어. 일곱 섬을 점선으로 잇는 작은 배와 그 위에 실린 도토리 한 자루. “내일은 우리가 놀러 갈게. 배 타는 법을 배웠거든!”'

export type Clue={id:Island|'deep',key:string,who:string,role:string,line:string,reply:string}
function chapter(id:Clue['id'],intro:string,voices:readonly (readonly [string,string,string])[]){
 return {
  id,name:names[ids.indexOf(id)]!,intro,
  clues:voices.map(([role,line,reply],index):Clue=>({id,key:id+'-'+index,who:residentName(id,index)!,role,line,reply}))
 }
}
export const chapters=(Object.keys(stories) as Island[]).map(id=>chapter(id,stories[id].intro,stories[id].voices))
// The original underwater route remains accessible, apart from the seven-island mystery.
const seaVoices=[
  '산호 사이에 돌계단이 있어. 내려가 보니 조개가 다닥다닥 붙은 마을 광장이 나오더라.',
  '난파선에서 건진 항해 일지 첫 줄이 참 이상해. “어제 걸어간 길을 오늘은 배로 간다.”',
  '빈 소라에 귀를 대면 낮은 종소리가 들려. 일곱 번 울리고 나면 물이 쏟아지는 소리가 나.',
  '바닷속 돌길 양쪽에 나란히 삽자국이 났어. 이 깊은 곳까지 누가 땅을 팠을까?'
 ]
export const seaNotes=chapter('deep','산호 사이에 잠든 마을의 기억. 심해섬에서 들은 이야기는 별책에 남아. 마지막 편지를 열 때는 세지 않아.',seaVoices.map(line=>['',line,''] as const))
export const notebooks=[...chapters,seaNotes]
export function clueFor(id:Region,index:number){
 return notebooks.find(c=>c.id===id)?.clues[index]
}

type Tale={heard:string[],ending:boolean,oldLetter:'none'|'letter'|'epilogue'}
const known=notebooks.flatMap(c=>c.clues.map(v=>v.key))
const main=chapters.flatMap(c=>c.clues.map(v=>v.key))
const count=(heard:string[])=>chapters.filter(c=>c.clues.some(v=>heard.includes(v.key))).length
export function readTale(raw:string|null):Tale{
 try{
  const data=JSON.parse(raw??'null')
  if(Array.isArray(data?.heard)){
   const heard=[...new Set<string>(data.heard.filter((k:string)=>known.includes(k)))]
   // v1 included deep instead of moon. Honour its unlocked pages, never invent a visit.
   let oldLetter:Tale['oldLetter']='none'
   if(data.ending===true&&data.oldLetter!=='none'){
    const old=notebooks.filter(c=>c.id!=='moon')
    if(old.every(c=>c.clues.some(v=>heard.includes(v.key)))){
     const complete=old.every(c=>c.clues.every(v=>heard.includes(v.key)))
     oldLetter=complete&&data.oldLetter!=='letter'?'epilogue':'letter'
    }
   }
   return {heard,oldLetter,ending:data.ending===true&&(oldLetter!=='none'||count(heard)===chapters.length)}
  }
 }catch{ /* Damaged notes do not affect the rest of the save. */ }
 return {heard:[],ending:false,oldLetter:'none'}
}
// Reading an old note never counts as visiting its speaker.
export function hear(tale:Tale,clue:Clue):Tale{
 const heard=tale.heard.includes(clue.key)?tale.heard:[...tale.heard,clue.key]
 const ending=tale.ending||clue.id==='squirrel'&&count(heard)===chapters.length
 return {...tale,heard,ending}
}
export function summary({heard,ending,oldLetter}:Tale){
 const total=main.filter(k=>heard.includes(k)).length
 return {islands:count(heard),total,ending,epilogue:ending&&(total===main.length||oldLetter==='epilogue')}
}
