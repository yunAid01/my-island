import {clubRooms} from '../club/room-colors.ts'
import * as T from 'three'
import {group,box,oval,shape,batch} from '../../toys.ts'
import {carve} from '../../carvings.ts'
import {cottageFloorMaterial} from './cottage-floor.ts'
import {cottageSize} from '../../../world/residents/home/cottage-plan.ts'

const palettes={
 kang:      {wall:0xdce9c9,cloth:0x237263,edge:0x174947,yarn:0x9ad2aa,sky:0x425988},
 'park-pup':{wall:0xffe8b7,cloth:0xd37c32,edge:0x893d31,yarn:0xfac65e,sky:0x6b6198},
 min:       {wall:0xffd9db,cloth:0xc73b67,edge:0x852650,yarn:0xff9ca0,sky:0x835888},
 hyoseon:   {wall:0xffd8e6,cloth:0xf2679b,edge:0x923d62,yarn:0xffa7c0,sky:0xb56299},
 hyerin:    {wall:0xe7f7bd,cloth:0x96cf48,edge:0x48744c,yarn:0xcdeb8a,sky:0x5b9ca2},...clubRooms
} as const
type Palette=typeof palettes[keyof typeof palettes]
const cream=0xfff2d0,wood=0x985232,oak=0xc47c4a,gold=0xffbf55
const halves=[-1,1],plane=new T.PlaneGeometry(1,1)
const rugs=new Map<Palette,T.MeshStandardMaterial>()

// A single soft floor contact along the three walls also works on devices
// with shadow maps disabled. Leave the open front edge unshaded.
const baseShade=(()=>{
 const n=128,data=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=4*(i+n*j),x=Math.min(i,n-1-i)*10/n,z=(n-1-j)*8/n
  data[k]=data[k+1]=data[k+2]=255
  data[k+3]=Math.min(156,135*(Math.exp(-4*x)+Math.exp(-4*z)))
 }
 const map=new T.DataTexture(data,n,n)
 map.magFilter=map.minFilter=T.LinearFilter
 map.needsUpdate=true
 return new T.MeshBasicMaterial({map,color:0x502417,transparent:true,depthWrite:false})
})()

// Weave the edging, contrasting threads and knots into a single mipmapped
// surface per home. No DOM canvas, overlapping decals, or per-visit textures.
function carpet(p:Palette){
 const cached=rugs.get(p)
 if(cached)return cached
 const w=384,h=264,data=new Uint8Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=(2*i+1-w)/(w-12),v=(2*j+1-h)/(h-12),x=Math.abs(u),y=Math.abs(v)
  const a=Math.atan2(v,u),r=Math.hypot(x,y)
  let edge:number,accent:boolean,light:boolean
  if(p===palettes.kang){
   // A forest road between two rows of chevrons.
   edge=Math.max(x,y,(x+y)/1.78)
   const curve=Math.abs(u-.235*Math.sin(v*4.75))
   accent=curve<.162||Math.abs((x*4%1)-.5)<.22&&Math.abs(y-.42+.59*Math.abs((x*4%1)-.5))<.065
   light=curve<.016&&Math.abs(v*8%1)<.54||Math.abs(curve-.159)<.016
  }else if(p===palettes['park-pup']){
   // A clipped tartan field with an open-book medallion.
   edge=Math.max(x,y,(x+y)/1.91)
   const page=x<.397&&Math.abs(v-.116*Math.sin(7*x))<.294
   accent=page||x*4%1<.31||y*3%1<.32
   light=page?x>.018&&Math.abs(v-.116*Math.sin(7*x))<.252:x*4%1<.052||y*3%1<.057
  }else if(p===palettes.min){
   edge=r+.043*(1-Math.cos(16*a))
   accent=Math.abs(r-.535)<.031||Math.abs(Math.sin(8*a))<.38&&r>.58
   light=x<.329&&v>-.201&&v<.278-1.91*Math.min(x,.35-x)&&Math.abs(v+.126)>.026
  }else if(p===palettes.hyoseon){
   edge=Math.hypot(x*x,y*y)**.5+.022*(1-Math.cos(12*a))
   const wave=Math.abs((v+.126*Math.cos(10*u)+1.15)*3%1-.5)
   accent=wave<.233
   light=wave<.05||Math.abs(r-.326-.083*Math.cos(5*a))<.02
  }else{
   edge=r+.073*(1-Math.cos(8*a))
   // Siru's four toe pads and a soft heart-shaped heel.
   const toe=Math.hypot(x-.136,v-.308)<.117||Math.hypot(x-.362,v-.132)<.115
   accent=r<.558||Math.sin(12*a)>.61
   light=toe||Math.hypot(x*.84,v+.167-.051*Math.cos(12*x))<.238
  }
  const knot=edge>.938&&edge<1&&(Math.floor(i/4)+Math.floor(j/4))%2===0
  if(edge>.938&&!knot)continue
  const thread=knot||edge>.776&&edge<.813?cream:edge>.893?p.edge:edge>.813?
   ((Math.floor(i/9)+Math.floor(j/9))%2?p.edge:p.yarn):light?cream:accent?p.yarn:p.cloth
  const shade=((i+j)%3===0?.94:1)*(j%4?.99:.94)
  const k=(j*w+i)*4
  data[k]=(thread>>16)*shade
  data[k+1]=((thread>>8)&255)*shade
  data[k+2]=(thread&255)*shade
  data[k+3]=255
 }
 const map=new T.DataTexture(data,w,h)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 const material=new T.MeshStandardMaterial({map,roughness:1,alphaTest:.44})
 rugs.set(p,material)
 return material
}

