import * as T from 'three'
import {group,shape} from './toys.ts'
import {atelierMesh} from './atelier.ts'
import {cut} from './transport.ts'
import {carve} from './carvings.ts'
import {woodlandGeometry} from './woodland.ts'
import {treeFall} from './settlement-view.ts'
import {gardenConnectorArea} from '../world/park-garden-district.ts'
import {promenadePlanters,buntingPosts} from '../world/park-footprints.ts'
import {parkTrees} from '../world/park-timber.ts'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const pi=Math.PI,sides=[-1,1]
const plum=0x613249,oak=0x8c4e36,berry=0xdb4053,teal=0x167974,honey=0xffbc42
const peach=0xff9662,cream=0xfff0cc,foam=0xcdffef,mint=0x69d5b8,navy=0x234563
const flagColors=[berry,honey,0x29a2aa,0xff824c]
const cube=new T.BoxGeometry(),gem=new T.IcosahedronGeometry(1,1)
const wheel=new T.TorusGeometry(1,.117,6,20)
type Point=[number,number,number]
function block(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(g,cube,c,x,y,z,w,h,d)
}
function rope(g:T.Group,c:number,r:number,points:Point[]){
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 return shape(g,new T.TubeGeometry(path,22,r,5),c,0,0,0)
}

// Flatten each fixed assembly into one indexed, painted mesh. The scenery can
// be revisited without rebuilding the source models or adding per-tile draws.
export function paint(g:T.Group,name:string,lit=false){
 const xyz:number[]=[],rgb:number[]=[],normals:number[]=[],index:number[]=[]
 const m=new T.Matrix3(),v=new T.Vector3()
 g.updateMatrixWorld()
 g.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const pos=o.geometry.getAttribute('position'),normal=o.geometry.getAttribute('normal')
  const base=xyz.length/3,tint=o.material.color
  m.getNormalMatrix(o.matrixWorld)
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).toArray(xyz,xyz.length)
   v.fromBufferAttribute(normal,i).applyNormalMatrix(m).toArray(normals,normals.length)
   rgb.push(tint.r,tint.g,tint.b)
  }
  const ix=o.geometry.index
  for(let i=0;i<(ix?.count??pos.count);i++)index.push(base+(ix?ix.getX(i):i))
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(index)
 const mat=lit?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):
  new T.MeshStandardMaterial({vertexColors:true,roughness:.77})
 const mesh=new T.Mesh(geo,mat)
 mesh.castShadow=mesh.receiveShadow=!lit
 mesh.name=name
 return mesh
}

