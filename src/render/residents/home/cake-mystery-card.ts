import {islandStorage} from '../../online/island-storage.ts'
import {cakeMystery,type CakeClue} from '../../../world/residents/dialogue/cake-mystery.ts'
const storage='kkuik.resident-cake-mystery.v1'
function load(){
 try{return JSON.parse(islandStorage.getItem(storage)??'{}')}catch{return {}}
}
const clues=[
 {id:'plate',name:'접시',detail:'접시 가장자리에 크림 자국이 남아 있다.',art:'<ellipse cx="60" cy="34" rx="48" ry="28" fill="#fff8da" stroke="#a6a97e" stroke-width="4"/><ellipse cx="60" cy="34" rx="34" ry="18" fill="#f9edc6"/><path d="M75 41q10-11 18 6q-13 8-23 0Z" fill="#e6a9a3"/>'},
 {id:'fork',name:'포크',detail:'포크 끝에도 크림이 묻어 있다.',art:'<path d="M58 56V30M45 8v15q0 8 13 7q13 1 13-7V8M51 8v18M65 8v18" fill="none" stroke="#8e9aa2" stroke-width="5" stroke-linecap="round"/><circle cx="56" cy="15" r="6" fill="#e6a9a3"/>'},
 {id:'game',name:'어젯밤 게임 자리',detail:'게임 패드 옆에 케이크 부스러기가 남아 있다.',art:'<path d="M30 16h57q15 0 21 29q3 15-9 14L80 43H42L22 59q-11 1-8-14Z" fill="#967f9c" stroke="#624c6f" stroke-width="4"/><path d="M34 24v14M27 31h14" stroke="#fff9e8" stroke-width="5" stroke-linecap="round"/><circle cx="83" cy="28" r="5" fill="#ffd37d"/><circle cx="91" cy="37" r="5" fill="#efb1af"/><g fill="#b88b50"><circle cx="46" cy="55" r="3"/><circle cx="58" cy="60" r="2"/><circle cx="49" cy="61" r="2"/></g>'}
] as const
export function cakeMysteryCard(actor:number,done:()=>void){
 const state=cakeMystery(load()),key=String(actor),card=document.createElement('div')
 card.id='cottageActivity';card.dataset.kind='host'
 card.style.cssText='position:absolute;inset:0;display:grid;place-items:end center;padding:12px;background:#39281b38'
 card.innerHTML='<section aria-label="케이크 사건" style="width:min(100%,600px);max-height:72%;overflow:auto;background:#fff6de;border:3px solid #d5b182;border-radius:22px;padding:14px;color:#543a2b"><strong>서영 · 마피아는 고개를 들어주세여</strong><h3></h3><div class="clueList" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px"></div><div class="clueWords" aria-live="polite" style="margin:9px 0;line-height:1.5"></div><div class="clueActions" style="display:flex;gap:8px;flex-wrap:wrap"></div></section>'
 const pick=(s:string)=>card.querySelector<HTMLElement>(s)!
 function save(){try{islandStorage.setItem(storage,JSON.stringify(state.snapshot()))}catch{/* session-only */}}
 function button(label:string,run:()=>void){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=e=>{e.stopPropagation();run()};return b
 }
 function draw(){
  const step=state.inspected(key),complete=state.completed(key)
  card.dataset.step=String(step);pick('h3').textContent=complete?'사건 해결!':step+' / 3 단서 확인'
  pick('.clueWords').textContent=complete?'아 맞다. 어제 게임하면서 내가 먹었네. ㅋㅋㅋ 미안!':step?clues[step-1]!.detail:'어? 케이크가 어디 갔지? 접시부터 차례로 확인해 보자.'
  const list=pick('.clueList');list.replaceChildren()
  clues.forEach((clue,i)=>{
   const b=button(clue.name,()=>{if(state.inspect(key,clue.id as CakeClue)){save();draw()}})
   b.style.cssText='display:flex;flex-direction:column;align-items:center;gap:4px;min-height:84px;padding:5px;font-size:12px'
   b.innerHTML='<svg viewBox="0 0 120 70" width="100%" aria-hidden="true">'+clue.art+'</svg><span>'+clue.name+(i<step?' ✓':'')+'</span>'
   b.disabled=complete||i!==step;list.append(b)
  })
  const actions=pick('.clueActions');actions.replaceChildren()
  if(step===3&&!complete)actions.append(button('서영에게 단서 보여주기',()=>{if(state.reveal(key)){save();draw()}}))
  actions.append(button('방으로 돌아가기',done))
 }
 draw();return card
}

export function addCakeMysteryTrigger(card:HTMLElement,actor:number,open:(next:HTMLElement)=>void,done:()=>void){
 const clue=document.createElement('button')
 clue.type='button';clue.textContent='케이크 사건 조사하기'
 clue.onclick=e=>{e.stopPropagation();open(cakeMysteryCard(actor,done))}
 card.querySelector('.caChoices')?.append(clue)
}
