import * as T from 'three'

const tau=Math.PI*2
const {cos,sin,abs}=Math
const smooth=T.MathUtils.smoothstep

// Staggered constellations between faint transverse bands. The map wraps
// under the belly; the upper left corner is white for non-patterned details.
function markings(){
 const w=512,h=256,data=new Uint8Array(w*h*4)
 for(let i=0;i<w;i++){
  const u=i/w,cols=22*u+.064*cos(u*35)
  const lane=Math.floor(cols)
  for(let j=0;j<h;j++){
   const a=abs(j/h-.5)*tau
   const k=(i+j*w)*4
   const rows=a*3.04+.28*(lane%2)+.08*cos(u*21+a)
   const spot=Math.floor(rows)
   const dx=cols-lane-.48+.066*sin(spot*19+lane*2.3)
   const dy=rows-spot-.5+.042*cos(spot*7-lane)
   const d=dx*dx+dy*dy
   const width=.035+.011*cos(spot*4+lane*11)
   const dots=(1-smooth(d,width-.01,width+.01))*smooth(u,.013,.15)
   const band=1-smooth(abs(dx),.004,.029)
   const stripes=1-smooth(abs(dy+.45),.012,.041)
   const belly=smooth(a+.058*sin(36*u),1.83,2.04)
   const light=.8*dots+.136*band+.13*stripes+.085*sin(12*a+u*3)
   const side=smooth(a,.18,1.73)
   const wash=(c:number,b:number)=>Math.min(255,Math.max(0,(c+light*201)*(1-belly)+belly*b))
   data[k]=wash(31+20*side,255);data[k+1]=wash(74+57*side,244)
   data[k+2]=wash(112+40*side,218);data[k+3]=255
   if(i<9&&j<9)data.fill(255,k,k+4)
  }
 }
 const tex=new T.DataTexture(data,w,h)
 tex.colorSpace=T.SRGBColorSpace
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}

// x, center height, breadth, crown and ventral depth. The broad, blunt
// head transitions to three longitudinal ridges and a fine caudal peduncle.
const body=[
 [-2.65,-.067,.246,.074,.079],[-2.588,-.043,.392,.166,.146],
 [-2.46,-.014,.483,.26,.232],[-2.284,.012,.548,.334,.276],
 [-2.04,.014,.596,.402,.341],[-1.75,.005,.601,.47,.41],
 [-1.49,0,.583,.508,.459],[-1.17,0,.556,.53,.485],
 [-.86,.006,.507,.529,.472],[-.5,.01,.449,.506,.439],
 [-.081,.012,.397,.464,.388],[.33,.019,.342,.396,.326],
 [.68,.025,.261,.307,.242],[.98,.038,.198,.231,.182],
 [1.27,.061,.138,.172,.142],[1.58,.083,.095,.131,.108],
 [1.79,.098,.088,.115,.089],[1.965,.109,.062,.085,.071]
] as const

function surface(x:number,a:number){
 let i=1
 while(i<body.length-1&&body[i]![0]<x)i++
 const prev=body[i-1]!,next=body[i]!
 const u=(x-prev[0])/(next[0]-prev[0])
 const at=(j:number)=>prev[j]!+(next[j]!-prev[j]!)*u
 const c=cos(a),s=sin(a)
 const flat=.72+.28*smooth(x,-2.55,-1.29)
 const profile=(v:number)=>Math.sign(v)*Math.pow(abs(v),flat)
 const keel=1+.043*Math.pow(.5+.5*cos(17*a),4)*smooth(x,-1.92,-.98)*(1-smooth(abs(a),1.61,1.8))
 return [x,at(1)+profile(c)*at(c>0?3:4),profile(s)*at(2)*keel] as const
}

