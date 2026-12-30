import * as T from 'three'
import {box} from '../pets/toys.ts'
import {waterparkDeck as deck} from '../../world/waterpark/waterpark.ts'
import {lazyRiver as river,riverFloor,splashIsland as isle} from '../../world/waterpark/waterpark-west.ts'
import {cream,teal,umbrella,waterMaterial} from './parts.ts'
import {helterSkelter} from './helter.ts'
import {riverTubes} from './tubes.ts'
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
let animate:((t:number,seconds:number)=>void)|undefined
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
 const tubes=riverTubes(root)
 const splash=splashWater(root)
 animate=(t,seconds)=>{tubes(seconds,t);splash(t)}
}
export function westFrame(t:number,seconds=t){animate?.(t,seconds)}
