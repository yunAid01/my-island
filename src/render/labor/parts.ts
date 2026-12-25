// Where the soil is and when each tool lands.
import * as T from 'three'

export const bedZ=1.34,soilY=.18,beats=[.53,.92,1.31]
export const smooth=T.MathUtils.smoothstep
export function mitten(v:T.Vector3,arm:T.Group,body:T.Group){
 arm.updateMatrix()
 return v.set(0,-.291,0).applyMatrix4(arm.matrix).applyMatrix4(body.matrix)
}
