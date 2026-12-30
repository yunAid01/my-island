import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Scene,Vector3} from 'three'
import {homeSites} from '../../../src/world/homestead/sites.ts'
import {savedIn} from '../../../src/world/homestead/isle-frame.ts'
import {canTill} from '../../../src/world/farming/free-farm.ts'
import {settlement} from '../../../src/world/land/settlement.ts'
import {freeFarmView} from '../../../src/render/farming/free-farm-view.ts'

const h=homeSites[0],bare=settlement(null),cells=[]
for(let x=-300;x<-120;x+=3)for(let z=60;z<190;z+=3){const p=savedIn('home',{x,z});if(p&&canTill(bare,'home',0,p))cells.push({x,z,sx:p.x,sz:p.z})}
const start={x:h.x-18,z:h.z},away=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const field=cells.sort((a,b)=>away(a,start)-away(b,start)).slice(0,48)
const plots=field.map((p,i)=>({region:'home',seed:0,x:p.sx,z:p.sz,crop:i%2,watered:0,dug:true})),key=p=>p.x+','+p.z
const stir=(scene,name)=>scene.getObjectByName(name)
test('a full farm keeps twelve live beds near the player and draws the rest together',()=>{
 const scene=new Scene(),me={...field[0]},draw=freeFarmView(scene,undefined,()=>me)
 draw('home',0,plots,9e8,0,true)
 const live=()=>stir(scene,'private-free-farms').children.filter(c=>c.visible).map(c=>c.position.x+','+c.position.z)
 const far=stir(scene,'private-far-crops'),drawn=()=>far.children.filter(m=>m.visible)
 const spots=()=>{const m=new Matrix4(),v=new Vector3(),out=new Set();for(const mesh of drawn())for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,m);v.setFromMatrixPosition(m);out.add(Math.round(v.x/3)*3+','+Math.round(v.z/3)*3)}return out}
 assert.equal(live().length,12);assert.ok(live().includes(key(field[0])))
 const shown=new Set([...live(),...spots()])
 assert.deepEqual([...shown].sort(),field.map(key).sort(),'each bed once, none missing')
 assert.ok(!live().some(k=>spots().has(k)))
 assert.ok(drawn().length<30,'draws '+drawn().length)
 // Walking on swaps beds without a new object for each step.
 const slots=stir(scene,'private-free-farms').children.length
 Object.assign(me,field[47]);draw('home',0,plots,9e8,1,true)
 assert.ok(live().includes(key(field[47]))&&!live().includes(key(field[0]))&&spots().has(key(field[0])))
 assert.equal(stir(scene,'private-free-farms').children.length,slots)
 draw('home',0,plots.slice(0,3),9e8,2,true);assert.equal(live().length,3);assert.equal(drawn().length,0)
 draw('home',0,plots,9e8,3,false);assert.equal(far.visible,false)
})
