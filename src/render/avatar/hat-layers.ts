import type * as T from 'three'

// A fur hood is itself an outfit, not the wearer's skull. Don't put a second
// closed cap on top of it (the bear ears and back used to poke through).
const tucked=new WeakMap<T.Object3D,{head:T.Object3D,mode:number,visible:Map<T.Object3D,boolean>}>()
export function releaseHatLayers(root:T.Object3D){
 const old=tucked.get(root)
 if(!old)return
 for(const [part,visible] of old.visible)part.visible=visible
 tucked.delete(root)
}
export function syncHatLayers(root:T.Object3D,head:T.Object3D,cap:boolean,earCover=false){
 const underlay=head.getObjectByName('avatar-hood-underlay')
 const hood=cap&&underlay&&!head.getObjectByName('play-hair')
 const ear=earCover?head.getObjectByName('sister-ear'):undefined
 const crown=cap?head.getObjectByName('seoyoung-crown'):undefined
 // Sunglasses pushed up into the hair have no room under a hat.
 const shades=cap?head.getObjectByName('club-shades'):undefined
 const mode=(hood?1:0)+(ear?2:0)+(crown?4:0)+(shades?8:0)
 const old=tucked.get(root)
 if(mode&&old?.head===head&&old.mode===mode)return
 if(old)releaseHatLayers(root)
 if(!mode)return
 const visible=new Map<T.Object3D,boolean>()
 if(crown){visible.set(crown,crown.visible);crown.visible=false}
 if(shades){visible.set(shades,shades.visible);shades.visible=false}
 if(ear){visible.set(ear,ear.visible);ear.visible=false}
 for(const name of hood?['folk-hair','folk-trim','avatar-hood-underlay']:[]){
  const part=head.getObjectByName(name)
  if(!part)continue
  visible.set(part,part.visible)
  part.visible=part===underlay
 }
 tucked.set(root,{head,mode,visible})
}
