import * as T from 'three'
import {isDrawn,type Avatar} from '../../world/wardrobe/avatar.ts'
import {hairColors,lookOf,validHair,type Hair,type readLook} from '../../world/wardrobe/hair.ts'
import {mainLook} from '../../world/residents/roster/neighbors.ts'
import {islandStorage} from '../online/island-storage.ts'
import {bareHead,drawnHair} from './hair-drawn.ts'
import {dyed} from './idle-life.ts'
import {hairPart} from '../residents/visual/neighbor-model.ts'

// One remembered haircut for each character a seat has played, on this device,
// exactly like the choice of character itself.
export function haircuts(worn:(seat:number)=>Avatar|undefined){
 const cuts:Record<string,unknown>[]=[]
 for(const i of [0,1])try{const saved=JSON.parse(islandStorage.getItem('kkuik.hair.v1.'+i)??'{}');if(saved&&typeof saved==='object')cuts[i]=saved}catch{}
 const hair=(seat:number,key:string|undefined=worn(seat)):Hair|undefined=>{const cut=cuts[seat]?.[key||'default'];return validHair(cut)?cut:undefined}
 return {hair,
  // The word that draws them, for the character worn now or for another one.
  look:(seat:number,key:string|undefined=worn(seat))=>lookOf({avatar:key==='default'?undefined:key as Avatar|undefined,hair:hair(seat,key)}),
  cut(seat:number,next?:Hair){
   cuts[seat]={...cuts[seat],[worn(seat)??'default']:next}
   try{islandStorage.setItem('kkuik.hair.v1.'+seat,JSON.stringify(cuts[seat]));return true}catch{return false}
  }
 }
}

type Cut=ReturnType<typeof readLook>['hair']
const drawn=new Set(['portrait-knot','part','bangs','guest-headwear'])
// The inks hair is drawn with: a dye changes these and leaves a ribbon alone.
const inks=[0x241f29,0x3b302c,0x38251c,0x15141b],dyes=new Map<number,T.MeshStandardMaterial>()
type Strand=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
function strands(head:T.Object3D){
 const out:Strand[]=[]
 for(const part of head.children)if(drawn.has(part.name))part.traverse(o=>{if(o instanceof T.Mesh&&(o.userData.ink||inks.includes(o.material.color.getHex())))out.push(o)})
 return out
}
function dye(head:T.Object3D,color:number){
 for(const m of strands(head)){
  const ink=(m.userData.ink??=m.material) as T.MeshStandardMaterial
  if(color&&!dyes.has(color))dyes.set(color,dyed(ink,color))
  m.material=color?dyes.get(color)!:ink
 }
}
const worn=new WeakMap<T.Object3D,{word?:string,undo?:()=>void}>()
// Called once the character itself is on: only the hair changes, so face, ears
// and clothes stay exactly as they are drawn.
export function wearHair(root:T.Group,word:string|undefined,avatar:Avatar|undefined,cut:Cut){
 const old=worn.get(root)
 if(old?old.word===word:!cut)return
 old?.undo?.()
 const head=root.getObjectByName('portrait-head')!,restyle=!!cut&&cut.style!=='own'
 const now:{word?:string,undo?:()=>void}={word};worn.set(root,now)
 if(!avatar)for(const part of head.children)if(drawn.has(part.name))part.visible=!restyle
 dye(head,!avatar&&cut&&!restyle?hairColors[cut.color][1]:0)
 if(!cut||!avatar&&!restyle)return
 const cast=avatar&&isDrawn(avatar)?avatar:undefined,style=cut.style==='own'&&cast&&bareHead(cast)?'short' as const:cut.style
 const put=cast&&drawnHair(head.getObjectByName('play-'+cast)!,cast,style==='own'?hairColors[cut.color][1]:undefined)
 if(cast&&style==='own'){now.undo=put;return}
 const own=avatar&&!isDrawn(avatar)?mainLook(avatar):undefined,natural=cast?0x38251c:0
 const base=own?{hair:own.hair,hairColor:own.hairColor}:{hair:'short' as const,hairColor:natural||((strands(head)[0]!.userData.ink??strands(head)[0]!.material) as T.MeshStandardMaterial).color.getHex()}
 const play=avatar&&head.getObjectByName('play-'+avatar),old3d=cast?undefined:play&&play.getObjectByName('neighbor-hair'),wig=new T.Group()
 wig.name='play-hair';if(!avatar)wig.scale.set(1.09,1.07,1.08)
 const hair=hairPart(wig,{hair:style==='own'?base.hair:style,hairColor:cut.color==='own'?base.hairColor:hairColors[cut.color][1],prop:avatar?'avatar-'+avatar:'',top:own?own.top:0xe96d68})
 // The same light sway the drawn hair has.
 hair.onBeforeRender=()=>{if(hair.morphTargetInfluences)hair.morphTargetInfluences[0]=.11*Math.sin(performance.now()*.0026)}
 if(cast)play!.children[0]!.add(wig);else if(old3d){old3d.visible=false;old3d.parent!.add(wig)}else head.add(wig)
 now.undo=()=>{put?.();wig.removeFromParent();wig.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});if(old3d)old3d.visible=true}
}
// A guest's drawn hat is part of the old hair: it stays off over a new cut.
export function hatOff(head:T.Object3D){
 if(!head.children.some(o=>o.name==='play-hair'))return
 const hat=head.children.find(o=>o.name==='guest-headwear');if(hat)hat.visible=false
}
