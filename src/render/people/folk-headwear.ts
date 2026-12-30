import * as T from 'three'
import {sculpture} from '../residents/visual/neighbor-model.ts'
import {sandForestHead} from '../land/sand-forest-folk.ts'
import {skin,type Spec} from './folk-spec.ts'
import {cloth,hairFinish,trim,tint} from './folk-materials.ts'

export function headwear(head:T.Group,body:T.Group,s:Spec){
 const h=sculpture(hairFinish),extra=sculpture(trim)
 const cap=(c:number,low=.07)=>{
  h.rings(tint(c,-.25),[[-.38,.64,.35,0,-.24],[low,.719,.454,0,-.163],[.36,.615,.437,0,-.114],[.51,.45,.312,0,-.088]],26,.83)
  h.rings(c,[[.284,.643,.52,0,-.02],[.367,.616,.503],[.506,.498,.416],[.584,.343,.324],[.62,.163,.155],[.632,.03,.026]],28,.87)
 }
 const ears=(k=1)=>{for(const x of [-1,1]){h.bead(skin,x*(.664+.09*(k-1)),-.066,0,.094*k,.121*k,.093);h.bead(0xf7b687,x*(.693+.1*(k-1)),-.065,.062,.052*k,.077*k,.033)}}
 let mark=''
 switch(s.face){
  case 'grit':{
   const c=0x2b2026
   cap(c);ears()
   // Two cloud-like puffs of hair over the ears, horns tilting outwards.
   for(const x of [-1,1]){
    h.bead(c,x*.66,-.12,-.08,.27,.3,.3)
    h.bead(tint(c,.06),x*.6,.12,-.02,.22,.22,.26)
    extra.rings(0xe8643a,[[.42,.1,.09,x*.38,.04],[.56,.075,.07,x*.47,.03],[.7,.04,.04,x*.58,.01],[.8,.005,.005,x*.66,0]],12)
   }
   for(const k of [-1,0,1])h.rings(c,[[.22,.1,.06,k*.26,.47],[.36,.17,.12,k*.24,.42],[.5,.1,.1,k*.2,.3]],14)
   mark='folk-horn'
   // A short devil tail curls out of the back of the trousers.
   const tail=sculpture(trim)
   tail.rings(0x34303a,[[.42,.035,.035,0,-.19],[.36,.03,.03,0,-.3],[.4,.028,.028,0,-.4],[.5,.025,.025,0,-.45]],8)
   tail.rings(0xe8643a,[[.48,.005,.005,0,-.43],[.53,.07,.03,0,-.46],[.62,.005,.005,0,-.47]],8)
   tail.mesh(body,'folk-tail')
   break
  }
  case 'siren':{
   const c=0x4c1d1e
   cap(c);ears()
   for(const x of [-1,1])h.rings(c,[[-1.0,.07,.12,x*.5,-.4],[-.9,.22,.24,x*.5,-.38],[-.6,.27,.28,x*.45,-.36],[-.05,.28,.36,x*.43,-.23],[.28,.19,.25,x*.4,-.15]],16)
   h.rings(tint(c,-.25),[[-1.0,.39,.15,0,-.33],[-.6,.54,.26,0,-.33],[-.3,.55,.27,0,-.32],[.0,.57,.27,0,-.3]],18,.8)
   for(const x of [-1,1])h.rings(c,[[.02,.08,.11,x*.62,.25],[.18,.1,.14,x*.59,.33],[.3,.25,.15,x*.42,.38],[.44,.29,.16,x*.27,.33],[.56,.2,.12,x*.2,.22]],16)
   break
  }
  case 'grin':{
   const c=0x231b1c
   cap(c,.12);ears()
   // Tall spikes rise above a striped headband.
   const spikes=sculpture(hairFinish)
   for(let i=0;i<9;i++){
    const a=(i/9-.5)*2.4,x=Math.sin(a)*.36,z=Math.cos(a)*.18-.05
    spikes.rings(i%2?c:tint(c,.12),[[.45,.13,.11,x,z],[.75,.06,.05,x*1.25,z*1.1],[.98+.06*(i%2),.004,.004,x*1.45,z*1.15]],8)
   }
   spikes.mesh(head,'folk-spikes')
   // A cloth band with vertical red stripes, as in the sketch.
   extra.rings(0xf2876a,[[.2,.69,.575],[.26,.695,.58],[.38,.68,.565],[.44,.665,.55]],32,.84)
   for(let i=0;i<16;i++){
    const a=i/16*Math.PI*2
    extra.bead(0xc8301f,Math.sin(a)*.7,.32,Math.cos(a)*.585,.05,.12,.03)
   }
   break
  }
  case 'worry':{
   ears()
   for(let i=0;i<5;i++)h.rings(0xe0452e,[[.52,.04,.04,(i-2)*.06,.02],[.68,.025,.025,(i-2)*.08,.03],[.76,.004,.004,(i-2)*.1,.04]],8)
   // A knitted scarf with one end hanging over the chest.
   const scarf=sculpture(cloth),o=0xf07d2e,o2=0xd85f22
   for(let i=0;i<3;i++)scarf.rings(i%2?o2:o,[[.86+i*.05,.27,.22],[.9+i*.05,.28,.225]],18,.8)
   scarf.rings(o,[[.42,.1,.04,.15,.29],[.6,.11,.045,.15,.28],[.86,.1,.05,.14,.24]],10)
   for(let i=0;i<4;i++)scarf.bead(o2,.1+i*.033,.4,.3,.012,.05,.012)
   scarf.mesh(body,'folk-scarf')
   break
  }
  case 'serene':{
   const c=0x7d9fd6
   cap(c);ears()
   h.rings(tint(c,-.25),[[-.8,.4,.15,0,-.33],[-.5,.54,.25,0,-.33],[.0,.57,.27,0,-.3]],18,.8)
   for(const x of [-1,1])h.rings(c,[[.02,.08,.11,x*.62,.25],[.18,.12,.14,x*.58,.33],[.32,.26,.15,x*.4,.38],[.46,.28,.15,x*.26,.32],[.57,.18,.1,x*.18,.2]],16)
   // A thick braid hangs over the right shoulder down to the waist.
   const braid=sculpture(hairFinish)
   for(let j=0;j<3;j++)braid.rings(j?c:tint(c,-.22),Array.from({length:18},(_,i)=>{
    const t=1-i/17,a=j*2.094+16*t,r=.084-.034*t
    return [-.056-t*.905,r,r,-.584+.053*Math.sin(a),.134+t*.213+.044*Math.cos(a)]
   }),8)
   braid.bead(0x27324a,-.58,-.954,.345,.094,.044,.09)
   braid.rings(c,[[-1.123,.015,.015,-.58,.37],[-1.061,.092,.086,-.58,.37],[-.954,.06,.06,-.58,.35]],12)
   braid.mesh(head,'folk-braid')
   break
  }
  case 'cheer':{
   const blue=0x3e5fb5,band=0x8fb0ee
   for(const x of [-1,1])for(let j=0;j<3;j++)h.bead(0xf3eee2,x*(.58+.05*j),-.2-j*.11,-.12+.06*j,.14,.12,.14)
   h.rings(blue,[[.16,.71,.585],[.3,.69,.56],[.5,.56,.46],[.66,.36,.3],[.74,.04,.04]],26,.88)
   h.rings(band,[[.08,.725,.6],[.14,.73,.605],[.2,.72,.6]],26,.88)
   for(let i=0;i<10;i++){const a=(i+.5)/10*Math.PI*2;h.bead(0xf4f6fb,Math.sin(a)*.69,.14,Math.cos(a)*.57,.13,.062,.075)}
   h.bead(0xf6f8ff,.32,.78,-.05,.11,.1,.11)
   // Ring earmuffs on a thin band.
   const muff=new T.Mesh(new T.TorusGeometry(.13,.06,10,20),new T.MeshStandardMaterial({color:0x4f77d6,roughness:.7}))
   const muffs=new T.Group();muffs.name='folk-earmuff'
   for(const x of [-1,1]){const m=muff.clone();m.position.set(x*.71,-.04,.1);m.rotation.y=x*.55;m.castShadow=true;muffs.add(m)}
   head.add(muffs)
   break
  }
  case 'growl':{
   // A shaggy fur hat that wraps the whole head, with a pale rim round the face.
   const fur=0x7b5a3e,pale=0xb8a48a
   // The hood stays behind the cheeks so the whole face shows inside the rim.
   h.rings(fur,[[-.66,.5,.36,0,-.3],[-.42,.76,.56,0,-.26],[0,.86,.64,0,-.25],[.34,.82,.62,0,-.22],[.6,.64,.52,0,-.16],[.78,.36,.32,0,-.12],[.85,.06,.06,0,-.1]],32,.9)
   for(let i=0;i<22;i++){
    const a=i/22*Math.PI*2,wide=i%2?1:.94
    h.bead(i%2?pale:tint(pale,.22),Math.sin(a)*.7*wide,Math.cos(a)*.6*wide+.02,.3-.1*Math.abs(Math.sin(a)),.135,.135,.13)
   }
   // Round ears on the hood, as on the sketch.
   for(const x of [-1,1]){h.bead(fur,x*.58,.72,-.14,.19,.19,.12);h.bead(pale,x*.58,.71,-.05,.12,.12,.07)}
   mark='folk-fur'
   const scarf=sculpture(cloth)
   scarf.rings(0x7fc6c0,[[.82,.3,.24],[.9,.31,.25],[1.0,.25,.21]],18,.8)
   scarf.rings(0x6ab3ad,[[.5,.11,.05,-.14,.3],[.86,.11,.05,-.13,.26]],10)
   scarf.mesh(body,'folk-scarf')
   break
  }
  default:mark=sandForestHead(s.face,{head,body,h,extra,cloth:()=>sculpture(cloth),strands:()=>sculpture(hairFinish),cap,ears});break
  case 'sage':{
   ears()
   // Headphones: a band over the crown and padded cups over the ears.
   const teal=new T.MeshStandardMaterial({color:0x4fb8c8,roughness:.55})
   const phones=new T.Group();phones.name='folk-headphones'
   const arc=new T.Mesh(new T.TorusGeometry(.72,.045,8,28,Math.PI),teal);arc.position.y=-.02;phones.add(arc)
   for(const x of [-1,1]){const cup=new T.Mesh(new T.CylinderGeometry(.16,.16,.12,18),teal);cup.rotation.z=Math.PI/2;cup.position.set(x*.71,-.04,0);cup.castShadow=true;phones.add(cup)}
   head.add(phones)
   // The long white beard flows from the chin down the robe.
   const beard=sculpture(hairFinish),white=0xf4f1ea
   beard.rings(white,[[-1.2,.015,.015,.05,.3],[-1.02,.09,.05,.07,.33],[-.8,.18,.08,-.02,.38],[-.55,.26,.12,.02,.42],[-.34,.32,.15,0,.42],[-.2,.29,.14,0,.45],[-.1,.12,.08,0,.5]],18)
   for(const x of [-1,1])beard.rings(white,[[-.24,.03,.03,x*.25,.5],[-.17,.1,.07,x*.18,.53],[-.1,.1,.07,x*.1,.555],[-.05,.03,.03,x*.05,.55]],10)
   beard.mesh(head,'folk-beard')
   break
  }
 }
 const hairMesh=h.mesh(head,'folk-hair')
 extra.mesh(head,'folk-trim')
 if(mark){
  const tag=new T.Group();tag.name=mark;head.add(tag)
 }
 return hairMesh
}
