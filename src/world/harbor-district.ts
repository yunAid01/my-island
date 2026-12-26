// World metres. All civic sites keep their existing interaction/save identities.
export const concertSite={x:26,z:37} as const
export const nurserySite={x:-19,z:58} as const
export const garageSite={x:25,z:58} as const
export const stationSite={x:15,z:69} as const
export const villaSite={x:-11,z:70} as const
export const districtPlots=[
 {p:concertSite,w:6,d0:-4,d1:4.2},
 {p:nurserySite,w:9.6,d0:-8.4,d1:5.8},
 {p:garageSite,w:4.5,d0:-3.2,d1:6.3},
 {p:stationSite,w:4.7,d0:-4,d1:5},
 {p:villaSite,w:5,d0:-4,d1:6.2}
] as const
// The southern spine continues from the original promenade; branches meet public
// front doors, not private interiors or rear walls. All paths are ground-following.
export const districtLanes=[
 [[-1.9,53],[0,55],[0,78]],
 [[0,64],[-19,64]], [[-19,64],[-19,61.9]],
 [[0,74.45],[-11,74.45]],
 [[0,62.5],[25,62.5]],
 [[0,72.6],[15,72.6]],
 [[-1.6,34.35],[19.8,34.35]], [[19.8,34.35],[19.8,41.7]], [[19.8,41.7],[26,41.7]], [[26,41.7],[26,40.1]],
 // North from the fir to the falls, then along the cliff to the mine.
 [[0,-9],[0,-18.6]], [[0,-28.2],[0,-40.6],[11.8,-40.6],[24.6,-40.6],[24.6,-43]], [[11.8,-40.6],[11.8,-43.4]],
 // Out to the four level crossings, passing the end steps of each platform.
 [[-31,34.35],[-44,37],[-58.8,38.7]], [[-57.4,42.6],[-56.4,38.4]],
 [[26,41.7],[31,41.7],[41,38.6],[50,37.2],[54.2,38.5]], [[52,39.4],[51.6,37.4]],
 [[-24.5,-21.08],[-29.6,-23.6],[-31,-30],[-42,-37],[-47.2,-43.9]],
 [[24.6,-40.6],[28.6,-36.6],[36,-34.6],[44,-35.4],[49.3,-39.2]],
 [[-41.4,.4],[-46,0],[-53.6,-.1]], [[-19,64],[-23.4,67.8]],
 // Round the neighbours' terraces above the beach, and to the harbour station.
 [[-27,72.4],[-25.8,77.5],[-25.8,86]], [[-39,77.2],[-35,81],[-30.6,83.6],[-25.8,86],[-21,88]], [[1.2,86.2],[7.8,85.4]],
 // The shops on the north square.
 [[0,-29.8],[-11.5,-31.4]], [[0,-29.8],[10.4,-31],[16.6,-31.4]], [[24.5,-21.08],[23.6,-22.2]]
] as const
export function districtLane(x:number,z:number,width=1.25){
 return districtLanes.some(line=>line.slice(1).some(([u,v],i)=>{
  const [a,b]=line[i]!,dx=u-a,dz=v-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)<width
 }))
}
export function districtGrade(x:number,z:number){
 let influence=0
 for(const {p,w,d0,d1} of districtPlots){
  const dx=Math.max(0,Math.abs(x-p.x)-w),dz=Math.max(0,p.z+d0-z,z-p.z-d1)
  if(dx>=1.5||dz>=1.5)continue
  const edge=Math.hypot(dx,dz)
  const t=Math.max(0,Math.min(1,1-edge/1.5))
  influence=Math.max(influence,t*t*(3-2*t))
 }
 return influence
}
