import {rolled} from '../../../world/land/chance.ts'
import * as T from 'three'
import {group,box,shape,oval,batch} from '../../pets/toys.ts'

// The room around the table: a rounded wooden table with an inlaid cloth, a
// panelled wall with a night window and one warm lamp over the cards.
function plate(w:number,d:number,r:number){
 const s=new T.Shape(),x=w/2,y=d/2
 s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0,false);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2,false)
 s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI,false);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5,false)
 return s
}
function slab(shape:T.Shape,depth:number,bevel:number){
 return new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:14}).rotateX(-Math.PI/2)
}
function cloth(){
 if(typeof document==='undefined')return undefined
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d')!
 x.fillStyle='#fff';x.fillRect(0,0,256,256)
 const rand=rolled(7)
 for(let i=0;i<5200;i++){x.strokeStyle=rand()>.5?'#00000012':'#ffffff55';const a=rand()*7,u=rand()*256,v=rand()*256;x.beginPath();x.moveTo(u,v);x.lineTo(u+4*Math.cos(a),v+4*Math.sin(a));x.stroke()}
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1.1,1.1);map.colorSpace=T.SRGBColorSpace;return map
}
export function cardParlor(scene:T.Scene){
 scene.background=new T.Color(0x5b3d3a)
 const root=group(scene);root.name='card-parlor'
 const table=group(root);table.name='card-table'
 const wood=new T.MeshStandardMaterial({color:0xa9653c,roughness:.5}),dark=new T.MeshStandardMaterial({color:0x7d4529,roughness:.6})
 const felt=new T.MeshStandardMaterial({color:0x2f8a78,roughness:.97,map:cloth()??null}),trim=new T.MeshStandardMaterial({color:0xf0c882,roughness:.6})
 let half=0
 function fit(next:number){
  if(next===half)return
  half=next
  for(const m of [...table.children])if(m instanceof T.Mesh){m.geometry.dispose();table.remove(m)}
  const w=half*2,add=(geo:T.BufferGeometry,mat:T.Material,y:number)=>{const m=new T.Mesh(geo,mat);m.position.set(0,y,-.12);m.receiveShadow=true;m.castShadow=mat===wood;table.add(m)}
  add(slab(plate(w+.72,3.78,.72),.16,.05),wood,-.2)
  add(slab(plate(w+.34,3.4,.56),.02,.012),trim,-.016)
  add(slab(plate(w+.24,3.3,.52),.02,.008),felt,-.008)
  add(slab(plate(w*.72,1.5,.4),.5,.03),dark,-.86)
 }
 const back=group(root,0,-1.55,-4.3)
 box(back,0xe9c79a,0,2.6,0,13,5.4,.2)
 for(let i=-8;i<=8;i++)box(back,i%2?0xb87349:0xc47e51,i*.76,.95,.14,.73,1.9,.1)
 box(back,0x8e5334,0,1.95,.2,13,.16,.18);box(back,0x8e5334,0,.1,.2,13,.24,.18)
 // Evening through a paned window, and the shelf where the games are kept.
 for(const [x,w] of [[-2.55,1.9]] as const){
  box(back,0x8e5334,x,3.35,.12,w+.3,1.86,.14);box(back,0x34466f,x,3.35,.17,w,1.56,.1)
  for(const [u,v,r] of [[-.5,.42,.035],[.2,.2,.03],[.62,.5,.04],[-.2,-.1,.025],[.5,-.2,.03]] as const)oval(back,0xfff0b8,x+u,3.35+v,.225,r,r,.01)
  oval(back,0xffe9a6,x-.52,3.62,.21,.2,.2,.02)
  box(back,0x8e5334,x,3.35,.25,.07,1.56,.06);box(back,0x8e5334,x,3.35,.25,w,.07,.06);box(back,0xa9653c,x,2.42,.28,w+.5,.12,.34)
  for(const s of [-1,1])box(back,0xdd6b5c,x+s*(w/2+.2),3.3,.28,.36,2.05,.12)
 }
 box(back,0x9a5c38,2.55,2.75,.32,2.4,.1,.5);box(back,0x9a5c38,2.55,3.65,.32,2.4,.1,.5)
 for(const [x,y,w,h,k] of [[1.65,2.97,.52,.34,0xe07a5f],[1.7,3.27,.44,.24,0x3d8c84],[2.4,3.02,.4,.44,0xf0b95a],[2.86,2.96,.36,.32,0x7a68a8],[1.75,3.86,.3,.32,0x5e9f6e],[2.12,3.92,.24,.44,0xd98a9c],[2.42,3.88,.24,.36,0x4c86b0]] as const)box(back,k,x,y,.34,w,h,.34)
 oval(back,0xc96f4a,3.3,2.95,.34,.2,.17,.2)
 for(let i=0;i<7;i++)oval(back,i%2?0x4f9a55:0x3f8349,3.3+.17*Math.cos(i*.9),3.2+.07*(i%3),.34+.14*Math.sin(i*.9),.13,.2,.06).rotation.z=.6*Math.cos(i*.9)
 // The room goes on where a turned head looks: side walls with a round window.
 for(const s of [-1,1]){
  const side=group(back,s*5.9,0,4.4);side.rotation.y=-s*Math.PI/2
  box(side,0xe9c79a,0,2.6,0,9,5.4,.2)
  for(let i=-5;i<=5;i++)box(side,i%2?0xb87349:0xc47e51,i*.8,.95,.14,.77,1.9,.1)
  box(side,0x8e5334,0,1.95,.2,9,.16,.18);box(side,0x8e5334,0,.1,.2,9,.24,.18)
  oval(side,0x8e5334,s*1.9,3.35,.12,.78,.78,.08);oval(side,0x34466f,s*1.9,3.35,.17,.66,.66,.08);oval(side,0xfff0b8,s*1.9+.2,3.55,.25,.05,.05,.01);oval(side,0xfff0b8,s*1.9-.25,3.25,.25,.035,.035,.01)
  box(side,0x8e5334,s*1.9,3.35,.25,.06,1.3,.05);box(side,0x8e5334,s*1.9,3.35,.25,1.3,.06,.05)
 }
 batch(back)
 const floor=new T.Mesh(new T.PlaneGeometry(16,12).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x8a5639,roughness:.85}));floor.position.y=-1.55;floor.receiveShadow=true;root.add(floor)
 const rug=shape(root,new T.CylinderGeometry(1,1,1,48),0x9c4a4a,0,-1.54,-.2,4.1,.02,3.2);rug.castShadow=false
 scene.add(new T.HemisphereLight(0xfff0d8,0x8b6a5c,1.65))
 const key=new T.DirectionalLight(0xfff1dc,2.1);key.position.set(-1.7,5.6,3);key.target.position.set(0,0,-.5);scene.add(key,key.target)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0006;key.shadow.normalBias=.012;key.shadow.radius=3
 Object.assign(key.shadow.camera,{left:-3.6,right:3.6,top:3.4,bottom:-3,near:1,far:11})
 const lamp=new T.PointLight(0xffc37a,9,7,1.8);lamp.position.set(0,2.5,-1);scene.add(lamp)
 return {root,fit,key}
}
