import * as T from 'three'
import {tailored} from '../wardrobe/tailoring.ts'
import {cut,fitted} from '../player-clothes/sewing.ts'
import {button,piping,sew,yarn} from '../player-clothes/geometry.ts'
import {fitHeadwear} from '../player-clothes/fit.ts'
import type {Gown} from '../player-clothes/runtime.ts'
import type {Outfit} from '../../world/wardrobe/player-clothes.ts'

// What the bath house lends its guests: a towelling gown and a folded towel for
// the water, the room's own suit and a towel rolled into two sheep's horns for the warm floor.
export type GownKind='towel'|'robe'
const looks={towel:{color:0xfbf7ee,trim:0x7fb2d6},robe:{color:0xf0a468,trim:0xfff1d8}} as const
const plain={} as Outfit
function suit(p:T.Group,kind:GownKind){
 const {color,trim}=looks[kind]
 tailored(p,'shirt',color,0,.593,0,.9,.67,.705)
 tailored(p,'brim',trim,0,.3,0,.905,.07,.71)
 // Crossed collar, a breast pocket and three curls of steam stitched on it.
 for(const s of [-1,1])piping(p,trim,.026,[[s*.2,.87,.2],[s*.12,.76,.325],[s*.0-.03*s,.63,.366]])
 if(kind==='robe'){
  tailored(p,'pouch',trim,.2,.52,.335,.2,.16,.05)
  for(const i of [-1,0,1])piping(p,0xd2603f,.009,[[.2+i*.045,.485,.372],[.212+i*.045,.52,.374],[.2+i*.045,.56,.37]])
 }else for(const y of [.36,.42])tailored(p,'brim',trim,0,y+.06,0,.908,.022,.712)
}
function sheep(p:T.Group){
 const white=0xfdfbf4,shade=0xdfe7ea
 sew(p,white,[[.27,.885],[.33,.915],[.47,.88],[.56,.815],[.545,.77],[.515,.6]])
 sew(p,0x7fb2d6,[[.375,.912],[.405,.906]])
 // Each horn is the towel's end rolled up on itself.
 for(const s of [-1,1]){
  const spiral=Array.from({length:18},(_,i)=>{const a=i*.62,r=.225-.0098*i;return [s*(.83+.009*i),.36+r*Math.cos(a),-.02+r*Math.sin(a)] as [number,number,number]})
  piping(p,white,.082,spiral);button(p,shade,s*1.0,.36,-.02,.075)
 }
}
function folded(p:T.Group){
 for(const [y,w,c] of [[.045,.56,0xfdfbf4],[.11,.53,0xf3f1e8]] as const)tailored(p,'pouch',c,0,y,-.02,w,.1,.42)
 tailored(p,'pouch',0x7fb2d6,0,.08,-.02,.575,.03,.435)
}
let cuts:Record<GownKind,readonly [T.BufferGeometry,T.BufferGeometry]>|undefined
const sewnUp=()=>cuts??={towel:[fitted(p=>suit(p,'towel'),plain),cut(folded,plain)],robe:[fitted(p=>suit(p,'robe'),plain),cut(sheep,plain)]}
const down=new T.Raycaster(),from=new T.Vector3(),way=new T.Vector3()
/** Where the top of this very hair is, so that the folded towel lies on it. */
function crown(head:T.Object3D){
 const worn:T.Object3D[]=[]
 head.updateWorldMatrix(true,true);head.traverseVisible(o=>{if(o instanceof T.Mesh)worn.push(o)})
 down.set(head.localToWorld(from.set(0,2,-.02)),way.set(0,-1,0).transformDirection(head.matrixWorld))
 const hit=down.intersectObjects(worn,false)[0]
 return hit?head.worldToLocal(hit.point).y-.015:.74
}
const pegs=new WeakMap<T.Object3D,{coat:T.Mesh,towel:T.Mesh,robe:T.Mesh}>()
function peg(head:T.Object3D,body:T.Object3D){
 // The horns are a cap by name, so that the hair of every look makes room for them.
 const piece=(name:string)=>{const m=new T.Mesh(undefined,yarn);m.name=name;m.visible=false;m.castShadow=m.receiveShadow=true;return m}
 const coat=piece('bath-gown'),towel=piece('bath-towel'),robe=piece('boutique-hat')
 towel.geometry=sewnUp().towel[1];robe.geometry=sewnUp().robe[1]
 body.add(coat);head.add(towel,robe);return {coat,towel,robe}
}
const lent=new WeakMap<T.Object3D,T.Mesh>()
/** Only the towel, for the island's own people. */
export function headTowel(head:T.Object3D,on:boolean){
 let towel=lent.get(head)
 if(!towel){
  if(!on)return
  towel=new T.Mesh(sewnUp().towel[1],yarn);towel.name='bath-towel';towel.castShadow=towel.receiveShadow=true
  towel.position.y=crown(head);head.add(towel);lent.set(head,towel)
 }
 towel.visible=on
}
type Lent=Gown&{kind:GownKind}
export function lendGown(root:T.Object3D,kind:GownKind){
 const worn=root.userData.gown as Lent|undefined
 if(worn?.kind===kind&&worn.where===root.parent)return
 worn?.off()
 const head=root.getObjectByName('portrait-head'),body=root.getObjectByName('portrait-body')
 if(!head||!body)return
 let mine=pegs.get(root);if(!mine)pegs.set(root,mine=peg(head,body))
 const {coat}=mine,hat=mine[kind];coat.geometry=sewnUp()[kind][0]
 if(kind==='towel')hat.position.y=crown(head)
 root.userData.gown={kind,where:root.parent,wear(){coat.visible=hat.visible=true;if(kind==='robe')fitHeadwear(head,hat);return looks[kind].color},off(){coat.visible=hat.visible=false}} satisfies Lent
}
export function returnGown(root:T.Object3D,kind:GownKind){
 const worn=root.userData.gown as Lent|undefined
 if(worn?.kind!==kind)return
 worn.off();delete root.userData.gown
}
