import { FishingChallenge } from '../../../world/fishing/encounter/fishing-challenge.ts'
import { fightLane } from './fishing-view.ts'
export function fightPose(struck:number,c:FishingChallenge,t:number){
  const s=c.snapshot(t)
  // Seen from behind the angler, screen right is the line's left.
  return {lateral:-(2*s.position-1)*fightLane().half,heading:-s.direction,speed:Math.min(1,s.motionSpeed/(c.speed*1.65)),submerged:s.submerged,
   burst:s.pattern==='burst'&&s.phase==='react',strike:struck<0?-1:t-struck}
}
