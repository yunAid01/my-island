import {kindOf,petHouseCode,pieceCodes,tints,type Group} from '../../world/build/kinds.ts'
import {buildLimit} from '../../world/build/save.js'
import type {Stocked} from '../../world/build/stock.ts'
import {piecePhoto} from './models.ts'
import {css} from './style.ts'

export type Tab=Group
export type PanelState={title:string,placed:number,tab:Tab,brush?:number,stock:Stocked[],store:Stocked[],message:string,warn:boolean,undo:boolean,redo:boolean,magnet:boolean,
 hand?:{name:string,turn:number,tint:number,placed:boolean,paint:boolean,single?:true,fire?:string}}
const tabs:[Tab,string][]=[['fence','울타리'],['castle','성벽'],['path','길'],['garden','정원'],['works','꾸익 건설'],['prop','내 소품']]
const htmlButton=(act:string,label:string,cls='')=>'<button type="button" data-act="'+act+'"'+(cls?' class="'+cls+'"':'')+'>'+label+'</button>'
// Only the buttons and words. What they do is decided by whoever opened it.
export function buildPanel(run:(action:string,value?:number)=>void){
 const panel=document.createElement('dialog')
 panel.id='isleBuild';panel.dataset.keys='방향키 옮기기|R 돌리기|Delete 치우기|Ctrl+Z 되돌리기|Esc 닫기';panel.setAttribute('aria-labelledby','buildTitle')
 panel.innerHTML='<style>'+css+'</style><div class="bStage"></div><div class="bTop"><div class="bTitle"><span id="buildTitle"></span><small></small></div>'+htmlButton('reset','초기화')+'<div class="bTools">'+
  htmlButton('undo','되돌리기')+htmlButton('redo','다시')+htmlButton('magnet','자석')+htmlButton('view','시점 ↻')+htmlButton('close','완료','main')+'</div></div><output aria-live="polite"></output>'+
  '<div class="bHand" hidden><strong></strong>'+htmlButton('left','↺')+'<input type="range" min="0" max="359" step="1" aria-label="방향">'+htmlButton('right','↻')+
  '<span class="bInk" role="group" aria-label="색"></span>'+htmlButton('fire','불 피우기')+htmlButton('copy','하나 더')+htmlButton('remove','치우기')+htmlButton('done','놓기 그만')+'</div>'+
  '<div class="bAsk" role="alertdialog" aria-labelledby="isleAsk" hidden><p id="isleAsk"></p>'+htmlButton('no','그만두기')+htmlButton('yes','모두 치우기','main')+'</div>'+
  '<div class="bDock"><nav role="group" aria-label="종류"></nav><div class="bStrip" role="group" aria-label="놓을 것"></div></div>'
 document.body.append(panel)
 const el=<E extends HTMLElement>(s:string)=>panel.querySelector<E>(s)!
 const act=(name:string)=>el<HTMLButtonElement>('[data-act='+name+']')
 const stage=el('.bStage'),strip=el('.bStrip'),nav=el('nav'),hand=el('.bHand'),out=el('output'),turn=el<HTMLInputElement>('input'),ink=el('.bInk'),dock=el('.bDock')
 for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-act]'))b.onclick=()=>run(b.dataset.act!)
 // Clearing everything asks once; a press anywhere else means no.
 const ask=el('.bAsk'),quiet=()=>{if(ask.contains(document.activeElement))act('reset').focus();ask.hidden=true}
 let placed=0
 act('reset').onclick=()=>{el('#isleAsk').textContent='놓은 것 '+placed+'개를 모두 치울까?\n산 소품은 가방으로, 지은 건 꾸익 건설 보관함으로 돌아가.';ask.hidden=false;act('no').focus()}
 act('no').onclick=quiet
 act('yes').onclick=()=>{quiet();run('reset');act('undo').focus()}
 panel.addEventListener('pointerdown',e=>{if(!ask.hidden&&!ask.contains(e.target as Node))quiet()},true)
 panel.addEventListener('cancel',e=>{if(!ask.hidden){e.preventDefault();e.stopImmediatePropagation();quiet()}})
 turn.oninput=()=>run('turn',Number(turn.value));turn.onchange=()=>run('turned',Number(turn.value))
 for(const [id,label] of tabs){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.tab=id;b.onclick=()=>run('tab',tabs.findIndex(t=>t[0]===id));nav.append(b)}
 tints.forEach(([name,c],i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',name);b.title=name;b.innerHTML='<i style="background:#'+c.toString(16).padStart(6,'0')+'"></i>';b.onclick=()=>run('tint',i);ink.append(b)})
 let shelf=''
 function shelve(s:PanelState){
  const list=s.tab==='prop'?s.stock:s.tab==='works'?s.store:pieceCodes.filter(c=>kindOf(c)!.group===s.tab).map(code=>({code,name:kindOf(code)!.name,count:-1}) as Stocked)
  const key=s.tab+list.map(i=>i.code+':'+i.count+(i.price??'')).join()
  if(key!==shelf){
   const same=shelf.startsWith(s.tab),left=strip.scrollLeft
   shelf=key;strip.replaceChildren()
   for(const item of list){
    const b=document.createElement('button');b.type='button';b.dataset.code=String(item.code)
    b.innerHTML=piecePhoto(item.code)+'<span></span>'+(item.count<0?'':'<small></small>')
    b.querySelector('span')!.textContent=item.name
    const small=b.querySelector('small');if(small)small.textContent=item.price??(s.tab==='works'?item.count?item.count+'개 지을 수 있어':'다 지었어':item.code===petHouseCode?item.count?'집 옆에 두기':'찾아서 옮기기':'가방에 '+item.count+'개')
    b.disabled=s.tab==='works'&&!item.count
    b.onclick=()=>run(item.price?'buy':'brush',item.code);strip.append(b)
   }
   if(!list.length){const p=document.createElement('p');p.textContent=s.tab==='works'?'꾸익 건설에서 낚시 데크나 꾸쿄타워를 주문하면 여기에 보여.':'가방에 소품이 없어. 상점에서 사면 여기에 보여.';strip.append(p)}
   strip.scrollLeft=same?left:0
  }
  for(const b of strip.querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.code)===s.brush))
 }
 function say(text:string,warn:boolean){if(out.textContent!==text)out.textContent=text;out.hidden=!text;out.classList.toggle('warn',warn)}
 function update(s:PanelState){
  if(!panel.open)return
  shelve(s)
  el('#buildTitle').textContent=s.title;el('.bTitle small').textContent=s.placed+' / '+buildLimit;placed=s.placed;act('reset').disabled=!placed
  for(const b of nav.children)b.setAttribute('aria-pressed',String((b as HTMLElement).dataset.tab===s.tab))
  act('undo').disabled=!s.undo;act('redo').disabled=!s.redo;act('magnet').setAttribute('aria-pressed',String(s.magnet))
  say(s.message,s.warn)
  stage.classList.toggle('brush',s.brush!==undefined)
  hand.hidden=!s.hand
  if(s.hand){
   el('.bHand strong').textContent=s.hand.name;turn.value=String(s.hand.turn)
   ink.hidden=!s.hand.paint;[...ink.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s.hand!.tint)))
   act('fire').hidden=!s.hand.fire;act('fire').textContent=s.hand.fire??''
   act('remove').hidden=!s.hand.placed;act('copy').hidden=!s.hand.placed||!!s.hand.single;act('done').hidden=s.hand.placed
   hand.style.bottom=innerHeight-dock.getBoundingClientRect().top+8+'px'
  }
 }
 return {panel,stage,update,say,open:()=>panel.open,
  show(){ask.hidden=true;if(!panel.open)panel.showModal()},hide(){panel.close()},
  bounds:()=>({top:el('.bTop').getBoundingClientRect().bottom,bottom:dock.getBoundingClientRect().top})}
}
export {tabs}
