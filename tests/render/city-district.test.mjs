import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3,Mesh} from 'three'

// Canvas stub: signs and facade textures only need a 2D context to draw into.
function stubCanvas(t){
 const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true}})
 const original=globalThis.document
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})}
 t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document})
}
const meshes=o=>{const out=[];o.traverse(m=>{if(m instanceof Mesh)out.push(m)});return out}

test('the district is a few merged meshes with every facade style and sign',async t=>{
 stubCanvas(t)
 const {cityDistrict}=await import('../../src/render/city/city-district.ts')
 const {cityBlocks}=await import('../../src/world/city/city-district.ts')
 const s=new Scene(),d=cityDistrict(s)
 const all=meshes(d.root).filter(m=>m.visible),solid=all.filter(m=>m.name!=='city-sign'&&!/^city-(tree|grass)/.test(m.name)),planted=all.filter(m=>/^city-(tree|grass)/.test(m.name))
 // Merged scenery plus the seven animated fountain jets that share one geometry.
 assert.ok(solid.length<=27,'merged draw meshes by day (shop fronts, lamp lenses and globes; light pools only at night): '+solid.length)
 assert.ok(planted.length<=5&&planted.every(m=>m.isInstancedMesh),'trees and grass are one instanced mesh per kind')
 for(const style of ['grid','glass','ribbon','shutter'])assert.ok(d.root.getObjectByName('city-facade-'+style),style)
 assert.equal(all.filter(m=>m.name==='city-sign').length,cityBlocks.length+3,'one name board per building, the station and both car lots')
 d.tick(3)
})
test('buildings rise from their footprints and reach the listed heights',async t=>{
 stubCanvas(t)
 const {cityDistrict}=await import('../../src/render/city/city-district.ts')
 const {cityBlocks}=await import('../../src/world/city/city-district.ts')
 const s=new Scene(),d=cityDistrict(s)
 const facades=new Box3();for(const k of ['grid','glass','ribbon','shutter'])facades.expandByObject(d.root.getObjectByName('city-facade-'+k))
 const tallest=Math.max(...cityBlocks.map(b=>b.h))
 assert.ok(facades.max.y>tallest*.85&&facades.max.y<tallest+1,'facade top '+facades.max.y.toFixed(1))
 assert.ok(facades.min.y>=0)
})
test('the train sits on the rails: wheels touch the rail top, pantograph meets the wire',async t=>{
 stubCanvas(t)
 const {cityTrain,panTop,trainLength}=await import('../../src/render/city/city-train.ts')
 const train=cityTrain(3),box=new Box3().setFromObject(train)
 assert.ok(Math.abs(box.min.y)<.03,'wheel bottom '+box.min.y.toFixed(3))
 assert.ok(Math.abs(box.max.y-panTop)<.08,'pantograph top '+box.max.y.toFixed(2))
 assert.ok(Math.abs(box.max.z-box.min.z-1.7)<.25,'body width')
 assert.ok(Math.abs(box.max.x-box.min.x-trainLength(3))<.6,'length')
})
test('the trip stages four shots in order and back again on the way home',async t=>{
 stubCanvas(t)
 const {cityJourney}=await import('../../src/render/city/city-journey.ts')
 const j=cityJourney(),out=[],back=[]
 for(let u=0;u<=1.0001;u+=.02){const c=j.frame(u,false,u*12,1.6);if(out.at(-1)!==c)out.push(c)}
 for(let u=0;u<=1.0001;u+=.02){const c=j.frame(u,true,u*12,1.6);if(back.at(-1)!==c)back.push(c)}
 assert.deepEqual(out,['꾸익역 출발','꾸익섬 들판','바다 위 철길','미래도시 도착'])
 assert.deepEqual(back,['미래도시 중앙역 출발','바다 위 철길','꾸익섬 들판','꾸익역 도착'])
 const p=new Vector3()
 j.frame(0,false,0,1.6);const start=j.train.position.x
 j.frame(1,false,0,1.6);assert.ok(j.train.position.x-start>200,'crosses the whole route')
 assert.ok(Number.isFinite(j.camera.getWorldPosition(p).x))
})
test('each story resident has its own build and turns toward a nearby player',async t=>{
 stubCanvas(t)
 const {cityResidents}=await import('../../src/render/city/city-residents.ts')
 const {cityStops}=await import('../../src/world/city/city-district.ts')
 const s=new Scene(),r=cityResidents(s)
 const sizes=cityStops.map(st=>{const b=new Box3().setFromObject(s.getObjectByName('city-resident-'+st.id));return [b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].map(v=>v.toFixed(2)).join()})
 assert.equal(new Set(sizes).size,cityStops.length,'distinct silhouettes')
 const st=cityStops[0],root=s.getObjectByName('city-resident-'+st.id)
 for(let i=0;i<120;i++)r.tick(i/30,{x:st.x,z:st.z+3},()=>true)
 assert.ok(Math.abs(Math.atan2(Math.sin(root.rotation.y),Math.cos(root.rotation.y)))<.1,'faces the player to the south')
})

test('the station plaza grounds its posts, benches and fountain with soft contact shade',async t=>{
 stubCanvas(t)
 const {cityDistrict}=await import('../../src/render/city/city-district.ts')
 const {cityStation}=await import('../../src/world/city/city-district.ts'),{plazaBenches}=await import('../../src/world/city/city-props.ts')
 const d=cityDistrict(new Scene()),shade=d.root.getObjectByName('city-plaza-contact')
 assert.ok(shade&&shade.material.transparent&&!shade.material.depthWrite,'a single blended decal mesh')
 const p=shade.geometry.getAttribute('position'),c=shade.geometry.getAttribute('color')
 assert.equal(c.itemSize,4)
 let darkest=0
 for(let i=0;i<p.count;i++){darkest=Math.max(darkest,c.getW(i));assert.ok(p.getY(i)>.1&&p.getY(i)<.16,'lies on the paving')}
 assert.ok(darkest>.2&&darkest<=.5,'soft, never a black hole')
 const shaded=(x,z)=>{for(let i=0;i<p.count;i++)if(c.getW(i)>.15&&Math.hypot(p.getX(i)-x,p.getZ(i)-z)<.35)return true;return false}
 const front=cityStation.z+cityStation.d/2
 for(const s of [-1,1])assert.ok(shaded(cityStation.x+s*4.6,front+2),'canopy post '+s)
 for(const [x,z] of plazaBenches)assert.ok(shaded(x,z),'bench '+x)
})
