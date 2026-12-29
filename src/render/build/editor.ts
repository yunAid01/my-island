import type * as T from 'three'
import {homeSites} from '../../world/homestead/sites.ts'
import {kindOf,slotCode} from '../../world/build/kinds.ts'
import {grid,type Piece} from '../../world/build/pieces.ts'
import {line,snap,type World} from '../../world/build/rules.ts'
import {buildLimit} from '../../world/build/save.js'
import {buildSession,type Home,type Session} from '../../world/build/session.ts'
import type {Site} from '../../world/build/site.ts'
import {inStock,stock} from '../../world/build/stock.ts'
import type {Yard} from '../../world/yard.ts'
import {brazierSlot} from '../../world/hearth.ts'
import {gestures,type Touch} from './gestures.ts'
import {buildPanel,tabs,type Tab} from './panel.ts'
import {buildGhost} from './ghost.ts'
import {buildKeys} from './keys.ts'
import {buildView} from './view.ts'

export type EditorOptions={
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
 function hint(){return brush?kindOf(brush.code)!.run?'눌러서 놓고, 쭉 끌면 한 줄로 이어져.':'놓을 자리를 눌러 줘.':chosen?'끌어서 옮기거나 방향과 색을 바꿔 봐.':'조각을 고르거나, 놓인 것을 눌러 봐.'}
 function sync(){
  if(!session)return
  const held=brush??chosen,kind=held&&kindOf(held.code)
  label=held&&kind?.slot===brazierSlot&&chosen?ctx.fire.label(owner):''
  panel.update({title:ctx.name(owner)+'의 섬',count:session.pieces().length+' / '+buildLimit,tab,...brush?{brush:brush.code}:{},stock:stock(ctx.purse(),ctx.yard(owner),session.pieces()),
   message:message||hint(),warn,...session.can(),magnet,...held&&kind?{hand:{name:kind.name,turn:held.turn,tint:held.tint,placed:!!chosen,paint:!kind.prop,...label?{fire:label}:{}}}:{}})
 }
 const clear=()=>{ghost.clear();dragging=undefined;carried=undefined;last=undefined}
 const draw=()=>{if(session)ctx.show(owner,session.site())}
 function finish(r:{error:string,back:number},done=''){
  if(r.error)say(r.error,true)
  else{const kept=ctx.save();say(!kept?'저장할 수 없어 이번 접속 동안만 유지돼.':r.back?'받침이 없어진 '+r.back+'개는 치웠어.':done,!kept)}
  draw();sync()
  return !r.error
 }
 function target(p:Piece,at:Touch,site:Site){
  const hit=view!.pick(at.x,at.y,site),q=grid(world().role,{...p,...pickXZ(kindOf(p.code)!.flat?hit:view!.rest(hit,at.x,at.y))})
  return magnet?snap(world().role,site,q):q
 }
 const pickXZ=(h:{x:number,z:number})=>({x:h.x,z:h.z})
 function row(at:Touch,start:Touch){
  const site=session!.site(),from=view!.rest(view!.pick(start.x,start.y,site),start.x,start.y)
  return line(world().role,site,brush!,from,view!.level(at.x,at.y,from.y),magnet)
 }
 function aim(at:Touch,start?:Touch,moved=false){
  if(!session||!brush)return []
  const list=start&&moved&&kindOf(brush.code)!.run?row(at,start):[target(brush,at,session.site())]
  // One bad piece in a row is simply left out; a whole bad spot says why.
  const error=ghost.aim(list,session.site(),world())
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
   if(!carried){chosen=dragging;carried=session.without(new Set([dragging]));ctx.show(owner,carried)}
   const next=target(dragging,at,carried),error=ghost.aim([next],carried,world());last=at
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
   if(p&&site&&!ctx.locked()){const next=target(p,at,site);clear();if(finish(session.move(p,next)))chosen=session.pieces().at(-1)}
   else{if(!moved)chosen=p;clear();say('');draw()}
   mark();sync()
  },
  cancel(){clear();draw();sync()},
  hover(at){if(brush)aim(at)},
  pan:(x,y)=>view?.pan(x,y),zoom:k=>view?.zoom(k)
 })
 // The chosen piece glows under the hand.
 function mark(){
  ghost.mark(chosen&&!brush?session?.standing(chosen):undefined)
 }
 function pivot(turn:number,commit:boolean){
  turn=((turn%360)+360)%360
  if(brush){brush={...brush,turn};sync();return}
  if(!chosen||!session)return
  const next={...chosen,turn},rest=session.without(new Set([chosen])),error=ghost.aim([next],rest,world())
  if(!commit){ctx.show(owner,rest);say(error,!!error);panel.say(message,warn);return}
  if(finish(session.move(chosen,next)))chosen=session.pieces().at(-1)
  mark();sync()
 }
 function nudge(dx:number,dz:number){
  if(!session||!view)return
  if(!chosen){view.pan(-dx*300,-dz*300);return}
  if(finish(session.move(chosen,grid(world().role,{...chosen,x:chosen.x+dx,z:chosen.z+dz}))))chosen=session.pieces().at(-1)
  mark();sync()
 }
 function run(action:string,value=0){
  if(!session||!view)return
  if(action==='close'){hide();return}
  if(action==='view'){view.turn();return}
  if(action==='magnet')magnet=!magnet
  if(action==='tab')tab=tabs[value]![0]
  if(action==='turn'||action==='turned'){pivot(value,action==='turned');return}
  const held=brush??chosen
  if((action==='left'||action==='right')&&held){pivot(Math.round((held.turn+(action==='left'?15:-15))/15)*15,true);return}
  if(action==='brush'||action==='done'){
   const code=action==='done'||brush?.code===value?undefined:value
   brush=code===undefined?undefined:{code,tint:brush?.tint&&!kindOf(code)!.prop?brush.tint:0,x:0,z:0,turn:brush?.turn??0};chosen=undefined;say('')
  }
  if(ctx.locked()&&action!=='tab'&&action!=='magnet'){say('저장 상태를 먼저 확인해 줘.',true);sync();return}
  if(action==='buy'){const error=session.buy(value-slotCode);if(error)say(error,true);else{ctx.save();say('준비됐어! 놓을 자리를 눌러 줘.');chosen=undefined;brush={code:value,tint:0,x:0,z:0,turn:0}}}
  if(action==='tint'){if(brush)brush={...brush,tint:value};else if(chosen){const r=session.recolour(chosen,value);if(finish(r))chosen=r.piece}}
  if(action==='copy'&&chosen){
   if(inStock(ctx.purse(),ctx.yard(owner),session.pieces(),chosen.code)){brush={...chosen};chosen=undefined;say('')}else say('가방에 같은 소품이 더 없어.',true)
  }
  if(action==='remove'&&chosen){const p=chosen;chosen=undefined;if(!finish(session.remove(p)))chosen=p}
  if(action==='undo'||action==='redo'){chosen=undefined;finish(session[action]())}
  if(action==='fire'){const error=ctx.fire.toggle(owner);say(error,!!error)}
  mark();sync()
 }
 const {panel:dialog}=panel
 dialog.oncancel=e=>{e.preventDefault();if(brush||chosen){brush=undefined;chosen=undefined;clear();say('');sync()}else hide()}
 buildKeys(dialog,run,nudge)
 function show(){
  ctx.reset();owner=ctx.owner()
  const w=world(),h=homeSites[w.role]
  if(!h)return
  session=buildSession({read:()=>ctx.read(owner),write:text=>ctx.write(owner,text),yard:()=>ctx.yard(owner),home:ctx.purse,world})
  if(!ctx.locked()&&session.adopt(owner))ctx.save()
  view=buildView(w.ground,h);brush=undefined;chosen=undefined;say('')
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
