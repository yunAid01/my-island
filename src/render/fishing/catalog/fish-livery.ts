import * as T from 'three'
import { lavaFish } from '../../../world/fishing/catalog/lava-fish.ts'
import { baitFish } from '../../../world/fishing/catalog/bait-fish.js';import { extraFish } from '../../../world/fishing/catalog/fish-expansion.js'
import { type Kind,shark,families,palettes,motifs } from './fish-palettes.ts'
export {type Kind,shark} from './fish-palettes.ts'
const extras=new Map([...extraFish,...lavaFish,...baitFish].map(f=>[f.name,f]))
export function livery(name:string,color:number){
 const extra=extras.get(name)
 const kind=(extra?.kind as Kind|undefined)??families.find(([pattern])=>pattern.test(name))?.[1]??'trout'
 const palette=extra?.physicalHabitat||shark(name)?undefined:palettes.find(([pattern])=>pattern.test(name))
 let code=17
 for(const ch of name)code=(Math.imul(code,131)+ch.charCodeAt(0))>>>0
 const base=new T.Color(color)
 if(palette)base.lerp(new T.Color(palette[1]),.82)
 const fin=extra?.fin!==undefined?new T.Color(extra.fin):shark(name)?base.clone().multiplyScalar(.74):new T.Color(palette?.[2]??(code%2?0xff776c:0xffb138))
 const pearl=new T.Color(extra?.pearl??palette?.[3]??0xfff6c8)
 const motif=extra?.motif??motifs.findIndex(pattern=>pattern.test(name))
 const variation=(code&65535)/65535
 // Explicit shape accents are only for appended species. Legacy artwork remains exact.
 const form=extra?.physicalHabitat?(/송사리/.test(name)?'medaka':kind==='catfish'?'whiskered':/돛새치/.test(name)?'sailfish':'family'):'legacy'
 const round=/디스커스|금붕어|잎|왕가오리|혹돔/.test(name)
 const slim=/송사리|빙어|정어리|칼|아로와나|미꾸리|가아|용어/.test(name)
 const depth=(shark(name)?.78:round?1.17:slim?.76:1)*(.91+.18*variation)*(extra?.variant===undefined?1:.89+extra.variant*.037)*(form==='medaka'?.74:form==='whiskered'?.91:form==='sailfish'?.82:1)
 const length=(shark(name)?1.10:slim?1.05:round?.95:1)*(.958+.084*(code>>>16)/65535)*(extra?.variant===undefined?1:1.10-extra.variant*.029)*(form==='medaka'?1.10:form==='whiskered'?1.04:form==='sailfish'?1.13:1)
 return {kind,base,fin,pearl,code,variation,depth,length,form,name,motif:motif<0?code%6:motif}
}
export type Livery=ReturnType<typeof livery>

