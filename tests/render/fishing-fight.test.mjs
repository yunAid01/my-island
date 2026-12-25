import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3} from 'three'
import {angling} from '../../src/render/angling.ts'

function rig(){
 const scene=new Scene(),actor=new Group();scene.add(actor)
 const rod=angling(scene)
 const at=name=>{scene.updateMatrixWorld(true);return actor.worldToLocal(scene.getObjectByName(name).getWorldPosition(new Vector3()))}
 return {scene,actor,rod,at,obj:name=>scene.getObjectByName(name)}
}
const fight=(o={})=>({lateral:0,heading:1,speed:.3,submerged:false,burst:false,strike:-1,name:'귤빛돔',color:0xf48245,...o})


test('a fight follows the fish across the water while the bite alone stays put',()=>{
 const {actor,rod,at,obj}=rig()
 rod(actor,'bite',1,0,0,4,'',false,undefined,'basic','basic',0xffffff,fight({lateral:-1}))
 const left=at('cast-float')
 rod(actor,'bite',1.1,0,0,4,'',false,undefined,'basic','basic',0xffffff,fight({lateral:1}))
 const right=at('cast-float')
 assert.ok(right.x-left.x>1.6,'fish pulls the float across '+(right.x-left.x))
 assert.ok(right.y<-.1,'float is dragged under the surface '+right.y)
 const shadow=obj('fight-shadow')
 assert.equal(shadow.visible,true)
 assert.ok(Math.abs(at('fight-shadow').x-right.x)<.6,'fish shadow sits at the hook')
 rod(actor,'bite',1.2,0,0,4)
 assert.equal(obj('fight-shadow').visible,false,'no fish shown before the strike')
})

test('the rod bends further and towards the side the fish runs to',()=>{
 const {actor,rod,obj}=rig()
 const tip=()=>{const m=obj('rod-line'),q=new Vector3(),p=new Vector3();const M=new (m.matrixWorld.constructor)();m.getMatrixAt(7,M);p.setFromMatrixPosition(M);return p}
 rod(actor,'bite',2,0,0,4,'',false,undefined,'basic','basic',0xffffff,fight({lateral:0,speed:.1}))
 const calm=tip()
 rod(actor,'bite',2,0,0,4,'',false,undefined,'basic','basic',0xffffff,fight({lateral:1,speed:.9,burst:true}))
 const run=tip()
 assert.ok(run.y<calm.y-.05,'a running fish loads the rod '+calm.y+' '+run.y)
 assert.ok(run.x>calm.x+.03,'the tip leans towards the fish '+calm.x+' '+run.x)
})

test('a good strike makes the fish leap clear of the water on a ballistic arc',()=>{
 const {actor,rod,at,obj}=rig()
 const ys=[]
 for(const s of [0,.1,.275,.45,.55,.7]){
  rod(actor,'bite',3+s,0,0,4,'',false,undefined,'basic','basic',0xffffff,fight({strike:s}))
  ys.push(obj('cast-catch').visible?at('cast-catch').y:null)
 }
 assert.ok(ys[0]!==null&&ys[2]>ys[1]&&ys[2]>ys[3],'rises then falls '+ys)
 assert.ok(Math.abs(ys[2]-.37)<.12,'peak near v²/2g for a 0.55 s hang '+ys[2])
 assert.equal(ys[5],null,'back under after the jump')
})
