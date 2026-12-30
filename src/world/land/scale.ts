import type {Region} from './terrain.ts'

// A terrain unit gets longer on each horizontal axis to double expedition area.
// Walking, doors and props measured directly in metres retain their usual size.
export const span=2*Math.sqrt(10),expeditionScale=Math.SQRT2
export const spanFor=(id:Region)=>id==='home'?span:span*expeditionScale
export const trailExtent=192*expeditionScale
