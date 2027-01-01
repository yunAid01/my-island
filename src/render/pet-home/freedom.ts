import type * as T from 'three'
import {islandNow} from '../../island-time.ts'
import type {Pose} from '../../world/talk/pair.ts'
import {validLoose} from '../../world/pet-home/loose.ts'
import {always,sortPets,staysHome,validStay,type Choice,type Companion} from '../../world/pet-home/stay.ts'
import {rosters,type PetId} from '../../world/pets/pet-looks.ts'
import {islandStorage} from '../online/island-storage.ts'
import type {petTeams} from '../pets/pet-teams.ts'

type Seat=0|1
const key=(seat:Seat)=>'kkuik.petlife.v2.'+seat,before=(seat:Seat)=>'kkuik.petlife.v1.'+seat
function load(seat:Seat):Choice{
 try{
  const kept=islandStorage.getItem(key(seat))
  if(kept){
   const {loose,stay}=JSON.parse(kept) as Choice
   if(validStay(stay))return {stay,...(validLoose(loose)?{loose}:{})}
  }
  // Until there was a choice, all of them were let loose together.
  const v=Number(islandStorage.getItem(before(seat)))
  if(validLoose(v))return {loose:v}
 }catch{ /* Storage is optional. */ }
 return {}
}
// Who stays at the pet house. Kept on this device, as the kindergarten list is.
export function petFreedom(teams:ReturnType<typeof petTeams>,online:boolean,local:Seat){
 const mine=(seat:Seat)=>!online||seat===local,out=new Set<T.Object3D>()
 const choices:[Choice,Choice]=[mine(0)?load(0):{},mine(1)?load(1):{}],school:[readonly PetId[],readonly PetId[]]=[[],[]]
 const sorted=(seat:Seat)=>sortPets<Companion>({...choices[seat],daycare:school[seat]},teams.friends(seat))
 function refresh(){
  for(const seat of [0,1] as const){
   const {home,along}=sorted(seat)
   teams.walk(seat,along.filter((id):id is PetId=>id!=='siru'))
   for(const id of rosters[seat]){
    const root=teams.model(seat,id).root,stays=home.includes(id)
    if(!stays&&!out.has(root))continue
    if(stays)out.add(root);else out.delete(root)
    root.visible=!stays
   }
  }
 }
 refresh()
 return {
  sorted,
  /** Since when the bus may come for them, or nothing while nobody is at the house. */
  since:(seat:Seat)=>sorted(seat).home.length?choices[seat].loose??always:undefined,
  holds:(root:T.Object3D)=>out.has(root),
  choose(seat:Seat,stay:readonly Companion[]){
   if(!mine(seat))return
   const loose=sorted(seat).home.length?choices[seat].loose:Math.floor(islandNow()/1000)
   // Those at the kindergarten come back to where they were before.
   const kept=school[seat].filter(id=>!stay.includes(id)&&staysHome(choices[seat],id))
   choices[seat]={stay:[...stay,...kept],...(stay.length&&loose!==undefined?{loose}:{})}
   try{islandStorage.setItem(key(seat),JSON.stringify(choices[seat]))}catch{ /* Current visit only. */ }
   refresh()
  },
  /** Pets at the kindergarten are neither here nor there. */
  enrol(seat:Seat,ids:readonly PetId[]){if(school[seat]===ids)return;school[seat]=ids;refresh()},
  observe(peer?:Pose|null){
   const seat=local?0:1,was=choices[seat]
   if(!online||was.loose===peer?.loose&&String(was.stay)===String(peer?.stay))return
   choices[seat]={...(peer?.loose!==undefined?{loose:peer.loose}:{}),...(peer?.stay?{stay:peer.stay}:{})};refresh()
  },
  packet:(seat:Seat):{loose?:number,stay?:string[]}=>{const {loose,stay}=choices[seat];return mine(seat)?{...(loose!==undefined?{loose}:{}),...(stay?{stay:[...stay]}:{})}:{}},
  // Something else may show a pet again, such as a finished journey.
  hide(){for(const root of out)root.visible=false}
 }
}