const {cos,sin,abs,floor,PI}=Math
const frac=(t:number)=>t-floor(t)-.5
const ramp=(v:number,center:number,r:number)=>Math.min(1,Math.max(0,.5+(v-center)/r))
const bell=(t:number)=>Math.exp(-t*t)
// A bilateral flank chart in body-station coordinates. The markings follow the
// spine in motion, with no seam down the dorsal ridge or loose decals.
export function scales(p:Livery){
 const w=192,h=96,data=new Uint8Array(w*h*4),out=new T.Color()
 const shade=p.base.clone().multiplyScalar(.23),belly=new T.Color(0xffedd0),light=new T.Color(0xfffbde)
 const stride=5+(p.code%4),phase=p.variation*2*PI
 const wing=p.kind==='ray'||p.kind==='flat'
 const plated=!shark(p.name)&&['bream','carp','trout','guppy','gar'].includes(p.kind)
 const rows=p.kind==='carp'?7:9,columns=p.kind==='carp'?15:19
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=(i+.5)/w,y=(j+.5)/h
  let a=x*stride,b=y*3
  const v=wing?Math.abs(y-.5)*1.3+.28:y
  out.copy(p.base).lerp(shade,.56*ramp(v,.81,.41))
  if(!wing)out.lerp(belly,.84*(1-ramp(y,.265,.32)))
  const line=.51+.062*sin(phase+x*6)
  const mask=ramp(x,.23,.08)*(wing?1:ramp(y,.27,.18))
  const skew=sin(a*2+phase)*.42+cos(b*4)*.32
  if(shark(p.name)){
   if(p.name.includes('고래상어')){
    const dot=frac(x*20+.5*(floor(y*9)%2))**2+frac(y*9)**2
    out.lerp(light,.77*mask*(1-ramp(dot,.045,.022)))
   }
  }else switch(p.motif){
   case 0:{
    const u=abs(frac(a+y+phase)),q=abs(frac(b+.28*sin(6*a+phase)))
    const star=(u+q)*.45+u*q*6
    out.lerp(p.pearl,mask*(1-ramp(star,.21,.12)))
    break
   }
   case 1:{
    const r=abs(frac(a+y*.52+.08*skew))
    out.lerp(light,.8*mask*(1-ramp(r,.21,.06)))
    out.lerp(shade,.94*mask*(1-ramp(r,.145,.052)))
    break
   }
   case 2:{
    const u=frac(a+.35*cos(b*3+phase)),q=frac(b+.14*sin(a*4+phase))
    const r=u*u+q*q
    out.lerp(p.pearl,.95*mask*(1-ramp(r,.078,.023)))
    out.lerp(shade,.9*mask*(1-ramp(r,.033,.017)))
    break
   }
   case 3:{
    const d=sin(a*3.71+phase+skew)+cos(8*y+4*x)+.57*sin(13*y-19*x)
    out.lerp(light,.93*mask*ramp(d,.14,.19)).lerp(p.fin,mask*ramp(-d,.81,.22))
    break
   }
   case 4:{
    const arc=frac(a*1.68+.5*(floor(b*1.67)%2)),rise=frac(b*1.67-1.3*arc*arc)
    out.lerp(p.pearl,mask*.67*(1-ramp(abs(rise+.28),.082,.1)))
    break
   }
   default:{
    const d=Math.abs(y-line-.028*skew)
    out.lerp(p.pearl,mask*.96*(1-ramp(d,.11,.035)))
    out.lerp(shade,mask*.86*(1-ramp(d,.059,.04)))
   }
  }
  // Stagger the rows and put a fine highlight just inside each overlapping
  // scale. Leave the snout, smooth-skinned species and tapering tail bare.
  if(plated&&x>.245&&x<.93){
   const band=y*rows+.2*sin(5*x+phase),arc=frac(band)
   const edge=frac(x*columns+floor(band)*.5+1.6*arc*arc)
   const amount=mask*ramp(x,.29,.09)*(1-ramp(x,.85,.15))*(1-ramp(y,.89,.18))
   out.multiplyScalar(1-.21*amount*(1-ramp(abs(edge-.066),.064,.092)))
   out.lerp(light,.22*amount*(1-ramp(abs(edge+.056),.052,.081)))
  }
  const spark=frac(a*2.56+phase)**2*2+frac(b*2.52+a*.24)**2
  if(!shark(p.name)&&spark<.022&&v>.46&&x>.245)out.lerp(light,.29)
  const n=(j*w+i)*4
  out.convertLinearToSRGB()
  data[n]=out.r*255;data[n+1]=out.g*255;data[n+2]=out.b*255;data[n+3]=255
 }
 const texture=new T.DataTexture(data,w,h)
 texture.colorSpace=T.SRGBColorSpace
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter
 texture.generateMipmaps=true;texture.needsUpdate=true
 return texture
}
// Tangent-space relief on the same flank chart as scales(): the gill cover
// rim, a pored lateral line and raised overlapping scale rows. The height
// field follows the colour layout so highlights sit on the painted edges.
export function relief(p:Livery){
 const w=256,h=128,height=new Float32Array(w*h),data=new Uint8Array(w*h*4)
 const wing=p.kind==='ray'||p.kind==='flat'
 const plated=!shark(p.name)&&['bream','carp','trout','guppy','gar'].includes(p.kind)
 const smooth=shark(p.name)||p.kind==='eel'||p.kind==='catfish'||p.kind==='puffer'||p.kind==='angler'
 const rows=p.kind==='carp'?7:9,columns=p.kind==='carp'?15:19
 const phase=p.variation*2*PI
 const gill=p.kind==='horse'?.31:p.kind==='eel'?.16:.225
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=(i+.5)/w,y=(j+.5)/h
  let z=0
  if(!wing){
   // Operculum: a crescent lip that overhangs the flank just behind it.
   const bow=gill+.035*Math.cos((y-.5)*PI*2.1)
   const d=x-bow
   if(Math.abs(y-.5)<.43)z+=d<0?.55*bell((d+.012)/.02):-.38*bell(d/.014)
   // Lateral line with a pore every few scales.
   const line=.62+.018*sin(phase+x*6)
   const along=ramp(x,gill+.04,.05)*(1-ramp(x,.9,.08))
   const groove=bell((y-line)/.009)
   const pore=.5+.5*cos(x*columns*2*PI)
   z-=along*groove*(.25+.35*pore*pore)
  }
  if(plated&&x>.245&&x<.93){
   const band=y*rows+.2*sin(5*x+phase),arc=frac(band)
   const edge=frac(x*columns+floor(band)*.5+1.6*arc*arc)+.5
   const amount=ramp(x,.29,.09)*(1-ramp(x,.85,.15))*(1-ramp(y,.89,.18))*ramp(y,.12,.12)
   // Each scale rises toward its free trailing rim, then drops onto the next.
   z+=amount*.42*(edge**1.6-bell((edge-1)/.05)*.6)
  }else if(smooth||wing){
   // Fine dermal pebbling instead of scales on mucous and skin-covered species.
   const n=sin(x*157+sin(y*71)*2+phase)*sin(y*113+sin(x*53)*2)
   z+=.06*n*ramp(x,.12,.1)
   if(wing){
    // Radial cartilage ridges spreading out from the disc's centre.
    const r=Math.abs(y-.5)
    z+=.09*Math.max(0,cos(Math.atan2(r,x-.18)*26))*ramp(r,.12,.08)*(1-ramp(x,.92,.1))
   }
  }
  height[j*w+i]=z
 }
 const strength=wing?2.2:3.1
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const at=(a:number,b:number)=>height[Math.min(h-1,Math.max(0,b))*w+((a+w)%w)]!
  const dx=(at(i+1,j)-at(i-1,j))*strength,dy=(at(i,j+1)-at(i,j-1))*strength
  const l=Math.hypot(dx,dy,1),n=(j*w+i)*4
  data[n]=(.5-.5*dx/l)*255;data[n+1]=(.5-.5*dy/l)*255;data[n+2]=(.5+.5/l)*255;data[n+3]=255
 }
 const texture=new T.DataTexture(data,w,h)
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter
 texture.generateMipmaps=true;texture.needsUpdate=true
 return texture
}
