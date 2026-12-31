import * as T from 'three'

const half=1.15,arm=.66,thick=.17,lift=.07
// The square the shovel will turn: a soft patch of light with four corners.
// Red while a bed is about to go back to lawn.
export function tillMarker(scene:T.Object3D){
 const g=new T.Group();g.name='till-marker';g.visible=false;scene.add(g)
 const corner=new T.MeshBasicMaterial({color:0xfff3c4,transparent:true,depthWrite:false}),patch=new T.MeshBasicMaterial({color:0xffd66b,transparent:true,opacity:.46,depthWrite:false})
 const fill=new T.Mesh(new T.PlaneGeometry(half*2,half*2).rotateX(-Math.PI/2),patch);fill.position.y=lift;g.add(fill)
 const shape=new T.Shape([[0,0],[arm,0],[arm,thick],[thick,thick],[thick,arm],[0,arm]].map(([x,y])=>new T.Vector2(x,y)))
 const hook=new T.ShapeGeometry(shape).rotateX(Math.PI/2)
 const corners=[0,1,2,3].map(i=>{
  const m=new T.Mesh(hook,corner),a=i*Math.PI/2
  m.rotation.y=a;m.userData.at=[-half*Math.cos(a)-half*Math.sin(a),half*Math.sin(a)-half*Math.cos(a)];g.add(m);return m
 })
 corner.side=T.DoubleSide
 for(const m of [fill,...corners]){m.renderOrder=3;m.castShadow=m.receiveShadow=false}
 return (at:{x:number,y:number,z:number}|undefined,t:number,going=false)=>{
  g.visible=!!at
  if(!at)return
  patch.color.setHex(going?0xe8604a:0xffd66b)
  g.position.set(at.x,at.y+(going?.3:0),at.z) // clear of the bed's raised edge
  const beat=1+.035*Math.sin(t*4.5)
  for(const m of corners){const [x,z]=m.userData.at as [number,number];m.position.set(x*beat,lift+.02,z*beat)}
 }
}
const ray=new T.Raycaster(),point=new T.Vector2()
/** A finger on the glass, read back as a place on the ground. */
export function groundUnder(e:{clientX:number,clientY:number},canvas:Element,camera:T.Camera,ground:(x:number,z:number)=>number|null){
 const r=canvas.getBoundingClientRect()
 ray.setFromCamera(point.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera)
 const {origin:o,direction:d}=ray.ray
 if(d.y>-.02)return
 let y=0,x=0,z=0
 for(let i=0;i<6;i++){const k=(y-o.y)/d.y;x=o.x+d.x*k;z=o.z+d.z*k;y=ground(x,z)??0}
 return {x,z}
}
