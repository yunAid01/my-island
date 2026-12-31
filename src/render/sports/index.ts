import * as T from 'three'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {courtAt,courtBlocked,courtHalf,courts,local,onMap,sports,type Sport} from '../../world/sports/courts.ts'
import {ballSize} from '../../world/sports/flight.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {rival,scoreNow,server,carryOver,flightOf,judge,told,waiting,type Side} from '../../world/sports/rules.ts'
import {worldNames} from '../online/island-storage.ts'
import {wallSign} from '../shops/shop-room.ts'
import {group} from '../pets/toys.ts'
import {parkPaint} from '../highland/park/materials.ts'
import {courtFloor} from './floor.ts'
import {courtFrames,fenceHigh} from './frames.ts'
import {ball,landing} from './gear.ts'
import {courtHud} from './hud.ts'
import {courtView} from './view.ts'
import {goalKeepers} from './keeper.ts'
import {courtMatches,goalSpot,type Link} from './match.ts'
import {posePlayer,putAway,rivalFigure,rivals,type Actor} from './players.ts'
import {pressing} from './press.ts'
import {linePlace,sideline} from './sideline.ts'
import {courtSound} from './sound.ts'

const y=highlandLevel,bodies=1.12
type Pose={x:number,z:number,yaw:number,zone:string}
type Context={home:T.Object3D,scene:T.Scene,live:(Link&{get:(role:number)=>Pose|null})|null|undefined,me:()=>number,actors:()=>readonly Actor[],now:()=>number,notice:(text:string)=>void}
type Trip={players:readonly unknown[],active:number,free:boolean,t:number}
const start:Record<Sport,string>={tennis:'테니스 치기',hoops:'농구하기',futsal:'풋살하기'}
const hint:Record<Sport,string>={
 tennis:'공이 가까이 오면 치기! 누를 때 방향키로 보낼 곳을 골라.',hoops:'공을 잡고 꾹 눌렀다가 초록 칸에서 놓으면 슛!',futsal:'공을 몰고 가다 꾹 눌렀다 놓으면 세게 차!'}
