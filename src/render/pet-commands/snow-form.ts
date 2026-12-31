import * as T from 'three'

const snow=new T.MeshStandardMaterial({color:0xf8fbff,roughness:.94}),coal=new T.MeshStandardMaterial({color:0x352f38,roughness:.6})
const carrot=new T.MeshStandardMaterial({color:0xf58a35,roughness:.7}),wood=new T.MeshStandardMaterial({color:0x80573a,roughness:.9}),wool=new T.MeshStandardMaterial({color:0xe2564f,roughness:.95})
/** Hand-packed snow: a ball with soft dents, so the outline is never a perfect circle. */
function packed(r:number,detail=22){
 const g=new T.SphereGeometry(r,detail,Math.round(detail*.7)),p=g.attributes.position!
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,k=1+.035*Math.sin(x*5+1)*Math.cos(z*4)+.025*Math.sin(y*7+z*3)
  p.setXYZ(i,x*r*k,y*r*k,z*r*k)
 }
 g.computeVertexNormals()
 return g
}
const add=(on:T.Object3D,g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0)=>{const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.castShadow=true;on.add(mesh);return mesh}
/** Stands on its base. The belly, the head and the face appear one after another. */
export function snowman(){
 const all=new T.Group(),belly=new T.Group(),head=new T.Group(),face=new T.Group()
 all.name='pet-snowman'
 add(belly,packed(.4),snow,0,.37,0)
 add(head,packed(.29),snow,0,.93,0)
 for(const s of [-1,1]){
  add(face,new T.SphereGeometry(.036,10,8),coal,s*.1,1,.265)
  const arm=add(face,new T.CylinderGeometry(.02,.03,.42,7),wood,s*.5,.56,.04);arm.rotation.z=-s*.95
  const twig=add(face,new T.CylinderGeometry(.013,.018,.15,6),wood,s*.63,.7,.04);twig.rotation.z=s*.2
 }
 for(const y of [.32,.47])add(face,new T.SphereGeometry(.036,10,8),coal,0,y,.385)
 const nose=add(face,new T.ConeGeometry(.05,.25,10),carrot,0,.92,.38);nose.rotation.x=Math.PI/2
 const scarf=add(face,new T.TorusGeometry(.225,.055,8,24),wool,0,.7,0);scarf.rotation.x=Math.PI/2
 const tail=add(face,new T.BoxGeometry(.1,.25,.045),wool,.14,.57,.32);tail.rotation.set(-.12,0,.14)
 all.add(belly,head,face)
 /** From nothing to a finished snowman, `u` from 0 to 1. */
 return {all,grow(u:number){
  const pop=(from:number)=>{const v=Math.max(0,Math.min(1,(u-from)/.26));return Math.max(.001,v+.18*Math.sin(Math.PI*v))}
  belly.scale.setScalar(pop(0));head.scale.setScalar(pop(.34));face.scale.setScalar(pop(.72))
  // The head settles onto the belly instead of growing out of the ground.
  head.position.y=.3*(1-Math.min(1,pop(.34)));head.visible=u>.34;face.visible=u>.72
 }}
}
export const snowball=()=>{const m=new T.Mesh(packed(.17,14),snow);m.castShadow=true;m.name='pet-snowball';return m}
/** What stays on the friend: a heap on the head, lumps on it, and the snowman's own nose. */
export function snowCap(){
 const cap=new T.Group(),nose=new T.Mesh(new T.ConeGeometry(.055,.27,10),carrot)
 const dome=new T.SphereGeometry(1,30,14,0,Math.PI*2,0,Math.PI*.5),p=dome.attributes.position!
 for(let i=0;i<p.count;i++){
  // Drips of different length around the rim.
  // Fuller at the shoulder than a ball, so no hair looks out from under it.
  const h=Math.hypot(p.getX(i),p.getZ(i)),full=(h**3+Math.abs(p.getY(i))**3)**(-1/3)
  p.setXYZ(i,p.getX(i)*full,p.getY(i)*full,p.getZ(i)*full)
  const a=Math.atan2(p.getZ(i),p.getX(i)),low=1-Math.min(1,p.getY(i)),drip=.2*Math.sin(a*3+.6)+.12*Math.sin(a*7)
  p.setXYZ(i,p.getX(i)*(1+.03*Math.sin(a*5)),p.getY(i)-low*low*(.34+drip),p.getZ(i)*(1+.03*Math.sin(a*4)))
 }
 dome.computeVertexNormals()
 const shell=new T.Mesh(dome,snow.clone());(shell.material as T.Material).side=T.DoubleSide
 shell.castShadow=true
 cap.name='pet-snow-cap'
 for(const [x,y,z,r] of [[.2,.98,.1,.36],[-.32,.9,-.12,.32],[.02,.9,.44,.28]] as const){const m=add(cap,packed(1,12),snow,x,y,z);m.scale.setScalar(r)}
 nose.position.set(.08,.62,1.08);nose.rotation.set(1.45,0,-.2);nose.scale.set(1.5,1.7,1.5)
 cap.add(shell,nose)
 return {cap,nose}
}
/** Crumbs of a burst, thrown outward from one point and falling to the ground. */
export function crumbs(count=26){
 const mesh=new T.InstancedMesh(packed(1,9),snow,count),at=new T.Object3D(),from=new T.Vector3()
 let since=-Infinity,force=1,ground=0
 mesh.name='pet-snow-crumbs';mesh.visible=false;mesh.frustumCulled=false
 return {mesh,burst(p:T.Vector3,floor:number,now:number,power:number){from.copy(p);ground=floor;since=now;force=power},
  draw(now:number){
   const v=now-since
   mesh.visible=v>=0&&v<1.1
   if(!mesh.visible)return
   for(let i=0;i<count;i++){
    const a=i*2.4,out=(.7+(i*7%10)/7)*force,up=1.2+(i*3%10)/4
    at.position.set(from.x+Math.sin(a)*out*v,Math.max(ground+.03,from.y+up*force*v-5*v*v),from.z+Math.cos(a)*out*v)
    at.scale.setScalar((.035+.05*(i*5%7)/7)*(.6+.5*force)*Math.min(1,(1.1-v)*3));at.updateMatrix();mesh.setMatrixAt(i,at.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
  }}
}
