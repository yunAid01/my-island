import * as T from 'three'
import {cottagePlan} from '../../../world/residents/home/cottage-plan.ts'
import type {neighborModel} from '../visual/neighbor-model.ts'
import {cottageHobby} from './cottage-hobbies.ts'
import {cottageFurniture} from './cottage-furniture.ts'
import {group,box,oval,shape,batch} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'
const cream=0xfff1cc,wood=0x83482f,ink=0x332840,gold=0xffbc3a,pink=0xf78987
const lens=new T.CylinderGeometry(1,1,1,20)
const hoop=new T.TorusGeometry(1,.23,10,36)
const sides=[-1,1]

function keepsake(p:T.Group,id:string,accent:number){
 p.name='keepsake-'+id
 if(id==='min'){
  // Lacquer upright. Leave the key fronts exposed beneath the music rest.
  box(p,ink,0,.83,-.24,3.34,1.64,.65)
  box(p,wood,0,1.69,-.23,3.49,.126,.74)
  box(p,ink,0,.757,.17,3.39,.168,.609)
  for(const side of sides)box(p,ink,side*1.551,.371,.313,.151,.742,.152)
  for(let i=0;i<21;i++){
   const x=(i-10)*.139
   box(p,cream,x,.879,.248,.132,.08,.414)
   if(![2,6].includes(i%7))box(p,ink,x+.069,.959,.156,.077,.093,.266)
  }
  box(p,gold,0,1.135,.1,2.949,.034,.04)
  for(const side of sides)box(p,cream,side*.242,1.427,.118,.465,.538,.054).rotation.y=side*.17
  for(const i of [-1,0,1]){
   carve('pin',p,gold,i*.268,1.966,-.2,.175,i?.235:.291,.154).rotation.z=-.25*i
   oval(p,pink,.33*i,i?2.184:2.267,-.2,.07)
  }
 }else if(id==='park-pup'){
  // A gabled dog bed with a piped pillow and little paw print.
  for(const s of sides){
   box(p,wood,s*.938,.622,0,.151,1.244,1.126)
   box(p,accent,s*.566,1.537,0,1.405,.166,1.38).rotation.z=-s*.562
   box(p,cream,s*.566,1.537,.678,1.44,.174,.093).rotation.z=-s*.562
  }
  box(p,wood,0,.125,0,2,.25,1.15)
  box(p,pink,0,.344,0,1.733,.251,1.143)
  oval(p,cream,0,.51,.046,.746,.181,.471)
  carve('paw',p,wood,0,1.773,.73,.137,.116,.056)
  for(let j=-1;j<=1;j++)oval(p,wood,j*.134,1.936-.038*Math.abs(j),.73,.061,.08,.042)
  for(let j=0;j<2;j++)oval(p,j?gold:pink,1.44,.251,.016+j*.491,.248)
 }else{
  for(const s of sides)box(p,wood,1.477*s,.42,0,.117,.846,.892)
  box(p,wood,0,.86,0,3.266,.145,1.027)
  box(p,accent,0,.58,0,2.837,.428,.806)
  for(const x of [-.7,.7])oval(p,gold,x,.573,.429,.092,.094,.075)
  const top=group(p,0,.932,0)
  if(id==='kang'){
   const camera=group(top,-.55,0,0)
   box(camera,ink,0,.353,0,1.147,.675,.514)
   box(camera,cream,0,.658,0,1.174,.149,.55)
   box(camera,wood,0,.797,0,.5,.17,.401)
   for(const [i,c] of [gold,ink,0x427e8b].entries())
    shape(camera,lens,c,0,.34,.27+i*.095,.296-i*.05,.135,.296-i*.05).rotation.x=Math.PI/2
   oval(camera,cream,-.071,.423,.534,.053)
   for(const s of sides){
    const print=group(top,.868+s*.267,.429,-.098)
    print.rotation.z=-s*.156
    box(print,cream,0,0,0,.485,.763,.085)
    box(print,s<0?0x47877e:0x6778a4,0,.053,.051,.431,.553,.018)
    oval(print,gold,.092,.213,.076,.069,.069,.019)
    carve('crest',print,s<0?0x9bce6e:pink,0,-.073,.085,.211,.144,.026)
   }
  }else if(id==='hyoseon'){
   const sea=group(top)
   box(sea,0x4382a4,0,.645,-.403,2.904,1.289,.102)
   for(const s of sides){
    box(sea,0x33607d,0,.646+s*.578,0,3.029,.134,.96)
    box(sea,0x77d4d5,1.425*s,.65,.407,.094,1.104,.067)
    for(let j=0;j<3;j++)carve('leaf',sea,0x6dbe98,s*(.963+j*.111),.32,.03,.089,.258+j*.044,.069).rotation.z=s*(j-1)*.35
    const fish=group(sea,s*.527,.707+s*.151,0)
    oval(fish,s>0?gold:pink,0,0,0,.313,.182,.109)
    carve('wing',fish,cream,s*.342,0,0,.131,.152,.041).rotation.z=s*.58
    oval(fish,ink,-s*.157,.053,.096,.038)
    for(let j=0;j<3;j++)oval(sea,0xd6f7ee,.843*s,.62+j*.184,.057,.035+j*.013)
   }
   shape(top,hoop,cream,0,.24,.342,.254,.254,.254)
  }else{
   const scope=group(top,.33,.92,0)
   scope.rotation.z=-.99
   shape(scope,lens,0x534e86,0,0,0,.244,1.744,.244)
   for(const s of sides)shape(scope,lens,gold,0,s*.789,0,.287,.163,.287)
   for(const s of sides)box(top,wood,.33+s*.274,.453,0,.106,1.047,.106).rotation.z=.55*s
   oval(top,cream,-.995,.365,0,.348)
   for(let j=0;j<4;j++)carve('spark',p,gold,-1.787+j*.348,2.47+Math.sin(j*2)*.29,-.487,.104,.145,.039)
  }
 }
 batch(p)
}

