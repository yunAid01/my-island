import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type {Region} from '../../world/land/terrain.ts'

// Wall-mounted hardware, not a new obstacle. Lathed shades/cast bezels and
// curved brackets have visible sections at the actual gameplay camera angle.
const palette:Record<Region,readonly [number,number,number]> = {
 home:[0x84563b,0xffd58e,0xc07747],
 lava:[0x41343c,0xff9848,0xc7824d],
 sky:[0xa5cddd,0xffffcf,0x497fbe],
 ice:[0x603b2f,0xffe4ac,0xb3d9dc],
 amazon:[0x526337,0xffd576,0xc28247],
 desert:[0xb56d41,0xffefb9,0x2a999e],
 squirrel:[0x89522f,0xffdb88,0xb77e42],
 deep:[0x605a9e,0x7df0da,0xd4c3ee],
 moon:[0x625ca3,0xc8f9ff,0xbcb9d4]
}
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.72})
const caches=new Map<string,T.BufferGeometry>()
function kit(id:Region,wood?:number){
 const [metal,glass,accent]=palette[id],trim=wood??metal
 const parts:T.BufferGeometry[]=[]
 const add=(g:T.BufferGeometry,c:number)=>{
  if(g.index){const source=g;g=source.toNonIndexed();source.dispose()}
  g.deleteAttribute('uv')
  const p=g.getAttribute('position'),rgb=new Float32Array(p.count*3),color=new T.Color(c)
  for(let i=0;i<p.count;i++){
   color.setHex(c).multiplyScalar(.93+.10*T.MathUtils.clamp(p.getY(i)+.2,0,1))
   color.toArray(rgb,i*3)
  }
  g.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(g)
 }
 const cottage=id==='home',z=cottage?1.36:1.24,x=cottage?.64:.58
 const lathe=(rows:number[][],color:number,ox:number,y:number,oz:number,sides=10)=>{
  add(new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r!,h!)),sides).translate(ox,y,oz),color)
 }
 // Each lamp is attached by a backing plate and a bent gooseneck.
 const y=1.42
 const ox=x
 add(new T.CylinderGeometry(.073,.073,.045,8).rotateX(Math.PI/2).translate(ox,y+.21,z-.035),trim)
 const arch=new T.CatmullRomCurve3([new T.Vector3(ox,y+.21,z-.017),new T.Vector3(ox,y+.27,z+.04),new T.Vector3(ox,y+.25,z+.117),new T.Vector3(ox,y+.17,z+.137)])
 add(new T.TubeGeometry(arch,7,.014,5,false),metal)
 if(id==='lava'||id==='moon'||id==='desert'){
  lathe([[0,0],[.078,0],[.092,.039],[.067,.063]],metal,ox,y-.115,z+.135,8)
  lathe([[.061,0],[.074,.125],[.061,.158]],glass,ox,y-.057,z+.135,8)
  lathe([[.08,0],[.097,.018],[.045,.07],[0,.082]],accent,ox,y+.10,z+.135,8)
 }else{
  lathe([[0,0],[.060,0],[.077,.044],[.078,.063]],trim,ox,y-.126,z+.135)
  lathe([[.071,0],[.083,.048],[.061,.168]],glass,ox,y-.066,z+.135)
  lathe([[.066,0],[.092,.019],[.073,.045],[.022,.078],[0,.085]],accent,ox,y+.102,z+.135)
 }
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2+Math.PI/4
  add(new T.CylinderGeometry(.009,.009,.157,5).translate(ox+.064*Math.cos(a),y+.014,z+.135+.064*Math.sin(a)),metal)
 }
 // Hinges on the same door leaf; no protruding obstacles, no extra lot footprint.
 for(const hy of [.36,1.15]){
  const hx=cottage?-.345:-.383,hz=cottage?1.357:1.247
  add(new T.BoxGeometry(.11,.065,.016).translate(hx,hy,hz),accent)
  add(new T.CylinderGeometry(.016,.016,.091,7).translate(hx-.041,hy,hz+.011),metal)
  for(const dx of [-.015,.036])add(new T.CylinderGeometry(.009,.009,.008,5).rotateX(Math.PI/2).translate(hx+dx,hy,hz+.012),metal)
 }
 // Side elevation: real wall-mounted windows instead of a plain blank
 // wall. Small portholes in tapered station houses, inset squared sashes
 // elsewhere. The backed bezel spans the wall thickness; nothing is suspended.
 const round=['sky','deep','moon','squirrel'].includes(id)
 for(const sign of [-1,1]){
  const wx=(cottage?1.59:id==='squirrel'?1.43:['sky','deep'].includes(id)?1.26:1.46)*sign
  const wz=-.43,wy=1.15
  const face=(depth:number)=>wx+depth*sign
  if(round){
   const disc=(r:number,h:number,c:number,dx:number)=>{
    add(new T.CylinderGeometry(r,r,h,12).rotateZ(Math.PI/2).translate(face(dx),wy,wz),c)
   }
   disc(.29,.13,metal,.012);disc(.246,.05,accent,.081);disc(.205,.025,glass,.116)
   add(new T.BoxGeometry(.022,.40,.027).translate(face(.136),wy,wz),metal)
   add(new T.BoxGeometry(.022,.027,.40).translate(face(.136),wy,wz),metal)
  }else{
   const pane=(h:number,w:number,d:number,c:number,dx:number,dy=0,dz=0)=>{
    add(new T.BoxGeometry(d,h,w).translate(face(dx),wy+dy,wz+dz),c)
   }
   pane(.65,.65,.13,trim,.016)
   pane(.51,.51,.025,glass,.091)
   pane(.51,.035,.025,accent,.118)
   pane(.035,.51,.025,accent,.118)
   pane(.065,.75,.204,accent,.048,-.34)
   // Sloping cap and bracket keep the sill anchored to its wall.
   const cap=new T.BoxGeometry(.19,.07,.74).rotateZ(sign*.10)
   add(cap.translate(face(.048),wy+.34,wz),trim)
  }
 }
 const geometry=mergeGeometries(parts)!
 for(const p of parts)p.dispose()
 return geometry
}
export function addFacadeHardware(parent:T.Group,id:Region,wood?:number){
 const key=id+':'+(wood??'')
 if(!caches.has(key))caches.set(key,kit(id,wood))
 const mesh=new T.Mesh(caches.get(key),material)
 mesh.name='facade-hardware'
 mesh.castShadow=mesh.receiveShadow=true
 parent.add(mesh)
}
