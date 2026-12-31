import * as T from 'three'
import type {Neighbor} from '../../../world/residents/roster/neighbors.ts'
import {plush} from '../../people/idle-life.ts'
import {grainTile} from '../../parts/material-grain.ts'

export const hairFinish=new T.MeshStandardMaterial({name:'Brushed hair',vertexColors:true,roughness:.62})
hairFinish.customProgramCacheKey=()=>'resident-locks-v1'
hairFinish.onBeforeCompile=shader=>{
 shader.uniforms.islandGrain={value:grainTile()}
 const vary='varying vec3 nap;\n'
 shader.vertexShader='attribute float comb;\n'+vary+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  nap=vec3(position.x+.36*position.z+.08*sin(position.y*4.+position.x*3.),position.y+.26*position.z,comb);
 `)
 shader.fragmentShader='uniform sampler2D islandGrain;\n'+vary+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  float fibre=texture2D(islandGrain,nap.xy*vec2(1.5,.68)).b-.5;
  diffuseColor.rgb*=1.+nap.z*fibre*.78;
 `)
}
plush(hairFinish,'locks')

type Hair=Neighbor['hair']
const length:Record<Hair,number>={short:.414,bun:.442,pony:.456,braid:.49,bob:.606,curl:.814,long:.996,bangs:.934}
type Strips={positions:number[],colors:number[],indices:number[],uv:number[],comb:number[]}

// A continuous crown. The front stops above the eyes while the rear follows
// the skull, then drops into individual fluted tips around the nape.
export function combCrown({positions,colors,indices,uv,comb}:Strips,style:Hair,dye:number){
 const sides=64,rows=14,start=positions.length/3,c=new T.Color(dye)
 const {sin,cos,PI}=Math,blend=T.MathUtils.smoothstep
 const fall=length[style],curl=style==='curl',tie=style==='pony'||style==='bun'
 const curve=(x:number)=>Math.sign(x)*Math.abs(x)**.84
 for(let j=0;j<=rows;j++){
  const t=j/rows
  for(let i=0;i<sides;i++){
   const angle=i*2*PI/sides
   const rear=1-blend(cos(angle),-.19,.45)
   const layer=sin(angle*12+.61)+.37*cos(angle*7+fall)
   const end=fall+(.046+.016*layer)*sin(angle*4+fall*12)+layer*(curl?.069:.029)
   const theta=.024+t*(1.075+1.225*rear)
   const skirt=blend(t,.61,1)*rear
   const root=.021*(1-t)*(style==='bangs'?-1:1)
   const turn=angle+.144*(1-t)+(curl?.09*sin(12*t):tie?-.24*sin(t*PI):.055*sin(5*t))*rear
   const lock=cos(12*angle+.18*sin(2*angle))*.5+.5
   const groove=lock**3
   const wave=curl?.073*sin(15*t+angle*5)*skirt:0
   const r=(1+wave+.033*lock-.04*groove**3)*sin(theta)+skirt*(fall>.58?.245:.02)
   const upper=1-blend(t,.43,.8)
   const x=root+(.714+.054*upper)*curve(sin(turn))*r
   const y=.659*cos(theta)-skirt*(end-.439)
   const z=(.61+.039*upper)*curve(cos(turn))*r-.041*skirt
   const shade=(.82+.21*lock-.31*groove**4)*(1-.28*t)
   const shine=(.014+.019*lock)*Math.exp(-54*(y+.26*x*x+.033*layer-.353)**2)
   positions.push(x,y,z)
   colors.push(c.r*shade+shine,c.g*shade+.89*shine,c.b*shade+.77*shine)
   uv.push(.5+x/1.65,.5+y/2.2);comb.push(1)
   if(j){
    const a=start+(j-1)*sides+i,b=start+(j-1)*sides+(i+1)%sides
    indices.push(a,a+sides,b,b,a+sides,b+sides)
   }
  }
 }
 // Close the parting, then roll the lower edge under the visible locks.
 const rim=start+rows*sides
 for(let i=1;i<sides-1;i++)indices.push(start,start+i,start+i+1)
 for(let i=0;i<sides;i++){
  const k=(rim+i)*3
  positions.push(positions[k]!*.87,positions[k+1]!+.054,positions[k+2]!*.74)
  colors.push(c.r*.46,c.g*.46,c.b*.46);uv.push(.5,.5);comb.push(1)
  const a=rim+i,b=rim+(i+1)%sides
  indices.push(a,a+sides,b,b,a+sides,b+sides)
 }
 if(fall>.55){
  for(let i=0;i<sides;i++){
   const k=(rim+i)*3
   positions.push(positions[k]!*.68,Math.max(-.324,positions[k+1]!+.116),positions[k+2]!*.66)
   colors.push(c.r*.56,c.g*.56,c.b*.56);uv.push(.5,.5);comb.push(1)
   const a=rim+sides+i,b=rim+sides+(i+1)%sides
   indices.push(a,a+sides,b,b,a+sides,b+sides)
  }
 }
}
