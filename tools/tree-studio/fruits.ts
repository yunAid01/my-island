import * as T from 'three'
import {fruitTree,fruitTreeCount} from '../../src/render/trees/fruits.ts'
import {treePaint} from '../../src/render/farming/tree-finish.ts'
export const row=()=>Array.from({length:fruitTreeCount},(_,i)=>({name:'fruit '+i,object:new T.Mesh(fruitTree(i).full,treePaint) as T.Object3D,x:-7.8+5.2*(i%4),z:i<4?-3:3}))
