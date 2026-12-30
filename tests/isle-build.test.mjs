import test from 'node:test'
import assert from 'node:assert/strict'
import {homeSites} from '../src/world/homestead/sites.ts'
import {ground} from '../src/world/travel/journey.ts'
import {validBuild,buildLimit} from '../src/world/build/save.js'
import {decode,encode,grid} from '../src/world/build/pieces.ts'
import {kindOf,pieceCodes} from '../src/world/build/kinds.ts'
import {buildSite} from '../src/world/build/site.ts'
import {line,ownIsland,settle,snap,trapped,tryPiece} from '../src/world/build/rules.ts'

const [FENCE,WALL,TOP,TOWER,CROWN,GATE]=[0,7,10,11,12,14]
const flat=()=>0,h=homeSites[0]
// A quiet patch of lawn beside the house, clear of the road.
const at=(code,dx,dz,turn=0)=>grid(0,{code,tint:0,x:h.x-13+dx,z:h.z+4+dz,turn})
const world=(o={})=>({role:0,ground:flat,blocked:()=>false,people:[],...o})
const put=(site,w,p)=>{const r=tryPiece(site,w,p);assert.equal(r.error,'',JSON.stringify(p));site.put(p);return r.y}

test('a save keeps every place and heading, counted from the house, and refuses damage',()=>{
 const pieces=[at(WALL,0,0,17),at(FENCE,1.234,-2.5,359),at(TOWER,-3,2,90)],text=encode(0,pieces)
 assert.ok(validBuild(text));assert.ok(validBuild(''))
 assert.deepEqual(decode(0,text),pieces)
 const moved=decode(3,text)[0]
 assert.ok(Math.abs(moved.x-homeSites[3].x-(pieces[0].x-h.x))<1e-6)
 for(const bad of [undefined,null,3,'abc',text.slice(1),'!'+text.slice(1),text.slice(0,6)+'__',text.repeat(buildLimit)])assert.equal(validBuild(bad),false)
 // A piece this version has never heard of is skipped, not misread.
 assert.equal(decode(0,'__'+text.slice(2)).length,2)
})
test('pieces rest on the ground or on what carries all of them, never in the air',()=>{
 const w=world(),site=buildSite(flat)
 assert.equal(put(site,w,at(WALL,0,0)),0)
 assert.equal(put(site,w,at(WALL,0,0)),1.6)
 assert.equal(put(site,w,at(TOP,0,0)),3.2)
 // Half over the end, and a drum wider than the wall, are refused.
 assert.notEqual(tryPiece(site,w,at(WALL,1.05,.0)).error,'')
 assert.notEqual(tryPiece(site,w,at(TOWER,0,0)).error,'')
 // Two walls side by side carry a third laid over their joint.
 const pair=buildSite(flat);put(pair,w,at(WALL,0,0));put(pair,w,at(WALL,2,0))
 assert.equal(put(pair,w,at(WALL,1,0)),1.6)
})
test('taking away the lower wall brings the upper one down',()=>{
 const w=world(),pieces=[at(WALL,0,0),at(WALL,0,0),at(TOP,0,0)],site=buildSite(flat,pieces)
 assert.deepEqual(site.standing.map(s=>s.y),[0,1.6,3.2])
 const after=settle(w,pieces.slice(1),site)
 assert.deepEqual(after.site.standing.map(s=>s.y),[0,1.6]);assert.equal(after.back.length,0)
 // Over the road an arch carries a wall; without the arch it goes back.
 const road={x:h.x+.8,z:h.z+10,turn:0,tint:0},arch=[grid(0,{...road,code:GATE}),grid(0,{...road,code:WALL})],over=buildSite(flat)
 for(const p of arch)put(over,w,p)
 assert.equal(over.standing[1].y,kindOf(GATE).top.to)
 assert.notEqual(tryPiece(buildSite(flat),w,arch[1]).error,'')
 assert.deepEqual(settle(w,arch.slice(1),over).back,[arch[1]])
})
test('joints may meet, but nothing passes through anything else',()=>{
 const w=world(),site=buildSite(flat);put(site,w,at(WALL,0,0))
 const ok=p=>tryPiece(site,w,p).error===''
 assert.ok(ok(at(WALL,2,0)),'end to end')
 assert.ok(ok(at(WALL,1,1,90)),'corner')
 assert.ok(ok(at(TOWER,2,0)),'wall into tower')
 assert.equal(ok(at(FENCE,0,0,90)),false,'fence through a wall')
 assert.equal(ok(at(WALL,1.1,.3,8)),false,'laid along inside')
 assert.equal(ok(at(23,.2,.3)),false,'crate inside a wall')
})
test('slopes, the sea and the way to the door are respected',()=>{
 const ramp=k=>(x)=>(x-(h.x-13))*k,site=buildSite(ramp(.3)),w=world({ground:ramp(.3)})
 const y=put(site,w,at(WALL,0,0));assert.ok(y>.2&&y<.31,'stands on the high side')
 assert.notEqual(tryPiece(buildSite(ramp(.6)),world({ground:ramp(.6)}),at(WALL,0,0)).error,'')
 assert.notEqual(tryPiece(buildSite(()=>null),world({ground:()=>null}),at(WALL,0,0)).error,'')
 const door={code:WALL,tint:0,x:h.x+.8,z:h.z+10,turn:0}
 assert.notEqual(tryPiece(buildSite(flat),world(),door).error,'')
 assert.equal(tryPiece(buildSite(flat),world(),{...door,code:GATE}).error,'')
 assert.notEqual(tryPiece(buildSite(flat),world(),{...door,x:0,z:0}).error,'','another island')
})
test('real lawn and shore of all four islands: every accepted piece touches the ground',()=>{
 const g=(x,z)=>ground('home',0,x,z);let stood=0
 for(const [role,c] of homeSites.entries())for(let i=0;i<500;i++){
  const p=grid(role,{code:i%2?WALL:FENCE,tint:0,x:c.x+30*Math.sin(i*2.3),z:c.z+8+30*Math.cos(i*1.7),turn:i*37%360}),site=buildSite(g)
  const r=tryPiece(site,world({role,ground:g}),p)
  if(r.error)continue
  stood++;assert.ok(ownIsland(role,p.x,p.z))
  for(const u of [-.7,0,.7]){const y=g(p.x+u*Math.cos(p.turn*Math.PI/180),p.z-u*Math.sin(p.turn*Math.PI/180));assert.ok(y!==null&&r.y-y>-.02&&r.y-y<=kindOf(p.code).slope+.02)}
 }
 assert.ok(stood>400,String(stood))
})
test('a dragged line links joint to joint and later pieces snap on',()=>{
 const w=world(),site=buildSite(flat),brush=at(WALL,0,0),a={x:h.x-20,z:h.z+4}
 const row=line(0,site,brush,a,{x:a.x+8.2,z:a.z+.3},true)
 assert.equal(row.length,4);for(const p of row)put(site,w,p)
 const s=snap(0,site,{...row[3],x:row[3].x+2.2,z:row[3].z+.2})
 assert.ok(Math.hypot(s.x-row[3].x-2,s.z-row[3].z)<.05);put(site,w,s)
 const top=snap(0,site,{...row[1],code:TOP,x:row[1].x+.15,z:row[1].z+.1,turn:8})
 assert.equal(top.turn,row[1].turn);assert.equal(put(site,w,top),1.6)
 const drum=at(TOWER,-3,6);put(site,w,drum)
 assert.equal(put(site,w,snap(0,site,{...drum,code:CROWN,x:drum.x+.3})),1.6)
})
test('walls cannot shut a friend in, and a gate lets them out',()=>{
 const o={x:h.x-13,z:h.z+4},w=world({people:[o]}),ring=[]
 for(const s of [-1,1])for(const u of [-2,0,2]){ring.push(at(WALL,u,s*3));ring.push(at(WALL,s*3,u,90))}
 assert.ok(trapped(w,buildSite(flat,ring)))
 assert.equal(trapped(w,buildSite(flat,ring.slice(1))),false)
})
test('every piece has a footing and a name',()=>{
 for(const c of pieceCodes){const k=kindOf(c);assert.ok(k.name&&k.base&&k.slope>0);if(k.run)assert.ok(k.base.w>=k.run-.01)}
})
