import * as T from 'three'
import {group,shape,box,oval} from '../pets/toys.ts'
import {lootItems,type LootDrop} from '../../world/monsters/monster-bonus-loot.ts'
import {islandGear} from '../../world/gear-dungeon/gear.ts'
const gem=new T.OctahedronGeometry(1),scroll=new T.CylinderGeometry(.5,.5,1,12),loop=new T.TorusGeometry(.5,.13,8,20)
export function bonusLootView(parent:T.Object3D,drop:LootDrop){
 const item=lootItems[drop.id];if(!item)return null
 const g=group(parent,0,.94,0),{base,accent,glow}=islandGear[item.region]
 g.name='bonus-loot-'+drop.id
 switch(item.kind){
  case 'material':for(let i=0;i<Math.min(3,drop.quantity);i++){const shard=shape(g,gem,i%2?accent:glow,(i-(Math.min(3,drop.quantity)-1)/2)*.28,.14+i*.06,0,.22,.45,.24);shard.rotation.z=(i-1)*.25};break
  case 'decoration':box(g,base,0,-.16,0,.52,.14,.48);box(g,glow,0,.11,0,.35,.45,.35);for(const x of [-1,1])for(const z of [-1,1])box(g,base,x*.22,.11,z*.22,.07,.52,.07);box(g,accent,0,.4,0,.49,.11,.49);shape(g,loop,base,0,.55,0,.31,.31,.31);break
  case 'blueprint':box(g,0xf6e2b8,0,.07,0,.66,.38,.16);for(const x of [-1,1])shape(g,scroll,accent,x*.34,.07,0,.20,.45,.20);for(let i=0;i<3;i++)box(g,base,0,.18-i*.09,.087,.32-i*.05,.018,.018);break
  case 'pet':shape(g,loop,accent,0,.25,0,.47,.47,.47);shape(g,gem,glow,0,-.02,.02,.25,.27,.21);oval(g,base,0,.06,.04,.08,.08,.09);break
 }
 return g
}
