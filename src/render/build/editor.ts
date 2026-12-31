import type * as T from 'three'
import {hillLot,plotView} from '../../world/build/plots.ts'
import {heavy,kindOf,petHouseCode,slotCode} from '../../world/build/kinds.ts'
import {grid,type Piece} from '../../world/build/pieces.ts'
import {ownIsland,type World} from '../../world/build/rules.ts'
import {buildSession,type Home,type Session} from '../../world/build/session.ts'
import type {Site} from '../../world/build/site.ts'
import {inStock,inStore,stock} from '../../world/build/stock.ts'
import type {Yard} from '../../world/homes/yard.ts'
import {brazierSlot} from '../../world/homes/hearth.ts'
import {gestures,type Touch} from './gestures.ts'
import {buildPanel,tabs,type Tab} from './panel.ts'
import {buildGhost} from './ghost.ts'
import {hint,row,seek,target} from './aiming.ts'
import {buildKeys} from './keys.ts'
import {buildView} from './view.ts'

export type EditorOptions={
 at:()=>{x:number,y:number,z:number},
 home:T.Object3D,owner:()=>number,name:(owner:number)=>string,world:(owner:number)=>World,
 read:(owner:number)=>string,write:(owner:number,text:string)=>void,yard:(owner:number)=>Yard,purse:()=>Home,
 locked:()=>boolean,save:()=>boolean,reset:()=>void,show:(owner:number,site:Site)=>void,
 fire:{label:(owner:number)=>string,toggle:(owner:number)=>string}
}
export function buildEditor(ctx:EditorOptions){
 const panel=buildPanel(run),ghost=buildGhost(ctx.home)
 let session:Session|undefined,view:ReturnType<typeof buildView>|undefined,owner=0,tab:Tab='fence',brush:Piece|undefined,chosen:Piece|undefined,magnet=true
 let message='',warn=false,dragging:Piece|undefined,carried:Site|undefined,last:Touch|undefined,label=''
 const world=()=>ctx.world(owner)
 const say=(text:string,wrong=false)=>{message=text;warn=wrong}
 function sync(){
  if(!session)return
  const held=brush??chosen,kind=held&&kindOf(held.code)
  label=held&&kind?.slot===brazierSlot&&chosen?ctx.fire.label(owner):''
  panel.update({title:ctx.name(owner)+(world().role===hillLot?'의 마당':'의 섬'),placed:session.pieces().length,tab,...brush?{brush:brush.code}:{},stock:stock(ctx.purse(),ctx.yard(owner),session.pieces()),store:inStore(ctx.purse(),session.pieces()),
   message:message||hint(brush,chosen),warn,...session.can(),magnet,...held&&kind?{hand:{name:kind.name,...kind.pet?{single:true}:{},turn:held.turn,tint:held.tint,placed:!!chosen,paint:!kind.prop&&!heavy(kind),...label?{fire:label}:{}}}:{}})
 }
 const clear=()=>{ghost.clear();dragging=undefined;carried=undefined;last=undefined}
 const draw=()=>{if(!session)return;if(chosen&&!session.pieces().includes(chosen))chosen=undefined;ctx.show(owner,session.site())}
 function finish(r:{error:string,back:number},done=''){
  if(r.error)say(r.error,true)
  else{const kept=ctx.save();say(!kept?'저장할 수 없어 이번 접속 동안만 유지돼.':r.back?'받침이 없어진 '+r.back+'개는 치웠어.':done,!kept)}
  draw();sync()
  return !r.error
 }
 function aim(at:Touch,start?:Touch,moved=false){
  if(!session||!view||!brush)return []
  const site=session.site(),{role}=world(),list=start&&moved&&kindOf(brush.code)!.run?row(view,role,site,brush,at,start,magnet):[target(view,role,site,brush,at,magnet)]
  // One bad piece in a row is simply left out; a whole bad spot says why.
  const error=ghost.aim(list,site,world())
  say(error,!!error);sync()
  return list
 }
 gestures(panel.stage,{
  down(at){
   if(!session||!view)return
   if(brush){aim(at);return}
   dragging=session.pieceOf(view.pick(at.x,at.y,session.site()).on)
   last=at
  },
  move(at,start,moved){
   if(!session||!view)return
   if(brush){aim(at,start,moved);return}
   if(!moved)return
   if(!dragging){if(last)view.pan(at.x-last.x,at.y-last.y);last=at;return}
   if(!carried){chosen=dragging;carried=session.without(new Set(session.stack(dragging)));ctx.show(owner,carried)}
   const error=ghost.show(session.carry(dragging,target(view,world().role,carried,dragging,at,magnet)));last=at
   say(error,!!error);sync()
  },
  up(at,start,moved){
   if(!session||!view)return
   if(brush){
    const list=aim(at,start,moved);clear()
    if(ctx.locked()){say('저장 상태를 먼저 확인해 줘.',true);sync();return}
    const r=session.add(list)
    if(finish(r)&&!inStock(ctx.purse(),ctx.yard(owner),session.pieces(),brush.code)){chosen=session.pieces().at(-1);brush=undefined;sync()}
    return
   }
   const p=dragging,site=carried
   if(p&&site&&!ctx.locked()){const next=target(view,world().role,site,p,at,magnet);clear();if(finish(session.move(p,next)))chosen=session.moved()}
   else{if(!moved)chosen=p;clear();say('');draw()}
   mark();sync()
  },
  cancel(){clear();draw();sync()},
  hover(at){if(brush)aim(at)},
  pan:(x,y)=>view?.pan(x,y),zoom:k=>view?.zoom(k)
 })
 // The chosen piece glows under the hand.
 const mark=()=>ghost.mark(chosen&&!brush?session?.standing(chosen):undefined)
 function pivot(turn:number,commit:boolean){
  turn=((turn%360)+360)%360
  if(brush){brush={...brush,turn};sync();return}
  if(!chosen||!session)return
  const next={...chosen,turn}
  if(!commit){const error=ghost.show(session.carry(chosen,next));ctx.show(owner,session.without(new Set(session.stack(chosen))));say(error,!!error);panel.say(message,warn);return}
  if(finish(session.move(chosen,next)))chosen=session.moved()
  mark();sync()
 }
 function nudge(dx:number,dz:number){
  if(!session||!view)return
  if(!chosen){view.pan(-dx*300,-dz*300);return}
  if(finish(session.move(chosen,grid(world().role,{...chosen,x:chosen.x+dx,z:chosen.z+dz}))))chosen=session.moved()
  mark();sync()
 }
 function run(action:string,value=0){
  if(!session||!view)return
  if(action==='close'){hide();return}
  if(action==='view'){view.turn();return}
  if(action==='magnet')magnet=!magnet
  if(action==='tab')tab=tabs[value]![0];if(action==='turn'||action==='turned'){pivot(value,action==='turned');return}
  const held=brush??chosen
  if((action==='left'||action==='right')&&held){pivot(Math.round((held.turn+(action==='left'?15:-15))/15)*15,true);return}
  const den=action==='brush'&&value===petHouseCode&&session.pieces().find(p=>p.code===value)
  if(den){brush=undefined;chosen=den;clear();say('');view.go(den.x,den.z)} // It stands beyond the yard.
  else if(action==='brush'||action==='done'){
   const code=action==='done'||brush?.code===value?undefined:value
   brush=code===undefined?undefined:{code,tint:brush?.tint&&!kindOf(code)!.prop&&code<slotCode?brush.tint:0,x:0,z:0,turn:brush?.turn??0};chosen=undefined;const none=brush?seek(view,world(),session.site(),brush):'';say(none,!!none)
  }
  if(ctx.locked()&&action!=='tab'&&action!=='magnet'){say('저장 상태를 먼저 확인해 줘.',true);sync();return}
  if(action==='buy'){const error=session.buy(value-slotCode);if(error)say(error,true);else{ctx.save();say('준비됐어! 놓을 자리를 눌러 줘.');chosen=undefined;brush={code:value,tint:0,x:0,z:0,turn:0}}}
  if(action==='tint'){if(brush)brush={...brush,tint:value};else if(chosen){const r=session.recolour(chosen,value);if(finish(r))chosen=r.piece}}
  if(action==='copy'&&chosen){
   if(inStock(ctx.purse(),ctx.yard(owner),session.pieces(),chosen.code)){brush={...chosen};chosen=undefined;say('')}else say('같은 게 더 없어.',true)
  }
  if(action==='remove'&&chosen){const p=chosen;chosen=undefined;if(!finish(session.remove(p)))chosen=p}
  if(action==='undo'||action==='redo'||action==='reset'){chosen=undefined;if(action==='reset')brush=undefined;finish(session[action](),action==='reset'?'모두 치웠어. 되돌리기를 누르면 다시 놓여.':'')}
  if(action==='fire'){const error=ctx.fire.toggle(owner);say(error,!!error)}
  mark();sync()
 }
 const {panel:dialog}=panel
 dialog.oncancel=e=>{e.preventDefault();if(brush||chosen){brush=undefined;chosen=undefined;clear();say('');sync()}else hide()}
 buildKeys(dialog,run,nudge)
 function show(first=tab){
  ctx.reset();owner=ctx.owner();tab=first
  const w=world(),h=plotView(w.role)
  if(!h)return
  session=buildSession({read:()=>ctx.read(owner),write:text=>ctx.write(owner,text),yard:()=>ctx.yard(owner),home:ctx.purse,world})
  if(!ctx.locked()&&session.adopt(owner))ctx.save()
  view=buildView(w.ground,h);brush=undefined;chosen=undefined;say('')
  const p=ctx.at();if(ownIsland(w.role,p.x,p.z))view.go(p.x,p.z-Math.max(0,p.y)*.77)
  panel.show();view.fit(Math.min(innerWidth,innerHeight*1.5));draw();sync()
 }
 function hide(){clear();panel.hide();ctx.reset();if(session)ctx.show(owner,session.site())}
 let second=0
 function camera(t:number){
  if(!panel.open()||!view)return
  const b=panel.bounds();view.area(b.top,b.bottom)
  if(label&&t>second){second=t+1;const next=ctx.fire.label(owner);if(next!==label)sync()}
  return view.frame(.18)
 }
 return {show,camera,open:panel.open,focus:()=>view?.focus,debug:()=>({view,session})}
}
