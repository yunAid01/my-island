import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'
const iron=0xfdfaf2,sage=0x8fc3a4,high=4.2
// White iron and glass on three sides, open to the camera like every room.
export function glassShell(k:Joiner,scene:T.Scene,wide:number,deep:number){
 const side=(half:number)=>{
  k.box(0xe5d5b8,0,.3,-.06,half*2,.66,.24);k.box(iron,0,.66,0,half*2,.09,.34);k.box(iron,0,high,0,half*2,.18,.2);k.box(iron,0,2.55,0,half*2,.07,.08)
  const n=Math.round(half*2/1.5);for(let i=0;i<=n;i++){const x=-half+i*half*2/n;k.box(iron,x,high/2+.3,0,.1,high-.6,.12);if(i<n){const g=new T.TorusGeometry(half/n,.035,5,18,Math.PI);k.put(g,iron,x+half/n,high-.72,0);g.dispose();k.ball(sage,x+half/n,high-.32,.03,.12)}}
 }
 k.within(0,0,-deep,{},()=>side(wide));for(const s of [-1,1])k.within(s*wide,0,0,{ry:-s*Math.PI/2},()=>side(deep))
 // Outside: a soft wood in the evening haze, seen through the panes.
 const sky=new T.MeshBasicMaterial({color:0xcdeee4}),wood=new T.MeshBasicMaterial({color:0xa9d8b4})
 for(const [w,x,z,ry] of [[wide*2,0,-deep-.3,0],[deep*2,-wide-.3,0,Math.PI/2],[deep*2,wide+.3,0,-Math.PI/2]] as const){
  const pane=new T.Mesh(new T.PlaneGeometry(w,high),sky);pane.position.set(x,high/2,z);pane.rotation.y=ry;scene.add(pane)
  const s=new T.Shape();s.moveTo(-w/2,0);for(let i=0;i<=40;i++)s.lineTo(-w/2+w*i/40,1.5+.35*Math.abs(Math.sin(i*.9))+.3*Math.sin(i*.37));s.lineTo(w/2,0);const m=new T.Mesh(new T.ShapeGeometry(s),wood);m.position.set(x,.2,z);m.rotation.y=ry;m.translateZ(.05);scene.add(m)
 }
 return sky
}
