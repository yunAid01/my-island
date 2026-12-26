import {cityBlocks,inBlock} from './city-district.ts'
// Follow camera: the usual offset is (5,10,10) from the player. Shorten it
// until the eye is clear of every building, so walls never fill the view.
export function insideBlock(x:number,z:number,y:number,m=.6){
 return cityBlocks.some(b=>y<b.h+3&&inBlock(b,x,z,m))
}
export function cameraOffset(x:number,z:number){return cameraView(x,z).k}
// Prefer the usual angle, pulled in a little; in tight lanes rise over the
// rooftops rather than pressing against the player; steep views come last.
export function cameraView(x:number,z:number){
 const clear=(dx:number,dy:number,dz:number)=>!insideBlock(x+dx,z+dz,dy,.6)
 for(const side of [1,-1])for(let k=1;k>=.7;k-=.05)if(clear(5*k*side,10*k,10*k))return {dx:5*k*side,dy:10*k,dz:10*k,k:+k.toFixed(2)}
 for(const [dx,dy,dz] of [[2,14,5],[-2,14,5],[0,15,3]] as const)if(clear(dx,dy,dz))return {dx,dy,dz,k:.5}
 for(const side of [1,-1])for(let k=.65;k>=.45;k-=.05)if(clear(5*k*side,10*k,10*k))return {dx:5*k*side,dy:10*k,dz:10*k,k:+k.toFixed(2)}
 for(const [dx,dz] of [[0,1.2],[0,-1.2],[1.2,0],[-1.2,0]] as const)if(clear(dx,14,dz))return {dx,dy:14,dz,k:.3}
 return {dx:0,dy:32,dz:.3,k:.3}
}
