import * as T from 'three'
import {group} from '../pets/toys.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'

export type Motion=(amount:number,t:number,dt:number)=>void
export type Build=(model:T.Group,color:number)=>Motion
type At=readonly [number,number,number]
export const white=0xfffaf0,cream=0xfff0d4,oak=0xc08a52,walnut=0x7a4a30,gold=0xecb64c,leaf=0x67a85a,ink=0x2b2a35
export const tone=(c:number,k:number)=>{const p=new T.Color(c);return (k<1?p.multiplyScalar(k):p.lerp(new T.Color(0xffffff),k-1)).getHex()}
let seed=700
// Everything that stands still is one mesh. `draw` may return a motion.
export const build=(draw:(k:Joiner,c:number,g:T.Group)=>Motion|void):Build=>(model,c)=>{
 const k=joiner(++seed),move=draw(k,c,model);if(k.triangles())model.add(k.bake('set-piece'));return move??(()=>{})
}
export function part(parent:T.Group,at:At,draw:(k:Joiner)=>void){
 const g=group(parent,...at),k=joiner(++seed);draw(k);g.add(k.bake('set-part'));return g
}
// A shade that glows: `amount` runs from off to on. Each has its own paint.
export function glow(parent:T.Group,at:At,color:number,shape:T.BufferGeometry,strength=1.1,reach=5):Motion{
 const paint=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0,roughness:.5}),m=new T.Mesh(shape,paint)
 m.position.set(...at);m.castShadow=true;parent.add(m)
 const light=new T.PointLight(color,0,reach);light.position.set(at[0],at[1],at[2]+.5);light.visible=false;parent.add(light)
 return u=>{paint.emissiveIntensity=strength*u;light.intensity=3.4*u;light.visible=u>.02}
}
// Round things turned on a lathe, from [radius, height] pairs.
export function turned(k:Joiner,c:number,rows:readonly (readonly [number,number])[],x=0,y=0,z=0,turn?:{rx?:number,ry?:number,rz?:number},sides=22){
 const g=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),sides);k.put(g,c,x,y,z,turn,.02);g.dispose()
}
export function ring(k:Joiner,c:number,r:number,thick:number,x:number,y:number,z:number,turn?:{rx?:number,ry?:number,rz?:number},arc=Math.PI*2){
 const g=new T.TorusGeometry(r,thick,12,30,arc);k.put(g,c,x,y,z,turn,.02);g.dispose()
}
// A flat outline with soft edges, standing up unless laid down with `rx`.
export function plate(k:Joiner,c:number,shape:T.Shape,thick:number,x:number,y:number,z:number,turn?:{rx?:number,ry?:number,rz?:number}){
 const b=Math.min(.04,thick*.3),g=new T.ExtrudeGeometry(shape,{depth:thick-b*2,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:14})
 g.translate(0,0,b);k.put(g,c,x,y,z,turn,.02);g.dispose()
}
export const outline=(n:number,at:(a:number)=>readonly [number,number])=>new T.Shape(Array.from({length:n},(_,i)=>new T.Vector2(...at(i/n*Math.PI*2) as [number,number])))
export const heart=(s:number)=>outline(44,a=>[s*Math.sin(a)**3,s*(.8125*Math.cos(a)-.3125*Math.cos(2*a)-.125*Math.cos(3*a)-.0625*Math.cos(4*a))])
export const star=(r:number)=>outline(10,a=>{const q=Math.round(a/Math.PI*5)%2?r*.5:r;return [q*Math.sin(a),q*Math.cos(a)]})
// A row of books with uneven heights, standing on `y`.
export function books(k:Joiner,x:number,y:number,z:number,w:number,tall=.32,from=0){
 const shades=[0xd9583f,0x4d9ca3,0xf0b53c,0x6f9f62,0x7a6fb5,0xf3e3c4]
 for(let u=0,i=from;u<w-.05;i++){const t=.05+.025*(i*7%3);if(u+t>w)break;k.box(shades[i*5%6]!,x-w/2+u+t/2,y+tall*(.72+.09*(i*3%4))/2,z,t-.006,tall*(.72+.09*(i*3%4)),.24,undefined,.03);u+=t}
}
// A made bed: frame, mattress, pillows and a turned-down quilt.
export function bedding(k:Joiner,quilt:number,w:number,y:number,z0:number,z1:number,pillow=white){
 const d=z1-z0,z=(z0+z1)/2
 k.box(white,0,y+.13,z-.03,w,.26,d-.06);k.box(quilt,0,y+.2,z+d*.13,w+.06,.24,d*.74);k.box(tone(quilt,1.5),0,y+.335,z-d*.2,w+.07,.05,d*.13)
 for(const s of w>1.7?[-1,1]:[0])k.ball(pillow,s*w*.24,y+.36,z0+.36,w>1.7?w*.2:w*.3,.12,.24)
}
