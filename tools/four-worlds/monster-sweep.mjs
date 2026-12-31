// Fights every wild monster of every travel island once, through the game's own pieces: the drawn figure and
// stage, the swing, the shared hunt and the four-world server rules, on a pretend clock with uneven replies.
// node tools/four-worlds/monster-sweep.mjs [region …]
import {Group,Matrix4,Scene,Vector3} from 'three'
import {huntCatalog,standing,start} from '../../tests/support/four-world-hunt-fixture.mjs'
import {wildMonster} from '../../src/world/monsters/roster.ts'
import {newcomersReady} from '../../src/render/monsters/late-rigs.ts'
await newcomersReady()
const stub=()=>({style:{},className:'',textContent:'',hidden:false,setAttribute(){},append(){},remove(){},querySelector:()=>stub(),classList:{toggle(){}}})
const page={hidden:false,createElement:stub,createElementNS:stub,getElementById:()=>stub(),querySelector:()=>null,addEventListener(){},body:stub(),head:stub()}
const load=p=>import('../../src/'+p)
const [{friend},{community,company},{errands},{huntSync},{impact},{healthOf},{span,rise,walkingGround},{fixture}]=await Promise.all([load('render/people/friends.ts'),load('render/talk/community.ts'),load('render/talk/errands.ts'),load('render/monsters/hunt-sync.ts'),load('render/combat/impact.ts'),load('render/wildlife/wild-health.ts'),load('world/travel/journey.ts'),import('../../tests/support/four-world-hunt-fixture.mjs')])
await load('render/combat/stage.ts')
const live=await load('render/talk/community.ts'),turn=()=>new Promise(setImmediate)
export async function fight(region,row,tool='sword',seconds=14+row.hp*1.4){
 const m={...row,...standing(row)}
 const f=fixture(),who=f.member('dkrc',0,{near:m,tool}),scene=new Scene(),root=new Group(),notes=[],swings=[],at=new Matrix4(),spot=new Vector3()
 let now=performance.now()+1e6,struck=0,bitten=0,down=0
 const real=performance.now,later=globalThis.setTimeout,due=[];performance.now=()=>now;globalThis.setTimeout=(go,ms=0)=>{due.push([now+ms,go]);return 0}
 try{
  delete globalThis.document;root.scale.set(span,rise,span);scene.add(root)
  const visit=community(root,region,0),me=friend(scene,false),pets=[friend(scene,true)];pets[0].root.position.set(500,0,500)
  let jobs,wait=0,profile={state:f.docs.get(f.at(who,'save')).state,ready:()=>true,locked:()=>false}
  const lag=async()=>{for(let i=0;i<4+wait%6;i++){wait++;await next()}},waiting=[];const next=()=>new Promise(ok=>waiting.push(ok))
  profile.transactHome=async(spot,go)=>{await lag();const id=f.at(who,'save'),d=f.docs.get(id);d.state.spot=spot;d.revision++;await go()};profile.externalFarm=async go=>{const r=await go();profile.state.home=r.home??profile.state.home;return r}
  const hunt=huntSync(profile,async c=>{await lag();const r=await f.run(who,c);await lag();return r.status===200?r.data:r.data?.error==='cooldown'?'wait':(notes.push('refused '+r.data?.error),undefined)},s=>notes.push(s),f.now)
  globalThis.document=page
  jobs=errands(scene,{state:()=>profile.state.home,spend:()=>true,save(){},quest(){}},s=>notes.push(s),()=>0,()=>{},null,()=>region,hunt)
  const first=hunt.refresh();for(let i=0;i<40;i++){waiting.splice(0).forEach(g=>g());await turn()}await first
  const slot=m.slot,hp0=healthOf(root.children.find(c=>healthOf(c)?.maxHp===m.hp))?.maxHp
  // Stand where a hunter would: beside the monster, on the first firm ground around it.
  const reach=m.reach+(tool==='spear'?2.3:1.5),spots=[];for(let a=0;a<6.28;a+=.4){const x=m.x+Math.sin(a)*reach,z=m.z+Math.cos(a)*reach,y=walkingGround(region,0,x,z);if(Number.isFinite(y)&&Math.abs(y-(walkingGround(region,0,m.x,m.z)??y))<2)spots.push({x,y,z})}
  if(!spots.length)return {bad:['no footing']}
  me.root.position.copy(spots[0]);let t=0,last=hp0,dead=-1,heap,low=Infinity,high=0,picked=-1,lost=0,drawn=-1,swung=0,fell=false,model,seen=0
  for(;t<seconds&&(dead<0||t-dead<6);t+=1/30){
   now+=1000/30;f.advance(Math.round(5000/3+t*1000)%2?33:34);const clock=start/1000+t
   const doc=globalThis.document;delete globalThis.document;visit(clock,me.root.position);globalThis.document=doc
   model??=root.children.filter(c=>healthOf(c))[slot]
   const action=jobs.tick(region,0,clock,me.root,tool),woozy=impact.dizzy();if(woozy&&!down)down=t
   if(dead>=0&&t-dead>2.5&&heap?.count){
    // Walk over to the first coin, as somebody picking it up would.
    heap.getMatrixAt(0,at);spot.setFromMatrixPosition(at);const p=me.root.position,d=Math.hypot(spot.x-p.x,spot.z-p.z)||1,x=p.x+(spot.x-p.x)/d*Math.min(d,.1),z=p.z+(spot.z-p.z)/d*Math.min(d,.1),y=walkingGround(region,0,x,z);if(Number.isFinite(y))p.set(x,y,z)
   }
   if(dead<0&&!woozy){
    if(Math.round(t*30)%4===0)jobs.swing()
    // Follow it as a player would when its walk takes it out of reach.
    if(action?.label==='한 발 더 가까이'||!action?.swing){const n=live.beast?.fieldSlot===slot?live.beast:model&&{x:model.getWorldPosition(spot).x,z:spot.z};if(n){const p=me.root.position,d=Math.hypot(n.x-p.x,n.z-p.z)||1,s=Math.min(.16,Math.max(0,d-reach*.8)),x=p.x+(n.x-p.x)/d*s,z=p.z+(n.z-p.z)/d*s,y=walkingGround(region,0,x,z);if(Number.isFinite(y))p.set(x,y,z);else lost++}}
   }
   const age=jobs.attack(clock);if(age>=0&&age<drawn||age>=0&&drawn<0){swung++;if(model&&me.root.userData.aim===model)struck++}drawn=age
   me.animate(clock,0,false,0,tool);if(age>=0)me.strike(tool,age);scene.updateMatrixWorld(true)
   if(model?.userData.blow){bitten++;delete model.userData.blow}
   const h=model&&healthOf(model);if(h&&h.hp!==last){if(h.hp<last)swings.push([+t.toFixed(2),h.hp]);else notes.push('bar went up '+last+'>'+h.hp);last=h.hp}
   if(h&&!h.hp&&dead<0)dead=t
   if(dead>=0&&!fell&&!model.visible)fell=true
   heap??=scene.children.find(c=>c.name==='spoils')
   if(heap?.visible){seen=Math.max(seen,heap.count);for(let i=0;i<heap.count;i++){heap.getMatrixAt(i,at);if(at.getMaxScaleOnAxis()<.99)continue;spot.setFromMatrixPosition(at);const g=walkingGround(region,0,spot.x,spot.z);if(!Number.isFinite(g))low=-99;else{low=Math.min(low,spot.y-g);high=Math.max(high,spot.y-g)}}}else if(seen&&picked<0)picked=t
   for(const d of due.splice(0))if(d[0]<=now)d[1]();else due.push(d)
   waiting.splice(0).forEach(g=>g());await turn();await turn()
  }
  const server=f.docs.get('dkrc/hunt')?.state.monsters[region+'/'+slot]?.[0],bad=[]
  if(dead<0)bad.push('not beaten, hp '+last+' lost '+lost)
  if(server!==last)bad.push('server '+server+' screen '+last)
  // A large one that is running past can be gone before one blade arrives.
  if(bitten<struck-(m.hp>=30?1:0))bad.push(`drawn bites ${bitten} of ${struck}`)
  if(!fell&&dead>=0)bad.push('body stays')
  if(dead>=0&&!seen)bad.push('no coins');if(low<-.2)bad.push('coin under ground '+low.toFixed(2));if(dead>=0&&seen&&picked<0)bad.push('not picked up')
  for(const n of notes)if(/refused|확인|went up/.test(n))bad.push(n)
  return {hp:m.hp,time:+dead.toFixed(1),swung,struck,bitten,coins:seen,dizzy:down&&+down.toFixed(1),paid:profile.state.home.miles-2000,bad,swings}
 }finally{impact.duel();company.hunt=undefined;performance.now=real;globalThis.setTimeout=later;delete globalThis.document}
}
if(process.argv[1].endsWith('monster-sweep.mjs')){
 const wanted=process.argv.slice(2);let wrong=0
 for(const region of wanted.length?wanted:[...new Set(huntCatalog.map(m=>m.region))])for(const m of huntCatalog.filter(m=>m.region===region))for(const tool of ['sword','spear']){
  const r=await fight(region,m,tool);if(r.bad.length)wrong++
  console.log(region,m.slot,wildMonster(region,m.slot).name??m.slot,tool,JSON.stringify({...r,swings:undefined,bad:undefined}),r.bad.length?'BAD '+[...new Set(r.bad)].join(' | '):'ok')
 }
 console.log(wrong?wrong+' with something wrong':'PASS');process.exitCode=wrong?1:0
}
