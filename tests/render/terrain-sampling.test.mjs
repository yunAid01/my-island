import test from 'node:test'
import assert from 'node:assert/strict'
import {pathField} from '../../src/render/land/path-field.ts'
import {terrainMesh} from '../../src/render/land/garden-terrain-sample.ts'
import {homeHeight} from '../../src/world/homes/home.ts'
import {rise,span} from '../../src/world/harbor/harbor.ts'

function reference(walks,x,z,join=1.2){
 let edge=1000
 for(const {line,half} of walks){
  let near=1000
  for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],[u,v]=line[i],dx=u-a,dz=v-b
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   const p=a+t*dx,q=b+t*dz
   near=Math.min(near,Math.hypot(x-p,z-q)-(typeof half==='number'?half:half(p,q)))
  }
  const h=Math.max(0,1-Math.abs(edge-near)/join)
  edge=Math.min(edge,near)-h*h*join/4
 }
 return edge
}
test('bounded constant lanes and unbounded variable lanes preserve the exact blended field, including far edge cap',()=>{
 const walks=[{line:[[-10,-10],[5,7],[20,-12]],half:2},{line:[[80,12],[85,22]],half:1},
  {line:[[2,3],[3,4]],half:(x,z)=>2+Math.sin(x*z)},{line:[],half:2}]
 const field=pathField(walks)
 for(let x=-100;x<=100;x+=2.5)for(let z=-90;z<=90;z+=2.5)assert.equal(field(x,z),reference(walks,x,z))
 for(const x of [-5000,1000,2000,1e9])assert.equal(field(x,x),reference(walks,x,x))
})
test('terrain grid cache retains exact previous paved height at both triangles without key collisions',()=>{
 const cached=terrainMesh()
 for(let x=-60;x<80;x+=.73)for(let z=-40;z<80;z+=.89){
  const step=52/284,u=(x/span+26)/step,v=(z/span+26)/step
  const ix=Math.floor(u),iz=Math.floor(v),a=u-ix,b=v-iz
  const sample=(dx,dz)=>homeHeight(-26+(ix+dx)*step,-26+(iz+dz)*step)
  const h=a+b<=1?sample(0,0)*(1-a-b)+sample(1,0)*a+sample(0,1)*b:
   sample(1,1)*(a+b-1)+sample(1,0)*(1-b)+sample(0,1)*(1-a)
  assert.equal(cached(x,z),Math.max(homeHeight(x/span,z/span),h)*rise)
 }
})