export function whaleShark(parent:T.Group){
 const points:number[]=[],uv:number[]=[],paint:number[]=[],indices:number[]=[],wings:number[]=[]
 const tint=new T.Color()
 function vertex(x:number,y:number,z:number,color=0xffffff,u=.008,v=.015,wing=0){
  const index=points.length/3
  points.push(x,y,z);uv.push(u,v);wings.push(wing)
  tint.setHex(color);paint.push(tint.r,tint.g,tint.b)
  return index
 }
 function loft(count:number,steps:number,add:(row:number,a:number)=>void){
  const first=points.length/3
  for(let i=0;i<count;i++){
   for(let j=0;j<steps;j++){
    add(i,j*tau/steps)
    if(i===0)continue
    const row=first+(i-1)*steps,l=row+j,r=row+(j+1)%steps
    indices.push(l,r,l+steps,l+steps,r,r+steps)
   }
  }
  const last=first+(count-1)*steps
  for(let j=1;j<steps-1;j++)indices.push(first,first+j+1,first+j,last,last+j,last+j+1)
 }
 loft(body.length,48,(i,angle)=>{
  const a=angle-Math.PI,x=body[i]![0]
  const p=surface(x,a)
  vertex(...p,0xffffff,.025+(x+2.65)*.205,.5+abs(a)/tau)
 })

 // The dorsal sails and the two unequal tail lobes are foils, each with
 // its own leading and trailing edge. Their distal tips trail the stroke.
 type Section=[number,number,number,number]
 function fin(rows:Section[]){
  const sign=Math.sign(rows[1]![0]-rows[0]![0])
  loft(rows.length,12,(i,a)=>{
   const [y,front,rear,r]=rows[i]!
   const x=(rear+front)/2+(rear-front)/2*cos(a)
   vertex(x,y,-sign*r*sin(a),0xb1becc,.42+.186*x,.57+.18*abs(y))
  })
 }
 fin([[.321,-.59,.26,.097],[.51,-.462,.171,.079],[.69,-.337,.083,.056],
  [.87,-.156,.06,.029],[.989,.001,.086,.014],[1.01,.059,.084,.007]])
 fin([[.14,.939,1.38,.053],[.276,1.026,1.28,.038],[.428,1.184,1.27,.019],[.459,1.251,1.275,.005]])
 fin([[-.047,1.092,1.459,.043],[-.11,1.164,1.377,.036],[-.247,1.319,1.38,.007]])
 fin([[.026,1.77,2.17,.075],[.161,1.812,2.164,.099],[.322,1.993,2.23,.072],
  [.505,2.14,2.363,.055],[.707,2.338,2.568,.037],[.917,2.587,2.709,.023],
  [.99,2.72,2.788,.01],[1.004,2.762,2.789,.005]])
 fin([[.156,1.796,2.165,.077],[.012,1.847,2.187,.071],[-.145,1.971,2.274,.057],
  [-.343,2.125,2.439,.041],[-.523,2.319,2.54,.028],[-.637,2.504,2.58,.012],
  [-.661,2.577,2.599,.004]])

 // Sweep a fine rim across the jaw or along a gill slit.
 function seam(path:T.Vector3[],r:number,color:number){
  const crossSection=abs(path[0]!.z-path[path.length-1]!.z)>.6
   ?new T.Vector3(0,1,0):new T.Vector3(1,0,0)
  const rings=path.map((p,i)=>{
   const tangent=path[Math.min(i+1,path.length-1)]!.clone().sub(path[Math.max(0,i-1)]!).normalize()
   const u=tangent.clone().cross(crossSection).normalize()
   const v=tangent.clone().cross(u)
   return {p,u,v}
  })
  loft(path.length,6,(i,a)=>{
   const {p,u,v}=rings[i]!
   const radius=i===0||i===path.length-1?r*.48:r
   const pos=p.clone().addScaledVector(u,radius*cos(a)).addScaledVector(v,radius*sin(a))
   vertex(pos.x,pos.y,pos.z,color)
  })
 }
 for(const s of [-1,1]){
  function wing(rows:Section[],base:number,fall:number){
   loft(rows.length,14,(i,a)=>{
    const [z,l,r,h]=rows[i]!,x=(l+r)/2+(r-l)/2*cos(a)
    const y=base+fall*z+s*h*sin(a)
    const lower=s*sin(a)<-.02
    vertex(x,y,s*z,lower?0xb0d8d7:0xdfe9f0,lower?.008:.493+x*.225,lower?.015:.314+z*.153,
     Math.max(0,z-rows[0]![0]))
   })
  }
  wing([[.407,-1.237,-.54,.076],[.547,-1.173,-.478,.101],[.761,-1.053,-.381,.078],
   [1.02,-.846,-.243,.052],[1.274,-.552,-.184,.031],[1.438,-.298,-.133,.017],
   [1.487,-.175,-.124,.006]],-.095,-.116)
  wing([[.177,.289,.823,.047],[.349,.389,.817,.053],[.593,.695,.925,.027],
   [.681,.845,.928,.009]],-.172,-.207)

  for(let g=0;g<5;g++){
   const slit:T.Vector3[]=[]
   for(let j=0;j<=8;j++){
    const a=1.03+.131*j
    const x=-1.733+.114*g-.042*sin(j*Math.PI/8)
    const p=new T.Vector3(...surface(x,a*s))
    slit.push(p.addScaledVector(new T.Vector3(0,cos(a),sin(a)*s),.007))
   }
   seam(slit,.016,0x112f4b)
  }
  // Small lateral eyes near the corners of the mouth.
  function eye(x:number,y:number,z:number,w:number,h:number,depth:number,c:number){
   loft(8,12,(i,a)=>{
    const b=(i/7-.5)*3.06
    vertex(x+w*sin(b),y+h*cos(a)*cos(b),s*z+depth*cos(b)*sin(a),c)
   })
  }
  eye(-2.301,.051,.531,.105,.093,.054,0x112f42)
  eye(-2.32,.056,.574,.072,.074,.026,0xe1bc6d)
  eye(-2.333,.061,.59,.053,.057,.019,0x10243c)
  eye(-2.349,.086,.607,.016,.016,.008,0xfffae4)
 }
 // Both lips follow the rounded corners of the snout. At a given height
 // find where the widening cross section first reaches this tooth line.
 function jaw(y:number,z:number){
  let lo=-2.65,hi=-2.23
  for(let i=0;i<13;i++){
   const x=(lo+hi)/2
   const center=surface(x,Math.PI/2)[1]
   const edge=surface(x,y>center?0:Math.PI)[1]
   const height=Math.min(1,abs((y-center)/(edge-center)))
   const a=Math.acos(Math.sign(y-center)*height**(1/(.72+.28*smooth(x,-2.55,-1.29))))
   if(surface(x,a)[2]<abs(z))lo=x
   else hi=x
  }
  return hi-.012
 }
 const lip:T.Vector3[]=[]
 for(let i=0;i<=28;i++){
  const u=i/14-1,f=abs(u)
  const y=-.095+.086*f*f,h=.057*(1-.85*f*f)
  const z=u*.519,x=jaw(y-h,z)
  const j=vertex(x,y-h,z,0x14233c)
  vertex(jaw(y+h,z),y+h,z,0x290f24)
  if(i)indices.push(j-2,j,j+1,j-2,j+1,j-1)
  lip.push(new T.Vector3(x,y-h,z))
 }
 seam(lip,.015,0xffedd3)

 const geo=new T.BufferGeometry()
 const pos=new T.Float32BufferAttribute(points,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos)
 geo.setAttribute('color',new T.Float32BufferAttribute(paint,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices)
 geo.boundingSphere=new T.Sphere(new T.Vector3(),3.26)
 const skin=new T.Mesh(geo,new T.MeshStandardMaterial({map:markings(),vertexColors:true,roughness:.59}))
 skin.name='whale-shark'
 skin.castShadow=skin.receiveShadow=true
 parent.add(skin)
 // Integrate headings at equal arc lengths. A traveling bend reaches
 // the caudal tips last, without stretching the snout or the spine.
 const n=80,step=5.6/n
 const sx=new Float32Array(n+1),sz=new Float32Array(n+1),heading=new Float32Array(n+1)
 function swim(t:number){
  const stroke=t*2.32+.15*sin(.731*t)
  sx[0]=-2.72
  for(let i=0;i<=n;i++){
   const x=i*step-2.72
   const angle=(.064*smooth(x,-2.02,.4)+.546*smooth(x,.18,2.53))*sin(stroke-1.44*x)
   heading[i]=angle
   if(i){
    const avg=(heading[i-1]!+angle)*.5
    sx[i]=sx[i-1]!+step*cos(avg);sz[i]=sz[i-1]!+step*sin(avg)
   }
  }
  const pitch=.126*sin(stroke-.78)+.063*sin(t*.813)
  for(let i=0;i<pos.count;i++){
   const x=points[3*i]!,y=points[3*i+1]!,z=points[3*i+2]!
   const u=(x+2.72)/step,k=Math.floor(u),f=u-k
   const a=heading[k]!*(1-f)+heading[k+1]!*f
   const flap=wings[i]!*pitch
   const side=z-Math.sign(z)*flap*pitch*.5
   pos.setXYZ(i,sx[k]!*(1-f)+sx[k+1]!*f-side*sin(a),y+flap,sz[k]!*(1-f)+sz[k+1]!*f+side*cos(a))
  }
  pos.needsUpdate=true
  geo.computeVertexNormals()
 }
 swim(0)
 return swim
}
