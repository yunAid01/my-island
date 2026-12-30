import {stepGarden} from './hill-steps.ts'
import {railStair,stairFlights} from '../../world/homestead/rail-stairs.ts'
import type {Joiner} from '../parts/house-kit.ts'

// A limestone flight with darker cheeks, timber rails and brass post caps.
export function railStairs(k:Joiner){
 const {x,z,side,top,end,rise}=railStair
 const stone=[0xddd1b8,0xe6dcc6,0xeae0cb,0xdacdb6],cap=0xfff3d7,oak=0x96603d,iron=0x455762
 k.within(x,0,z,{ry:Math.atan2(.8,.6)},()=>{
  for(let j=0;j<9;j++)for(const s of [-1,0,1]){
   const d=top-(j+.5)*.76
   k.box(stone[(j+s+1)%4]!,s*.82+.09*Math.sin(j),6.91,d,.78,.07,.72,{ry:.035*Math.cos(j+s)},.04)
  }
  for(const [start,finish,y,n] of stairFlights){
   const run=(finish-start)/n,drop=n===1?0:rise
   for(let i=0;i<n;i++){
    const d=start+(i+.5)*run,h=y-i*drop
    const cut=.42*Math.sin(i*2.1+start)
    for(const sign of [-1,1])k.box(stone[(i+sign+1)%4]!,(sign*side+cut)/2,h-.22,d,side-sign*cut-.012,.45,run+.01,undefined,.045)
    for(const sign of [-1,1]){
     if(i%2===0)stepGarden(k,sign*(side+.30),h-.03,d+run*.16,Math.round(d*2)+sign,sign)
    }
   }
   for(const s of [-side,side]){
    for(const a of [.53,1.08])k.tube(a===.53?iron:oak,a===.53?.035:.07,[[s,y+a,start],[s,y+a-drop*n,finish]],8)
    for(let i=0;i<n;i++){
     const d=start+i*run,h=y-i*drop
     if(i%6===0)post(s,d,h)
     else k.pole(iron,s,h+.76,d,.024,.55)
    }
   }
  }
  for(const s of [-side,side])post(s,end,0)
  function post(s:number,d:number,h:number){
   k.box(0xc2b29a,s,h+.02,d,.39,.56,.37,undefined,.04)
   k.box(cap,s,h+.29,d,.43,.1,.4,undefined,.04)
   k.pole(iron,s,h+.72,d,.083,.85)
   k.pole(oak,s,h+1.15,d,.108,.09)
  }
 })
}
