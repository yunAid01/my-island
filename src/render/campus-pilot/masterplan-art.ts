import * as T from 'three'
import {kit} from '../city/city-kit.ts'
import {made,finish} from '../city/city-finish.ts'
import {campusDistricts,campusAthletics,campusGreen,districtPath} from './masterplan-layout.ts'
import {masterplanGardenTrees,distantMountainLayers} from './masterplan-landscape.ts'
import {masterplanForest} from './masterplan-forest.ts'
import {masterplanBuildings,districtBase} from './masterplan-buildings.ts'
import {masterplanSurfaceY as landscapeHeight} from './masterplan-terrain.ts'
function pathMesh(points:readonly (readonly [number,number])[],width:number){
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z))),n=(points.length-1)*48,vertices:number[]=[],ix:number[]=[],across=3
 for(let i=0;i<=n;i++){
  const p=curve.getPoint(i/n),t=curve.getTangent(i/n)
  for(let j=0;j<=across;j++){
   const s=(j/across-.5)*width,x=p.x+s*t.z,z=p.z-s*t.x
   vertices.push(x,landscapeHeight(x,z)+.21,z)
  }
  if(i)for(let j=0;j<across;j++){
   const a=(i-1)*(across+1)+j,b=a+across+1
   ix.push(a,b,a+1,b,b+1,a+1)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(ix);g.computeVertexNormals();return g
}
function oval(w:number,d:number,iw:number,id:number){
 const s=new T.Shape();s.absellipse(0,0,w/2,d/2,0,Math.PI*2,false,0)
 if(iw>0){const p=new T.Path();p.absellipse(0,0,iw/2,id/2,0,Math.PI*2,true,0);s.holes.push(p)}
 const g=new T.ShapeGeometry(s,42);g.rotateX(-Math.PI/2);return g
}
function athletic(k:ReturnType<typeof kit>){
 const b=campusAthletics,y=Math.max(...[-1,1].flatMap(x=>[-1,1].map(z=>landscapeHeight(b.x+x*b.w/2,b.z+z*b.d/2))))+.18
 const bottom=Math.min(...[-1,1].flatMap(x=>[-1,1].map(z=>landscapeHeight(b.x+x*b.w/2,b.z+z*b.d/2))))-.35
 k.as(made.ashlar).box(0xb8b3a2,b.x,(y+bottom)/2,b.z,b.w+1,y-bottom,b.d+1)
 for(const [w,d,iw,id,color,h] of [[b.w,b.d,b.w-6,b.d-6,0xbe735c,.09],[b.w-6,b.d-6,0,0,0x6b9e5c,.10]] as const){
  const g=oval(w,d,iw,id);k.as(iw?made.paint:made.lawn).geo(g,color,b.x,y+h,b.z);g.dispose()
 }
 for(let j=0;j<5;j++){const w=b.w-j*1.2,d=b.d-j*1.2,g=oval(w,d,w-.075,d-.075);k.geo(g,0xe9dfd0,b.x,y+.115,b.z);g.dispose()}
 k.box(0xe6ebd7,b.x,y+.128,b.z,20,.026,.08)
 for(const s of [-1,1]){
  k.box(0xf1f0e5,b.x+s*10.0,y+.12,b.z,.08,.025,11)
  k.box(0xf1f0e5,b.x,y+.12,b.z+s*5.5,20,.025,.08)
 }
 k.box(0xf1f0e5,b.x,y+.13,b.z,.08,.025,11)
 for(let j=0;j<4;j++)k.as(made.stone).box(0xd7c4ab,b.x,y+.14+j*.35,b.z-b.d/2-1.5-j*.58,19,.28+j*.7,.61)
 k.box(0x657e88,b.x,y+2.68,b.z-b.d/2-3.0,21,.25,4.0)
 for(const s of [-1,1])k.box(0x687b7b,b.x+s*9.8,y+1.35,b.z-b.d/2-3.2,.24,2.7,.24)
 return y
}
function park(k:ReturnType<typeof kit>){
 const b=campusGreen,y=landscapeHeight(b.x,b.z)
 // Reflecting-pool pavilion and a compact stepped water garden silhouette;
 // only a broad visual mass, not a site footprint or actual access.
 for(const [w,d,c,h] of [[12.3,6.8,0xcfc4aa,.07],[11.6,6.1,0x639ead,.10]] as const){
  const g=oval(w,d,0,0);k.geo(g,c,b.x+1.5,y+h,b.z+1.6);g.dispose()
 }
 k.as(made.stone).box(0x535f5d,b.x-2,y+.56,b.z-3.8,11.2,1.12,3.9)
 k.box(0x79a4ad,b.x-2,y+1.35,b.z-1.83,10.3,1.52,.13)
 k.box(0x64746c,b.x-2,y+2.19,b.z-3.8,11.6,.25,4.2)
 for(let i=0;i<4;i++){
  const xx=b.x-5+i*.7,zz=b.z+1.2+i*.54
  k.as(made.stone).box(0x908f80,xx,y+.27+i*.25,zz,1.05,.54+i*.5,1.18)
  k.box(0x87bfd0,xx,y+.6+i*.5,zz,.58,.06,.92)
 }
 return y
}
function label(root:T.Object3D,name:string,x:number,y:number,z:number){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96
 const ctx=canvas.getContext('2d')!;ctx.fillStyle='#ecf3e5';ctx.beginPath();ctx.roundRect(4,4,504,88,25);ctx.fill()
 ctx.strokeStyle='#476e60';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='#355a51';ctx.font='bold 44px Jua,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,256,49,470)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false,transparent:true,fog:false,toneMapped:false}));sprite.name='campus-label-'+name;sprite.scale.set(Math.min(20,12+name.length*.70),3.4,1);sprite.position.set(x,y,z);root.add(sprite)
}
export function masterplanArt(root:T.Object3D){
 const k=kit()
 masterplanBuildings(k)
 for(const points of districtPath){const g=pathMesh(points,3.1);k.as(made.slabs).geo(g,0xd7ccba,0,0,0);g.dispose()}
 const a=athletic(k),p=park(k)
 distantMountainLayers(root);masterplanForest(root);masterplanGardenTrees(root)
 const mesh=k.mesh('campus-masterplan-public-landmarks',finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.84}),false));mesh.castShadow=false;root.add(mesh)
 for(const b of campusDistricts)label(root,b.name,b.x,districtBase(b)+b.h+2.6,b.z)
 for(const [name,x,y,z] of [
  ['범정관',15,19,-19],['중앙 광장',15,5,12],['중앙 오르막길',-13,5,16],
  ['대운동장',campusAthletics.x,a+4.5,campusAthletics.z],['베어토피아 · 녹지공원',campusGreen.x,p+5,campusGreen.z]
 ] as const)label(root,name,x,y,z)
}
