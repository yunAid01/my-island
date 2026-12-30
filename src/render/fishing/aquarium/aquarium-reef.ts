import * as T from 'three'
import {batch,box,group,shape} from '../../pets/toys.ts'
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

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
    // Interleaved broken caustics over warm sand, no perfectly repetitive stripes.
    float wave=sin(p.x*2.72+sin(1.8*p.y+time*.63))+.86*cos(2.12*p.y+sin(p.x-time*.5));
    float cross=cos(p.x*3.13+.74*p.y-time*.35)+sin(2.37*p.y+.5*cos(p.x+time*.4));
    float ribbon=(1.-smoothstep(.025,.26,abs(wave)))*(.65+.35*sin(p.y*.68+time*.22));
    ribbon+=.48*(1.-smoothstep(.035,.22,abs(cross)));
    float sand=.77+.062*sin(4.8*p.y+1.9*cos(p.x*.84))+.024*sin(12.3*p.x+3.1*p.y)*sin(p.y*11.4)+.18*ribbon;
    vec3 c=mix(high,vec3(.88,.80,.60),.43)*sand;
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

// Two small, smoothly shaded, irregular rock families with baked strata.
// Every coastal stone is an instance, preserving a low draw budget.
export function reefRockGeometry(seed:number){
 const raw=new T.IcosahedronGeometry(1,1)
 raw.deleteAttribute('normal');raw.deleteAttribute('uv')
 const geo=mergeVertices(raw);raw.dispose()
 const pos=geo.getAttribute('position'),colors=new Float32Array(pos.count*3),uv=new Float32Array(pos.count*2)
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const l=1+.115*Math.sin(x*5+z*3.6+seed)*Math.cos(y*4.1-z*2.7)+.045*Math.sin(z*8+y*5+seed)
  pos.setXYZ(i,x*l+.045*Math.sin(y*4+z*2+seed),y*(1+.09*Math.cos(x*4.1+z*3+seed)),z*l)
  const vein=.5+.5*Math.sin(y*15+.9*Math.sin(x*5+z*3+seed))
  const shade=.80+.13*(y+1)/2+.07*vein
  colors.set([shade,shade*.99,Math.min(1,shade*1.035)],i*3)
  uv.set([(x+1.2)/2.4,(y+1.2)/2.4],i*2)
 }
 geo.computeVertexNormals();geo.setAttribute('color',new T.BufferAttribute(colors,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.computeBoundingSphere()
 return geo
}
type Stone={x:number,y:number,z:number,w:number,h:number,d:number,yaw:number,tilt:number,color:number}
// A shared tiny linear texture adds mineral grain without extra rock geometry.
export function reefRockGrain(){
 const size=128,pixels=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const drift=2.2*Math.sin(x*.052)+1.3*Math.cos(x*.113)
  const stratum=.5+.5*Math.sin((y+drift)*.55)
  const hairline=Math.pow(stratum,12)
  const mote=.5+.5*Math.sin(x*1.79+y*2.67)*Math.cos(x*.82-y*1.32)
  const value=Math.round(255*(.91-.105*hairline+.045*mote))
  pixels.set([value,value,Math.min(255,value+3),255],(y*size+x)*4)
 }
 const map=new T.DataTexture(pixels,size,size)
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=2;map.needsUpdate=true;return map
}
function reefStones(root:T.Group,items:Stone[]){
 const mat=new T.MeshStandardMaterial({map:reefRockGrain(),vertexColors:true,roughness:.94})
 const q=new T.Object3D(),tint=new T.Color()
 for(const seed of [0,1]){
  const content=items.filter((_,i)=>i%2===seed)
  const mesh=new T.InstancedMesh(reefRockGeometry(seed*2.8),mat,content.length)
  mesh.name='reef-strata-'+seed
  content.forEach((r,i)=>{
   q.position.set(r.x,r.y,r.z);q.rotation.set(0,r.yaw,r.tilt);q.scale.set(r.w,r.h,r.d);q.updateMatrix()
   mesh.setMatrixAt(i,q.matrix);mesh.setColorAt(i,tint.setHex(r.color))
  })
  mesh.computeBoundingSphere();root.add(mesh)
 }
}
// Quiet benthic accents that do not affect the fish collection or the terrain.
function seaStars(scene:T.Scene){
 const pos=[0,.12,0],colors=[1,1,.96],indices:number[]=[]
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5,r=i%2?.13:.36
  pos.push(Math.sin(a)*r,.014,Math.cos(a)*r)
  colors.push(.83+(i%2?.10:0),.72+(i%2?.15:0),.68)
 }
 for(let i=1;i<=10;i++)indices.push(0,i,i===10?1:i+1)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals()
 const stars=new T.InstancedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94}),5)
 const q=new T.Object3D(),tint=new T.Color()
 for(const [i,[x,z,s,a,col]] of [[0,[-.91,-2.74,.76,.3,0xd8836f]],[1,[1.21,-3.35,.78,1.4,0xe5a45f]],[2,[-1.8,-4.5,.52,2.3,0xa99ad2]],[3,[3.08,-6.4,.67,.4,0xe19086]],[4,[-2.9,-5.7,.43,1.1,0xd8aa70]]] as const){
  q.position.set(x,.006,z);q.rotation.y=a;q.scale.setScalar(s);q.updateMatrix()
  stars.setMatrixAt(i,q.matrix);stars.setColorAt(i,tint.setHex(col))
 }
 stars.name='reef-sea-stars';stars.computeBoundingSphere();scene.add(stars)
}
export function reefGarden(scene:T.Scene){
 const stones=group(scene),reef=group(scene)
 const stoneList:Stone[]=[]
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
  const color=[0xd76e7c,0xe39a73,0x9f83d2][k%3]!
  const height=.7+Math.abs(Math.sin(i*1.76))*(k<14?.88:2.85)
  stoneList.push({x,y:.095,z,w:.81,h:height*.34,d:.68,yaw:i*4,tilt:.14*Math.sin(i),color:[0x487b89,0x628e90,0x426f79][i%3]!})
  if(k>13){
   stoneList.push({x:x*1.4,y:.15,z:z-2.7,w:1.61,h:height*1.59,d:2.67,yaw:.57*i,tilt:.27*Math.cos(i),color:[0x23546e,0x2d6376,0x316b7b][i%3]!})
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
    stem(c,tip,0xf6be9c,.56)
    a=b
   }
  }
  // Folded, tapering kelp blades are bent around fixed roots every frame.
  for(let j=0;j<4;j++){
   const base=verts.length/3
   const angle=j*2.16+i*.82,sway=Math.sin(angle)
   const h=height*(.83+.32*Math.sin(i+j*1.6))
   const tint=new T.Color([0x3bac83,0x83bf9f,0x2b9181,0x9fb65f][j]!)
   for(let n=0;n<=8;n++){
    const u=n/8,r=.014+.139*Math.sin(Math.PI*u)*(.88+.16*Math.sin(u*7+angle))
    const dx=x+sway*(.15+u*u*.53)+.13*Math.sin(angle+u*6)
    for(let a=-1;a<=1;a++){
     verts.push(dx+a*r,.07+u*h,z+.41+.12*Math.cos(angle)+.19*Math.sin(u*4+angle)+(!a?.04:0))
     const light=(a===0?1.08:a<0?.77:.95)*(.38+.62*u)
     shades.push(tint.r*light,tint.g*light,tint.b*light)
    }
    if(n)for(let a=0;a<2;a++){
     const l=base+(n-1)*3+a
     face.push(l,l+1,l+3,l+1,l+4,l+3)
    }
   }
  }
 }
 for(let i=0;i<12;i++){
  const s=i%2?1:-1,x=s*(1.85+.4*Math.sin(i*3.4)),z=-1.72-Math.floor(i/2)*.79
  stoneList.push({x,y:.015,z,w:.13+.05*(i%3),h:.065+.02*(i%2),d:.12,yaw:i*1.3,tilt:.22,color:[0x7c9a9b,0x668998,0x7b8c8c][i%3]!})
 }
 reefStones(stones,stoneList);batch(reef);seaStars(scene)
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
