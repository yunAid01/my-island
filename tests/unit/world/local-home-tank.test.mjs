import test from 'node:test'
import assert from 'node:assert/strict'
import {localTankJournal} from '../../../src/world/homes/local-home-tank.ts'
import {fish} from '../../../src/world/fishing/catalog/fishing.ts'
const name=fish[0].name
const fixture=()=>{
 const data=new Map([['old0',JSON.stringify({[name]:{count:9,total:10,best:30,donated:true}})],['old1',JSON.stringify({[name]:{count:2,total:2,best:30}})]])
 let fail=false;const store={getItem:k=>data.get(k)??null,setItem(k,v){if(fail)throw Error('quota');data.set(k,v)}}
 return {data,store,deny:()=>{fail=true}}
}
test('local tank and fish journal commit atomically, preserve legacy keys and isolated seat after reload',()=>{
 const f=fixture(),a=localTankJournal(f.store,0,'old0'),b=localTankJournal(f.store,1,'old1'),before=f.data.get('old0')
 let state=a.read();for(let n=0;n<8;n++){state=a.transfer(state,'deposit',name);assert.ok(state)}
 assert.equal(state.fish[name].count,1);assert.equal(state.homeTank.length,8)
 assert.equal(a.transfer(state,'deposit',name),null);assert.deepEqual(a.read(),state)
 assert.equal(b.read().fish[name].count,2);assert.deepEqual(b.read().homeTank,[]);assert.equal(f.data.get('old0'),before)
 const after=a.transfer(state,'retrieve',name);assert.equal(after.fish[name].count,2);assert.equal(after.homeTank.length,7)
 assert.deepEqual(localTankJournal(f.store,0,'old0').read(),after)
 assert.equal(after.fish[name].count+after.homeTank.length+Number(after.fish[name].donated),after.fish[name].total)
})
test('quota failure leaves previous atomic state and original journal unchanged; invalid envelope is not overwritten',()=>{
 const f=fixture(),a=localTankJournal(f.store,0,'old0'),before=a.read(),next=a.transfer(before,'deposit',name)
 assert.ok(next);f.deny();assert.equal(a.transfer(next,'retrieve',name),null);assert.deepEqual(a.read(),next)
 const broken=fixture(),bad=localTankJournal(broken.store,0,'old0');broken.data.set(bad.key,'broken')
 assert.throws(()=>bad.read());assert.equal(bad.save(before),false);assert.equal(broken.data.get(bad.key),'broken')
})

test('wall mounted aquarium fits beneath real tide clock, rests on connected cleats and leaves walkable strip',async()=>{
 const T=await import('three'),{homeTankView}=await import('../../../src/render/homes/home-tank-view.ts'),{houseSizes}=await import('../../../src/world/homes/house-plan.ts')
 for(const {depth} of houseSizes){
  const scene=new T.Scene(),v=homeTankView();v.attach(scene,depth);scene.updateMatrixWorld(true)
  const bounds=new T.Box3().setFromObject(v.root)
  assert.ok(bounds.max.y<2.63-.676-.08)
  assert.ok(bounds.min.y>0)
  assert.ok(bounds.max.z<=-depth/2+.8)
  assert.ok(Math.abs(bounds.min.z-(-depth/2+.09))<.07)
 }
})
