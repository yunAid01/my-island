import * as T from 'three'
import {taken,type Match} from '../../world/strategy/match.ts'
import {knight} from '../../world/strategy/chess.ts'
import {to,type Kind,type Side} from '../../world/strategy/types.ts'
import {cardParlor} from '../cards/table/card-parlor.ts'
import {sitter,sitterKey,type Clothes,type Sitter} from '../cards/table/card-seats.ts'
import {placeTags} from '../cards/table/name-tags.ts'
import {tableCss} from '../cards/table/table-css.ts'
import {previewRenderer} from '../preview-stage.ts'
import {boardModel,spot} from './boards.ts'
import {errands,traySpot} from './carry.ts'
import {chessPiece,chessTall} from './chess-set.ts'
import {clayMaterial} from './clay.ts'
import {janggiBody,janggiFace,janggiFaces,janggiTall} from './janggi-set.ts'
import {boardMarks,type Marks} from './marks.ts'
import {pieceMover,type Body,type Who} from './mover.ts'
import {boardTouch} from './touch.ts'
import {frameBoard} from './view.ts'

export type Rival={who:Sitter,name:string,note:string,active:boolean,clothes?:Clothes}
export type StageModel={id:string,match:Match,bottom:Side,mover:Who,rival:Rival,marks:Marks,above:boolean,hangul:boolean,insets:{top:number,bottom:number,side:number}}