export function residentHome(id:string){
 const plan=cottagePlan(id)
 const root=new T.Group(),decor=group(root),cups=group(root)
 cups.name='table-cups'
 for(const piece of plan.items){
  const anchor=group(decor,piece.x,0,piece.z)
  anchor.rotation.y=piece.yaw
  if(piece.kind==='hobby')cottageHobby(anchor,id)
  else if(piece.kind==='tea'){
   cups.position.copy(anchor.position);cups.rotation.copy(anchor.rotation)
   cottageFurniture(anchor,id,piece.kind,cups)
  }else cottageFurniture(anchor,id,piece.kind)
 }
 batch(decor)
 const display=group(root,plan.display.x,0,plan.display.z)
 display.scale.setScalar(.615)
 keepsake(display,id,id==='park-pup'?0xe09841:0x43a588)
 const glow=new T.PointLight(id==='hyoseon'?0xffbad7:id==='hyerin'?0xe2ffa1:0xffc995,2.5,4.3)
 glow.position.set(0,1.98,plan.display.z+.8);root.add(glow)
 function welcome(host:ReturnType<typeof neighborModel>){
  const npc=host.root,parent=npc.parent!,outside=npc.position.clone(),orientation=npc.quaternion.clone()
  const visible=npc.visible
  root.add(npc);npc.visible=true;npc.position.set(plan.host.x,.02,plan.host.z);npc.rotation.y=.31
  let age=0
  return {
   clear:plan.clear,
   tick(dt:number,p:T.Vector3){
    age+=dt
    const turn=Math.atan2(p.x-npc.position.x,p.z-npc.position.z)-npc.rotation.y
    npc.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*4))
    host.animate(age,0,age<1.76,Math.hypot(p.x-npc.position.x,p.z-npc.position.z)<1.85)
   },
   leave(){parent.add(npc);npc.visible=visible;npc.position.copy(outside);npc.quaternion.copy(orientation)}
  }
 }
 return {root,plan,theme:plan.theme,welcome,setSipping(active:boolean){cups.visible=!active}}
}