// The cutaway cap descends towards the entrance, leaving a clear line of sight.
const cut=new T.Shape()
cut.moveTo(-4,0);cut.lineTo(4,0);cut.lineTo(4,1.05);cut.lineTo(2.4,1.05)
cut.lineTo(-1.4,4.48);cut.lineTo(-4,4.48);cut.closePath()
const sideWall=new T.ExtrudeGeometry(cut,{depth:.16,bevelEnabled:false})
sideWall.translate(0,0,-.08)

const glowMap=(()=>{
 const size=64,data=new Uint8Array(size*size*4)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=(i+.5)*2/size-1,y=(j+.5)*2/size-1
  const strength=Math.max(0,Math.exp(-3.8*(x*x+y*y))-.025)
  data.set([255,220,160,Math.round(strength*255)],(j*size+i)*4)
 }
 const map=new T.DataTexture(data,size,size);map.colorSpace=T.SRGBColorSpace;map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 return map
})()
const glows=[.17,.55].map(opacity=>new T.MeshBasicMaterial({name:'cottage-lamp-bounce',map:glowMap,transparent:true,opacity,depthWrite:false}))
const bulbs=[.12,.58].map(emissiveIntensity=>new T.MeshStandardMaterial({name:'cottage-lamp-bulb',color:0xffd490,emissive:0xffaf49,emissiveIntensity,roughness:.56}))
export function cottageLighting(now=Date.now()){
 const hour=(new Date(now).getUTCHours()+9)%24,night=hour<6||hour>=19
 return {night,key:night?1.4:1.72,fill:night?.95:1.28,window:night?1.55:2.6}
}
function structure(scene:T.Scene,p:Palette,night:boolean){
 const shell=group(scene)
 shell.name='cottage-structure'
 shell.scale.set(cottageSize.width/10,1,cottageSize.depth/8)
 box(shell,0x6b4034,0,-.221,0,10.28,.292,8.2)
 box(shell,oak,0,-.143,4.09,10.24,.067,.064)
 // Keep the same level and footprint while replacing the repeated plank meshes.
 box(shell,oak,0,-.048,0,10,.088,8)
 const floor=new T.Mesh(plane,cottageFloorMaterial(night))
 floor.rotation.x=-Math.PI/2;floor.scale.set(10,8,1);floor.receiveShadow=true
 shell.add(floor)
 box(shell,p.wall,0,2.24,-4,10,4.48,.18)
 box(shell,wood,0,4.51,-4,10.24,.16,.26)
 for(let i=-9;i<=9;i++)box(shell,oak,i*.522,.462,-3.888,.51,.914,.09)
 for(const h of [.09,.944])box(shell,wood,0,h,-3.846,10,.119,.135)
 for(const side of halves){
  const x=side*5
  shape(shell,sideWall,p.wall,x,0,0).rotation.y=-Math.PI/2
  box(shell,wood,x,4.51,-2.7,.244,.16,2.7)
  box(shell,wood,x,2.795,.5,.244,.16,Math.hypot(3.8,3.43)+.043).rotation.x=Math.atan2(3.43,3.8)
  box(shell,wood,x,1.08,3.2,.244,.16,1.7)
  box(shell,wood,x,.552,3.956,.245,1.11,.145)
  for(let i=0;i<16;i++)box(shell,oak,4.889*side,.462,.5*(i-7.5),.096,.914,.487)
  for(const h of [.09,.944])box(shell,wood,4.841*side,h,0,.128,.119,8)
  box(shell,wood,4.888*side,2.236,-3.872,.167,4.471,.186)
  // Baked diffuse light on the wall (no extra per-pixel lights or shadows).
  const glow=new T.Mesh(plane,glows[night?1:0]!)
  glow.position.set(side*2,3.05,-3.823);glow.scale.set(2.26,2.07,1);glow.renderOrder=1
  shell.add(glow)
  // Brass wall brackets with pleated shades, framed by painted battens.
  for(const i of [1.45,2.54,3.64])box(shell,cream,i*side,2.68,-3.902,.029,3.44,.024)
  box(shell,cream,side*3.01,4.16,-3.882,3.91,.056,.039)
  box(shell,wood,side*2,2.85,-3.855,.152,.648,.102)
  box(shell,gold,side*2,2.712,-3.67,.066,.074,.43)
  box(shell,gold,side*2,2.931,-3.49,.057,.47,.063)
  oval(shell,0xffcc70,side*2,3.08,-3.49,.113,.149,.15).material=bulbs[night?1:0]!
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5
   const fold=group(shell,side*2,3.2,-3.49)
   fold.rotation.y=a
   box(fold,j%2?0xffd699:cream,0,0,.185,.166,.313,.029).rotation.x=-.351
  }
  carve('spark',shell,gold,side*2,2.497,-3.482,.069,.136,.033)
 }
 // A short bound runner marks the exit.
 box(shell,p.edge,0,.005,3.608,2.08,.01,.773)
 box(shell,p.cloth,0,.012,3.608,1.982,.008,.657)
 for(const s of halves){
  for(let k=0;k<3;k++)box(shell,cream,s*(.712+k*.077),.019,3.608,.033,.007,.644)
  box(shell,cream,s*.106,.019,3.64,.297,.007,.044).rotation.y=.611*s
 }
 batch(shell)
 shell.traverse(o=>{if(o instanceof T.Mesh&&o.material instanceof T.MeshBasicMaterial&&o.material.name==='cottage-lamp-bounce'){o.castShadow=false;o.receiveShadow=false;o.renderOrder=1}})
}

