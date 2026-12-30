import {gearKinds,islandIds,kindNames,tiers,islandGear,gearSpec,gearAction,type GearBook,type GearChoice,type GearKind,type Tier} from '../../../src/world/gear-dungeon/gear.ts'
import {createRun,runAction,requiredClues,type DungeonRun} from '../../../src/world/gear-dungeon/run.ts'
import {dungeon,type Response} from '../../../src/world/gear-dungeon/routes.ts'
import type {IslandId} from '../../../src/world/land/islands.ts'
import {stage} from './scene.ts'
const get=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id)! as T
const select=(id:string)=>get<HTMLSelectElement>(id)
const fill=(id:string,rows:readonly {id:string,name:string}[])=>select(id).replaceChildren(...rows.map(r=>{const o=document.createElement('option');o.value=r.id;o.textContent=r.name;return o}))
fill('island',islandIds.map(id=>({id,name:islandGear[id].name+'섬'})));fill('kind',gearKinds.map(id=>({id,name:kindNames[id]})));fill('tier',tiers.map(t=>({id:String(t),name:t+'단계'})))
let mode:'gear'|'compare'|'dungeon'='gear'
let choice:GearChoice={island:'moon',kind:'sword',tier:10}
let participants=1,run:DungeonRun=createRun('pilot',choice.island,['a'])
let book:GearBook={worldId:'pilot',owner:'a',revision:0,miles:2000,resources:Object.fromEntries(islandIds.map(id=>[id,10])),milestones:[],owned:[],equipped:{}}
const s=stage(get('stage'))
const msg=(t:string)=>{get('message').textContent=t}
const button=(id:string,fn:()=>void)=>{get<HTMLButtonElement>(id).onclick=fn}
select('island').value=choice.island;select('kind').value=choice.kind;select('tier').value=String(choice.tier)
function choiceChange(){
 const old=choice.island;choice={island:select('island').value as IslandId,kind:select('kind').value as GearKind,tier:Number(select('tier').value) as Tier}
 if(old!==choice.island)restart()
 display()
}
for(const id of ['island','kind','tier'])select(id).onchange=choiceChange
function restart(){run=createRun('pilot',choice.island,['a','b','c','d','e'].slice(0,participants));fill('actor',run.members.map((id,i)=>({id,name:'주민 '+(i+1)})))}
function display(){
 get('gearPane').hidden=mode==='dungeon';get('dungeonPane').hidden=mode!=='dungeon'
 if(mode==='dungeon'){s.displayDungeon(run);updateRun()}else{s.displayGear(choice,mode==='compare');updateGear()}
 get('mode').textContent=mode==='dungeon'?'탐험 지도':mode==='compare'?'등급 비교':'가상 장비 견본'
}
function updateGear(){
 const spec=gearSpec(choice)
 get('gearTitle').textContent=spec.title
 get('requirement').textContent=spec.requirement.description+' · '+spec.resource+' '+spec.requirement.resource+'개 · '+spec.requirement.miles+'마일'
 get('status').textContent='가상 자산 '+book.miles+'마일 / 재료 '+(book.resources[choice.island]??0)+'개 · '+(book.equipped[choice.kind]===spec.id?'장착 중':book.owned.includes(spec.id)?'소유':'미제작')
}
button('gear',()=>{mode='gear';display()});button('compare',()=>{mode='compare';display()});button('dungeon',()=>{mode='dungeon';display()});button('turn',()=>s.rotate())
button('unlock',()=>{const key=gearSpec(choice).requirement.milestone;if(!book.milestones.includes(key))book={...book,milestones:[...book.milestones,key],revision:book.revision+1};msg('검수용 탐험 조건 부여. 실제 게임 미연결.');updateGear()})
const perform=(action:'craft'|'equip')=>{const b=gearAction(book,{worldId:'pilot',actor:'a',revision:book.revision},choice,action);if(b){book=b;msg(action==='craft'?'가상 제작 완료':'가상 장착 완료')}else msg('소유·탐험 조건·재료를 확인하세요.');updateGear()}
button('craft',()=>perform('craft'));button('equip',()=>perform('equip'))
function updateRun(){
 const d=dungeon(run.island),actor=select('actor').value||'a',at=d.nodes.find(n=>n.id===run.positions[actor])!
 get('dungeonTitle').textContent=d.name;get('story').textContent=d.story
 get('puzzles').textContent='공동 단서 '+run.solved.length+'/'+requiredClues(run.members.length)+' · 현재 '+at.label
 get('cue').textContent=run.complete?'탐험 완료! 안전 귀환 가능':at.id==='boss'?(d.cues[run.cue]?.signal??'수호자 통과! 출구로 가세요.'):'각 장소 단서를 먼저 찾으세요.'
 const moves=get('moves');moves.replaceChildren(...at.neighbors.map(id=>{const b=document.createElement('button');b.textContent=d.nodes.find(n=>n.id===id)!.label;b.dataset.node=id;b.onclick=()=>act({type:'go',node:id});return b}))
 get<HTMLButtonElement>('solve').disabled=!at.puzzle||run.solved.includes(at.id)
 get('clue').textContent=at.puzzle??'없음'
}
function act(action:Parameters<typeof runAction>[2]){
 const next=runAction(run,{worldId:'pilot',actor:select('actor').value,revision:run.revision},action)
 if(!next){msg('아직 조건이 맞지 않거나 신호와 반응이 달라요.');return}
 run=next;msg(run.complete?'완주! 중복 완료 불가':'탐험 기록 반영');s.sync(run);updateRun()
}
select('actor').onchange=updateRun
select('players').onchange=()=>{participants=Number(select('players').value);restart();display()}
 button('restart',()=>{restart();display()});button('retreat',()=>act({type:'retreat'}));button('solve',()=>act({type:'solve'}))
 for(const id of ['wait','step','light','listen'])button(id,()=>act({type:'response',response:id as Response}))
restart();display()

 // Standalone pilot inspection hooks: no production game or network state.
 Object.assign(window,{pilotQA:{inspect:()=>s.inspect(choice),view:s.view,stats:s.stats}})