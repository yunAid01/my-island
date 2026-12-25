import * as T from 'three'
import {box,shape,group,batch} from '../toys.ts'
import {waterparkDeck as deck} from '../../world/waterpark.ts'
import {lazyRiver as river,riverFloor,riverLane,splashIsland as isle} from '../../world/waterpark-west.ts'
import {aqua,coral,cream,navy,teal,umbrella,waterMaterial} from './parts.ts'
import {helterSkelter} from './helter.ts'
import {splashStand,splashWater} from './splash.ts'

const w=river.right-river.left,d=river.front-river.back,cx=(river.left+river.right)/2,cz=(river.back+river.front)/2
// Everything dry on the new half goes into the same baked group as the old one.
export function westHalf(dry:T.Group){
 const low=deck.y-river.depth
 box(dry,0x73a9b5,cx,low-.13,cz,w,.24,d)
 for(const x of [river.left,river.right])box(dry,0xa5d7cd,x,deck.y-river.depth/2-.01,cz,.1,river.depth,d)
 for(const z of [river.back,river.front])box(dry,0xa5d7cd,cx,deck.y-river.depth/2-.01,z,w,river.depth,.1)
 // A pale coping with teal joints edges the river on both banks.
 for(const [r,s] of [[river,1],[isle,-1]] as const){
  for(const z of [r.back,r.front]){const n=Math.round((r.right-r.left)/.8);for(let i=0;i<n;i++)box(dry,i%4?cream:teal,r.left+(i+.5)*(r.right-r.left)/n,deck.y+.02,z+(z===r.back?-s:s)*.13,(r.right-r.left)/n-.02,.1,.26)}
  for(const x of [r.left,r.right]){const n=Math.round((r.front-r.back)/.8);for(let i=0;i<n;i++)box(dry,i%4?cream:teal,x+(x===r.left?-s:s)*.13,deck.y+.02,r.back+(i+.5)*(r.front-r.back)/n,.26,.1,(r.front-r.back)/n-.02)}
 }
 helterSkelter(dry);splashStand(dry)
 umbrella(dry,isle.right-1,isle.back+4.6,0xffc79c);umbrella(dry,isle.left+.9,isle.back+4.8,0xa9dcd1)
}
const ring=new T.TorusGeometry(.5,.17,10,28).rotateX(Math.PI/2)
let animate:((t:number)=>void)|undefined
export function westWater(root:T.Group){
 const floor=new T.PlaneGeometry(w,d,30,31);floor.rotateX(-Math.PI/2);floor.translate(cx,0,cz)
 const at=floor.getAttribute('position'),rgb=new Float32Array(at.count*3),c=new T.Color()
 for(let i=0;i<at.count;i++){
  const x=at.getX(i),z=at.getZ(i)
  at.setY(i,riverFloor(x,z)-.045);c.setHex((Math.round(x*2.5)+Math.round(z*2.5))%4?0xa6e0dc:0x6fc3cb).toArray(rgb,i*3)
 }
 floor.setAttribute('color',new T.BufferAttribute(rgb,3));floor.computeVertexNormals()
 root.add(new T.Mesh(floor,new T.MeshStandardMaterial({vertexColors:true,roughness:.85})))
 const outline=new T.Shape([[river.left,river.back],[river.right,river.back],[river.right,river.front],[river.left,river.front]].map(([x,z])=>new T.Vector2(x,-z!)))
 outline.holes.push(new T.Path([[isle.left,isle.back],[isle.left,isle.front],[isle.right,isle.front],[isle.right,isle.back]].map(([x,z])=>new T.Vector2(x,-z!))))
 const sheet=new T.ShapeGeometry(outline),uv=sheet.getAttribute('uv')
 for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-river.left)/11,uv.getY(i)/8)
 const water=new T.Mesh(sheet,waterMaterial());water.rotation.x=-Math.PI/2;water.position.y=deck.y-.085;water.renderOrder=2;water.name='lazy-river';root.add(water)
 // Swim rings ride the current, turning slowly as they go.
 const rings=[coral,0xffc95c,0x5bbcd6,0xf59ab5,teal].map((tint,i)=>{
  const g=group(root);shape(g,ring,tint,0,0,0)
  for(let k=0;k<4;k++){const a=k*Math.PI/2;box(g,cream,.5*Math.cos(a),0,.5*Math.sin(a),.37,.36,.17).rotation.y=-a}
  if(i===1)box(g,navy,0,.06,0,.2,.05,.2);if(i===2)box(g,aqua,0,-.02,0,.84,.05,.84)
  batch(g);return g
 })
 const splash=splashWater(root)
 animate=t=>{
  rings.forEach((g,i)=>{const p=riverLane(t*.021+i/rings.length+.03*Math.sin(i*2.1));g.position.set(p.x+.16*Math.sin(t*.4+i*2),deck.y-.05+.03*Math.sin(t*1.7+i),p.z+.16*Math.cos(t*.33+i));g.rotation.set(.05*Math.sin(t*1.3+i),t*.24+i*1.3,.05*Math.cos(t*1.1+i))})
  splash(t)
 }
}
export function westFrame(t:number){animate?.(t)}
