import {hwatu,startGostop,scoreGostop,playGostop,gostopView,gostopLegal,gostopBot,type GostopState,type GostopAction} from '../../../world/cards/rules/gostop.ts'
import {roomFor} from '../table/card-layout.ts'
import {cardTable3d,type CardTable3d,type TableSeat} from '../table/card-table.ts'
import {flowerScene} from '../table/card-scenes.ts'
import {tableFrame,tableRoomCss,type RoomFrame} from './card-room-style.ts'
const names=['소나무','매화','벚꽃','등나무','창포','모란','싸리','달','국화','단풍','오동','비']
const kinds={bright:'광',animal:'열끗',ribbon:'띠',plain:'피'}
const style=`
#gostopRoom{width:min(920px,calc(100vw - 20px));max-height:90dvh;overflow:auto;border:4px solid #b18255;border-radius:26px;background:#fff3da;color:#284c43;padding:clamp(10px,2vw,22px);font:inherit;box-shadow:0 18px 70px #203c3766}
#gostopRoom::backdrop{background:#17382eaa}
#gostopRoom header{display:flex;gap:10px;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:2;background:#fff3da;padding:5px 0}
#gostopRoom h2,#gostopRoom h3,#gostopRoom p{margin:0 0 8px}#gostopRoom h2 small{display:block;color:#92684c;font-size:.6em}
#gostopRoom button{border:1px solid #356f5d;border-radius:12px;background:#478e78;color:#fff9e9;font:inherit;font-weight:700;min-height:40px;padding:8px 13px;cursor:pointer}
#gostopRoom button:disabled{opacity:.55;cursor:default}
#gostopRoom button:focus-visible{outline:3px solid #e3ac43;outline-offset:2px}
#gostopRoom .gs-menu{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin:18px 0}
#gostopRoom .gs-scores{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));margin:10px 0}
#gostopRoom .gs-seat{background:#f1e3c4;border:2px solid transparent;border-radius:14px;padding:10px;font-size:13px}
#gostopRoom .gs-seat.active{border-color:#c88a37;background:#ffedb7}
#gostopRoom .gs-seat strong{display:block;font-size:16px}
#gostopRoom .gs-seat small{display:block;line-height:1.45}
#gostopRoom .gs-felt{border:6px solid #a7764d;background:radial-gradient(ellipse at top,#3f987b,#21604f);border-radius:20px;color:#fff4d6;padding:12px;box-shadow:inset 0 4px 12px #0c4537aa}
#gostopRoom .gs-hand{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0 12px;align-items:center}
#gostopRoom .gs-card{box-sizing:border-box;position:relative;display:grid;grid-template-rows:17px 1fr 17px;place-items:center;gap:1px;flex:none;width:clamp(47px,8vw,66px);height:clamp(76px,12vw,100px);padding:3px;border:2px solid var(--tone);border-radius:8px;background:linear-gradient(165deg,#fffaf0,#efe4cc);box-shadow:0 3px 0 #9c8263,0 5px 9px #0d372c55;color:var(--tone);font-size:11px;line-height:1}
#gostopRoom .gs-card b,#gostopRoom .gs-card small{z-index:1;white-space:nowrap;font-size:inherit}
#gostopRoom .gs-card svg{width:100%;height:100%;max-height:54px;z-index:1}
#gostopRoom .gs-card i{position:absolute;font-style:normal;font-size:40px;opacity:.17;color:var(--tone)}
#gostopRoom .gs-card:not(:disabled):is(button):hover{transform:translateY(-3px);box-shadow:0 0 0 3px #f3d36a,0 5px 9px #0d372c55}
#gostopRoom .gs-status{font-weight:bold;padding:12px 0 4px}
#gostopRoom .gs-pass{padding:25px;text-align:center;background:#f1e2bd;border-radius:13px}
#gostopRoom .gs-actions{display:flex;flex-wrap:wrap;gap:8px}
#gostopRoom details{background:#f5e6c7;border-radius:12px;padding:10px;margin:10px 0;font-size:13px;line-height:1.55}
#gostopRoom summary{cursor:pointer;font-weight:700}
#gostopRoom .gs-card[data-bright]{border-color:#b78632;color:#ad6c24;background:linear-gradient(165deg,#fffdf1,#f7df93)}
@media(max-width:450px){#gostopRoom .gs-scores{grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:4px}#gostopRoom .gs-seat{padding:5px}#gostopRoom .gs-hand{gap:5px}#gostopRoom .gs-felt{padding:7px;border-width:4px}}
`
const rules='<details><summary>규칙 안내원 조다현 · 우리 섬 고스톱 규칙</summary><p>복슬이 화투 48장(12개월마다 4장). 맞고는 2인 7점, 고스톱은 3인 3점부터 고/스톱을 선택해요. 손패 한 장을 내고 산패 한 장을 뒤집어요. 같은 달이 한 장이면 가져오고, 두 장이면 선택, 세 장이면 모두 가져와요. 없으면 바닥에 남겨요.</p><p>광: 3광 3점(비광 포함 2점), 4광 4점, 5광 15점. 열끗·띠는 각각 5장부터 1점씩, 고도리 5점, 홍단·초단·청단 각각 3점. 피는 10장부터 1점씩, 쌍피는 2장으로 계산해요. 고는 점수가 다시 오를 때 다음 선택을 하고 스톱 시 고 1회당 1점을 더해요.</p><p>간편판: 총통, 폭탄, 흔들기, 뻑, 보너스피, 피박·광박 및 배수 규칙은 생략돼요. 끝까지 스톱하지 않으면 나가리. 점수 기록만 있고 돈·마일리지·베팅·교환 보상은 없어요.</p></details>'
export const flowerName=(id:number)=>{const c=hwatu[id]!;return c.month+'월 '+names[c.month-1]+' '+(c.double?'쌍피':kinds[c.kind])}
const help=rules.replace(/<summary>.*?<\/summary>/,'').replace(/<[^>]+>/g,' ').trim()
export function gostopRoom(openOnline?:()=>void){
 const dialog=document.createElement('dialog');dialog.id='gostopRoom';dialog.setAttribute('aria-labelledby','gsTitle')
 dialog.innerHTML='<style>'+style+tableRoomCss('gostopRoom')+'#gostopRoom.at-table>:is(header,main,details){display:none}</style><header><h2 id="gsTitle"><small>꾸버랜드 · 복슬이 카드방</small>복슬이 화투</h2><button data-exit aria-label="닫기">닫기 ×</button></header><main></main>'+rules
 document.body.append(dialog)
 const content=dialog.querySelector('main')!
 let g:GostopState|null=null,humans=1,visible=-1,timer=0,viewer=0,counts:number[]=[],frame:RoomFrame|undefined,table:CardTable3d|undefined
 const name=(i:number)=>i<humans?(humans===1?'나':(i+1)+'번 친구'):('복슬봇'+(g&&g.hands.length-humans>1?' '+(i-humans+1):''))
 function button(label:string,action:()=>void){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;return b}
 function clearTable(){table?.stop();frame?.remove();table=undefined;frame=undefined;counts=[]}
 function leave(){
  if(!g||g.phase==='ended')return menu()
  frame!.ask('판을 그만할까요?','지금 판은 저장되지 않아요.',[['그만하기',menu,'tr-leave'],['계속하기',()=>{}]])
 }
 function close(){clearTimeout(timer);clearTable();g=null;visible=-1;dialog.close()}
 function menu(){
  clearTimeout(timer);clearTable();g=null;visible=-1
  content.innerHTML='<p>복슬이와 사계절을 담은 화투 한 판! 같은 기기에서 손패를 가리며 교대하거나 복슬봇과 즐겨요.</p><div class="gs-menu"></div>'
  const grid=content.querySelector('.gs-menu')!
  if(openOnline)grid.append(button('온라인 친구와 · 서로 다른 기기',()=>{close();openOnline()}))
  for(const n of [2,3] as const)for(const h of [1,n])grid.append(button((n===2?'맞고 · 2인':'고스톱 · 3인')+(h===1?' · 복슬봇과':' · 번갈아 하기'),()=>{
   humans=h;visible=h===1?0:-1;viewer=0;counts=[];g=startGostop(n);render()
  }))
 }
 function dispatch(a:GostopAction){
  if(!g)return
  const old=g.turn,next=playGostop(g,old,a)
  if(!next)return
  g=next
  if(humans>1&&old!==g.turn)visible=-1
  render()
 }
 function render(){
  if(!dialog.open||!g)return
  clearTimeout(timer)
  if(!frame){
   content.replaceChildren()
   frame=tableFrame(dialog,{rules:()=>['우리 섬 고스톱 규칙',help],exit:leave,mix:()=>table?.shuffle(),sort:()=>table?.sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)))})
   table=cardTable3d(frame.stage)
  }
  const ended=g.phase==='ended',me=humans===1?0:ended?viewer:g.turn,turned=me!==viewer,shown=humans===1||ended||visible===me
  const v=gostopView(g,me),active=g.turn<humans&&!ended,mine=active&&shown&&g.turn===me,bar=frame.actions
  viewer=me;bar.replaceChildren()
  const add=(label:string,run:()=>void,quiet=false)=>{const b=button(label,run);if(quiet)b.className='tr-quiet';bar.append(b)}
  const others=v.handCounts.map((_,i)=>i).filter(i=>i!==me).sort((a,b)=>(a-me+v.handCounts.length)%v.handCounts.length-(b-me+v.handCounts.length)%v.handCounts.length)
  const legal=mine?gostopLegal(g,me).flatMap(a=>a.type==='match'?[a.card]:[]):[]
  if(ended)add('새 판 고르기',menu)
  else if(active&&!shown)add('내 손패 보기',()=>{visible=me;render()})
  else if(mine&&v.phase==='decision'){add('고!',()=>dispatch({type:'go'}));add('스톱!',()=>dispatch({type:'stop'}),true)}
  const scene=flowerScene({...v,hidden:!shown},me,others,roomFor(innerWidth/innerHeight),{label:flowerName,legal,
   ...(mine&&v.phase==='play'?{play:(id:number)=>dispatch({type:'play',card:id})}:{}),...(mine&&v.phase==='match'?{match:(id:number)=>dispatch({type:'match',card:id})}:{})})
  const score=(i:number)=>scoreGostop(v.captured[i]!).total+'점'+(v.go[i]?' · 고 '+v.go[i]:'')
  frame.say(ended?v.winner===null?'나가리 · 무승부':name(v.winner)+(humans===1&&v.winner===0?'의':'')+' 승리! '+v.points+'점':active&&!shown?name(me)+'에게 기기를 넘겨주세요':mine?humans===1?'내 차례예요!':name(me)+' 차례예요!':name(v.turn)+' 차례예요',
   (active&&!shown?'다른 사람은 잠깐 돌아서 주세요.':v.message+' · 내 '+score(me)),mine)
  const seats:TableSeat[]=others.map(i=>({who:i<humans?{kind:'player',role:i}:{kind:'boksul'},name:name(i),note:v.handCounts[i]+'장 · '+score(i),active:!ended&&v.turn===i}))
  const gave=turned?-1:others.findIndex(i=>(counts[i]??0)>v.handCounts[i]!)
  counts=v.handCounts.slice()
  table!.show({game:'hwatu'+v.handCounts.length,seats,...scene,...(turned?{snap:true}:gave>=0?{from:{seat:gave}}:{})},frame.insets())
  // The bot waits for the last card to land before it moves.
  if(!active&&!ended)timer=window.setTimeout(()=>{if(g&&dialog.open)dispatch(gostopBot(g))},1050)
 }
 dialog.querySelector('[data-exit]')!.addEventListener('click',close)
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(g)leave();else close()})
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 return {open(){if(!dialog.open){dialog.showModal();menu()}}}
}