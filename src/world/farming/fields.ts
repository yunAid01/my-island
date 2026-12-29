// Plot numbers are save keys. Only the original four enter the shared garden RPC.
export const fields=[
 {name:'풍차밭',x:-16,z:13},
 {name:'연못밭',x:25,z:14.5},
 {name:'허수아비밭',x:-35,z:19}
] as const
const offsets=[[-1.5,-1.4],[1.5,-1.4],[-1.5,1.4],[1.5,1.4]] as const
export const bedsPerField=offsets.length
export const plotCenters=fields.flatMap(({x,z})=>offsets.map(([dx,dz])=>[x+dx,z+dz] as const))