function windowView(scene:T.Scene,p:Palette,night:boolean){
 const frame=group(scene,0,0,-cottageSize.depth/2+.18)
 frame.name='cottage-window'
 box(frame,wood,0,2.606,0,2.701,2.735,.151)
 box(frame,night?p.sky:new T.Color(p.sky).lerp(new T.Color(0x9ed9e9),.68).getHex(),0,2.6,.084,2.464,2.48,.042)
 oval(frame,night?cream:0xffe0a1,.552,3.383,.119,.272,.272,.018)
 if(night)for(let j=0;j<14;j++){
  const x=-.924+(j*.691)%1.852,y=2.48+(j*.313)%1.19
  if(Math.hypot(x-.552,y-3.383)>.37)oval(frame,cream,x,y,.132,.031,.031,.012)
 }
 for(const s of halves){
  oval(frame,0xc6e7ff,s*.579,1.651,.147,.662,.466,.031)
  for(const i of [0,1]){
   const x=s*(.359+i*.46)
   carve('pin',frame,0x285471,x,2.038,.178,.223,.512-.162*i,.031)
   carve('pin',frame,0xe9f7ff,x,2.32-.117*i,.198,.135,.24-i*.041,.018)
  }
 }
 box(frame,cream,0,2.604,.239,2.433,.073,.075)
 box(frame,cream,0,2.604,.239,.078,2.51,.075)
 box(frame,oak,0,1.192,.214,3,.124,.516)
 box(frame,wood,0,4.047,.238,2.927,.073,.076)
 for(const s of halves){
  oval(frame,gold,s*1.452,4.047,.238,.084)
  for(let j=0;j<5;j++){
   const offset=.144*j
   const fold=j%2?p.edge:p.cloth
   const x=s*(.963+offset*.681)
   box(frame,fold,x,3.057,.329,.196,1.982,.117).rotation.z=s*(.287-offset*.415)
   box(frame,fold,s*(1.134+offset*.446),1.744,.329,.158,.811,.123).rotation.z=s*(-.228+offset*.476)
  }
  box(frame,gold,s*1.281,2.132,.397,.379,.147,.093)
  carve('spark',frame,cream,s*1.281,2.132,.456,.085,.101,.02)
 }
 batch(frame)
}

export function cottageShell(scene:T.Scene,id:string):void{
 const p=palettes[id as keyof typeof palettes]??palettes.kang,lighting=cottageLighting()
 scene.background=new T.Color(p.edge).multiplyScalar(lighting.night?.24:.35)
 structure(scene,p,lighting.night)
 windowView(scene,p,lighting.night)
 const shade=new T.Mesh(plane,baseShade)
 shade.rotation.x=-Math.PI/2
 shade.scale.set(cottageSize.width,cottageSize.depth,1)
 shade.position.y=.004
 shade.renderOrder=-3
 const rug=new T.Mesh(plane,carpet(p))
 rug.name='cottage-rug'
 rug.rotation.x=-Math.PI/2
 rug.scale.set(7.38,5.17,1)
 rug.position.set(0,.011,.333)
 rug.receiveShadow=true
 const sun=new T.DirectionalLight(0xffe8c8,lighting.key)
 sun.name='cottage-key'
 sun.position.set(3.6,8.1,5.3)
 const fill=new T.HemisphereLight(lighting.night?0xdde9ff:0xfff8eb,0xe6ae7d,lighting.fill)
 const winter=new T.PointLight(0xb4ddff,lighting.window,6.81)
 winter.position.set(0,2.962,-3.97)
 scene.add(rug,shade,sun,fill,winter)
}
