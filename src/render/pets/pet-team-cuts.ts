import * as T from 'three'
import type {PetOutfit} from '../../world/pets/pet-clothes.ts'
import {petForms} from './pet-forms.ts'
import {clothShell,cord,hoop,lid,panel,panels,plain,rib,type Rows,type Shell,type Spot} from '../player-clothes/designer/surface.ts'
import {t1Mark} from '../player-clothes/designer/t1-mark.ts'
import {cut} from '../wardrobe/season-hat-base.ts'
import {measure} from '../wardrobe/season-profile.ts'
import {box,group,shape} from './toys.ts'

// The T1 kit cut for four paws. A pet is mostly seen from behind on a walk, so
// the mark is printed on the back as well as on the chest.
const turn=Math.PI/180,{smoothstep,lerp}=T.MathUtils
const pair=(draw:(s:number)=>void)=>[-1,1].forEach(draw)
const body=(p:T.Group)=>group(p,0,0,-.04)
function marks(p:T.Group,s:Shell,color:number,y:number,width:number,backY:number,backWidth:number){
 t1Mark(p,s,color,0,y,width,.012)
 const back=group(p);back.rotation.y=Math.PI;t1Mark(back,s,color,0,backY,backWidth,.012)
}
// Red raglan shoulders, both sides alike.
const shoulders=(p:T.Group,s:Shell,color:number)=>pair(k=>{
 const front=(u:number):Spot=>[k*lerp(72,42,u)*turn,lerp(.60,.85,u)],back=(u:number):Spot=>[k*lerp(108,138,u)*turn,lerp(.60,.85,u)]
 if(k>0)panel(p,s,color,front,back,8,7,.009);else panel(p,s,color,back,front,8,7,.009)
})
const shirt:Rows=[[.27,.475],[.30,.492],[.42,.488],[.58,.474],[.70,.460],[.78,.44],[.85,.37]]
function jersey(root:T.Group,o:PetOutfit){
 const p=body(root),s=clothShell(shirt,.86,.84),white=o.id==='pet_t1_white'
 if(white){
  // Hem to armpit: a black sweep, a sliver of white, then the red side.
  const rise=(y:number)=>smoothstep(y,.29,.66),a=(y:number)=>(48+22*rise(y))*turn,b=(y:number)=>a(y)+(12-6*rise(y))*turn,c=(y:number)=>b(y)+(7-4*rise(y))*turn,d=()=>112*turn
  panels(p,s,[y=>-a(y),a,b,c,d,y=>2*Math.PI-d(),y=>2*Math.PI-c(y),y=>2*Math.PI-b(y)],[o.color,o.accent,o.color,o.trim,o.color,o.trim,o.color,o.accent],14,8)
 }else{
  plain(p,s,o.color)
  pair(k=>{
   const line=(w:number)=>(u:number):Spot=>[k*(lerp(46,84,u)+w)*turn,lerp(.275,.53,u)]
   if(k>0)panel(p,s,o.trim,line(0),line(9),10,2,.009);else panel(p,s,o.trim,line(9),line(0),10,2,.009)
  })
 }
 shoulders(p,s,o.trim);lid(p,s,o.color);hoop(p,s,white?o.color:o.trim,.016,.285)
 marks(p,s,o.trim,.475,.34,.42,.48)
}
const jacket:Rows=[[.31,.465],[.34,.50],[.46,.497],[.62,.485],[.78,.458],[.87,.38]]
function track(root:T.Group,o:PetOutfit){
 const p=body(root),s=clothShell(jacket,.86,.84)
 plain(p,s,o.color);shoulders(p,s,o.trim)
 pair(k=>cord(p,s,o.accent,.012,[[k*42*turn,.845],[k*72*turn,.60],[k*108*turn,.60],[k*138*turn,.845]]))
 lid(p,s,o.color);rib(p,o.color,[[.27,.455],[.285,.49],[.33,.497],[.35,.47]],.86,40,.012)
 // Closed zip with a pull, and the mark beside it on the chest.
 panel(p,s,o.accent,u=>[-2.6*turn,lerp(.35,.85,u)],u=>[2.6*turn,lerp(.35,.85,u)],10,2,.008)
 for(let y=.37;y<.83;y+=.036){const at=s.at(0,y,.014);box(p,o.second,at.x,at.y,at.z,.03,.018,.014)}
 const pull=s.at(0,.66,.03);shape(p,new T.TorusGeometry(.024,.009,6,14),o.second,0,pull.y,pull.z)
 t1Mark(p,s,o.trim,.215,.50,.24,.012)
 const back=group(p);back.rotation.y=Math.PI;t1Mark(back,s,o.trim,0,.455,.46,.012)
}
// The cap keeps its own curve; the print follows it above the seams.
function cap(name:string,y:number,width:number,lift:number){
 return (p:T.Group,o:PetOutfit)=>{
  const f=cut(name),at=(a:number,h:number,up=0)=>{const {r}=measure(f,h);return new T.Vector3((r+up)*Math.sin(a),h,(r+up)*f.deep*Math.cos(a))}
  t1Mark(body(p),{at},name==='beanie'?o.accent:o.trim,0,y,width,lift)
 }
}
// Fur hides a cuff, so the arm is one plain red sleeve.
const sleeve=(p:T.Group,o:PetOutfit)=>{shape(p,petForms.sleeve,o.trim,0,-.092,0,1.24,.92,1.27)}
const jerseyCut={own:true,coat:jersey,sleeve,hat:cap('cap',.58,.56,.03)}
export const petTeamCuts={pet_t1_white:jerseyCut,pet_t1_black:jerseyCut,pet_t1_track:{own:true,coat:track,sleeve,hat:cap('beanie',.37,.40,.04)}}
