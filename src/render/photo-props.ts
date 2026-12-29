import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function photoTripod(){
 const root=new T.Group();root.name='photo-tripod'
 const dark=new T.MeshStandardMaterial({color:0x374e5a,roughness:.56})
 const cream=new T.MeshStandardMaterial({color:0xffc775,roughness:.65})
 const glass=new T.MeshStandardMaterial({color:0x387d99,roughness:.18,metalness:.25})
 const metal=new T.MeshStandardMaterial({color:0x799497,roughness:.45})
 const leg=(a:T.Vector3,b:T.Vector3,r:number)=>{
  const v=b.clone().sub(a),part=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),9),metal)
  part.position.copy(a).add(b).multiplyScalar(.5);part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());root.add(part)
 }
 for(let i=0;i<3;i++){
  const angle=i*Math.PI*2/3
  const foot=new T.Vector3(Math.sin(angle)*.47,.055,Math.cos(angle)*.47)
  leg(new T.Vector3(0,1.28,0),foot,.032)
  const pad=new T.Mesh(new T.CylinderGeometry(.07,.08,.07,12),dark);pad.position.copy(foot);root.add(pad)
 }
 leg(new T.Vector3(0,.38,0),new T.Vector3(0,1.5,0),.038)
 const body=new T.Mesh(new RoundedBoxGeometry(.72,.45,.32,2,.07),cream);body.position.set(0,1.64,0);root.add(body)
 const cylinder=(r:number,depth:number,z:number,material:T.Material)=>{
  const m=new T.Mesh(new T.CylinderGeometry(r,r,depth,20),material);m.rotation.x=Math.PI/2;m.position.set(0,1.64,z);root.add(m)
 }
 cylinder(.21,.19,.23,dark);cylinder(.168,.09,.36,metal);cylinder(.135,.04,.415,glass)
 const finder=new T.Mesh(new RoundedBoxGeometry(.19,.12,.045,2,.02),dark);finder.position.set(.21,1.73,.17);root.add(finder)
 const back=new T.Mesh(new RoundedBoxGeometry(.42,.28,.025,2,.025),dark);back.position.set(-.055,1.65,-.17);root.add(back)
 const screen=new T.Mesh(new RoundedBoxGeometry(.35,.21,.012,2,.02),glass);screen.position.set(-.055,1.65,-.189);root.add(screen)
 for(const dy of [-.065,.065]){
  const dial=new T.Mesh(new T.CylinderGeometry(.042,.042,.018,12),metal);dial.rotation.x=Math.PI/2;dial.position.set(.245,1.65+dy,-.175);root.add(dial)
 }
 const grip=new T.Mesh(new RoundedBoxGeometry(.15,.37,.18,2,.04),dark);grip.position.set(-.29,1.64,.09);root.add(grip)
 const shutter=new T.Mesh(new T.CylinderGeometry(.064,.064,.045,12),dark);shutter.position.set(.23,1.88,0);root.add(shutter)
 root.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true}})
 root.visible=false
 return root
}
export function photoFrame(mode:'stand'|'wall'='stand'){
 const root=new T.Group();root.name='local-photo-frame'
 const wood=new T.MeshStandardMaterial({color:0xa76c42,roughness:.8})
 const border=new T.Mesh(new RoundedBoxGeometry(1.7,1.14,.12,2,.045),wood);border.position.y=1.47;root.add(border)
 if(mode==='stand'){
  const support=new T.Mesh(new RoundedBoxGeometry(.14,1.42,.17,1,.015),wood);support.position.set(0,.71,-.12);root.add(support)
  const base=new T.Mesh(new RoundedBoxGeometry(.65,.1,.53,2,.035),wood);base.position.y=.05;root.add(base)
 }else{
  // Hidden wooden cleat meets the interior wall while the front frame stays in the room.
  const cleat=new T.Mesh(new RoundedBoxGeometry(.88,.18,.08,2,.018),wood);cleat.name='photo-wall-cleat';cleat.position.set(0,1.47,-.072);root.add(cleat)
 }
 const paper=new T.MeshStandardMaterial({color:0xffefd1,roughness:.9})
 const mat=new T.Mesh(new T.PlaneGeometry(1.55,1),paper);mat.position.set(0,1.47,.067);root.add(mat)
 const imageMaterial=new T.MeshBasicMaterial({color:0xffffff})
 const imageMesh=new T.Mesh(new T.PlaneGeometry(1.42,.87),imageMaterial);imageMesh.position.set(0,1.47,.072);imageMesh.name='local-photo-print';root.add(imageMesh)
 let photo='',version=0
 function show(value:string){
  if(value===photo)return
  photo=value;const request=++version
  imageMesh.visible=false
  imageMaterial.map?.dispose();imageMaterial.map=null
  if(!value)return
  new T.TextureLoader().load(value,map=>{
   if(version!==request){map.dispose();return}
   map.colorSpace=T.SRGBColorSpace;imageMaterial.map=map;imageMaterial.needsUpdate=true
   const w=map.image.width,h=map.image.height,ratio=w/h
   imageMesh.scale.set(Math.min(1,.87*ratio/1.42),Math.min(1,1.42/ratio/.87),1);imageMesh.visible=true
  },undefined,()=>{})
 }
 imageMesh.visible=false;root.visible=false
 return {root,show}
}
