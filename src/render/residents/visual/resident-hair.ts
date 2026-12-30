import * as T from 'three'
import {roundPosterior} from '../../people/posterior-head.ts'
import type {Neighbor} from '../../../world/residents/roster/neighbors.ts'
import {sculpture,skin,tint} from './resident-sculpture.ts'
import {isleCuts} from '../../../world/wardrobe/hair.ts'
import {isleHair} from './isle-hair.ts'
import {hairFinish} from './combed-crown.ts'

export function hairPart(head:T.Group,spec:Pick<Neighbor,'hairColor'|'prop'|'top'>&{hair:Neighbor['hair']|keyof typeof isleCuts}){
 const {hairColor:c}=spec,cut=spec.hair,hair=cut in isleCuts?isleCuts[cut as keyof typeof isleCuts]:cut as Neighbor['hair']
 const h=sculpture(hairFinish),shine=tint(c,.045),deep=tint(c,-.25)
 const short=hair==='short',wave=hair==='curl'
 const loose=wave||hair==='long'||hair==='bob'||hair==='bangs'
 h.crown(hair,c)
 // The lining closes the underside visible from below during a nod or a jump.
 h.rings(deep,[[-.498,.396,.175,0,-.265],[-.345,.619,.297,0,-.226],[.04,.699,.43,0,-.151],
  [.295,.658,.411,0,-.13],[.411,.581,.352,0,-.09],[.541,.422,.299,0,-.048],[.605,.196,.174]],24,.84)
 if(wave||hair==='long'||hair==='bangs')h.rings(deep,[[-.733,.45,.167,0,-.373],[-.51,.593,.22,0,-.381],
  [-.21,.59,.252,0,-.346],[.08,.556,.261,0,-.318]],18,.8)
 for(const s of [-1,1]){
  h.bead(skin,s*.664,-.066,0,.094,.121,.093)
  h.bead(0xf7b687,s*.693,-.065,.062,.052,.077,.033)
  if(loose){
   const end=hair==='long'||hair==='bangs'?-1.013:wave?-.76:-.53
   h.rings(c,[[end,.032,.053,s*.536,-.37],[end+.121,.158,.197,s*.532,-.365],
    [end+.284,.246,.239,s*(wave?.46:.445),-.375],[-.041,.28,.362,s*.425,-.235],[.282,.19,.247,s*.405,-.154]],16)
  }
  if(wave){
   for(let i=0;i<2;i++){
    const w=.57+i*.111,z=.245-i*.27
    h.rings(i?deep:c,[[-.88,.012,.021,s*(w-.14),z-.44],[-.82,.109,.103,s*w,z-.395],
     [-.68,.14,.121,s*(w+.033),z-.369],[-.52,.108,.126,s*(w-.026),z-.281],
     [-.39,.146,.122,s*(w+.047),z-.135],[-.218,.1,.115,s*(w-.014),z+.04],
     [.046,.122,.115,s*w,z+.01],[.28,.093,.091,s*(w-.093),z+.036]],14)
   }
  }
  // Sweep the temple hair from the crown to the ear. The swim cap covers the parting.
  if(spec.prop==='swim'){
   h.rings(c,[[-.046,.043,.052,s*.64,.172],[.142,.069,.152,s*.618,.126],[.196,.041,.102,s*.615,.118]])
   continue
  }
  h.rings(c,[[-.028,.044,.057,s*.645,.18],[.115,.091,.206,s*.624,.137],
   [.246,.127,.237,s*.573,.118],[.368,.094,.207,s*.495,.113]],14)
  if(wave)h.bead(c,s*.651,-.098,.163,.091,.237,.145)
  if(hair==='bun'){
   h.rings(c,[[-.159,.009,.017,s*.665,.186],[-.074,.035,.051,s*.674,.204],[.077,.072,.123,s*.648,.231],
    [.184,.088,.155,s*.601,.291],[.271,.087,.137,s*.541,.326],[.372,.095,.09,s*.485,.285]],14)
   h.rings(c,[[.16,.039,.042,s*.561,.405],[.22,.096,.101,s*.498,.403],[.308,.172,.114,s*.354,.435],
    [.39,.19,.113,s*.286,.401],[.486,.131,.097,s*.251,.344],[.557,.067,.047,s*.179,.264]],16)
  }else if(hair!=='bangs'&&!wave){
   const offset=short?.13:0
   h.rings(c,[[short?-.088:-.246,.012,.015,s*.601,.266],[.017,.077,.111,s*.628,.252],
    [.164,.101,.136,s*.594,.33],[.247,.2,.158,s*.49,.36],
    [.303,.26,.15,s*.344+s*offset*.4,.407],[.397,.301,.173,s*.273+offset,.337],
    [.522,.263,.143,s*.256+offset*.44,.252],[.602,.128,.082,s*.198,.149]],16)
   h.rings(shine,[[.24,.012,.011,s*.572,.47],[.326,.026,.016,s*.437,.541],
    [.393,.038,.014,s*.333,.5],[.47,.008,.011,s*.228,.43]],8)
  }else h.bead(c,s*.59,.137,.291,.114,.296,.135)
 }
 if(hair==='bangs'||wave){
  for(const k of [-1,0,1]){
   const x=k*.328,z=k?.392:.483
   h.rings(c,[[.196,.091,.06,x,z+.031],[.211,.163,.127,x,z+.018],
    [.293,.203,.14,x,z],[.416,.182,.149,x*.89,z-.078],[.54,.109,.112,x*.78,z-.174]],16,.77)
  }
 }
 if(hair==='bun'){
  // The topknot winds in overlapping coils above a gathered green band.
  for(let j=0;j<5;j++)h.rings(j%2?deep:c,Array.from({length:10},(_,i)=>{
   const t=i/9,a=j*1.257+1.94*t,k=Math.sin(t*Math.PI)**.68,r=.067+.075*k
   return [.535+.385*t,.062+.073*k,.063+.066*k,.042+r*Math.sin(a),-.215+r*Math.cos(a)]
  }),12)
  h.rings(0x31825c,[[.523,.189,.17,.043,-.212],[.581,.255,.22,.044,-.21],[.637,.241,.212,.043,-.21]],20)
  h.rings(0x79b678,[[.591,.256,.224,.043,-.21],[.61,.254,.221,.043,-.21]],20)
 }
 if(hair==='pony'){
  h.rings(c,[[-.81,.024,.055,.92,-.29],[-.68,.147,.189,.808,-.334],[-.49,.214,.205,.806,-.326],
   [-.255,.202,.209,.876,-.317],[.034,.207,.204,.839,-.251],[.26,.184,.179,.724,-.244],[.319,.097,.098,.59,-.25]],15)
  h.bead(0xe96d68,.659,.263,-.227,.109,.145,.146)
 }
 if(hair==='braid'){
  for(const s of [-1,1]){
   for(let j=0;j<3;j++)h.rings(j===2?deep:c,Array.from({length:17},(_,i)=>{
    const t=1-i/16,a=2.095*j+t*16.5,r=.096-.039*t
    return [.102-.988*t,r,r,s*(.604+.127*t+.057*Math.sin(a)),-.087+.32*t+.053*Math.cos(a)]
   }),8)
   h.bead(spec.top,s*.712,-.859,.243,.095,.059,.082)
   h.bead(c,s*.742,-.954,.252,.083,.111,.082)
  }
 }
 isleHair(h,cut,c,spec.top)
 const mesh=h.mesh(head,'neighbor-hair');roundPosterior(mesh.geometry)
 // Only the hanging ends bend. Preserve the hairline, ears and hat sockets.
 if(loose||hair==='pony'||hair==='braid'){
  const geo=mesh.geometry,pos=geo.getAttribute('position')
  const offset=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i++){
   const y=pos.getY(i),x=pos.getX(i)
   const free=T.MathUtils.smoothstep(-y,.23,.96)
   offset[3*i]=free*(hair==='pony'?.21:.123)
   offset[3*i+1]=free*.023*Math.sign(x)
   offset[3*i+2]=free*.049*Math.sign(x)
  }
  geo.morphTargetsRelative=true
  geo.morphAttributes.position=[new T.BufferAttribute(offset,3)]
  mesh.updateMorphTargets()
 }
 return mesh
}
