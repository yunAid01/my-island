import {paced,quick,swingTime} from './beat.ts'
/** One weapon arm. A press during a swing is kept and follows on by itself, so tapping fast never loses one.
 *  Every swing asks `begin` where to face and what it is meant for, and `land` is told that when the edge arrives. */
export function weaponArm<Aim>(begin:(t:number)=>Aim,land:(aim:Aim,t:number)=>void){
 let at=-Infinity,again=false,due=false,aim:Aim
 function start(t:number){at=t;again=false;due=true;aim=begin(t)}
 return {
  press(t:number){if(t-at<swingTime&&t>=at)again=true;else start(t)},
  tick(t:number){
   if(due&&t-at>=quick){due=false;land(aim,t)}
   // The next swing starts where the last one ended, not a frame late.
   if(again&&t-at>=swingTime)start(Math.max(at+swingTime,t-.05))
  },
  /** Seconds into the drawn move, or -1 while the arm rests. */
  age(t:number){const s=t-at;return s>=0&&s<swingTime?paced(s):-1},
  waiting:()=>due,
  cancel(){at=-Infinity;again=due=false}
 }
}
