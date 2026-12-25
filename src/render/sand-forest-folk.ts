import * as T from 'three'
import type {sculpture} from './neighbor-model.ts'
import type {FolkFace} from './island-folk-faces.ts'

// Hair, hats and hand props of the desert and Amazon villagers from the
// owner's second sketch sheet (references/characters/desert-amazon-residents-sketch.webp).
// Head space matches island-folk.ts: skull radius about 0.68 x 0.56.
type Clay=ReturnType<typeof sculpture>
type Kit={head:T.Group,body:T.Group,h:Clay,extra:Clay,cloth:()=>Clay,strands:()=>Clay,
 cap:(c:number,low?:number)=>void,ears:(size?:number)=>void}
// Lighter and darker without going grey, so dyed cloth and leaves stay vivid.
function tint(c:number,l:number){
 const hsl={h:0,s:0,l:0},paint=new T.Color(c);paint.getHSL(hsl)
 return paint.setHSL(hsl.h,hsl.s,T.MathUtils.clamp(hsl.l*(1+l),0,1)).getHex()
}
// Rounds a coarse profile, so big hoods and caps have no corners.
type Row=[number,number,number,number?,number?]
function soft(rows:Row[]):Row[]{
 const at=(i:number)=>{const r=rows[Math.max(0,Math.min(rows.length-1,i))]!;return [r[0],r[1],r[2],r[3]??0,r[4]??0]}
 return rows.flatMap((_,i)=>{
  if(i===rows.length-1)return [at(i) as Row]
  const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)]
  return [0,1/3,2/3].map(u=>b!.map((v,k)=>Math.max(k===1||k===2?.004:-9,.5*(2*v+(c![k]!-a![k]!)*u+(2*a![k]!-5*v+4*c![k]!-d![k]!)*u*u+(3*v-a![k]!-3*c![k]!+d![k]!)*u*u*u))) as Row)
 })
}
const orange=0xf0953f,honey=0xf2b632,leafy=0x3f9a57,pine=0x1f6b40,bark=0x7a5538

