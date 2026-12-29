import * as T from 'three'
import {bed,puffAge} from '../../world/pet-commands/idle-gags.ts'

const ramp=(v:number)=>T.MathUtils.smoothstep(v,0,1)
const cloth=(color:number)=>new T.MeshStandardMaterial({color,roughness:.95,side:T.DoubleSide,vertexColors:true})
const wide=1.5,long=1.25
/** A quilt draped over a sleeping pet: patches, a turned-down edge and folds at the hem. */
function quilt(){
 const g=new T.PlaneGeometry(wide,long,30,25).rotateX(-Math.PI/2),p=g.attributes.position!,ink=new T.Color(),colors:number[]=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),u=Math.abs(x)/(wide/2),v=z/(long/2)
  // High along the tummy, down to the ground at the sides and past the toes.
  const across=1-ramp((u-.16)/.78),along=1-ramp((v-.4)/.57),fold=.018*Math.sin(x*17)*ramp((v-.4)/.4)+.018*Math.sin(z*19)*ramp((u-.7)/.3)
  p.setXYZ(i,x*(1-.12*(1-across)),.045+.7*across*along+fold,z)
  const patch=Math.floor((x+wide/2)/.25)+Math.floor((z+long/2)/.25)
  ink.set(v<-.78?0xfffaf0:patch%2?0xffb7c4:0xffe9d2)
  colors.push(ink.r,ink.g,ink.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 return g
}
function zed(){
 const s=new T.Shape([[-.5,.5],[.5,.5],[.5,.27],[-.1,-.27],[.5,-.27],[.5,-.5],[-.5,-.5],[-.5,-.27],[.1,.27],[-.5,.27]].map(([x,y])=>new T.Vector2(x,y)))
 return new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2})
}
type Spot={x:number,y:number,z:number}
/** The few things the pets' own habits need, made the first time one is seen. */
export function idleProps(scene:T.Object3D){
 const all=new T.Group();all.name='pet-idle-props'
 let cover:T.Mesh|undefined,pillow:T.Mesh|undefined,letters:T.Mesh[]|undefined,smoke:T.Mesh[]|undefined,shown=0
 const add=<M extends T.Mesh>(m:M)=>{m.visible=false;all.add(m);return m}
 function hide(){all.visible=false;shown=0}
 function sleep(at:Spot,u:number,blanket:boolean){
  letters??=[0,1,2].map(()=>add(new T.Mesh(zed(),new T.MeshStandardMaterial({color:0x6f8fd8,roughness:.6}))))
  const from=blanket?bed.cover+.6:4.6,to=blanket?bed.off:12.4
  letters.forEach((m,i)=>{
   const v=((u*.42+i/3)%1+1)%1
   m.visible=u>from&&u<to
   m.position.set(at.x+.42+.3*v+.06*Math.sin(v*9),at.y+.85+.95*v,at.z-.5)
   m.rotation.set(-.5,0,-.2+.25*Math.sin(v*7));m.scale.setScalar(Math.max(.001,(.09+.15*v)*ramp(v/.15)*ramp((1-v)/.2)))
  })
 }
 function draw(kind:'blanket'|'nap'|'puff',at:Spot,yaw:number,u:number,dt:number){
  if(!all.parent)scene.add(all)
  all.visible=true
  for(const m of all.children)m.visible=false
  if(kind!=='puff')sleep(at,u,kind==='blanket')
  if(kind==='blanket'){
   if(!cover){cover=add(new T.Mesh(quilt(),cloth(0xffffff)));cover.castShadow=cover.receiveShadow=true}
   if(!pillow){pillow=add(new T.Mesh(new T.SphereGeometry(1,26,16),new T.MeshStandardMaterial({color:0xfff7ea,roughness:.95})));pillow.castShadow=pillow.receiveShadow=true}
   const out=ramp((u-bed.pull)/.45),down=ramp((u-bed.cover)/.55),off=ramp((u-bed.off)/.45)
   shown+=(Math.min(out,1-off)-shown)*(1-Math.exp(-dt*16))
   // Swung up in front of him, let down over him, and at the end whisked away.
   cover.visible=shown>.03
   cover.position.set(at.x,at.y+(1-down)*(1.15*out)+.7*off,at.z+.3+.25*(1-down))
   cover.rotation.x=1.05*(1-down)*out-.5*off
   cover.scale.set(shown,shown*(.22+.78*down)*(1-.6*off)*(1+.025*Math.sin(u*1.9)),shown)
   pillow.visible=cover.visible;pillow.position.set(at.x,at.y+.1,at.z-.7);pillow.scale.set(.7*shown,.17*shown,.34*shown)
  }
  if(kind==='puff'){
   smoke??=[0,1,2,3].map(()=>add(new T.Mesh(new T.SphereGeometry(1,14,10),new T.MeshStandardMaterial({color:0xf3efe9,roughness:1,transparent:true,depthWrite:false}))))
   const v=puffAge(u)
   smoke.forEach((m,i)=>{
    const w=(v-i*.07)/1.5
    m.visible=w>0&&w<1
    if(!m.visible)return
    const far=.62+.6*Math.sqrt(w)+i*.05
    m.position.set(at.x+far*Math.sin(yaw)+.09*Math.sin(i*2.4),at.y+.78+.5*w*w+.07*Math.cos(i*2.4),at.z+far*Math.cos(yaw))
    m.scale.setScalar(.07+.17*Math.sqrt(w)*(1-.1*i));(m.material as T.MeshStandardMaterial).opacity=.85*(1-w)
   })
  }
 }
 return {draw,hide}
}
