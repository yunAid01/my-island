import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Mesh} from 'three'
import {fishingPool} from '../../src/render/pond.ts'
import {basins} from '../../src/world/basins.ts'

const named=(scene,name)=>{const out=[];scene.traverse(o=>{if(o.name===name)out.push(o)});return out}
test('pond rims are one merged ring of varied, half-sunk rocks with no wide gaps',()=>{
 for(const id of ['home','amazon','ice']){
  const scene=new Scene();fishingPool(scene,id)
  const rims=named(scene,'pond-rim-rocks'),sites=basins.filter(b=>b.id===id)
  assert.equal(rims.length,sites.length,id+' one rim mesh per pond')
  for(const rim of rims){
   assert.ok(rim instanceof Mesh&&rim.geometry.getAttribute('color'),'vertex painted')
   const rocks=rim.userData.rocks
   const sizes=new Set(rocks.map(r=>r.size.toFixed(2)))
   assert.ok(sizes.size>rocks.length*.5,'varied sizes')
   const angles=rocks.filter(r=>r.anchor).map(r=>r.angle).sort((a,b)=>a-b)
   for(let i=0;i<angles.length;i++){
    const gap=(angles[(i+1)%angles.length]-angles[i]+2*Math.PI)%(2*Math.PI)
    assert.ok(gap<.95,id+' gap '+gap.toFixed(2))
   }
   // Wet stone near the waterline is darker than the dry, sunlit crown.
   const p=rim.geometry.getAttribute('position'),c=rim.geometry.getAttribute('color')
   let low=0,nl=0,high=0,nh=0
   for(let i=0;i<p.count;i++){const l=c.getX(i)+c.getY(i)+c.getZ(i);if(p.getY(i)<0){low+=l;nl++}else if(p.getY(i)>.08){high+=l;nh++}}
   assert.ok(nl&&nh&&high/nh>1.15*low/nl,'wet base')
  }
 }
})
test('home ponds float lily pads; desert pools do not',()=>{
 const home=new Scene();fishingPool(home,'home')
 assert.ok(named(home,'pond-lilies').length>=1)
 const dry=new Scene();fishingPool(dry,'desert')
 assert.equal(named(dry,'pond-lilies').length,0)
})
test('pond water shader avoids GLSL reserved words and breaks ripples into patches',()=>{
 const scene=new Scene();fishingPool(scene,'home')
 let source=''
 scene.traverse(o=>{if(o.material?.fragmentShader)source+=o.material.fragmentShader})
 assert.match(source,/swell/)
 for(const word of ['patch','sample','filter','input','output','common','partition','active'])assert.doesNotMatch(source,new RegExp('\\bfloat '+word+'\\b'),word)
})