export function sandForestHead(face:FolkFace,{head,body,h,extra,cloth,strands,cap,ears}:Kit){
 switch(face){
  case 'drowsy':{
   ears()
   // A soft wound cap whose brim ripples, with one round jewel in front.
   h.rings(tint(orange,-.16),[[.2,.68,.55],[.27,.74,.61],[.34,.75,.62]],30,.88)
   h.rings(orange,soft([[.3,.76,.63,0,.01],[.42,.83,.68,0,0],[.56,.8,.65,0,-.02],[.7,.62,.52,.02,-.03],[.8,.36,.3,.04,-.03],[.84,.06,.05,.05,-.03]]),32,.94)
   for(let i=0;i<13;i++){
    const a=i/13*Math.PI*2
    h.bead(i%2?orange:tint(orange,.12),Math.sin(a)*.74,.4+.05*Math.sin(i*2.3),Math.cos(a)*.6,.2,.13,.16)
   }
   extra.bead(0xffe9b8,0,.45,.735,.13,.13,.05);extra.bead(0x43a7a0,0,.45,.772,.088,.088,.045)
   // Long drops that hang clear of the cheeks.
   for(const x of [-1,1]){
    extra.bead(0xf6d36b,x*.73,-.17,.03,.05,.05,.05)
    extra.rings(0xf6d36b,[[-.62,.02,.02,x*.75,.03],[-.56,.075,.06,x*.75,.03],[-.42,.055,.045,x*.745,.03],[-.2,.018,.018,x*.735,.03]],12)
   }
   return 'folk-turban'
  }
  case 'hooray':{
   ears(1.75)
   h.rings(0x6b4630,soft([[.3,.69,.57],[.46,.66,.54],[.62,.52,.43],[.73,.3,.25],[.77,.02,.02]]),32,.8)
   // A broad cloth band and a big round disc over the brow.
   extra.rings(0xfff1d2,[[.19,.688,.57],[.23,.7,.582],[.4,.665,.55],[.44,.65,.535]],30,.84)
   extra.rings(orange,[[.29,.702,.584],[.34,.692,.575]],30,.84)
   extra.bead(tint(orange,-.2),0,.34,.565,.205,.205,.05)
   extra.bead(0xffd873,0,.34,.595,.17,.17,.05)
   return 'folk-disc'
  }
  case 'sparkle':{
   ears()
   const fringe=0x7a4632
   for(let i=-2;i<=2;i++)h.rings(tint(fringe,i%2?.08:0),[[.17+.02*Math.abs(i),.02,.03,i*.105,.585],[.27,.075,.06,i*.1,.575],[.4,.09,.09,i*.09,.525],[.47,.06,.07,i*.09,.47]],10)
   // The veil wraps crown and nape; one long tail falls over her shoulder.
   h.rings(orange,soft([[-.74,.46,.2,0,-.3],[-.5,.66,.36,0,-.27],[-.1,.75,.47,0,-.2],[.24,.76,.52,0,-.13],[.36,.72,.585,0,-.03],[.5,.6,.5,0,-.02],[.63,.38,.33,0,-.02],[.7,.05,.05,0,-.02]]),32,.94)
   for(const x of [-1,1])h.rings(tint(orange,.07),[[-.62,.1,.12,x*.6,.02],[-.4,.12,.16,x*.67,.06],[-.05,.09,.17,x*.71,.12],[.2,.1,.16,x*.67,.2],[.4,.13,.13,x*.5,.33]],14)
   const tail=cloth()
   tail.rings(orange,[[-1.12,.015,.015,.67,.16],[-1.02,.09,.06,.66,.16],[-.78,.13,.08,.63,.14],[-.45,.15,.12,.62,.08]],14)
   tail.mesh(head,'folk-veil-tail')
   const pin=cloth()
   pin.bead(0x2b2529,.17,.86,.17,.075,.05,.04);pin.bead(0xf6d36b,.17,.87,.2,.025,.02,.02)
   pin.mesh(body,'folk-brooch')
   return 'folk-veil'
  }
  case 'reader':{
   // One hooded cloak from crown to hem. The rim stops short of the cheeks.
   h.rings(honey,soft([[-.8,.5,.34,0,-.12],[-.66,.74,.48,0,-.18],[-.36,.86,.6,0,-.23],[0,.88,.64,0,-.23],[.36,.83,.62,0,-.21],[.62,.64,.53,0,-.16],[.8,.34,.3,0,-.12],[.86,.03,.03,0,-.1]]),34,.95)
   for(let i=0;i<26;i++){
    const a=i/26*Math.PI*2
    h.bead(i%2?honey:tint(honey,.1),Math.sin(a)*.74,Math.cos(a)*.62+.03,.3-.1*Math.abs(Math.sin(a)),.12,.115,.13)
   }
   const lock=strands()
   for(const x of [-.13,.03,.18])lock.rings(0xe9e2d4,[[.3,.02,.03,x,.55],[.37,.085,.05,x,.535],[.5,.09,.07,x,.44]],12)
   lock.mesh(head,'folk-fringe')
   return 'folk-hood'
  }
  case 'wistful':{
   const c=0x5b3d2c
   cap(c);ears()
   // A long side sweep parted over one eye.
   for(const [x,w,y] of [[-.42,.24,.2],[-.16,.25,.27],[.12,.23,.33],[.38,.22,.24]] as const)
    h.rings(tint(c,x>0?.06:0),[[y-.07,.03,.04,x-.1,.53],[y+.03,w*.62,.09,x-.03,.5],[y+.17,w,.13,x+.06,.4],[y+.3,w*.8,.13,x+.13,.24]],14)
   for(const x of [-1,1])h.rings(c,[[-.1,.03,.07,x*.665,.05],[.06,.09,.14,x*.65,.08],[.26,.13,.2,x*.58,.1]],12)
   return 'folk-sweep'
  }
  case 'whistle':{
   const c=0x4b372c
   ears()
   // A mushroom of hair with a crown of big leaves laid around it.
   h.rings(tint(c,-.2),[[.1,.72,.58,0,-.05],[.2,.84,.68,0,-.03]],30,.9)
   h.rings(c,soft([[.18,.85,.69,0,-.02],[.34,.88,.71,0,-.02],[.56,.74,.6,0,-.02],[.74,.47,.39,0,-.02],[.82,.04,.04,0,-.02]]),32,.95)
   for(let i=0;i<9;i++)h.bead(c,(i-4)*.155,.16-.02*(i%2),.61-.02*Math.abs(i-4),.095,.07,.08)
   const wreath=strands()
   for(let i=0;i<11;i++){
    const a=(i/11)*Math.PI*2,x=Math.sin(a),z=Math.cos(a),c2=i%2?leafy:tint(leafy,.14)
    wreath.rings(c2,[[.19,.015,.015,x*.89,z*.74],[.28,.12,.05,x*.9,z*.75],[.41,.155,.06,x*.87,z*.72],[.55,.11,.05,x*.78,z*.64],[.66,.012,.012,x*.69,z*.56]],10)
    wreath.rings(tint(leafy,-.3),[[.24,.012,.02,x*.945,z*.785],[.41,.016,.02,x*.925,z*.77],[.58,.008,.02,x*.8,z*.67]],6)
   }
   wreath.mesh(head,'folk-wreath-leaves')
   return 'folk-leaves'
  }
  case 'warden':{
   const c=0x4fae62
   cap(c);ears(1.2)
   h.rings(tint(c,-.22),[[-.62,.55,.3,0,-.26],[-.3,.62,.36,0,-.26],[.05,.66,.36,0,-.22]],22,.8)
   for(const x of [-1,1])h.rings(c,[[-.63,.12,.16,x*.63,-.03],[-.55,.16,.2,x*.62,-.03],[-.2,.12,.16,x*.67,-.06],[.2,.1,.16,x*.64,.05]],14)
   // Straight fringe with two notches.
   for(const [x,w] of [[-.4,.2],[-.02,.23],[.37,.2]] as const)h.rings(tint(c,x?0:.07),[[.19,w*.8,.05,x,.52-.12*Math.abs(x)],[.22,w,.08,x,.51-.12*Math.abs(x)],[.4,w,.12,x*.95,.42],[.54,w*.7,.12,x*.8,.26]],14,.7)
   return 'folk-bob'
  }
  case 'brawn':{
   ears(.9)
   h.rings(tint(pine,-.2),[[-.1,.67,.36,0,-.22],[.2,.7,.5,0,-.09],[.36,.63,.5],[.5,.48,.4],[.58,.2,.18]],26,.86)
   const spikes=strands()
   for(let row=0;row<3;row++)for(let i=0;i<9-row*2;i++){
    const n=9-row*2,u=(i/(n-1)-.5)*2,x=u*(.6-row*.12),z=.4-row*.24-.22*u*u
    spikes.rings((i+row)%2?pine:tint(pine,.12),[[.24+row*.1,.12,.12,x,z],[.55+row*.09,.075,.07,x*1.05+.03,z*.95],[.88+.05*((i*3+row)%3),.004,.004,x*1.1+.08,z*.9]],8)
   }
   spikes.mesh(head,'folk-spike-tuft')
   return 'folk-green-spikes'
  }
 }
 return ''
}

