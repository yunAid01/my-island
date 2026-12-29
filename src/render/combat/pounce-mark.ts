import * as T from 'three'
type Foot=(x:number,z:number)=>number|null
/** The warning on the ground: a ring where the pounce will land, filling up until it does. */
export function pounceMark(scene:T.Object3D){
 const rim=new T.Mesh(new T.RingGeometry(.86,1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xff5a3c,transparent:true,opacity:.95,depthWrite:false,toneMapped:false,fog:false}))
 const fill=new T.Mesh(new T.CircleGeometry(.86,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xff8a4a,transparent:true,opacity:.42,depthWrite:false,toneMapped:false,fog:false}))
 const root=new T.Group();root.name='pounce-mark';root.add(rim,fill);root.visible=false;rim.renderOrder=4;fill.renderOrder=3;scene.add(root)
 for(const m of [rim,fill]){m.material.polygonOffset=true;m.material.polygonOffsetFactor=-4;m.material.polygonOffsetUnits=-4}
 const up=new T.Vector3(0,1,0),lie=new T.Vector3()
 return {
  /** `ready` runs from 0 to 1, and `fixed` says that the ring has stopped following. */
  draw(x:number,y:number,z:number,wide:number,ready:number,fixed:boolean,ground?:Foot){
   const h=(a:number,b:number)=>ground?.(x+a,z+b)??y
   lie.set(h(-.7,0)-h(.7,0),1.4,h(0,-.7)-h(0,.7)).normalize()
   root.visible=true;root.position.set(x,(ground?.(x,z)??y)+.07,z);root.quaternion.setFromUnitVectors(up,lie);root.scale.setScalar(wide)
   fill.scale.setScalar(Math.max(.02,ready));rim.scale.setScalar(fixed?1:1.1+.05*Math.sin(ready*40));rim.material.color.setHex(fixed?0xf02f2f:0xff7a3c)
  },
  hide(){root.visible=false},
  remove(){root.removeFromParent();for(const m of [rim,fill]){m.geometry.dispose();m.material.dispose()}}
 }
}