/** One court a call as the town is built, then play. */
export function sportsCourts(ctx:Context){
 const {live,me}=ctx,root=group(ctx.home as T.Group);root.name='hill-courts';root.scale.set(1/span,1/rise,1/span)
 const actor=(role:number)=>live?ctx.actors()[role]:ctx.actors()[role]
 const game=courtMatches({live,me,now:ctx.now,notice:ctx.notice,roles:()=>live?ctx.actors().map((_,i)=>i):[me()],
  where:role=>{const a=actor(role);return a&&(role===me()||a.root.visible)?{x:a.root.position.x,z:a.root.position.z,yaw:a.root.rotation.y}:undefined}})
 const press=pressing(game.down,game.up,()=>!!game.mine()),hud=courtHud(),view=courtView(),ring=landing()
 const built:{sport:Sport,parts:T.Object3D[],ball:T.Mesh,rival?:ReturnType<typeof rivalFigure>,heard:number,seq:number}[]=[]
 let keepers:ReturnType<typeof goalKeepers>|undefined
 const waitingToBuild=[...sports],dressed=new Set<Actor>()
 let free=false,last=0,crew:readonly unknown[]=[],actors:readonly Actor[]=[],here={x:0,z:0},pin:{x:number,z:number}|undefined
 const spinAxis=new T.Vector3(),was=new T.Vector3(),turn=new T.Quaternion()
 function build(){
  const sport=waitingToBuild.shift()
  if(!sport)return false
  const c=courts[sport],paint=parkPaint().stone.clone();paint.name='court-coat';paint.bumpScale=.25;paint.roughness=.95
  const frames=courtFrames(c,y),floor=courtFloor(c,y,paint),b=ball(sport)
  for(const s of [-1,1]){
   const board=group(root,c.x+c.gateX,y+fenceHigh+.66,c.z+c.gate*(courtHalf(c).z-.12)+s*.09);board.rotation.y=s>0?0:Math.PI
   wallSign(board,c.name,2,.5,0,0,0,['#fff1cc','#ae7a46','#704527']);frames.userData.boards??=[];frames.userData.boards.push(board)
  }
  root.add(frames,floor,b);if(sport==='tennis')root.add(ring)
  built.push({sport,parts:[frames,floor,...frames.userData.boards as T.Object3D[]],ball:b,heard:0,seq:-1})
  return true
 }
 function name(sport:Sport,side:Side){
  const all=game.players(sport).filter(p=>p.side===side).map(p=>worldNames[p.role]??'친구')
  return all.length?all.join(' · '):rivals[sport].name
 }
 function line(sport:Sport){
  const {play}=game.table(sport),a=game.age(play)
  if(sport==='tennis'){
   const s=scoreNow(sport,play,a)
   return (waiting(sport,play,a)?name(sport,server(carryOver(sport,play,a)))+' 서브 · ':'')+'게임 '+s[2]+' 대 '+s[3]
  }
  return sport==='hoops'?'먼저 11점':'먼저 5골'
 }
 return {
  build,playing:()=>!!game.mine(),
  nearby(x:number,z:number,before:()=>void){
   const m=game.mine()
   if(m){
    const seat=game.table(m.court),has=game.holder(m.court)?.by===me(),ready=waiting(m.court,seat.play,game.age(seat.play))
    return {swing:true,run:press.tap,label:m.court==='tennis'?ready&&server(carryOver('tennis',seat.play,game.age(seat.play)))===m.side?'서브':'치기':m.court==='hoops'?has?'꾹 눌러 슛':'공 뺏기':has?'꾹 눌러 차기':'공 뺏기'}
   }
   const c=courtAt(x,z,-.4)
   return c&&built.some(b=>b.sport===c.id)?{label:start[c.id],run:()=>{before();game.join(c.id,x,z);pin=undefined;ctx.notice(hint[c.id])}}:undefined
  },
  /** On a court the pad follows the view from behind the player. */
  steer(x:number,z:number){
   const m=game.mine()
   if(!m)return {x,z}
   const back=view.turned(m.court),l=Math.max(1,Math.hypot(x,z)),u=back?m.side*z:x,v=back?-m.side*x:z;game.lean(u/l,v/l)
   const o=onMap({...courts[m.court],x:0,z:0},u,v);return {x:o.x,z:o.z}
  },
  pets:sideline(i=>{
   const role=actors.findIndex(a=>a===crew[i]);if(role<0)return
   for(const court of sports){const p=game.players(court).find(p=>p.role===role);if(p)return {court,side:p.side}}
   return
  },court=>{const b=game.ballAt(court,last);return onMap(courts[court],b.u,b.v)}),
  carry(trip:Trip){
   crew=trip.players;actors=ctx.actors()
   const dt=Math.min(.1,Math.max(0,trip.t-last));last=trip.t;free=trip.free
   const self=actor(me());if(!self)return
   const p=self.root.position,m=game.mine();here={x:p.x,z:p.z}
   if(m&&(!free||courtAt(p.x,p.z,.1)?.id!==m.court)){game.leave();if(free)ctx.notice('경기를 마쳤어. 또 놀러 와!')}
   if(game.mine()?.court==='hoops'&&game.charge()!==undefined){pin??={x:p.x,z:p.z};p.x=pin.x;p.z=pin.z}else pin=undefined
   if(game.mine()){
    const {court,side}=game.mine()!;apart(p,court)
   const has=game.holder(court)?.by===me(),q=game.ballAt(court,trip.t),c=courts[court]
    // Eyes on the ball, or on the hoop while the shot is held.
    const aim=game.charge()!==undefined&&court==='hoops'?goalSpot(court,side):court==='tennis'?{u:Math.abs(q.u-local(c,p).u)>1.2?q.u:-side*8,v:q.v}:has?undefined:q
    if(aim&&(court==='tennis'||game.charge()!==undefined)){const at=onMap(c,aim.u,aim.v),to=Math.atan2(at.x-p.x,at.z-p.z),d=Math.atan2(Math.sin(to-self.root.rotation.y),Math.cos(to-self.root.rotation.y));self.root.rotation.y+=d*(1-Math.exp(-dt*12))}
   }
   game.tick();draw(trip.t,dt)
  },
  frame(lens:T.Camera){const m=game.mine();view.frame(lens,m&&{court:m.court,side:m.side,me:here,ball:game.ballAt(m.court,last)},last)},
  tick(p:{x:number,z:number}){
   for(const b of built){const c=courts[b.sport],near=Math.hypot(p.x-c.x,p.z-c.z)<110;for(const o of b.parts)o.visible=near;
    // The board over the gate would hang before the lens.
    if(game.mine()?.court===b.sport)for(const o of b.parts.slice(2))o.visible=false
    if(!near)b.ball.visible=false}
  }
 }
 /** Nobody runs through the one they play against. */
 function apart(p:T.Vector3,court:Sport){
  const c=courts[court],me=local(c,p),others=game.players(court).filter(o=>o.role!==ctx.me()).map(o=>o.role);if(game.rivalSide(court))others.push(rival)
  const spots=others.map(role=>game.spot(role,c));if(court==='futsal')spots.push(...keepers?.spots()??[])
  for(const o of spots){
   if(!o)continue
   const u=me.u-o.u,v=me.v-o.v,l=Math.hypot(u,v);if(l>=bodies||l<.01)continue
   const q=onMap(c,o.u+u/l*bodies,o.v+v/l*bodies);if(!courtBlocked(q.x,q.z)){p.x=q.x;p.z=q.z}
  }
 }
 function draw(t:number,dt:number){
  const now=ctx.now(),busy=new Set<Actor>();ring.visible=false
  for(const b of built){
   const {sport}=b,c=courts[sport],far=Math.hypot(here.x-c.x,here.z-c.z),list=game.players(sport),seat=game.table(sport),foe=game.rivalSide(sport)
   if(far>60){b.ball.visible=false;b.rival?.hide();if(sport==='futsal')keepers?.tick({u:0,v:0},undefined,0,t,dt,false);continue}
   const at=game.ballAt(sport,t),has=game.holder(sport),floor=y+.05
   b.ball.visible=!!list.length||sport!=='tennis'
   was.copy(b.ball.position);const spot=onMap(c,at.u,at.v);b.ball.position.set(spot.x,floor+at.h,spot.z)
   // It rolls the way it goes.
   spinAxis.set(b.ball.position.z-was.z,0,was.x-b.ball.position.x);const gone=spinAxis.length()
   if(gone>1e-4&&gone<2)b.ball.quaternion.premultiply(turn.setFromAxisAngle(spinAxis.divideScalar(gone),gone/ballSize[sport]*.6))
   for(const {role,side} of list){
    const a=actor(role);if(!a)continue
    busy.add(a);dressed.add(a);a.root.userData.sideline=(n:number)=>linePlace(sport,side,n);posePlayer(a,sport,side,has?.by===role,seat.doing.get(role),now,t,role===me()?game.charge():undefined)
   }
   if(foe&&seat.foe){b.rival??=rivalFigure(ctx.scene,sport);b.rival.draw(c,y,foe,seat.foe,has?.by===rival?onMap(c,-foe*9,0):b.ball.position,seat.doing.get(rival),has?.by===rival,now,t,dt)}
   else b.rival?.hide()
   if(sport==='futsal'&&(keepers||far<45))(keepers??=goalKeepers(ctx.scene,y)).tick(at,seat.play?.launch,game.age(seat.play),t,dt,far<45)
   sounds(b,far)
   if(sport==='tennis'&&game.mine()?.court==='tennis'&&seat.play?.launch){
    const v=judge(sport,seat.play),first=flightOf(sport,seat.play.launch).marks.find(m=>m.what==='floor'),left=first?first.t-game.age(seat.play):-1
    if(v?.why==='in'&&first&&left>0&&first.u*game.mine()!.side>0){ring.visible=true;const o=onMap(c,first.u,first.v);ring.position.set(o.x,y+.065,o.z);ring.scale.setScalar(.3+.55*Math.min(1,left))}
   }
  }
  for(const a of dressed)if(!busy.has(a)){putAway(a);delete a.root.userData.sideline;dressed.delete(a)}
  const m=game.mine()
  if(!m){hud.show();hud.charge();return}
  const s=scoreNow(m.court,game.table(m.court).play,game.age(game.table(m.court).play))
  hud.show({names:[name(m.court,-1),name(m.court,1)],score:told(m.court,s),line:line(m.court),mine:m.side<0?0:1});hud.charge(game.charge(),m.court==='hoops')
 }
 function sounds(b:typeof built[number],far:number){
  const {play}=game.table(b.sport)
  if(!play)return
  const a=game.age(play)
  if(play.seq!==b.seq){b.seq=play.seq;b.heard=0;if(play.launch&&b.sport!=='hoops')courtSound(b.sport,b.sport==='tennis'?'racket':'kick',far)}
  if(!play.launch)return
  const {marks}=flightOf(b.sport,play.launch)
  while(b.heard<marks.length&&marks[b.heard]!.t<=a){const m=marks[b.heard++]!;if(a-m.t<.3)courtSound(b.sport,m.what,far)}
 }
}
