import {railLoop,type Spot} from './route.ts'

// The loop as arc length, with a coarse grid so that any spot on the island
// finds its nearest piece of line without walking all of it.
const n=railLoop.length
const at:number[]=[0]
for(let i=0;i<n;i++){const [a,b]=railLoop[i]!,[c,d]=railLoop[(i+1)%n]!;at.push(at[i]!+Math.hypot(c-a,d-b))}
export const railLength=at[n]!
const wrap=(d:number)=>((d%railLength)+railLength)%railLength
export function railAt(distance:number){
 const d=wrap(distance)
 let i=Math.min(n-1,Math.floor(d/railLength*n))
 while(at[i]!>d)i--
 while(at[i+1]!<d)i++
 const [a,b]=railLoop[i]!,[c,e]=railLoop[(i+1)%n]!,t=(d-at[i]!)/(at[i+1]!-at[i]!||1)
 return {x:a+(c-a)*t,z:b+(e-b)*t,yaw:Math.atan2(c-a,e-b),i,t}
}
export const railReach=10
const grid=new Map<number,number[]>(),key=(x:number,z:number)=>Math.floor(x/railReach)*1000+Math.floor(z/railReach)
// Every point is listed in its own cell and the eight around it, so a walker
// far from the line is done after one look.
railLoop.forEach(([x,z],i)=>{
 for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
  const k=key(x+u*railReach,z+v*railReach),cell=grid.get(k)
  if(cell)cell.push(i);else grid.set(k,[i])
 }
})
// Nearest point of the line within its reach: `d` metres off, `s` along it.
export function railNear(x:number,z:number){
 const cell=grid.get(key(x,z))
 if(!cell)return undefined
 let best=-1,near=railReach**2
 for(const i of cell){
  const [a,b]=railLoop[i]!,q=(a-x)**2+(b-z)**2
  if(q<near){near=q;best=i}
 }
 if(best<0)return undefined
 let d=Infinity,s=0,side=1
 for(const i of [(best+n-1)%n,best]){
  const [a,b]=railLoop[i]!,[c,e]=railLoop[(i+1)%n]!,l=at[i+1]!-at[i]!
  const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(e-b))/(l*l||1))),u=x-a-(c-a)*t,v=z-b-(e-b)*t,q=Math.hypot(u,v)
  if(q<d){d=q;s=at[i]!+l*t;side=(c-a)*v-(e-b)*u<0?-1:1}
 }
 return {d,s,side}
}
export const along=([x,z]:Spot)=>railNear(x,z)!.s
// Shortest way round from one place on the loop to another, forward positive.
export const ahead=(from:number,to:number)=>{const d=wrap(to-from);return d>railLength/2?d-railLength:d}
