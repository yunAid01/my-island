// Folded leaves and low soft meshes.
import * as T from 'three'

// Five small plants for every voyage island, modelled in player metres: a grass,
// a leafy heart, a flower, a local curiosity and a group of stones. They are
// folded leaves and soft low meshes, so no island borrows another one's flower.
export const {sin,cos,PI}=Math,tau=PI*2
export type Paint=readonly [low:number,high:number]
export function plant(){
 const position:number[]=[],normal:number[]=[],color:number[]=[],flex:number[]=[],glow:number[]=[],index:number[]=[]
 const low=new T.Color(),high=new T.Color(),tint=new T.Color(),p=new T.Vector3(),n=new T.Vector3()
 const m=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler()
 function vertex(x:number,y:number,z:number,nx:number,ny:number,nz:number,t:number,soft:number,light:number,shade=1){
  position.push(x,y,z)
  const l=Math.hypot(nx,ny,nz)||1
  normal.push(nx/l,ny/l,nz/l)
  tint.copy(low).lerp(high,Math.min(1,Math.max(0,t))).multiplyScalar(shade)
  color.push(tint.r,tint.g,tint.b);flex.push(soft*Math.max(0,y)**1.6);glow.push(light)
  return position.length/3-1
 }
 // A leaf folded along its midrib that arches out of the crown and may droop.
 function leaf([a,b]:Paint,angle:number,reach:number,rise:number,width:number,droop=0,{x=0,z=0,y=0,belly=.45,light=0,steps=4}={}){
  low.setHex(a);high.setHex(b)
  const dx=cos(angle),dz=sin(angle),start=position.length/3
  for(let k=0;k<=steps;k++){
   const t=k/steps,r=reach*(.12+.88*t)*t**.35,h=y+rise*(t-droop*t*t*t)
   const w=k===steps?0:width*Math.sin(PI*Math.min(1,.16+t*(1-belly)*1.25+belly*t*t*.6))
   for(const s of [-1,0,1])vertex(x+dx*r-dz*w*s,h+(s?w*.32:0),z+dz*r+dx*w*s,-dx*.35-dz*s*.3,1,-dz*.35+dx*s*.3,.12+t*.88,1,light*t,s?1-.07*(s+1):1.08)
   if(k)for(const s of [0,1]){
    const i=start+(k-1)*3+s
    index.push(i,i+1,i+3,i+1,i+4,i+3)
   }
  }
 }
 function solid(geo:T.BufferGeometry,[a,b]:Paint,x:number,y:number,z:number,w:number,h=w,d=w,turn:readonly [number,number,number]=[0,0,0],{light=0,soft=.6,from=-1,to=1}={}){
  low.setHex(a);high.setHex(b)
  m.compose(p.set(x,y,z),q.setFromEuler(e.set(turn[0],turn[1],turn[2])),n.set(w,h,d));nm.getNormalMatrix(m)
  const at=geo.attributes.position!,dir=geo.attributes.normal!,start=position.length/3
  for(let i=0;i<at.count;i++){
   const t=(at.getY(i)-from)/(to-from)
   p.fromBufferAttribute(at,i).applyMatrix4(m);n.fromBufferAttribute(dir,i).applyMatrix3(nm)
   vertex(p.x,p.y,p.z,n.x,n.y,n.z,t,soft,light)
  }
  if(geo.index)for(let i=0;i<geo.index.count;i++)index.push(start+geo.index.getX(i))
  else for(let i=0;i<at.count;i++)index.push(start+i)
 }
 const ball=new T.SphereGeometry(1,8,5),bud=new T.SphereGeometry(1,6,4),stalk=new T.CylinderGeometry(.8,1,2,5,1,true)
 const stem=(c:number,x:number,z:number,h:number,r=.013)=>solid(stalk,[c,c],x,h/2,z,r,h/2,r)
 // Petals dish upwards around a button heart.
 function bloom(petal:Paint,heart:number,x:number,y:number,z:number,size:number,count=5,{cup=.25,light=0,tip=.62,lean=0}={}){
  for(let i=0;i<count;i++){
   const a=i*tau/count+x*9,dx=cos(a),dz=sin(a),lift=cup*size,start=position.length/3
   low.setHex(petal[0]);high.setHex(petal[1])
   const at=(r:number,s:number,h:number,t:number)=>vertex(x+(dx*r-dz*s)*size,y+h*lift+lean*dx*r*size,z+(dz*r+dx*s)*size,-dx*cup,1,-dz*cup,t,1,light)
   at(.1,0,.1,0);at(tip,-.34,.72,.7);at(tip,.34,.72,.7);at(1,-.13,1,1);at(1,.13,1,1)
   index.push(start,start+2,start+1,start+1,start+2,start+3,start+2,start+4,start+3)
  }
  solid(bud,[heart,heart],x,y+.1*size,z,.24*size,.16*size,.24*size,[0,0,0],{light:light*.6,soft:1})
 }
 function mushroom(cap:Paint,foot:number,x:number,z:number,size:number,light=0){
  solid(stalk,[foot,foot],x,size*.42,z,size*.17,size*.44,size*.17)
  solid(dome,cap,x,size*.7,z,size*.62,size*.5,size*.62,[.1*sin(x*30),0,.12*cos(z*30)],{light,from:0})
  solid(dome,[foot,foot],x,size*.72,z,size*.56,-size*.1,size*.56,[0,0,0],{from:0})
 }
 const dome=new T.SphereGeometry(1,10,4,0,tau,0,PI/2)
 // Clipped crystals keep crisp faces; everything that grows stays soft.
 const gem=new T.CylinderGeometry(.62,1,2,6,1).toNonIndexed(),point=new T.ConeGeometry(.62,.8,6,1).toNonIndexed()
 gem.computeVertexNormals();point.computeVertexNormals()
 function crystal(paint:Paint,x:number,z:number,r:number,h:number,lean:number,turn:number,light=0){
  const tilt=[lean*sin(turn),turn,lean*cos(turn)] as const
  solid(gem,paint,x,h*.36,z,r,h*.42,r,tilt,{light,soft:0})
  const up=new T.Vector3(0,h*.42+r*.0+.4*h*.4,0).applyEuler(new T.Euler(...tilt))
  solid(point,[paint[1],paint[1]],x+up.x,h*.36+up.y,z+up.z,r,h*.4,r,tilt,{light:light*1.3,soft:0})
 }
 function pebbles(paints:readonly Paint[],size=1){
  const lay=[[0,0,.24],[.27,.1,.16],[-.2,.19,.13],[.08,-.24,.11],[-.24,-.11,.09]] as const
  lay.forEach(([x,z,r],i)=>solid(ball,paints[i%paints.length]!,x*size,r*.3*size,z*size,r*size*1.12,r*size*.66,r*size*.9,[.12*cos(i),i*1.7,.1*sin(i*2)],{soft:0}))
 }
 function tuft(paint:Paint,count:number,reach:number,rise:number,width:number,droop=.18,light=0){
  for(let i=0;i<count;i++){
   const a=i*2.4,k=1-.055*i
   leaf(paint,a,reach*k,rise*(.62+.38*cos(i*4.6)**2)*(1+.03*i),width,droop,{light,belly:.2,steps:3})
  }
 }
 function finish(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.setAttribute('flex',new T.Float32BufferAttribute(flex,1))
  geo.setAttribute('glow',new T.Float32BufferAttribute(glow,1))
  geo.setIndex(index)
  for(const g of [ball,bud,stalk,dome,gem,point])g.dispose()
  return geo
 }
 return {leaf,solid,stem,bloom,mushroom,crystal,pebbles,tuft,finish,ball,bud,dome}
}
export type Kit=ReturnType<typeof plant>
