import {railCrossings} from '../island-rail/route.ts'

// The village roads out to the four level crossings of the home islands, each
// passing the end steps of a platform with room for a minibus.
// The third runs along the front of 깜깜끝역, with the stops of two buses on it. World metres, from the village outward.
export const gateLanes=[
 [[-31,34.35],[-44,37],[-58.8,38.7],[-73,39.5],[-85,39],[-93,40.5],railCrossings[0]!],
 [[26,41.7],[31,41.7],[41,38.6],[49.6,35.9],[55.1,37],[67,39],[80,40.8],[91,40.6],[95,40.7],railCrossings[1]!],
 [[-24.5,-21.08],[-29.6,-23.6],[-31,-30],[-41,-36.6],[-48,-38.4],[-54,-38.9],[-60,-39.9],[-66,-39.7],[-72,-37.5],[-79.44,-32.39],[-87,-30.5],[-93,-30.6],railCrossings[2]!],
 [[24.6,-40.6],[28.6,-36.6],[36,-34.6],[43.6,-34.4],[50.5,-37.2],[65,-36.5],[75,-35],[90,-34.2],[101,-33.6],[107,-34.1],railCrossings[3]!]
] as const
