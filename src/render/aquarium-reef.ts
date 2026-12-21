import * as T from 'three'
import {batch,box,group,shape} from './toys.ts'

// A broad sheet of rippling light and narrow fans of filtered sunlight.
// Render this first, without a depth write, behind the entire water column.
export function waterColumn(scene:T.Scene){
 const uniforms={time:{value:0},high:{value:new T.Color()},deep:{value:new T.Color()},aspect:{value:1}}
 const back=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`
   varying vec2 v;
   uniform vec3 high,deep;
   uniform float time,aspect;
   void main(){
    float h=v.y;
    float x=(v.x-.5)*aspect;
    vec2 p=vec2(x,h)*vec2(12.,26.);
    float surf=sin(p.x+sin(p.y+time))+.67*cos(p.y*2.7-time+cos(p.x*2.8+time));
    float ripple=pow(1.-abs(surf)*.55,5.);
    float ray=(x+.36)/(1.44-h)+.037*sin(time*.38+x);
    float streak=sin(ray*22.+.34*time)+.45*sin(ray*47.+1.5)+.35*cos(ray*92.-time*.42);
    float wave=smoothstep(.79,.98,h)*ripple;
    vec3 c=mix(deep,high,pow(h,1.72));
    c+=(vec3(.33,.88,1.)*pow(max(.0,streak*.5),3.)*.235*h+wave*.45);
    c*=1.-.16*pow(abs(v.x-.5)*2.,2.);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 }))
 back.frustumCulled=false;back.renderOrder=-10
 scene.add(back)
 const bed=new T.Mesh(new T.PlaneGeometry(74,46).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms,
  vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec2 v;uniform float time;uniform vec3 high,deep;
   void main(){
    vec2 p=v+vec2(0.,-12.);
    float wave=sin(p.x*3.+sin(2.*p.y+time*.63))+.86*cos(2.4*p.y+sin(p.x-time*.5));
    float ribbon=1.-smoothstep(.0,.21,abs(wave));
    float sand=.74+.13*sin(8.*p.y+1.6*cos(p.x))+.28*ribbon;
    vec3 c=mix(high,vec3(.93,.85,.51),.35)*sand;
    vec3 haze=mix(deep,high,.23);
    gl_FragColor=vec4(mix(c,haze,smoothstep(1.,24.,-p.y)),1.);
    #include <colorspace_fragment>
   }`
 }))
 bed.position.set(0,-.03,-12);scene.add(bed)
 const dust=new Float32Array(270*3)
 for(let i=0;i<270;i++){
  dust[i*3]=12*Math.sin(i*2.524)
  dust[i*3+1]=12*((i*.713)%1)
  dust[i*3+2]=-1.6-17*((i*.33371)%1)
 }
 const particles=new T.BufferGeometry()
 particles.setAttribute('position',new T.BufferAttribute(dust,3))
 const mist=new T.Points(particles,new T.PointsMaterial({color:0xc4ffff,size:.043,opacity:.66,transparent:true,depthWrite:false}))
 scene.add(mist)
 const options=[[0x70eaff,0x094568,0xfff4d2],[0xffb66d,0x473375,0xffac83],[0x6791fa,0x091d4c,0x9cb0ff]]
 const sky=new T.HemisphereLight(0xbef6ff,0x7fa7de,2.01)
 const key=new T.DirectionalLight(0xffffff,2.55)
 key.position.set(4,9,6)
 scene.add(key,sky)
 const haze=new T.Fog(0x146886,10,34)
 scene.fog=haze
 return (t:number,index:number,aspect:number)=>{
  const [high,deep,warm]=options[index]!
  uniforms.high.value.setHex(high!);uniforms.deep.value.setHex(deep!)
  uniforms.aspect.value=aspect
  uniforms.time.value=t
  haze.color.copy(uniforms.deep.value).lerp(uniforms.high.value,.19)
  sky.color.setHex(high!);key.color.setHex(warm!)
  const specks=particles.getAttribute('position')
  for(let j=0;j<specks.count;j++)specks.setY(j,(j*.713*12+t*(.106+j%5*.013))%12)
  specks.needsUpdate=true
  mist.position.x=.46*Math.sin(t*.45)
 }
}

