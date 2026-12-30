import * as T from 'three'
import {fish} from '../../world/fishing/catalog/fishing.ts'
import {group,box,oval} from '../pets/toys.ts'
import {trophy} from '../shops/trophy.ts'
// Wall-mounted aquarium: no new floor claim, no edits to existing furniture.
export function homeTankView(){
 const root=new T.Group();root.name='personal-home-aquarium'
 const glass=new T.MeshStandardMaterial({color:0x9adbd8,transparent:true,opacity:.22,roughness:.18,depthWrite:false})
 const water=new T.MeshStandardMaterial({color:0x5ca8b7,roughness:.5})
 const pane=new T.Mesh(new T.BoxGeometry(1.64,1,.48),glass);pane.position.y=.66;root.add(pane)
 const back=new T.Mesh(new T.BoxGeometry(1.66,1,.07),water);back.position.set(0,.66,-.25);root.add(back)
 box(root,0x6b5439,0,.095,0,1.82,.16,.64);box(root,0x8c7650,0,1.22,0,1.82,.15,.64)
 for(const side of [-1,1])box(root,0xc9b17c,side*.86,.67,0,.07,1.06,.58)
 box(root,0xdac297,0,.21,0,1.63,.08,.48)
 // Two visible wall cleats support the aquarium below the existing tide clock.
 // Back plates meet the wall; horizontal arms meet the underside of the base.
 for(const side of [-1,1]){
  box(root,0x8c7650,side*.65,-.15,-.34,.19,.38,.12)
  box(root,0x8c7650,side*.65,-.03,-.1,.19,.09,.52)
 }
 for(const [i,x] of [-.62,.46,.68].entries()){oval(root,0x7f9693,x,.28,-.02,.12,.1,.12);for(const side of [-1,1])oval(root,0x67ad84,x+side*.06,.43+i*.02,-.1,.038,.23,.046).rotation.z=side*.26}
 let key='!',swimmers:{root:T.Group,paint:ReturnType<typeof trophy>}[]=[]
 function set(names:readonly string[]|undefined){
  const next=JSON.stringify(names??null);if(key===next)return;key=next;root.userData.available=names!==undefined
  water.color.setHex(names===undefined?0x849f9d:0x5ca8b7)
  for(const f of swimmers){f.paint.dispose();f.root.removeFromParent()}swimmers=[]
  for(const name of names??[]){const spec=fish.find(f=>f.name===name);if(!spec)continue
   const mount=group(root);mount.name='personal-tank-fish';mount.userData.species=name;mount.scale.setScalar(.13);const paint=trophy(mount);paint(spec.name,spec.color,0);swimmers.push({root:mount,paint})}
 }
 function tick(t:number){swimmers.forEach(({root:g},i)=>{const a=t*(.56+(i%3)*.15)+i*2.39996;g.position.set(.55*Math.sin(a),.43+.19*(i%3),.05+.11*Math.cos(a));g.rotation.y=Math.cos(a)>0?0:Math.PI})}
 return {root,set,tick,attach(scene:T.Scene,depth:number){root.position.set(0,.55,-depth/2+.43);scene.add(root)},detach(){root.removeFromParent()}}
}
