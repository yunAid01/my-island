import {railCrossings} from '../island-rail/route.ts'

// The village roads out to the four level crossings of the home islands, each
// passing the end steps of a platform with room for a minibus.
// The third runs along the front of 깜깜끝역, with the stops of two buses on it. World metres, from the village outward.
export const gateLanes=[
 [[-31,34.35],[-50,34.35],[-62,39.3],[-85,39.3],[-93,40.5],railCrossings[0]!],
 [[26,41.7],[31,41.6],[80,40.6],[95,40.6],railCrossings[1]!],
 [[-24.5,-21.08],[-29.6,-23.6],[-31,-30],[-41,-36.6],[-48,-38.4],[-54,-38.9],[-60,-39.9],[-66,-39.7],[-72,-37.5],[-79.44,-32.39],[-87,-30.5],[-93,-30.6],railCrossings[2]!],
 [[24.6,-40.6],[28.6,-36.6],[32,-34.4],[90,-34.2],[101,-33.8],[107,-34.1],railCrossings[3]!]
] as const
