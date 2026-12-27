import {Group,type Scene} from 'three'
import {treeFall} from '../settlement-view.ts'
import {accountSharedTree} from '../../world/account-resource-site.ts'
// Reuse original island orchard model and existing cut/stump animation.
export function accountSharedTreeView(scene:Scene,trees:Group[]){
 const tree=trees[accountSharedTree.slot]
 if(!tree)throw Error('Missing canonical orchard tree')
 tree.name='account-shared-tree'
 const root=new Group();root.name='account-shared-resource';scene.add(root)
 const draw=treeFall(root,[tree])
 return (view:{until:number,now:number}|null,body:{action:string,age:number})=>{
  // Server snapshot only; a remote cut shows same stump, never local
  // speculative disappearance or a visual-only reward.
  draw([view?.until??0],body.action==='chop'?'chop':'',0,body.age,view?.now??0)
 }
}
