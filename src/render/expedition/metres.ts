import * as T from 'three'
import {rise,span} from '../../world/harbor/harbor.ts'
/** A group measured in metres inside the stretched frame of an island. */
export const metres=(parent:T.Object3D)=>{const g=new T.Group();g.scale.set(1/span,1/rise,1/span);parent.add(g);return g}
