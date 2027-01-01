import test from 'node:test'
import assert from 'node:assert/strict'
import {homeSites} from '../src/world/homestead/sites.ts'
import {capeGap} from '../src/world/homestead/capes.ts'
import {ground,walkingGround,advance} from '../src/world/travel/journey.ts'
import {waterTarget} from '../src/world/waterpark/waters.ts'
import {tideLine} from '../src/world/harbor/marina.ts'
import {forageSites} from '../src/world/nature/forage.ts'
import {readSpot} from '../src/world/talk/resume.ts'
import {validProfile} from '../server/profile-state.js'
import {openProfile} from '../src/render/online/profile.ts'
import {petsWaitAt} from '../src/world/build/waiting.ts'
import {builtFloor,builtSeatAt,builtSeats,layPlaces,seatNow} from '../src/world/build/places.ts'
import {firmGround,laySites} from '../src/world/build/lay.ts'
import {kindOf} from '../src/world/build/kinds.ts'
import {nearOffice,officeBlocked,officeSite} from '../src/world/build/office.ts'
import {decode,encode,grid} from '../src/world/build/pieces.ts'
import {settle,snap,tryPiece} from '../src/world/build/rules.ts'
import {validBuild} from '../src/world/build/save.js'
import {buildSession} from '../src/world/build/session.ts'
import {place} from '../src/world/build/shape.ts'
import {nearestPier,seaBed} from '../src/world/build/shoreline.ts'
import {buildSite} from '../src/world/build/site.ts'
import {inStore} from '../src/world/build/stock.ts'
import {ridePose} from '../src/world/build/rides.ts'
import {slideShape} from '../src/world/build/rides-more.ts'
import {order,owned,workLimit,works} from '../src/world/build/works.ts'

const [DECK,TOWER,SWING,SPRING]=[320,321,322,323],floor=(x,z)=>ground('home',0,x,z)
const world=(role=0,people=[])=>({role,ground:floor,blocked:()=>false,people})
const pier=role=>{const w=world(role),site=buildSite(floor);return nearestPier(homeSites[role],(x,z)=>{const q=snap(role,site,grid(role,{code:DECK,tint:0,x,z,turn:0}));return tryPiece(site,w,q).error?undefined:q})}
const lawn=(code,site,role=0)=>{const h=homeSites[role];for(let r=11;r<34;r+=2)for(let i=0;i<32;i++){const p=grid(role,{code,tint:0,x:h.x+r*Math.sin(i*Math.PI/16),z:h.z+r*Math.cos(i*Math.PI/16),turn:20});if(!tryPiece(site,world(role),p).error)return p}}
test.afterEach(()=>layPlaces(undefined,[]))

