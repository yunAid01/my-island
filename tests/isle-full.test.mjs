import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {fish} from '../src/world/fishing/catalog/fishing.ts'
import {extraFish} from '../src/world/fishing/catalog/fish-expansion.js'
import {baitFish} from '../src/world/fishing/catalog/bait-fish.js'
import {validProfile} from '../server/profile-state.js'
import {buildLimit} from '../src/world/build/save.js'
import {decode} from '../src/world/build/pieces.ts'
import {buildSession} from '../src/world/build/session.ts'
import {buildSite} from '../src/world/build/site.ts'
import {ground} from '../src/world/travel/journey.ts'
import {rise,span} from '../src/world/harbor/harbor.ts'
import {pieceBatches} from '../src/render/build/scene.ts'
import {sceneryPass} from '../src/render/draw/scenery-pass.ts'
import {castle} from '../tools/frame-cost/castle.mjs'
import {setup,state,getToken,request} from './profile-api-fixture.mjs'

const floor=(x,z)=>ground('home',0,x,z),full=castle(0)
test('a full island saves together with a full fish book, and one piece more is refused',async t=>{
 setup(t)
 assert.equal(decode(0,full).length,buildLimit)
 const names=[...fish.map(f=>f.name),...extraFish.map(f=>f.name),...baitFish.map(f=>f.name)]
 const book=Object.fromEntries(names.map(n=>[n,{count:12,total:34,best:156,donated:true}])),token=await getToken(0)
 const rich=build=>({...state,fish:book,home:{...state.home,build}})
 assert.ok(validProfile(rich(full),0));assert.equal(validProfile(rich(full+full.slice(0,8)),0),false)
 assert.ok(Buffer.byteLength(JSON.stringify(rich(full)))>48*1024)
 assert.equal((await request(token,{op:'save',revision:0,state:rich(full)})).status,200)
 const back=await request(token);assert.equal(back.data.state.home.build,full)
})
test('on a full island a piece still moves, falls and comes back',()=>{
 let text=full;const w={role:0,ground:floor,blocked:()=>false,people:[]}
 const s=buildSession({world:()=>w,read:()=>text,write:v=>{text=v},home:()=>({miles:0,wood:0,decor:[]}),yard:()=>[]})
 const under=s.pieces().find(p=>s.stack(p).length>2),group=s.stack(under),away={...under,x:under.x+900}
 assert.ok(s.carry(under,away)[0].error);assert.ok(s.carry(under,under).every(r=>!r.error),'the carried pieces left no trace')
 assert.equal(s.add([{...under}]).added,0,'the island is full')
 assert.equal(s.remove(under).error,'');assert.equal(s.pieces().length,buildLimit-1)
 // What stood on it came down one storey, exactly as if the island were laid anew.
 const fresh=buildSite(floor,decode(0,text)).standing.map(p=>p.y)
 assert.deepEqual(s.site().standing.map(p=>p.y),fresh)
 assert.ok(s.standing(group[1]).y<.8);assert.equal(s.undo().error,'');assert.equal(text,full)
})
test('far pieces are drawn plainer in the same places and colours, and only while drawing',()=>{
 const scene=new T.Scene(),home=new T.Group();scene.add(home);home.scale.set(span,rise,span)
 const isle=pieceBatches(home,'isle-0'),site=buildSite(floor,decode(0,full));isle.show(site.standing)
 const tris=()=>{let n=0;scene.traverse(o=>{if(o instanceof T.InstancedMesh&&o.visible)n+=o.count*(o.geometry.index?.count??o.geometry.attributes.position.count)/3});return n}
 const camera=new T.PerspectiveCamera(30,.46,.1,400),at=site.standing[0];camera.position.set(at.x,26,at.z+38);camera.lookAt(at.x,0,at.z)
 const walls=()=>{const spots=[];scene.traverse(o=>{if(o instanceof T.InstancedMesh&&o.name==='isle-0-7')for(const m of [o,...o.children.filter(c=>c.visible)])for(let i=0;i<m.count;i++)spots.push([...m.instanceMatrix.array.slice(i*16+12,i*16+15),m.instanceColor.getX(i).toFixed(4)].join())});return spots}
 const all=tris(),before=new Set(walls());let shown=0
 sceneryPass(scene)(camera,()=>{shown=tris();const now=walls();assert.ok(now.length>20);for(const s of now)assert.ok(before.has(s),s)})
 assert.ok(shown<all*.45,shown+' of '+all);assert.equal(tris(),all)
})
