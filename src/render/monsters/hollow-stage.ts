import * as T from 'three'
import {ids,type Region} from '../../world/land/terrain.ts'

type P=[number,number,number]
const {sin,cos,PI}=Math
const palette={
 // Abyss, cliff, masonry, floor, inlay and mineral.
 lava:     [0x311f33,0x4c3448,0x865262,0xb97c71,0xffbd55,0xff6031],
 sky:      [0x7172b6,0x817fc0,0xadabdf,0xddd3ec,0xffdf82,0xf9ffff],
 ice:      [0x1a426b,0x345a8e,0x6d98c9,0x9bc8e6,0xd3ffff,0x59eef8],
 amazon:   [0x183a41,0x275453,0x698665,0xa4bb82,0xffdf71,0x84e98e],
 deep:     [0x102956,0x224c72,0x436f8e,0x73afb5,0x82fff7,0xff8d92],
 desert:   [0x683854,0x93514a,0xbf7c5a,0xe6b274,0xffef8e,0x56e2cd],
 squirrel: [0x452638,0x714335,0x9d6051,0xd19464,0xffdc8c,0xef6a48],
 moon:     [0x211c46,0x423872,0x6e66a1,0xa8a4da,0xffeda4,0xb3ffff]
} as const

// Build the cut stones, radial paving and local flora in one static draw.
// Each hand-cut face has its own normal, so the chips catch the side light.
export function hollowStage(scene:T.Scene,id:Region){
 if(id==='home')throw new RangeError('원정 섬에서만 입장할 수 있어요.')
 const [abyss,cliff,stone,sand,trim,ore]=palette[id]
 const variant=ids.indexOf(id)
 const pos:number[]=[],colors:number[]=[],tint=new T.Color()
 function tri(c:number,a:P,b:P,d:P,gain=1){
  pos.push(...a,...b,...d)
  tint.setHex(c).multiplyScalar(gain)
  for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b)
 }
 function quad(c:number,a:P,b:P,d:P,e:P,gain=1){
  tri(c,a,b,d,gain);tri(c,a,d,e,gain)
 }
 function cut(c:number,x:number,y:number,z:number,r:number,r2:number,h:number,n=6,dx=0,stretch=1){
  function p(i:number,top:boolean):P{
   const a=(i+.5)*2*PI/n,radius=top?r2:r
   return [x+radius*cos(a)+(top?dx:0),y+(top?h:0),z+radius*sin(a)*stretch]
  }
  for(let i=0;i<n;i++){
   const a=p(i,false),b=p(i+1,false),d=p(i+1,true),e=p(i,true)
   if(r)tri(c,a,e,b)
   if(r2){
    tri(c,b,e,d)
    tri(c,[x+dx,y+h,z],d,e)
   }
  }
 }
 function jewel(c:number,x:number,y:number,z:number,w:number,h:number,lean=0){
  const top:P=[x+lean,y+h,z],base:P=[x-lean,y-h,z]
  const right:P=[x+w,y,z],left:P=[x-w,y,z],mid:P=[x,y,z+w*.63]
  tri(c,top,left,mid,1.28);tri(c,top,mid,right)
  tri(c,base,mid,left,.91);tri(c,base,right,mid,.68)
 }

 // Sculpt a concave silhouette behind the arch and an uneven apron below it.
 const count=14+variant
 for(let i=0;i<count;i++){
  const t=(i/(count-1)-.5)*2.72
  const x=5.2*sin(t),z=-4.3*cos(t)
  const high=4.5+1.09*sin(i*2.43+variant)
  cut(cliff,x,-2,z,1.34,.83,high,5,.46*cos(i))
  cut(cliff,x,high-2,z,.83,.24,1.5+cos(i*3),5)
  cut(stone,x*.81,-1,z*.86,.78,.45,1.45+.39*cos(i*5),6)
  cut(abyss,x,-1.1,z,.69,1.1,-1.39,6)
 }
 cut(cliff,0,-1.19,0,3.24,3.96,.94,28,0,.74)
 cut(trim,0,-.39,0,3.93,4.03,.09,28,0,.74)
 cut(stone,0,-.3,0,4.03,4.11,.27,28,0,.74)
 cut(cliff,0,-.031,0,4.11,4.1,.012,28,0,.74)
 const polar=(r:number,a:number,y=0):P=>[r*cos(a),y,.74*r*sin(a)]
 for(let i=0;i<28;i++){
  const a=i*PI/14,b=(i+1)*PI/14
  const band=(c:number,r:number,R:number,gap=0,gain=1)=>{
   quad(c,polar(r,a+gap),polar(r,b-gap),polar(R,b-gap),polar(R,a+gap),gain)
  }
  tri(sand,[0,0,0],polar(2.81,b),polar(2.81,a),.93+.025*sin(i*7))
  band(trim,2.81,2.88)
  band(stone,2.88,3.37,.002,.88+.09*cos(i*.6))
  band(trim,3.37,3.42,.002)
  band(sand,3.42,4.1,.004,.71+.12*cos(i*5))
  const mid=(a+b)/2
  quad(i%4?trim:ore,polar(2.94,mid,.005),polar(3.12,mid+.065,.005),
   polar(3.3,mid,.005),polar(3.12,mid-.065,.005))
 }

 // The arch uses tapered voussoirs, a recessed gate, and a projecting key.
 for(let j=0;j<3;j++)cut(j===1?cliff:stone,0,.01+.124*j,-2.45,1.88-j*.24,1.86-j*.24,.125,8,0,.53)
 for(const s of [-1,1]){
  for(let i=0;i<3;i++)cut(i===1?stone:cliff,s*1.07,.32+i*.4,-2.53,.368,.341,.384,4,0,1.4)
  cut(trim,s*1.07,1.38,-2.53,.408,.443,.093,4)
  cut(ore,s*.81,.27,-2.57,.041,.044,1.28,5)
  for(let j=0;j<3;j++){
   const x=s*(2.2+.57*j),z=-1.99+.37*j,h=1.61-.37*j+.19*cos(variant+j)
   cut(cliff,x,-.08,z,.46,.339,h,7)
   cut(stone,x,h-.14,z,.39,.416,.16,7)
   cut(trim,x,h+.02,z,.352,.356,.063,7)

   switch(id){
    case 'lava':
     for(let k=-1;k<2;k++){
      cut(ore,x+k*.13,h+.09,z,.147,0,k?.39:.76,5,k*.17+.09)
      cut(trim,x+k*.123,h+.09,z+.094,.097,0,k?.24:.49,5,k*.095)
     }
     break
    case 'sky':
     for(let k=0;k<4;k++)jewel(ore,x+s*(.04+.104*k),h+.21+.145*k,z+.08*k,.152,.271+.04*k,s*.25)
     jewel(trim,x,h+.28,z+.32,.146,.23)
     break
    case 'ice':
     for(let k=-1;k<=1;k++){
      const H=k?.33:.86
      cut(ore,x+k*.19,h+.08,z,.146,.115,H,6,k*.21)
      cut(trim,x+k*.4,h+.08+H,z,.115,0,.236,6,k*.086)
     }
     break
    case 'amazon':
     for(let k=-2;k<=2;k++)jewel(k%2?0x469969:ore,x+k*.18,h+.31,z+.17*cos(k*4),.21,.34-.07*Math.abs(k),k*.21)
     for(let k=0;k<5;k++)jewel(k===4?trim:0xff826a,x+.064*sin(k*2),h+.68+.06*cos(k*2),z+.25+k*.025,.101,.129)
     break
    case 'deep':
     for(let k=-1;k<=1;k++){
      cut(ore,x,h+.08,z,.086,.068,.32,5,k*.316)
      cut(ore,x+k*.316,h+.4,z,.067,.041,k?.22:.49,5)
      jewel(trim,x+k*.316,h+(k?.68:.95),z,.061,.089)
     }
     break
    case 'desert':
     for(let k=0;k<3;k++)cut(k===1?trim:sand,x,h+.08+k*.12,z,.367-k*.08,.33-k*.08,.12,4)
     cut(ore,x,h+.44,z,.19,0,.54,4)
     break
    case 'squirrel':
     for(const k of [-1,1]){
      const y=h+(k>0?.56:.39),X=x+k*.167
      cut(trim,X,h+.079,z,.092,.067,y-h-.08)
      cut(ore,X,y,z,.28,.19,.127,9)
      cut(ore,X,y+.127,z,.19,0,.098,9)
      for(let a=-1;a<2;a++)jewel(0xffefca,X+a*.13,y+.062,z+.244-.05*Math.abs(a),.035,.046)
     }
     break
    case 'moon':
     for(let k=0;k<13;k++){
      const a=.85+k*.383
      jewel(k%4?ore:trim,x+.305*cos(a),h+.535+.344*sin(a),z,.112,.113)
     }
     jewel(trim,x+.09,h+.55,z,.083,.169)
     break
   }
  }
 }
 for(let i=0;i<11;i++){
  const a=PI*i/11,b=PI*(i+1)/11,front=i===5?-2.08:-2.19
  const v=(r:number,t:number,z:number):P=>[r*cos(t),1.52+r*sin(t),z]
  quad(i%2?stone:cliff,v(.822,a+.007,front),v(1.32,a+.007,front),
   v(1.32,b-.007,front),v(.822,b-.007,front))
  quad(cliff,v(1.32,a,front),v(1.32,a,-2.86),v(1.32,b,-2.86),v(1.32,b,front))
  quad(stone,v(.822,a,front),v(.822,b,front),v(.822,b,-2.86),v(.822,a,-2.86))
  quad(ore,v(.78,a,-2.47),v(.825,a,-2.47),v(.825,b,-2.47),v(.78,b,-2.47))
  tri(abyss,[0,1.52,-2.78],v(.92,a,-2.78),v(.92,b,-2.78))
 }
 quad(abyss,[-.92,.19,-2.78],[.92,.19,-2.78],[.92,1.52,-2.78],[-.92,1.52,-2.78])
 jewel(trim,0,2.58,-2.061,.178,.352)
 jewel(ore,0,2.58,-1.96,.09,.174)
 for(let i=0;i<8;i++){
  const a=i*PI/4
  jewel(trim,.463*sin(a),1.31+.465*cos(a),-2.604,.033,.072)
 }
 jewel(ore,0,1.31,-2.57,.208,.378)
 jewel(trim,0,1.31,-2.428,.098,.191)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.computeVertexNormals()
 const material=new T.MeshStandardMaterial({roughness:.89,vertexColors:true,side:T.DoubleSide})
 const stage=new T.Mesh(geometry,material)
 stage.name='hollow-stage'
 scene.background=new T.Color(abyss)
 scene.fog=new T.Fog(abyss,12.6,18)
 const sun=new T.DirectionalLight(0xfff0dd,2.14),rim=new T.DirectionalLight(ore,1.16)
 sun.position.set(3,6,5);rim.position.set(-3,2,-5)
 scene.add(stage,sun,rim,new T.HemisphereLight(0xe7f5ff,0xffd1bf,1.65))
 return ()=>{geometry.dispose();material.dispose()}
}
