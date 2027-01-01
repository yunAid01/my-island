import * as T from 'three'
import {shortSleeved,type DesignerOutfit} from '../../../world/wardrobe/designer-clothes.ts'
import {tailored} from '../../wardrobe/tailoring.ts'
import {bareArm,softArm} from '../../parts/soft-body.ts'
import {sewTrousers} from './trousers.ts'
import {sewSleeve,hasSleeve} from './sleeves.ts'
const skin=0xffe4bd
const lower=(o:DesignerOutfit)=>o.designer==='peach'||o.designer==='flower'||o.designer==='lemon'?skin:o.lower
const calf=(o:DesignerOutfit)=>o.designer==='runner'||o.designer==='tangerine'||o.designer==='pink'?skin:lower(o)
type Part={mesh:T.Mesh,original:T.MeshStandardMaterial,copy:T.MeshStandardMaterial,x:number,z:number,visible:boolean,map:T.Texture|null,vertexColors:boolean,kind:'thigh'|'calf'|'cuff'|'sleeve'|'ride'}
type Fit={parts:Part[],last?:DesignerOutfit}
const actors=new WeakMap<T.Object3D,Fit>()
function prepare(root:T.Object3D):Fit{
 const parts:Part[]=[]
 const add=(mesh:T.Mesh,kind:Part['kind'])=>{
  if(!(mesh.material instanceof T.MeshStandardMaterial))return
  parts.push({mesh,original:mesh.material,copy:mesh.material.clone(),x:mesh.scale.x,z:mesh.scale.z,visible:mesh.visible,map:mesh.material.map,vertexColors:mesh.material.vertexColors,kind})
 }
 root.traverse(obj=>{
  if(!(obj instanceof T.Mesh))return
  if(['stride-thigh','riding-thigh'].includes(obj.name))add(obj,'thigh')
  else if(['stride-shin','riding-shin'].includes(obj.name))add(obj,'calf')
  else if(obj.name==='riding-sleeve')add(obj,'ride')
  else if(obj.material instanceof T.MeshStandardMaterial&&obj.material.userData.animatedSleeve){
   // The standing sleeve already owns its animated material (used by friends).
   // Only scale its silhouette, never replace it or the shared hand socket.
   parts.push({mesh:obj,original:obj.material,copy:obj.material,x:obj.scale.x,z:obj.scale.z,visible:obj.visible,map:obj.material.map,vertexColors:obj.material.vertexColors,kind:'sleeve'})
  }else if(obj instanceof T.InstancedMesh&&obj.parent?.parent?.name==='portrait-body'&&Math.abs(obj.parent.position.x)===.377&&!obj.geometry.name.startsWith('player-hand-'))add(obj,'cuff')
 })
 return {parts}
}
export function fitDesignerLimbs(root:T.Object3D,o:DesignerOutfit|undefined){
 let fit=actors.get(root)
 if(!fit){if(!o)return;fit=prepare(root);actors.set(root,fit)}
 if(fit.last===o)return
 fit.last=o
 for(const {mesh,copy,original,x,z,kind,visible,map,vertexColors} of fit.parts){
  // Its own sleeve hangs from the arm that moves, standing or seated.
  if(kind==='ride'){sewSleeve(mesh,o,mesh.userData.side as number,'ride');continue}
  if(kind==='thigh'||kind==='calf'){const ride=mesh.userData.side as number|undefined;sewTrousers(mesh,o,kind,ride??Math.sign(mesh.parent!.position.x),!!ride)}
  if(kind==='sleeve'){
   sewSleeve(mesh,o,Math.sign(mesh.parent!.position.x),'arm');original.userData.outfit=o
   // Bare upper arm uses the same animated colour/socket, without a knit
   // stripe painted on skin. Restore the exact original material on change.
   const bare=o?.designer==='flower'||shortSleeved(o)
   bareArm(mesh,bare)
   const next=bare?null:map,colors=bare?false:vertexColors
   if(original.map!==next||original.vertexColors!==colors){original.map=next;original.vertexColors=colors;original.needsUpdate=true}
  }
  if(!o){mesh.material=original;mesh.scale.x=x;mesh.scale.z=z;if(kind==='cuff')mesh.visible=visible;continue}
  // Slim the hidden thigh so that a bent knee stays under the skirt.
  // Shorts hide a slimmer knee, so a stride keeps it under the top.
  const widen=kind==='calf'&&(o.designer==='tangerine'||o.designer==='pink')?.86:['lemon','peach','flower'].includes(o.designer)&&(kind==='thigh'||kind==='calf'&&o.designer!=='lemon')?.7:o.designer==='sky'&&kind!=='cuff'&&kind!=='sleeve'?1.09:o.designer==='flower'&&(kind==='sleeve'||kind==='cuff')?.76:(o.designer==='sky'||o.designer==='peach')&&(kind==='sleeve'||kind==='cuff')?1.16:1
  mesh.scale.x=x*widen;mesh.scale.z=z*widen
  if(kind==='sleeve')continue
  if(kind==='cuff')mesh.visible=o.designer!=='flower'&&!hasSleeve(o)&&visible
  if(o.ownPants&&(kind==='thigh'||kind==='calf')){mesh.material=original;continue}
  mesh.material=copy
  const color=kind==='thigh'?lower(o):kind==='calf'?calf(o):o.sleeve
  copy.color.setHex(color)
  const colors=color===skin?false:vertexColors
  if(copy.vertexColors!==colors){copy.vertexColors=colors;copy.needsUpdate=true}
 }
}
// Mannequin/catalog limbs built with identical palette and native sizes.
const bareSkin=new T.MeshStandardMaterial({color:skin,roughness:.84})
export function designerStand(o:DesignerOutfit){
 const p=new T.Group()
 for(const s of [-1,1]){
  const fit=o.designer==='flower'?.76:o.designer==='peach'||o.designer==='sky'?1.16:1
  const sleeve=softArm(tailored(p,'shirt',o.sleeve,s*.377,.697,0,.269*fit,.32,.291*fit),s)
  if(o.designer==='flower'||shortSleeved(o)){sleeve.material=bareSkin;bareArm(sleeve,true)}
  sewSleeve(sleeve,o,s,'stand')
  if(o.designer!=='flower'&&!hasSleeve(o))tailored(p,'brim',o.sleeve,s*.377,.559,0,.236*fit,.058,.254*fit)
  sewTrousers(tailored(p,'sleeve',lower(o),s*.18,.333,0,.285,.22,.289),o,'thigh',s)
  sewTrousers(tailored(p,'sleeve',calf(o),s*.18,.218,0,.252,.152,.265),o,'calf',s)
  tailored(p,'shoe',o.designer==='runner'?0xf4f3e6:0x6d4e3e,s*.18,.131,.05,.316,.226,.445)
  tailored(p,'brim',0xfff6d8,s*.18,.033,.052,.323,.066,.451)
 }
 p.name='designer-display-limbs';return p
}