test('an order is paid once, refused whole, and counted in a log every server knows',async()=>{
 const s={miles:1300,wood:15}
 assert.equal(order(s,DECK),'');assert.deepEqual(s,{miles:700,wood:3,isles:{'build.deck':1}})
 const before=structuredClone(s)
 assert.match(order(s,DECK),/목재/);assert.match(order(s,TOWER),/마일/);assert.notEqual(order(s,999),'');assert.deepEqual(s,before)
 const rich={miles:1e6,wood:1e4,isles:{'rail.x':2}};for(let i=0;i<workLimit;i++)assert.equal(order(rich,SWING),'')
 assert.match(order(rich,SWING),/9개/);assert.equal(rich.isles['rail.x'],2);assert.equal(owned(rich,SWING),workLimit)
 const {state}=await openProfile(0,null,{getItem:()=>null,setItem(){}},()=>{})
 state.home.isles=Object.fromEntries(works.map(w=>['build.'+w.id,workLimit]));state.home.build=encode(0,[pier(0)])
 assert.ok(validBuild(state.home.build));assert.ok(validProfile(state,0))
})
test('every home islet has a shore where a deck stands on the bed, dry above the waves',()=>{
 for(const role of [0,1,2,3]){
  const p=pier(role);assert.ok(p,'islet '+role)
  const back=decode(role,encode(role,[p]))[0];assert.ok(Math.hypot(back.x-p.x,back.z-p.z)<1e-6)
  const site=buildSite(floor,[p]),deck=site.standing[0]
  assert.ok(deck.y>tideLine+.3&&deck.y<.3)
  for(const b of deck.kind.floors)for(const u of [-1,1])for(const v of [-1,1]){
   const [x,z]=place(deck,u*b.w/2,b.z+v*b.d/2),bed=seaBed(x,z)
   assert.ok(bed<deck.y,'no sand through the boards');assert.ok(bed>deck.y-8.4,'the piles reach the bed')
  }
 }
 assert.notEqual(tryPiece(buildSite(floor),world(),{...pier(0),x:homeSites[0].x+8,z:homeSites[0].z+8}).error,'')
})
test('the boards are walked on from the beach to the end, and fish bite beyond them',()=>{
 const p=pier(0),site=buildSite(floor,[p]),deck=site.standing[0],[x,z]=place(deck,0,-4.9),[ex,ez]=place(deck,0,4)
 assert.equal(walkingGround('home',0,ex,ez),null)
 laySites([site])
 let at={x,z,y:walkingGround('home',0,x,z)};assert.ok(Number.isFinite(at.y))
 for(let i=0;i<120;i++)at=advance('home',0,at.x,at.z,ex-at.x,ez-at.z,.03,(a,b)=>site.blocked(a,b))
 assert.ok(Math.hypot(at.x-ex,at.z-ez)<.3);assert.equal(at.y,deck.y)
 const off=place(deck,3.4,3);assert.equal(builtFloor(...off),undefined);assert.ok(site.blocked(...place(deck,2.2,3)))
 const cast=waterTarget('home',0,ex,ez,deck.turn*Math.PI/180);assert.ok(cast);assert.equal(builtFloor(cast.x,cast.z),undefined)
})
test('whoever was on a deck that is gone, or left the game there, is on the beach',()=>{
 const p=pier(0),site=buildSite(floor,[p]),deck=site.standing[0],[bx,bz]=place(deck,0,-4.9),[ex,ez]=place(deck,0,4),dry=firmGround(floor)
 laySites([site]);const me={x:bx,y:floor(bx,bz),z:bz};dry(me);Object.assign(me,{x:ex,y:deck.y,z:ez});dry(me);assert.equal(me.x,ex)
 const saved={zone:'home',seed:0,x:ex,z:ez,yaw:0};assert.equal(readSpot(saved).x,ex)
 laySites([]);dry(me);assert.equal(me.x,bx)
 const back=readSpot(saved);assert.ok(Math.hypot(back.x-ex,back.z-ez)<13&&walkingGround('home',0,back.x,back.z)>-1.2)
 assert.equal(readSpot({...saved,x:0,z:220}),null,'open sea is still no place to stand')
})
test('builds need their own room and never stand on walls, but ornaments fit on a deck',()=>{
 const site=buildSite(floor),tower=lawn(TOWER,site);site.put(tower)
 assert.notEqual(tryPiece(site,world(),{...tower,code:SPRING}).error,'')
 assert.notEqual(tryPiece(site,world(),{...tower,code:0,...(([x,z])=>({x,z}))(place(tower,2.5,2.5))}).error,'')
 const p=pier(0),out=buildSite(floor,[p]),[x,z]=place(out.standing[0],0,3),crate=grid(0,{code:23,tint:0,x,z,turn:p.turn}),fit=tryPiece(out,world(),crate)
 assert.equal(fit.error,'');assert.ok(fit.on);assert.equal(fit.y,out.standing[0].y)
 // Without the deck, what stood on it goes back rather than into the sea.
 out.put(crate);assert.equal(settle(world(),[crate],out).back.length,1)
})
test('seats turn with their build and a friend is found by the spot alone',()=>{
 const site=buildSite(floor);for(const code of [SWING,SPRING,TOWER])site.put(lawn(code,site))
 assert.equal(site.standing.length,3);laySites([site])
 assert.equal(builtSeats().length,8)
 for(const s of builtSeats()){
  assert.equal(builtSeatAt(s),s);assert.ok(Math.abs(s.yaw)<=Math.PI)
  const reach=s.swing===undefined?0:.95,sx=s.x+Math.sin(s.yaw)*reach,sz=s.z+Math.cos(s.yaw)*reach
  assert.equal(builtSeatAt({x:sx,z:sz}),s)
 }
})
test('everyone finds a friend on the same turning place, even from news a moment old',()=>{
 for(const [code,n] of [[324,6],[325,4],[326,2],[327,2],[329,2],[330,4],[331,4],[332,4],[333,3],[334,4]]){
  const site=buildSite(floor),p=lawn(code,site);assert.ok(p,works[code-320].name+' fits on a lawn');site.put(p);laySites([site])
  const ride=builtSeats();assert.equal(ride.length,n)
  for(let t=1e6;t<1e6+30;t+=.37)for(const s of ride){
   const now=seatNow(s,t),old=seatNow(s,t-.25);assert.ok(now.y>s.floor-.05&&now.y<s.floor+11)
   assert.equal(builtSeatAt(old,t)?.ride.i,s.ride.i,works[code-320].name)
   for(const o of ride)if(o!==s){const q=seatNow(o,t);assert.ok(Math.hypot(q.x-now.x,q.y-now.y,q.z-now.z)>.9,works[code-320].name+': riders keep apart')}
  }
  // Somebody walking past on the grass is not taken for a rider.
  const [x,z]=place(site.standing[0],0,Math.max(2.9,site.standing[0].kind.solids[0].d/2+.4));assert.equal(builtSeatAt({x,y:site.standing[0].y,z},1e6),undefined)
 }
})
test('pets wait on the grass while their owner is on a ride',()=>{
 for(const code of [321,324,325,326,327,329,330,331,332,333,334,335]){
  const site=buildSite(floor),p=lawn(code,site);site.put(p);laySites([site])
  const clear=(x,z)=>site.blocked(x,z)?null:floor(x,z)
  for(const s of builtSeats()){
   const q=petsWaitAt(seatNow(s,1e6),1e6,clear);assert.notEqual(clear(q.x,q.z),null,works[code-320].name);assert.equal(q.y,floor(q.x,q.z))
  }
 }
 const me={x:0,y:0,z:0};assert.equal(petsWaitAt(me,0,floor),me)
})
test('the rest places of the third page seat their friends, each on its own spot',()=>{
 for(const [code,n] of [[335,2],[336,4],[337,4],[338,4]]){
  const site=buildSite(floor),p=lawn(code,site);assert.ok(p,works[code-320].name+' fits on a lawn');site.put(p);laySites([site])
  const all=builtSeats();assert.equal(all.length,n)
  for(const s of all){assert.equal(builtSeatAt(s),s);for(const o of all)if(o!==s)assert.ok(Math.hypot(o.x-s.x,o.z-s.z)>1.1)}
 }
})
test('the chute is one unbroken way round: no jump anywhere but the small hop at its foot',()=>{
 let last
 for(let t=0;t<slideShape.loop*2;t+=.02){const p=ridePose('slide',0,t);if(last)assert.ok(Math.hypot(p.u-last.u,p.v-last.v,p.y-last.y)<.16,'at '+t.toFixed(2));last=p}
 for(const id of ['balloon','viking'])for(let t=0;t<40;t+=.1)assert.ok(ridePose(id,0,t,1).y>-.05)
})
test('the table only sets up what was ordered; clearing the island keeps what was paid for',()=>{
 const home={miles:0,wood:0,isles:{'build.swing':1,'build.deck':1}};let text='',people=[]
 const s=buildSession({read:()=>text,write:t=>{text=t},yard:()=>[],home:()=>home,world:()=>world(0,people)})
 const swing=lawn(SWING,buildSite(floor)),deck=pier(0)
 assert.equal(s.add([swing]).error,'');assert.equal(s.add([deck]).error,'')
 const other=lawn(SWING,s.site());assert.match(s.add([other]).error,/주문/);assert.match(s.add([lawn(TOWER,s.site())]).error,/주문/)
 assert.deepEqual(inStore(home,s.pieces()).map(w=>w.count),[0,0])
 const [x,z]=place(s.site().standing.find(q=>q.code===DECK),0,3);people=[{x,z}]
 assert.match(s.reset().error,/쓰고 있어/);people=[]
 assert.equal(s.reset().error,'');assert.equal(text,'');assert.deepEqual(home.isles,{'build.swing':1,'build.deck':1})
 assert.deepEqual(inStore(home,s.pieces()).map(w=>w.count),[1,1])
 assert.equal(s.undo().error,'');assert.equal(decode(0,text).length,2)
})
test('the office stands clear, with an open way to its window',()=>{
 for(let z=36.2;z>officeSite.z+officeSite.d+.5;z-=.2)assert.ok(!officeBlocked(officeSite.x,z)&&Number.isFinite(walkingGround('home',0,officeSite.x,z)))
 assert.ok(officeBlocked(officeSite.x,officeSite.z));assert.ok(nearOffice(officeSite.x,officeSite.z+officeSite.d+1))
 assert.ok(!forageSites().some(f=>officeBlocked(f.x,f.z)))
 assert.ok(works.every((_,i)=>kindOf(DECK+i)?.work===i));assert.ok(capeGap(0,0)<0)
})