export function tunnel(scene:T.Scene){
 const structure=group(scene)
 const frame=group(structure)
 const ink=0x0b3550,copper=0xd6a464
 const iron=new T.TorusGeometry(3.86,.119,8,48,Math.PI)
 const brass=new T.TorusGeometry(3.86,.039,7,48,Math.PI)
 const tube=new T.CylinderGeometry(3.85,3.85,3,48,1,true,-Math.PI/2,Math.PI)
 const glass=new T.Mesh(tube,new T.MeshBasicMaterial({color:0x5fdff1,transparent:true,opacity:.055,side:T.DoubleSide,depthWrite:false}))
 glass.rotation.x=-Math.PI/2;glass.position.set(0,1.12,1.5)
 structure.add(glass)
 for(const z of [0,3]){
  shape(frame,iron,ink,0,1.12,z)
  shape(frame,brass,copper,0,1.12,z+.117)
  for(let j=0;j<=14;j++){
   const a=j*Math.PI/14,x=Math.cos(a)*3.86,y=1.12+Math.sin(a)*3.86
   box(frame,copper,x,y,z+.085,.23,.133,.137).rotation.z=a
  }
  for(const s of [-1,1]){
   box(frame,ink,s*3.86,.56,z,.24,1.15,.24)
   box(frame,copper,s*3.86,.66,z+.126,.05,1,.04)
  }
 }
 box(frame,ink,0,-.01,3.46,7.88,.13,7)
 for(let i=0;i<17;i++)box(frame,0x1f5866,0,.066,.19+i*.396,7.69,.037,.382)
 for(const s of [-1,1]){
  for(const y of [.203,.945])box(frame,y<.5?ink:copper,3.55*s,y,3.42,.115,.099,6.8)
  for(let j=0;j<7;j++)box(frame,ink,3.55*s,.52,.122+j*1.09,.076,.9,.084)
  box(frame,0x7fe9e1,s*3.2,.093,3.39,.088,.025,6.73)
 }
 batch(frame)
 return structure
}

export function reefGarden(scene:T.Scene){
 const stones=group(scene),reef=group(scene)
 const rock=new T.DodecahedronGeometry(1)
 const trunk=new T.CylinderGeometry(.055,.09,1,6)
 // Branching fans have alternating lateral branches, not stacks of beads.
 const up=new T.Vector3(0,1,0)
 function stem(a:T.Vector3,b:T.Vector3,color:number,r:number){
  const d=b.clone().sub(a),c=b.clone().lerp(a,.5)
  const piece=shape(reef,trunk,color,c.x,c.y,c.z,r,d.length()+.031,r)
  piece.quaternion.setFromUnitVectors(up,d.normalize())
 }
 const verts:number[]=[],face:number[]=[],shades:number[]=[]
 for(let i=0;i<84;i++){
  const s=i%2?1:-1,k=Math.floor(i/2)
  const x=s*(k<14?2.15+k*.53:3.21+k%10*1.1)
  const z=k<14?-2.47-.87*Math.cos(i*1.39):-6-(k-14)*.52
  const color=[0xe65b72,0xff8a58,0xa276ec][k%3]!
  const height=.7+Math.abs(Math.sin(i*1.76))*(k<14?.88:2.85)
  shape(stones,rock,[0x356480,0x4b8795,0x366d76][i%3]!,x,.095,z,.81,height*.34,.68).rotation.y=i*4
  if(k>13){
   shape(stones,rock,0x184b65,x*1.4,.15,z-2.7,1.61,height*1.59,2.67).rotation.z=.27*Math.cos(i)
  }
  if(k%2===0){
   let a=new T.Vector3(x,.11,z+.4)
   for(let j=0;j<4;j++){
    const shift=.15*Math.cos(i+j*2)
    const b=a.clone().add(new T.Vector3(shift,height*.25,.08*Math.sin(j+i)))
    stem(a,b,color,1.16-.13*j)
    const c=b.clone().add(new T.Vector3((j%2?1:-1)*.296,height*.12,-.06))
    stem(b,c,color,.86-.12*j)
    const tip=c.clone().add(new T.Vector3(shift*.45,height*.13,.024))
    stem(c,tip,0xffb280,.56)
    a=b
   }
  }
  // Folded, tapering kelp blades are bent around fixed roots every frame.
  for(let j=0;j<4;j++){
   const base=verts.length/3
   const angle=j*2.16+i*.82,sway=Math.sin(angle)
   const h=height*(.83+.32*Math.sin(i+j*1.6))
   const tint=new T.Color([0x23cb90,0x69deb1,0x13a78a,0xb5de53][j]!)
   for(let n=0;n<=7;n++){
    const u=n/7,r=.014+.126*Math.sin(Math.PI*u)
    const dx=x+sway*(.15+u*.43)+.11*Math.sin(angle+u*6)
    for(let a=-1;a<=1;a++){
     verts.push(dx+a*r,.07+u*h,z+.41+.12*Math.cos(angle)+.19*Math.sin(u*4+angle)+(!a?.04:0))
     const light=(a<0?.79:1)*(.36+.64*u)
     shades.push(tint.r*light,tint.g*light,tint.b*light)
    }
    if(n)for(let a=0;a<2;a++){
     const l=base+(n-1)*3+a
     face.push(l,l+1,l+3,l+1,l+4,l+3)
    }
   }
  }
 }
 batch(stones);batch(reef)
 const grass=new T.BufferGeometry()
 grass.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 grass.setAttribute('color',new T.Float32BufferAttribute(shades,3))
 grass.setIndex(face)
 const blades=new T.Mesh(grass,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 scene.add(blades)
 const pos=grass.getAttribute('position')
 return (t:number,style:number)=>{
  blades.visible=style!==0;reef.visible=style!==1
  if(!blades.visible)return
  for(let k=0;k<pos.count;k+=3){
   const h=verts[k*3+1]!,d=.131*h*Math.sin(t*1.45+verts[k*3+2]!+h*.89)
   for(let j=0;j<3;j++)pos.setX(k+j,verts[(j+k)*3]!+d)
  }
  pos.needsUpdate=true
 }
}
