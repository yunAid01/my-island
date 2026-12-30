import type {Group} from 'three'
import {group} from '../pets/toys.ts'
import {atelierMesh} from '../atelier/atelier.ts'

// Keep the hand pivot independent of the shared Blender mesh and the carrying rig.
function model(parent:Group,id:'axe'|'hammer'|'shovel'|'can'|'packet'|'basket'){
 const part=group(parent)
 part.add(atelierMesh(id))
 return part
}

export function handTools(anchor:Group){
 return {chop:model(anchor,'axe'),build:model(anchor,'hammer'),
  dig:model(anchor,'shovel'),water:model(anchor,'can')}
}

export function sowingPacket(parent:Group){
 const packet=model(parent,'packet')
 packet.name='seed-envelope'
 return packet
}

export function harvestBasket(parent:Group){
 const basket=model(parent,'basket')
 basket.name='reed-basket'
 return basket
}
