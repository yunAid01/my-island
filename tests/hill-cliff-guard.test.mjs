import test from 'node:test'
import assert from 'node:assert/strict'
import {highlandCliffGuards,activeCliffGuards,highlandLevel,highlandOutside,northGuardConnectorPaths,northGuardBlocked,highlandBlocked} from '../src/world/homestead/highland.ts'
import {descentRailGap,coastDescent,hillFishingGoal,parkReserved} from '../src/world/homestead/hill-park.ts'
import {clearTownGround} from '../src/world/plaza/new-town.ts'
import {freeGround,decorShop} from '../src/world/plaza/village-decor.ts'
import {canTill} from '../src/world/farming/free-farm.ts'
import {assertHomeRoute} from './support/home-walk-fixture.mjs'
import {walkingGround} from '../src/world/travel/journey.ts'
test('north rail guard follows original contour and blocks each physical segment without blocking staircase access',()=>{
 const guards=highlandCliffGuards.filter(g=>g.north)
 assert.ok(guards.length>10&&guards.length<highlandCliffGuards.length)
 for(const {from:[a,b],to:[x,z]} of guards){
  assert.ok(!descentRailGap(a,b)&&!descentRailGap(x,z))
  for(const t of [0,.5,1])assert.ok(northGuardBlocked(a+(x-a)*t,b+(z-b)*t))
  assert.ok(highlandBlocked((a+x)/2,(b+z)/2))
 }
 for(const {from:[a,b],to:[x,z]} of highlandCliffGuards.filter(g=>!g.north&&Math.max(g.from[1],g.to[1])>-128))
  assert.equal(northGuardBlocked((a+x)/2,(b+z)/2),false)
 for(let z=coastDescent.top;z>=coastDescent.end;z-=.25)assert.equal(northGuardBlocked(coastDescent.x,z),false)
 assertHomeRoute({x:16,z:-130},hillFishingGoal,'north cliff guard and pier')
})

test('north rim polish does not invalidate formerly legal private décor or planted farm beds',()=>{
 const centres=[[-58,-133],[-42,-147],[-24,-147],[1,-145],[24,-148],[61,-134]]
 for(const [x,z] of centres){
  const s={decor:[[decorShop[0].kind,x,z,0]],seeds:[0,0,0],freePlots:[]};assert.ok(freeGround(x,z));assert.equal(clearTownGround(s),0);assert.equal(s.decor[0].length,4);assert.equal(northGuardBlocked(x,z),false)
 }
 for(const [x,z] of [[-39,-147],[-27,-147]]){
  const s={decor:[],seeds:[0,0,0],freePlots:[]};assert.ok(canTill(s,'home',0,{x,z},northGuardBlocked));s.freePlots=[{region:'home',seed:0,x,z,crop:0,planted:1}];assert.equal(clearTownGround(s),0);assert.equal(s.freePlots.length,1);assert.deepEqual(s.seeds,[0,0,0])
 }
})

test('curved north connectors join both exact stair and rim posts while retaining the entire entrance corridor',()=>{
 const rim=highlandCliffGuards.filter(g=>g.north).flatMap(g=>[g.from,g.to]);assert.equal(northGuardConnectorPaths.length,2)
 for(const [i,path] of northGuardConnectorPaths.entries()){
  const side=i?1:-1;assert.deepEqual(path[0],[coastDescent.x+side*(coastDescent.half+.24),coastDescent.top])
  assert.ok(rim.some(p=>p[0]===path.at(-1)[0]&&p[1]===path.at(-1)[1]))
  for(let n=1;n<path.length;n++){const [a,b]=path[n-1],[x,z]=path[n];for(let t=0;t<=1;t+=.1){
   const u=a+(x-a)*t,v=b+(z-b)*t;assert.ok(northGuardBlocked(u,v));assert.ok(parkReserved(u,v));assert.ok(!northGuardBlocked(coastDescent.x,v))
  }}
 }
 assertHomeRoute({x:16,z:-130},hillFishingGoal,'safe curved stair guard route')
})
test('the rim follows the edge round the north-east headland, with a way along it and none over it',()=>{
 for(const guards of [highlandCliffGuards,activeCliffGuards()])for(const {from:[a,b],to:[u,v]} of guards){
  assert.ok(Math.hypot(u-a,v-b)<3.5,[a,b,u,v].join())
  for(let t=0;t<=1;t+=.25){const out=highlandOutside(a+(u-a)*t,b+(v-b)*t);assert.ok(out>-1.2&&out<0,[a,b,u,v,out].join())}
 }
 // The lawn that lay outside the old straight rail is open; the drop is not.
 for(const [x,z] of [[42.7,-169.2],[38,-160.4],[35.6,-156]]){
  assert.ok(northGuardBlocked(x,z));assert.equal(northGuardBlocked(x+2,z+1.3),false)
  assert.equal(walkingGround('home',0,x+2,z+1.3),highlandLevel)
 }
})
