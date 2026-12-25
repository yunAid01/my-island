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
 [[0,-9],[0,-40.6],[11.8,-40.6],[24.6,-40.6],[24.6,-43]], [[11.8,-40.6],[11.8,-43.4]]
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
  if(Math.abs(x-p.x)>=w+1.5||z<=p.z+d0-1.5||z>=p.z+d1+1.5)continue
  const edge=Math.hypot(Math.max(0,Math.abs(x-p.x)-w),Math.max(0,p.z+d0-z,z-p.z-d1))
  const t=Math.max(0,Math.min(1,1-edge/1.5))
  influence=Math.max(influence,t*t*(3-2*t))
 }
 return influence
}
