import {hillSlope,slopeWay} from './hill-slope.ts'

/** The round crossing before the big station, where all ways of the hill meet. */
export const stationCross={x:-24,z:-100,r:2.6} as const
// A level lane over the lawn, between the park and the boulders of the falls,
// passes straight before the friends' two houses and turns down to the way from
// the top of the stairs to the house on the hill. World metres.
// From the top of the slope over the lawn to the crossing before the big station.
export const slopeTopLane=[[-23.6,-73.05],[-23.6,-76.4],[-24,-80],[stationCross.x,stationCross.z]] as const
// The mouth of the slope, where it leaves the lane to the crossing.
export const slopeFootLanes=[[[-57,-39.5],[-52.8,-39.2],[-50.5,-hillSlope.mouth]],[[-48.6,-38.5],[-50.5,-hillSlope.mouth]]] as const
// The whole way of the hill's own minibus: from the station in the village up
// the slope, past the big station and along the park to the house. It starts
// beyond the stop, which lies on the lane to the crossing.
export const hillRoad=[[-87,-30.5],[-79.44,-32.39],[-72,-37.5],[-66,-39.7],[-60,-39.6],[-55.6,-38.5],[-52.5,-39.2],...slopeWay.filter((_,i)=>i>3&&i%3===0),[-23.6,-76.4],[-24,-80],[-24,-94],[-24,-108],[-23.1,-110.1],[-21,-111],[13,-111],[15.1,-111.9],[16,-114],[16,-132.5]] as const
/** Where the bus calls at the big station on its way. */
export const hillCall=[-24,-94] as const
