import type {Spot} from '../../homestead/wild-shore.ts'

// The village street from the crossing to the high road carries every bus of the
// terminal, so it is paved wide enough for two; and the lay-by of the last stop
// in the street of the halls. Two bends are filled in where the street meets the
// high road, and the road to the mine goes round the campfire.
export const wideLanes:readonly (readonly Spot[])[]=[
 ...[-.9,.9].map((x):Spot[]=>[[x,79],[x,42]]),[[76.4,122.6],[75.4,130]],
 [[-3,40],[-7.6,35.4]],[[-4.9,36.2],[.2,36.3]],[[-1,39.6],[3.6,35.2]],
 [[-4.4,-15.4],[-6.8,-19.6],[-7.4,-25],[-4.6,-31.5],[-.6,-37.4],[4,-40.4]]
]