const wood=new T.MeshStandardMaterial({color:bark,roughness:.8})
// Things they never put down: a butterfly net, a leaf-tipped staff, a book.
export function sandForestProp(face:FolkFace,body:T.Group,hand:T.Group){
 const prop=new T.Group()
 const add=(geometry:T.BufferGeometry,material:T.Material,x=0,y=0,z=0)=>{
  const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;prop.add(m);return m
 }
 if(face==='wistful'){
  prop.name='folk-net'
  add(new T.CylinderGeometry(.021,.024,1.35,8),wood,0,.12,0)
  const hoop=add(new T.TorusGeometry(.2,.018,7,22),wood,0,.99,0);hoop.rotation.y=.3
  const web=new T.MeshStandardMaterial({color:0xf5f1e2,roughness:.95,transparent:true,opacity:.72,side:T.DoubleSide,depthWrite:false})
  const bag=add(new T.ConeGeometry(.195,.42,16,4,true),web,0,.99,-.2);bag.rotation.x=-Math.PI/2
  bag.castShadow=false
  prop.position.set(-.05,-.08,.08);prop.rotation.set(.1,.25,1.02);prop.scale.setScalar(.82);hand.add(prop)
 }else if(face==='warden'){
  prop.name='folk-staff'
  add(new T.CylinderGeometry(.024,.03,2.1,9),wood,0,.35,0)
  const green=new T.MeshStandardMaterial({color:0x57b566,roughness:.55,flatShading:true})
  add(new T.OctahedronGeometry(.13),green,0,1.55,0).scale.set(.9,1.55,.55)
  for(const s of [-1,1]){const l=add(new T.SphereGeometry(.09,10,8),green,s*.09,1.33,0);l.scale.set(1,.45,.3);l.rotation.z=s*.6}
  prop.position.set(-.05,0,.07);hand.add(prop)
 }else if(face==='reader'){
  prop.name='folk-book'
  const cover=new T.MeshStandardMaterial({color:0x8a4b3c,roughness:.7}),paper=new T.MeshStandardMaterial({color:0xfff6df,roughness:.9})
  for(const s of [-1,1]){
   const c=add(new T.BoxGeometry(.25,.32,.025),cover,s*.12,0,0),p=add(new T.BoxGeometry(.225,.285,.03),paper,s*.115,.004,-.02)
   c.rotation.y=p.rotation.y=s*.32
  }
  // The cloak hides the arms, so the hands hold on to the covers.
  const palm=new T.MeshStandardMaterial({color:0xffe6c7,roughness:.9})
  for(const s of [-1,1]){const h=add(new T.SphereGeometry(.085,14,10),palm,s*.25,-.05,.05);h.scale.set(1,1.05,.95);add(new T.SphereGeometry(.04,10,8),palm,s*.205,.0,.0)}
  prop.position.set(0,.6,.49);prop.rotation.x=.42;body.add(prop)
 }else return undefined
 return prop
}