// The table with one board on it and one friend across. It is told what the
// position is and works out by itself which piece has to move where.
export function strategyStage(host:HTMLElement,o:{tap(square:number):void,drop(from:number,to:number):void,settled():void}){
 const box=document.createElement('div');box.className='ct st-stage'
 box.innerHTML='<style>'+tableCss+'</style><canvas aria-hidden="true"></canvas><div class="ct-names" aria-hidden="true"></div>';host.prepend(box)
 const canvas=box.querySelector('canvas')!,paint=canvas.getContext('2d')!,tag=document.createElement('div');tag.className='ct-name';box.querySelector('.ct-names')!.append(tag)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,40),parlor=cardParlor(scene);parlor.fit(1.55)
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,turn=new T.Group();turn.position.z=.12;scene.add(turn)
 let model:StageModel|undefined,board:ReturnType<typeof boardModel>|undefined,marks:ReturnType<typeof boardMarks>|undefined,kind:Kind|undefined
 let bodies:Body[]=[],log:number[]=[],shown='',friend:ReturnType<typeof sitter>|undefined,friendKey=''
 let raf=0,width=0,height=0,ratio=1,slow=false,cost=0,painted=0,dirty=true,last=0,lifted=-1
 const trays:Record<number,number>={},spare=new T.Vector3()
 function piece(v:number){
  const g=new T.Group(),k=board!.ground.piece,add=(geo:T.BufferGeometry,mat:T.Material)=>{const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;m.scale.setScalar(k);g.add(m);return m}
  if(kind==='chess'){add(chessPiece(v),clayMaterial);g.rotation.y=(v>0?0:Math.PI)+(Math.abs(v)===knight?.75:0)}
  // Janggi letters are turned to whoever is looking, so both sides can be read.
  else{const b=janggiBody(Math.abs(v));add(b.geo,b.mat);add(janggiFace(v),janggiFaces(model!.hangul)).castShadow=false;g.rotation.y=model!.bottom>0?0:Math.PI}
  turn.add(g);return g
 }
 const home=(i:number)=>{const p=spot(board!.ground,i);return new T.Vector3(p.x,board!.ground.top,p.z)}
 function tray(v:number){
  const side=Math.sign(v),n=trays[side]??0;trays[side]=n+1
  const p=traySpot(board!.ground,side<0,n);return new T.Vector3(p.x,.016,p.z)
 }
 const small=.62
 function lay(){
  // Everything back in its place at once: a new game, a move taken back.
  for(const b of bodies)turn.remove(b.mesh)
  bodies=[];mover.clear();trays[1]=trays[-1]=0;lifted=-1
  const m=model!.match
  m.pos.board.forEach((v,i)=>{if(v){const mesh=piece(v);mesh.position.copy(home(i));bodies.push({v,mesh,at:i})}})
  for(const v of taken(m)){const mesh=piece(v);mesh.position.copy(tray(v));mesh.scale.setScalar(small);bodies.push({v,mesh,at:-1})}
 }
 // The board as it stands on the table right now, including moves under way.
 function standing(){const b=new Int8Array(kind==='chess'?64:90);for(const p of bodies)if(p.at>=0)b[p.at]=p.v;return b}
 function follow(step:number){
  const before=standing()
  for(const e of errands(kind!,before,step)){
   const body=bodies.find(b=>b.at===e.from);if(!body)continue
   body.at=e.to==='tray'?-1:e.to
   mover.add(e,model!.mover,body,e.to==='tray'?tray(body.v):home(e.to))
  }
 }
 function seat(r:Rival){
  const key=sitterKey(r.who)
  if(key!==friendKey){
   if(friend)friend.root.visible=false
   friendKey=key;friend=sitter(scene,r.who);friend.root.traverse(m=>{if(m instanceof T.Mesh)m.castShadow=true})
   friend.root.position.set(0,.2,-2.16);friend.root.scale.setScalar(.92)
  }
  if(r.clothes)friend!.dress(r.clothes)
  tag.className='ct-name'+(r.active?' current':'');tag.textContent=r.name;const n=document.createElement('small');n.textContent=r.note;tag.append(n);tag.hidden=model!.above
 }
 function measure(){
  const w=Math.max(1,box.clientWidth),h=Math.max(1,box.clientHeight)
  if(w===width&&h===height)return
  width=w;height=h;ratio=Math.min(devicePixelRatio||1,w<700?2:1.5)*(slow?.6:1)
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);look()
 }
 function look(){
  if(!model||!board)return
  frameBoard(camera,{width,height},model.insets,board.ground,model.above,turn.position.z)
  if(friend)friend.root.visible=!model.above
  // Beside the head on a wide screen, where the notice already hangs above it.
  if(width>height*.95){const p=spare.set(.62,.8,-2.12).project(camera);tag.style.left=(p.x*.5+.5)*width+tag.offsetWidth/2+'px';tag.style.top=Math.max(model.insets.top+30,(.5-p.y*.5)*height)+'px'}
  else placeTags([{at:new T.Vector3(0,0,-2.12),yaw:0,tag}],camera,{width,height,top:model.insets.top,near:false,over:false})
  dirty=true
 }
 const mover=pieceMover(o.settled,{turn,calm,small,top:()=>board!.ground.top,piece,held:b=>b.at===lifted})
 const touch=boardTouch(box,camera,turn,{ground:()=>board!.ground,bodies:()=>bodies,marks:()=>mover.busy()?undefined:model?.marks,
  tap:o.tap,drop:o.drop,settle(b){if(!mover.carries(b))b.mesh.position.copy(home(b.at));dirty=true}})
 function draw(time:number){
  raf=requestAnimationFrame(draw)
  if(!model||document.hidden)return
  const now=time/1000;measure()
  const moving=mover.step(now)
  // My chosen piece is held a little above its place.
  if(!moving&&!touch.pulling())for(const b of bodies)if(b.at>=0){const y=board!.ground.top+(b.at===lifted?.075:0);if(Math.abs(b.mesh.position.y-y)>.001){b.mesh.position.y+=(y-b.mesh.position.y)*(calm?1:.35);dirty=true}}
  if(now-painted<(slow?(moving?0:.4):moving||dirty||touch.pulling()?0:1/24))return
  painted=now;dirty=false;marks!.beat(now,calm)
  const knock=Math.max(0,1-(now-mover.landed())/.2);turn.position.y=calm?0:.006*knock*Math.sin(knock*9)
  const active=model.rival.active?1:0,busy=mover.lean(Math.min(.1,now-last))
  friend?.pose(now,-1,0,.24+.07*active+.1*busy,0)
  if(friend){friend.root.position.z=-2.16+.07*busy;friend.root.rotation.x=.06*busy}
  last=now
  const renderer=previewRenderer(),began=performance.now()
  if(renderer instanceof T.WebGLRenderer){renderer.shadowMap.enabled=!slow;renderer.shadowMap.type=T.PCFSoftShadowMap;parlor.key.castShadow=!slow}
  if(renderer.domElement.width!==canvas.width||renderer.domElement.height!==canvas.height)renderer.setSize(canvas.width,canvas.height,false)
  renderer.render(scene,camera);paint.drawImage(renderer.domElement,0,0)
  cost+=((performance.now()-began)-cost)*.12;if(!slow&&cost>38){slow=true;width=0}
 }
 return {
  element:box,busy:mover.busy,
  show(next:StageModel){
   const old=model;model=next
   if(kind!==next.match.kind){marks?.free();if(board){turn.remove(board.root);board.free()}kind=next.match.kind;board=boardModel(kind);turn.add(board.root);marks=boardMarks(turn,board.ground,kind==='janggi')}
   turn.rotation.y=next.bottom>0?0:Math.PI
   const l=next.match.log,grown=shown===next.id&&l.length>=log.length&&log.every((s,i)=>s===l[i])&&l.length-log.length<3
   if(!grown||old&&old.bottom!==next.bottom)lay()
   else for(const s of l.slice(log.length))follow(s)
   if(kind==='janggi')janggiFaces(next.hangul)
   shown=next.id;log=[...l];lifted=next.marks.hold
   seat(next.rival);marks!.show(mover.busy()?{...next.marks,last:[to(l.at(-1)??0)]}:next.marks);measure();look();if(!raf)raf=requestAnimationFrame(draw)
  },
  // Where a place lies on the screen, for the checks and for the pointer.
  where(i:number){const p=turn.localToWorld(home(i)).project(camera),r=box.getBoundingClientRect();return {x:r.left+(p.x*.5+.5)*r.width,y:r.top+(.5-p.y*.5)*r.height}},
  stop(){
   cancelAnimationFrame(raf);raf=0;model=undefined;marks?.free();board?.free()
   parlor.root.traverse(m=>{if(m instanceof T.Mesh)m.geometry.dispose()})
   parlor.key.shadow.map?.dispose();parlor.key.shadow.map=null;box.remove()
   const renderer=previewRenderer();if(renderer instanceof T.WebGLRenderer)renderer.shadowMap.enabled=false
  },
  stats:()=>({cost,slow,last,pieces:bodies.length})
 }
}
export type StrategyStage=ReturnType<typeof strategyStage>