// A low, scalloped shelf at the tideline. All of the promenades are level.
function shore(root:T.Group){
 const seaFloor=new T.PlaneGeometry(325,325,54,54)
 seaFloor.rotateX(-pi/2).translate(0,-.62,0)
 const water=seaFloor.getAttribute('position'),colors:number[]=[]
 const lagoon=new T.Color(0x51d6cf),ocean=new T.Color(0x248ec3),tint=new T.Color()
 for(let i=0;i<water.count;i++){
  const x=water.getX(i),z=water.getZ(i)+28
  const d=((x/68)**8+(z/47.5)**8)**.125
  tint.copy(lagoon).lerp(ocean,T.MathUtils.smoothstep(d,1,1.9))
  // A quiet moving-water palette reads as depth, not a flat blue plate.
  tint.lerp(lagoon,.035*(1+Math.sin(x*.37+z*.22)))
  tint.multiplyScalar(.974+.025*Math.sin(z*.64-x*.17))
  colors.push(tint.r,tint.g,tint.b)
 }
 seaFloor.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const sea=new T.Mesh(seaFloor,new T.MeshBasicMaterial({vertexColors:true}))
 sea.name='park-sea'
 root.add(sea)
 const sand=new T.Group()
 const ring=(w:number,d:number,c:number,y:number,noise:number)=>{
  const outline=Array.from({length:160},(_,i):[number,number]=>{
   const a=i*pi/80
   const ripple=noise*(.44*Math.sin(a*13)+.28*Math.cos(a*19))
   const u=Math.cos(a),v=Math.sin(a)
   const radius=((u/w)**14+(v/d)**14)**(-1/14)+ripple
   return [radius*u,radius*v+28]
  })
  cut(sand,c,outline,.23,0,0,y-.115).rotation.x=-pi/2
 }
 ring(72.7,50.8,0x55d5d1,-.587,1.5)
 ring(70.12,48.15,foam,-.533,1.1)
 ring(69.4,47.86,0xf7d58c,-.477,1)
 ring(68.88,47.44,0xffe3a3,-.396,.97)
 ring(68.13,46.21,0x9fce67,-.238,.42)
 ring(67.67,45.78,0xbfe479,-.113,.38)
 root.add(paint(sand,'park-shore'))
 const flashes=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xa2f4e9}),124)
 flashes.name='park-ripples'
 const stamp=new T.Object3D()
 for(let i=0;i<flashes.count;i++){
  const a=i*2.4,r=1.16+(i%11)*.065
  stamp.position.set(77*Math.cos(a)*r,-.591,52*Math.sin(a)*r-28)
  stamp.scale.set(.33+(i%7)*.127,.02,.051+(i%3)*.049)
  stamp.rotation.y=Math.sin(i)*.33
  stamp.updateMatrix()
  flashes.setMatrixAt(i,stamp.matrix)
 }
 root.add(flashes)
 return flashes
}

 // The grass uses one deterministic low-poly surface and one flat pathway
 // mesh. Nothing raises a collision or changes the walking plane.
 function meadow(root:T.Group){
  const surface=new T.PlaneGeometry(134,90,92,64).rotateX(-pi/2).translate(0,-.106,-28)
  const p=surface.getAttribute('position'),index:number[]=[],rgb:number[]=[]
  const light=new T.Color(0xb6d798),deep=new T.Color(0x68975c),tint=new T.Color()
  const radius=(x:number,z:number)=>((x/67.5)**14+((z+28)/45.5)**14)**(1/14)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   const wave=.56+.17*Math.sin(x*.12+z*.19)+.12*Math.cos(z*.29-x*.26)+.12*Math.sin(x*.95+z*.81)+.07*Math.cos(i*2.4)
   tint.copy(deep).lerp(light,T.MathUtils.clamp(wave,0,1))
   rgb.push(tint.r,tint.g,tint.b)
  }
  const ix=surface.index!
  for(let i=0;i<ix.count;i+=3){
   const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2)
   if([a,b,c].every(j=>radius(p.getX(j),p.getZ(j))<.995))index.push(a,b,c)
  }
  surface.setIndex(index);surface.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  const trails=[
   [[-19,-11],[-25,-13],[-37,-13],[-47,-10]],
   [[19,-11],[26,-13],[37,-13],[47,-9],[57,0],[60.5,0]],
   [[-18,-14],[-20,-22],[-18,-38],[-11,-47],[-3,-47]],
   [[18,-14],[20,-22],[18,-38],[11,-47],[3,-47]]
  ] as const
  const lawn=new T.MeshStandardMaterial({vertexColors:true,roughness:.97})
  // Groundskeeper finish in world space: gently curving mown stripes, fine
  // blade grain and darker clover drifts. The walking plane stays flat.
  lawn.customProgramCacheKey=()=>'park-lawn'
  lawn.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 lawnXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlawnXZ=(modelMatrix*vec4(position,1.)).xz;')
   shader.fragmentShader='varying vec2 lawnXZ;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 q=lawnXZ;
    float fade=1.-smoothstep(.06,.3,length(fwidth(q)));
    float bend=q.x+.9*sin(q.y*.11)+.5*sin(q.y*.27+q.x*.05);
    float stripe=smoothstep(-.18,.18,sin(bend*.62));
    vec2 cell=floor(q*7.);
    float grain=fract(sin(dot(cell,vec2(12.99,78.23)))*43758.55)-.5;
    float clover=smoothstep(.55,.9,sin(q.x*.41+sin(q.y*.37)*2.)*sin(q.y*.53-sin(q.x*.29)*1.7));
    diffuseColor.rgb*=1.+.15*(stripe-.5)+fade*.1*grain-.14*clover;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,1.04,.84),.5*clover);`)
  }
  const grass=new T.Mesh(surface,lawn)
  grass.name='park-meadow-surface';grass.receiveShadow=true
  root.add(grass)
  // Standing tufts: one five-blade clump stamped across the open lawns with
  // darker roots and sunlit tips, baked into the painted marks mesh below.
  const clump=new T.BufferGeometry(),blade:number[]=[],shadeTip:number[]=[]
  const root0=new T.Color(0x4e7f45),tip=new T.Color(0xc9e39a)
  for(let b=0;b<5;b++){
   const a=b*2.4,lean=.07+.04*(b%3),h=.27+.08*(b%2),w=.04
   const cx=Math.cos(a),cz=Math.sin(a)
   blade.push(-w*cz,0,w*cx, w*cz,0,-w*cx, cx*lean,h,cz*lean)
   shadeTip.push(root0.r,root0.g,root0.b,root0.r,root0.g,root0.b,tip.r,tip.g,tip.b)
  }
  clump.setAttribute('position',new T.Float32BufferAttribute(blade,3))
  clump.setAttribute('color',new T.Float32BufferAttribute(shadeTip,3))
  clump.computeVertexNormals()
  const near=(x:number,z:number)=>trails.some(trail=>trail.some(([ax,az],j)=>{
   const next=trail[j+1];if(!next)return false
   const [bx,bz]=next,dx=bx-ax,dz=bz-az,t=T.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1)
   return Math.hypot(x-ax-t*dx,z-az-t*dz)<2.1
  }))
  const spots:T.Matrix4[]=[],m=new T.Matrix4(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0)
  for(let i=0;i<6000&&spots.length<3200;i++){
   const x=Math.sin(i*3.1731)*24634.6345,z=Math.sin(i*5.9123)*12345.6789
   const px=(x-Math.floor(x)-.5)*130,pz=(z-Math.floor(z)-.5)*86-28
   if(radius(px,pz)>.95||Math.abs(px)<20&&Math.abs(pz)<15.5||near(px,pz)||gardenConnectorArea(px,pz,.35))continue
   const size=.75+.6*((i*7)%10)/10
   spots.push(m.compose(new T.Vector3(px,-.106,pz),turn.setFromAxisAngle(up,i*1.7),new T.Vector3(size,size*(.8+.4*((i*3)%5)/5),size)).clone())
  }

  // Sparse painted clover and grass marks break up the large lawns without
  // adding collision surfaces or individual draw calls.
  const details:number[]=[],tones:number[]=[]
  const shades=[0x669553,0x86aa66,0xa7c887,0xc5db99].map(c=>new T.Color(c))
  for(let i=0;i<4200;i++){
   const x=Math.sin(i*12.9898)*43758.5453,z=Math.sin(i*78.233)*9631.5347
   const px=(x-Math.floor(x)-.5)*134,pz=(z-Math.floor(z)-.5)*90-28
   if(radius(px,pz)>.97||Math.abs(px)<22&&pz> -17||gardenConnectorArea(px,pz,.2))continue
   const color=shades[i%4]!,a=i*2.39996,k=.09+(i%7)*.022
   for(let b=-1;b<=1;b++){
    const angle=a+b*.7,dx=Math.cos(angle)*k,dz=Math.sin(angle)*k
    details.push(px+dz*.3,-.101,pz-dx*.3,px-dz*.3,-.101,pz+dx*.3,px+dx,-.101,pz+dz)
    for(let j=0;j<3;j++)tones.push(color.r,color.g,color.b)
   }
  }
  const corner=new T.Vector3(),bladeAt=clump.getAttribute('position'),bladeTone=clump.getAttribute('color')
  for(const matrix of spots)for(let v=0;v<bladeAt.count;v++){
   corner.fromBufferAttribute(bladeAt,v).applyMatrix4(matrix)
   details.push(corner.x,corner.y,corner.z)
   tones.push(bladeTone.getX(v),bladeTone.getY(v),bladeTone.getZ(v))
  }
  clump.dispose()
  const specks=new T.BufferGeometry()
  specks.setAttribute('position',new T.Float32BufferAttribute(details,3))
  specks.setAttribute('color',new T.Float32BufferAttribute(tones,3))
  specks.computeVertexNormals()
  const marks=new T.Mesh(specks,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
  marks.name='park-meadow-marks';root.add(marks)
  const paths=new T.Group()
  // Stone flagstone trails link the promenade to the three landmark rides.
  // Tiles are flat below the avatar and keep the existing route/obstructions.
  const stones=[0xe9d0a8,0xdec299,0xf1dfbd,0xe6cda5]
  for(const trail of trails)for(let j=0;j<trail.length-1;j++){
   const [ax,az]=trail[j]!,[bx,bz]=trail[j+1]!,dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz)
   const n=Math.ceil(len/.76),yaw=Math.atan2(dx,dz)
   for(let i=0;i<n;i++){
    const u=(i+.5)/n,x=ax+u*dx,z=az+u*dz
    block(paths,0x9e8d76,x,-.082,z,2.9,.035,len/n+.02).rotation.y=yaw
    for(const s of [-1,0,1]){
     const offset=s*.91
     block(paths,stones[(i+j+5+s)%4]!,x+Math.cos(yaw)*offset,-.055,z-Math.sin(yaw)*offset,.882,.017,len/n-.033).rotation.y=yaw
    }
   }
  }
  // Rounded inset stone medallions bridge every change of direction.
  for(const trail of trails)for(const [x,z] of trail.slice(1,-1)){
   shape(paths,new T.CircleGeometry(1.46,18),0x9e8d76,x,-.047,z).rotation.x=-pi/2
   shape(paths,new T.CircleGeometry(1.4,18),0xe9d0a8,x,-.043,z).rotation.x=-pi/2
   for(let i=0;i<6;i++){
    const a=i*pi/3
    block(paths,0xd5bc94,x+Math.cos(a)*.93,-.041,z+Math.sin(a)*.93,.28,.005,.28).rotation.y=a
   }
  }
  const walk=paint(paths,'park-garden-walkways')
  walk.castShadow=false;root.add(walk)
 }
 function paving(){
 const g=new T.Group()
 block(g,0xa99073,0,-.119,0,38.32,.17,29.56)
 // Staggered brick rows and a checkerboard edge around the walking area.
 for(let j=-18;j<18;j++){
  const side=j%2!==0
  for(let i=-18;i<=(side?18:17);i++){
   const width=side&&Math.abs(i)===18?.52:1.04
   const x=side?Math.sign(i)*Math.min(Math.abs(i)*1.04,18.46):(i+.5)*1.04
   const c=[0xf1dcb8,0xdcc29b,0xeed6ac,0xe8cda7,0xf4e3c8,0xdcc5a6][Math.abs(i*13+j*3)%6]!
   block(g,c,x,-.032,(j+.5)*.8,width-.018,.043,.782)
  }
 }
 for(const s of sides){
  // Brick ribbons between the northern ride pads and the seaward flower beds.
  block(g,0xa99073,s*20,-.124,-6.53,2.08,.176,16.06)
  for(let i=0;i<20;i++){
   const z=-14.1+i*.8
   for(let j=0;j<2;j++)block(g,(i+j)%2?0xe8d5b1:0xf3e4c7,s*(19.49+j*.98),-.032,z,.961,.043,.782)
   for(const offset of [-.208,.208])block(g,offset<0?teal:cream,s*20.964,-.021,z+offset,.149,.04,.379)
  }
  for(let j=0;j<72;j++)block(g,j%2?cream:berry,(j-35.5)*.52,-.021,s*14.531,.513,.04,.227)
  for(let j=0;j<55;j++)block(g,j%2?cream:teal,s*18.86,-.021,(j-27)*.52,.227,.04,.514)
 }
 const lane=group(g,0,-.0095,7)
 block(lane,0x559b93,0,0,1.012,4.676,.002,13.496)
 block(lane,0x77b2a5,0,.0014,0,17.41,.002,3.673)
 for(const s of sides){
  for(let j=0;j<18;j++){
   const tone=j%2?cream:honey
   if(Math.abs(j-7.5)>2)block(lane,tone,s*2.36,.003,(j-7.5)*.725,.184,.002,.655)
   for(const side of sides)block(lane,tone,s*(2.42+j*.369),.003,side*1.836,.332,.002,.167)
  }
  for(const j of [0,1,2]){
   const arrow=group(lane,s*(4.31+j*1.37),.004)
   for(const k of sides)block(arrow,cream,0,0,k*.272,.232,.002,.783).rotation.y=-k*s*.645
  }
 }
 for(const [r,c,y] of [[3,teal,-.0043],[2.87,cream,-.0032],[2.7,0x209990,-.0021]] as const)
  shape(g,new T.CircleGeometry(r,64),c,0,y,7).rotation.x=-pi/2
 const compass=group(g,0,0,7)
 for(let i=0;i<8;i++){
  const ray=group(compass)
  ray.rotation.y=i*pi/4
  const l=i%2?1.64:2.33
  for(const s of sides){
   const path=new T.Shape([new T.Vector2(0,0),new T.Vector2(s*.65,.61),new T.Vector2(0,l)])
   shape(ray,new T.ShapeGeometry(path),s<0?cream:honey,0,i%2?-.001:0,0).rotation.x=-pi/2
  }
  const star=group(ray,.93,0,2.198)
  block(star,cream,0,-.0005,0,.182,.001,.182).rotation.y=pi/4
 }
 // An inlaid ceramic-and-brass frame breaks the broad plaza into a central
 // boulevard and side courtyards. It is flush, so no new collision or mount.
 for(const s of sides){
  for(const x of [9.7,17.8]){
   block(g,0x9c8a79,s*x,-.0085,0,.14,.002,26.9)
   block(g,0xeee2c8,s*(x-.19),-.0082,0,.115,.002,26.9)
   for(let i=0;i<25;i++){
    const z=-12+(i+.5)*.98
    block(g,i%2?0x648f84:0xc88b75,s*(x-.41),-.0077,z,.23,.002,.23).rotation.y=pi/4
   }
  }
  for(const z of [-13.83,13.83]){
   block(g,0xae967b,0,-.0084,z,35.45,.002,.115)
   for(let i=-16;i<=16;i++){
    block(g,i%2?0xc88b75:0x689e93,i*1.035,-.0076,z-s*.33,.28,.002,.28).rotation.y=pi/4
   }
  }
 }
 // Double ceramic edging and repeating quatrefoil inlays meet the pier.
 for(let i=0;i<8;i++){
  const z=10.7+i*.48
  for(const s of sides){
   const rose=group(g,s*1.79,-.003,z)
   for(const a of [0,pi/2,pi,3*pi/2]){
    const petal=group(rose);petal.rotation.y=a
    shape(petal,new T.CircleGeometry(.09,12),0xffedca,0,0,.092).rotateX(-pi/2)
   }
   shape(rose,new T.CircleGeometry(.06,12),0xd9a961,0,.002,0).rotateX(-pi/2)
  }
 }
 const floor=paint(g,'park-promenade')
 floor.castShadow=false
 return floor
}

function pier(){
 const g=new T.Group()
 block(g,oak,0,-.276,18.712,4.573,.355,8.726)
 for(let i=0;i<22;i++){
  const z=14.91+i*.383
  block(g,i%3?0xd88751:0xe8995c,0,-.065,z,4.794,.118,.369)
  for(const s of sides)block(g,plum,s*1.813,-.007,z,.077,.012,.071)
 }
 for(const s of sides){
  for(let i=0;i<5;i++){
   const z=14.968+i*1.984
   block(g,oak,s*2.206,-.029,z,.29,1.488,.289)
   block(g,cream,s*2.206,.644,z,.346,.181,.345)
   block(g,berry,s*2.206,.44,z,.313,.124,.315)
   if(i<4)rope(g,cream,.047,[[s*2.206,.543,z],[s*2.206,.248,z+.992],[s*2.206,.543,z+1.984]])
  }
  shape(g,wheel,berry,s*2.206,.019,21.878,.437,.437,.81).rotation.y=pi/2
 }
 return paint(g,'park-pier')
}

function stall(ticket:boolean){
 const g=new T.Group()
 const color=ticket?teal:berry
 const x=ticket?-20.24:20.24
 const body=group(g,x,0,2.91)
 body.rotation.y=pi/2
 for(const s of sides){
  block(body,plum,s*.931,1.623,-.414,.105,2.725,.102)
  block(body,cream,s*.931,1.723,.565,.107,2.02,.099)
  const axle=group(body,s*.776,.37,.755)
  shape(axle,wheel,navy,0,0,0,.393,.393,1.24)
  for(let j=0;j<4;j++)block(axle,honey,0,0,0,.05,.708,.076).rotation.z=j*pi/4
  shape(axle,gem,plum,0,0,.049,.116,.116,.094)
 }
 block(body,cream,0,.936,0,2.18,1.034,1.368)
 block(body,plum,0,1.471,0,2.436,.123,1.605)
 block(body,honey,0,1.55,0,2.474,.062,1.619)
 for(let k=-5;k<=5;k++){
  if(k%2)block(body,color,k*.198,.936,.691,.188,.98,.033)
  const roof=group(body,k*.22,2.967,.104)
  for(const s of sides){
   block(roof,k%2?color:cream,0,0,s*.476,.218,.086,1.146).rotation.x=s*.55
   cut(roof,k%2?color:cream,[[-.102,0],[.102,0],[.1,-.166],[.069,-.211],[0,-.236],[-.072,-.21],[-.102,-.164]],.064,.008,0,-.266,s*.942)
  }
 }
 if(ticket){
  block(body,navy,0,2.094,-.49,1.84,1.125,.115)
  for(const s of sides){
   block(body,0x91deda,s*.441,2.073,-.401,.759,.886,.036)
   block(body,cream,s*.441,2.162,-.359,.078,.572,.023).rotation.z=-.569
  }
  // Notched, perforated ticket with an embossed star.
  cut(body,honey,[[-.847,.35],[.85,.35],[.85,.096],[.727,0],[.85,-.096],[.85,-.35],[-.847,-.35],[-.847,-.096],[-.73,0],[-.847,.096]],.116,.024,0,3.207,.671)
  for(let j=-1;j<=1;j++)block(body,plum,.449,3.207+j*.213,.736,.048,.112,.032)
  carve('spark',body,berry,-.181,3.207,.762,.349,.297,.061)
  for(let j=0;j<6;j++)block(body,j%2?honey:cream,-.526,1.595+j*.023,.459,.526,.024,.332).rotation.y=j*.076
  shape(body,gem,honey,.505,1.681,.525,.212,.167,.212)
  block(body,plum,.505,1.595,.525,.467,.06,.431)
 }else{
  for(const [x,y,z,k] of [[-.464,1.57,.18,.522],[.365,1.57,.21,.457],[0,2.933,.711,.86]] as const){
   const box=group(body,x,y,z)
   box.scale.setScalar(k)
   cut(box,cream,[[-.458,.863],[.458,.863],[.346,0],[-.346,0]],.567)
   for(let j=-1;j<=1;j++)block(box,berry,j*.257,.425,.318,.119,.832,.035).rotation.z=-j*.1
   for(let j=0;j<16;j++){
    const a=j*2.4
    shape(box,gem,j%3?cream:honey,.412*Math.sin(a),.869+.238*(1-Math.abs(Math.sin(a))),.203*Math.cos(a),.14,.143,.132)
   }
  }
 }
 return paint(g,ticket?'park-ticket-booth':'park-popcorn-cart')
}

function gardens(root:T.Group){
 const beds=new T.Group()
 const blossoms:{x:number,z:number,scale:number}[]=[]
 function strip(x:number,z:number,w:number,d:number){
  // Layered terracotta/ivory masonry with actual narrow inset joints,
  // built on the pre-existing planter footprint.
  const alongX=w>d,span=alongX?w:d,n=Math.ceil(span/.48)
  block(beds,0x896653,x,-.022,z,w,.29,d)
  for(let j=0;j<n;j++)for(const side of [-1,1]){
   const u=((j+.5)/n-.5)*span
   const tone=[0xb57f6c,0xc49276,0xd0a286,0xc18e79][j%4]!
   block(beds,tone,x+(alongX?u:side*(w/2-.037)),.127,z+(alongX?side*(d/2-.037):u),
     alongX?span/n-.014:.074,.145,alongX?.074:span/n-.014)
  }
  block(beds,0xe8d8b5,x,.221,z,w,.078,d)
  block(beds,0x4c7650,x,.25,z,w-.13,.05,d-.13)
  const density=Math.ceil(span/.39)
  for(let j=0;j<density;j++){
   const u=(j+.5)/density-.5
   for(const row of (Math.min(w,d)>.75?[-1,1]:[0])){
    const cross=row*.18
    blossoms.push({x:x+u*(alongX?w-.34:0)+(alongX?0:cross),
      z:z+u*(alongX?0:d-.34)+(alongX?cross:0),scale:.68+.14*Math.cos(j*3.47+row)})
   }
  }
 }
 for(const p of promenadePlanters)strip(p.x,p.z,p.w,p.d)
 root.add(paint(beds,'park-planters'))
 const tmp=new T.Object3D()
 function plants(kind:'marigold'|'starcup',places:typeof blossoms){
  const model=atelierMesh(kind)
  const mesh=new T.InstancedMesh(model.geometry,model.material,places.length)
  mesh.name='park-'+kind
  places.forEach(({x,z,scale},i)=>{
   tmp.position.set(x,.50,z)
   tmp.rotation.y=i*1.647
   tmp.scale.setScalar(scale)
   tmp.updateMatrix()
   mesh.setMatrixAt(i,tmp.matrix)
  })
  mesh.receiveShadow=mesh.castShadow=true
  root.add(mesh)
 }
 plants('marigold',blossoms.filter((_,i)=>i%2===0))
 plants('starcup',blossoms.filter((_,i)=>i%2===1))
}

function parkGrove(scene:T.Scene){
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,side:T.DoubleSide})
 const geometry=new Map<string,T.BufferGeometry>()
 // Rotate each row so trees fall toward the sea and logs fly toward the player.
 const rows=[0,pi/2,pi,-pi/2].map(yaw=>{
  const root=group(scene)
  root.rotation.y=yaw
  root.name='park-grove'
  const ids=parkTrees.flatMap((tree,i)=>tree.yaw===yaw?[i]:[])
  const trees=ids.map(i=>{
   const {x,z,size,kind}=parkTrees[i]!
   const tree=new T.Group()
   tree.position.set(x,-.113,z).applyAxisAngle(new T.Vector3(0,1,0),-yaw)
   tree.rotation.y=i*1.647
   tree.scale.setScalar(size)
   if(kind!=='fir'&&!geometry.has(kind))geometry.set(kind,woodlandGeometry(kind))
   const model=kind==='fir'?atelierMesh(kind):new T.Mesh(geometry.get(kind)!,material)
   model.name='park-'+kind;model.userData.woodlot=i
   model.castShadow=model.receiveShadow=true
   tree.add(model)
   return tree
  })
  const fall=treeFall(root,trees,true)
  const times=ids.map(()=>0)
  return (cuts:number[],index:number,elapsed:number,now:number)=>{
   ids.forEach((id,j)=>times[j]=cuts[id]!)
   const i=ids.indexOf(index)
   fall(times,i<0?'':'chop',i,elapsed,now)
  }
 })
 return (cuts:number[],index:number,elapsed:number,now:number)=>{
  for(const row of rows)row(cuts,index,elapsed,now)
 }
}

// A dense decorative woodland framing the island, like the tree line around a
// real park. One merged, non-interactive mesh on the lawn rim outside the
// walkable area, clear of the arrival pier and every choppable tree.
function forestBelt(scene:T.Scene){
 const kinds=['pine','maple','birch','willow'] as const
 const sources=kinds.map(kind=>woodlandGeometry(kind).toNonIndexed())
 const radius=(x:number,z:number)=>((x/67.5)**14+((z+28)/45.5)**14)**(1/14)
 const parts:T.BufferGeometry[]=[],m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0)
 for(let i=0;i<2400&&parts.length<150;i++){
  const a=i*2.39996,band=.93+.055*((i*37)%100)/100
  // Walk the rounded-rectangle rim at this band.
  let lo=0,hi=90
  for(let k=0;k<18;k++){const mid=(lo+hi)/2;radius(Math.cos(a)*mid,Math.sin(a)*mid-28)<band?lo=mid:hi=mid}
  const x=Math.cos(a)*lo,z=Math.sin(a)*lo-28
  // Only the lawn strip outside parkClear's walkable box (|x|<=63, -70<=z<=14).
  if(gardenConnectorArea(x,z,2.8))continue
  if(Math.abs(x)<=63.8&&z>=-70.8&&z<=14.8)continue
  if(Math.abs(x)<16&&z>2)continue
  if(parkTrees.some(t=>Math.hypot(t.x-x,t.z-z)<4.2))continue
  if(parts.some(p=>Math.hypot(p.userData.x-x,p.userData.z-z)<2.1))continue
  const size=.34+.14*((i*13)%10)/10
  const g=sources[i%4]!.clone()
  g.applyMatrix4(m.compose(new T.Vector3(x,-.113,z),q.setFromAxisAngle(up,i*1.31),new T.Vector3(size,size*(.9+.25*((i*7)%5)/5),size)))
  g.userData={x,z}
  parts.push(g)
 }
 const merged=parts.length?mergeGeometries(parts,false):null
 parts.forEach(p=>p.dispose());sources.forEach(s=>s.dispose())
 if(!merged)return
 const belt=new T.Mesh(merged,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,side:T.DoubleSide}))
 belt.name='park-forest-belt';belt.castShadow=true;belt.receiveShadow=true
 scene.add(belt)
}

function strands(root:T.Group){
 const posts=new T.Group(),lamps=new T.Group(),banners=new T.Group()
 const run=buntingPosts.map(p=>p.x)
 const z=buntingPosts[0]!.z
 function light(x:number,y:number,z:number){
  shape(lamps,gem,0xffe382,x,y,z,.224,.301,.224)
  block(posts,navy,x,y-.315,z,.484,.074,.484)
  block(posts,navy,x,y+.315,z,.471,.074,.471)
  shape(posts,gem,honey,x,y+.395,z,.122,.122,.122)
 }
 for(const [i,x] of run.entries()){
  block(posts,teal,x,1.993,z,.144,4.36,.144)
  light(x,4.454,z)
  if(i===0)continue
  const prev=run[i-1]!,width=x-prev
  const hang=(u:number)=>4.05-(width>10?.38:.91)*Math.sin(pi*u)
  rope(posts,navy,.032,[0,.25,.5,.75,1].map(u=>[prev+width*u,hang(u),z]))
  const bulbs=width>10?16:8
  for(let j=0;j<bulbs;j++){
   const u=(j+.5)/bulbs,a=prev+u*width,b=hang(u)
   cut(banners,flagColors[(i*3+j)%4]!,[[-.316,0],[.315,0],[0,-.752]],.036,.006,a,b,z)
    .rotation.z=Math.atan(-.91*pi*Math.cos(pi*u)/width)
   shape(lamps,gem,cream,a,b+.031,z+.072,.088,.088,.088)
  }
 }
 for(const s of sides){
  for(const x of [2.865,12.931]){
   block(posts,teal,x*s,.868,15.675,.167,2.126,.167)
   block(posts,berry,x*s,.281,15.675,.478,.78,.478)
   for(const y of [.13,.631])block(posts,cream,x*s,y,15.675,.504,.129,.504)
   light(x*s,2.196,15.675)
  }
 }
 const cloth=paint(banners,'park-bunting')
 const position=cloth.geometry.getAttribute('position')
 const rest=position.array.slice()
 root.add(paint(posts,'park-lanterns'),paint(lamps,'park-fair-lights',true),cloth)
 return (t:number)=>{
  for(let i=0;i<position.count;i++){
   const x=rest[i*3]!,y=rest[i*3+1]!
   const sway=.089*Math.sin(t*2.8+x*.742-y*1.91)
   position.setZ(i,rest[i*3+2]!+sway)
  }
  position.needsUpdate=true
 }
}

export function parkIsland(scene:T.Scene){
 const root=group(scene)
 root.name='park-island'
 const waves=shore(root),flags=strands(root)
 gardens(root)
 meadow(root)
 root.add(paving(),pier(),stall(true),stall(false))
 forestBelt(scene)
 return {timber:parkGrove(scene),tick(t:number){
  flags(t)
  waves.position.x=.32*Math.sin(.73*t)
  waves.position.z=.235*Math.cos(.574*t)
 }}
}
