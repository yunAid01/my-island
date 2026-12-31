import {sweet} from '../../world/sports/shots.ts'

const css=`
#courtBoard{position:absolute;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);display:grid;grid-template-columns:minmax(64px,1fr) auto minmax(64px,1fr);align-items:center;gap:4px 12px;padding:9px 18px 10px;border-radius:22px;background:#fffae9;color:#54402c;box-shadow:0 4px 14px #0002;pointer-events:none;text-align:center;font-size:14px;white-space:nowrap}
#courtBoard[hidden],#courtPower[hidden]{display:none}
#courtBoard b{font-size:27px;line-height:1;color:#197661}#courtBoard i{font-style:normal;grid-column:1/-1;font-size:13px;color:#8a7253}#courtBoard .mine{color:#c2562f}
#game:has(#courtBoard:not([hidden])) :is(#petOrders,#petDash){display:none}
#courtPower{position:absolute;left:50%;bottom:21%;transform:translateX(-50%);width:min(250px,56vw);height:17px;border-radius:12px;background:#fffae9;box-shadow:0 3px 9px #0003;overflow:hidden;pointer-events:none}
#courtPower u{position:absolute;inset:3px auto 3px 3px;border-radius:9px;background:#e58a3c;width:0}#courtPower s{position:absolute;top:0;bottom:0;background:#4fb07b}
@media(max-width:720px){#courtBoard{top:max(188px,calc(env(safe-area-inset-top) + 182px));padding:7px 14px;font-size:12px}#courtBoard b{font-size:22px}#courtPower{bottom:31%}}`
export type Board={names:readonly [string,string],score:readonly [string,string],line:string,mine:0|1}
export function courtHud(){
 let board:HTMLElement|undefined,power:HTMLElement|undefined,last=''
 function make(){
  const style=document.createElement('style');style.textContent=css;document.head.append(style)
  board=document.createElement('div');board.id='courtBoard';board.setAttribute('role','status');board.hidden=true
  power=document.createElement('div');power.id='courtPower';power.hidden=true;power.append(document.createElement('s'),document.createElement('u'))
  document.getElementById('game')!.append(board,power)
 }
 return {
  show(b?:Board){
   if(!b&&!board)return
   if(!board)make()
   const key=JSON.stringify(b);if(key===last)return
   last=key;board!.hidden=!b
   if(!b)return
   const cell=(tag:string,text:string,mine=false)=>{const e=document.createElement(tag);e.textContent=text;if(mine)e.className='mine';return e}
   board!.replaceChildren(cell('span',b.names[0],!b.mine),cell('span','대'),cell('span',b.names[1],!!b.mine),cell('b',b.score[0]),cell('span',':'),cell('b',b.score[1]),cell('i',b.line))
  },
  // The green stretch is the clean release; without one it is plain strength.
  charge(at?:number,timed=false){
   if(at===undefined&&!power)return
   if(!power)make()
   power!.hidden=at===undefined
   if(at===undefined)return
   const [mark,bar]=power!.children as unknown as [HTMLElement,HTMLElement]
   mark.hidden=!timed;mark.style.left=(sweet-.075)*100+'%';mark.style.width='15%'
   bar.style.width=Math.min(1,at)*97+'%'
  }
 }
}
