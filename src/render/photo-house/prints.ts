import type {Joiner} from '../parts/house-kit.ts'

// Small printed views of the island for props: each a few flat pieces of paper.
const paper=0xfffdf4,views=[
 {sky:0x9fdcf0,land:0x7cc05e,far:0x4f9f6c,mark:0xffd75e},{sky:0xffd3a0,land:0x3f8fb8,far:0xf59a6b,mark:0xfff0b8},
 {sky:0xbfe3f5,land:0xf4f8fb,far:0xa9c9df,mark:0xffffff},{sky:0x46548f,land:0x3f7b63,far:0x2e4f66,mark:0xfff2a8},{sky:0xffd9e4,land:0x9ccf7a,far:0xf29ab4,mark:0xfffdf4}
] as const
/** A view w wide and h high facing +z, its middle at x, y. */
export function view(k:Joiner,n:number,x:number,y:number,z:number,w:number,h:number){
 const v=views[n%views.length]!
 k.box(v.sky,x,y,z,w,h,.012,undefined,0);k.box(v.land,x,y-h*.34,z+.008,w,h*.32,.012,undefined,0)
 k.pole(v.mark,x+w*.24,y+h*.24,z+.008,h*.11,.012,{rx:Math.PI/2},0);for(const [u,r] of [[-.26,.2],[-.02,.15]] as const)k.box(v.far,x+w*u,y-h*.15,z+.005,h*r*1.5,h*r*1.5,.012,{rz:Math.PI/4},0)
}
export function polaroid(k:Joiner,n:number,x:number,y:number,z:number,size:number){
 k.box(paper,x,y,z,size,size*1.18,.03,undefined,0);view(k,n,x,y+size*.08,z+.02,size*.84,size*.84)
}
