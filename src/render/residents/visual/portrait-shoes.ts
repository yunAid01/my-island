import type * as T from 'three'
import {sculpture,shoeFinish} from './resident-sculpture.ts'

type Shoe=ReturnType<typeof sculpture>
export function makePair(cut:(s:Shoe)=>void){
 let sample:T.Mesh|undefined
 return (parent:T.Group,name:string)=>{
  if(!sample){
   const s=sculpture(shoeFinish)
   cut(s);sample=s.mesh(parent,name);sample.removeFromParent()
  }
  const m=sample.clone();m.name=name;parent.add(m);return m
 }
}
function welt(s:Shoe,tread:number,edge:number){
 s.rings(tread,[[0,.094,.137,0,.043],[.011,.11,.159,0,.044],[.022,.111,.161,0,.044]],18,.8)
 s.rings(edge,[[.021,.111,.16,0,.044],[.032,.112,.162,0,.044],[.042,.109,.158,0,.043]],18,.8)
}
export const trainer=makePair(s=>{
 welt(s,0x30343d,0xf3eddb)
 s.rings(0x17191f,[[.041,.108,.158,0,.043],[.073,.106,.154,0,.042],[.098,.094,.132,0,.034],[.132,.083,.099,0,.015],[.147,.076,.085]],18,.78)
 s.rings(0x303544,[[.118,.088,.102,0,.023],[.139,.084,.096,0,.014],[.149,.081,.086,0,.001],[.146,.066,.066]],16,.8)
 s.rings(0x41495b,[[.044,.109,.074,0,.129],[.065,.107,.076,0,.127],[.082,.1,.07,0,.119],[.086,.079,.056,0,.121]],16,.8)
 for(let i=0;i<3;i++)s.bead(0xe2decf,0,.099+.015*i,.168-.022*i,.062,.007,.01)
 s.bead(0x47a86e,0,.121,-.085,.026,.035,.011)
})
export const flat=makePair(s=>{
 welt(s,0x795a39,0xffefd5)
 s.rings(0x237751,[[.041,.107,.157,0,.043],[.065,.105,.154,0,.042],[.087,.098,.136,0,.032],[.101,.082,.111,0,.017]],18,.78)
 s.rings(0xfff6df,[[.089,.082,.108,0,.017],[.125,.071,.082],[.149,.074,.078]],16,.8)
 s.rings(0x318862,[[.071,.098,.048,0,.064],[.103,.092,.04,0,.066],[.123,.066,.025,0,.064]],14,.8)
 s.bead(0xbf843a,0,.116,.098,.029,.019,.014)
 s.bead(0xffda77,0,.119,.11,.02,.013,.009)
})
export function sandal(s:Shoe,tone:number){
 welt(s,0x875739,0xdba968)
 s.rings(tone,[[.041,.101,.15,0,.046],[.07,.098,.145,0,.045],[.098,.086,.121,0,.024],[.142,.07,.079]],18,.81)
 for(let i=-1;i<=1;i++)s.bead(tone,i*.052,.061,.179-.013*Math.abs(i),.032,.022,.026)
 for(const [z,w,h] of [[.128,.107,.111],[.034,.093,.14]] as const){
  s.rings(0xc6a273,[[.04,w,.038,0,z],[.068,w+.002,.04,0,z]],16,.78)
  s.rings(0xfff7df,[[.049,w+.003,.038,0,z],[.077,w+.002,.04,0,z],[h-.012,w*.85,.036,0,z],[h,w*.55,.032,0,z]],16,.78)
 }
 s.bead(0x96692d,0,.127,.072,.027,.017,.007)
 s.bead(0xf1c172,0,.13,.078,.018,.011,.005)
}
