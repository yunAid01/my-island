import * as T from 'three'
type Foot=(x:number,z:number)=>number|null
const parts=14
/** The warning before a run: a lane on the ground along its whole way, filling up until it starts. */
export function laneMark(scene:T.Object3D){
 const strip=(color:number,opacity:number,order:number)=>{
  const g=new T.BufferGeometry(),index:number[]=[];for(let i=0;i<parts;i++){const a=i*2;index.push(a,a+2,a+1,a+1,a+2,a+3)}
  g.setAttribute('position',new T.BufferAttribute(new Float32Array((parts+1)*6),3).setUsage(T.DynamicDrawUsage));g.setIndex(index)
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,toneMapped:false,fog:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.frustumCulled=false;m.renderOrder=order;m.visible=false;scene.add(m);return m
 }
 const rim=strip(0xff5a3c,.62,3),bed=strip(0xffc49a,.55,4),fill=strip(0xf02f2f,.6,5),all=[rim,bed,fill]
 function lay(m:T.Mesh,from:{x:number,z:number},to:{x:number,z:number},y:number,half:number,a:number,b:number,ground?:Foot){
  const p=m.geometry.getAttribute('position') as T.BufferAttribute,dx=to.x-from.x,dz=to.z-from.z,long=Math.hypot(dx,dz)||1,nx=dz/long*half,nz=-dx/long*half
  for(let i=0;i<=parts;i++){
   const u=a+(b-a)*i/parts,x=from.x+dx*u,z=from.z+dz*u
   // The far end is pointed, so nobody has to guess which way it goes.
   const w=Math.min(1,(1-u)*long/.7+.02)
   for(const s of [1,-1])p.setXYZ(i*2+(s>0?0:1),x+nx*w*s,(ground?.(x+nx*w*s,z+nz*w*s)??ground?.(x,z)??y)+.08,z+nz*w*s)
  }
  p.needsUpdate=true;m.visible=true
 }
 return {
  draw(from:{x:number,z:number},to:{x:number,z:number},y:number,half:number,ready:number,fixed:boolean,ground?:Foot){
   lay(rim,from,to,y,half,0,1,ground);lay(bed,from,to,y,half*.86,.015,.985,ground);lay(fill,from,to,y,half*.86,.015,.02+.965*Math.min(1,ready),ground)
   ;(rim.material as T.MeshBasicMaterial).color.setHex(fixed?0xf02f2f:0xff7a3c)
  },
  hide(){for(const m of all)m.visible=false},
  remove(){for(const m of all){m.removeFromParent();m.geometry.dispose();(m.material as T.Material).dispose()}}
 }
}
