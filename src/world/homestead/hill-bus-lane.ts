import {hillSlope,slopeWay} from './hill-slope.ts'

/** The round crossing before the big station, where all ways of the hill meet. */
export const stationCross={x:-24,z:-100,r:2.6} as const
// From the top of the slope over the lawn to the crossing before the big station.
export const slopeTopLane=[[-23.6,-73.05],[-23.6,-76.4],[-24,-80],[stationCross.x,stationCross.z]] as const
// The mouth of the slope, where it leaves the lane to the crossing.
export const slopeFootLanes=[[[-57,-39.5],[-52.8,-39.2],[-50.5,-hillSlope.mouth]],[[-48.6,-38.5],[-50.5,-hillSlope.mouth]]] as const
// The whole bus road of the hill: from the station in the village up the slope,
// past the big station and along the park to the lane of the house. The bus of the
// kindergarten drives all of it, 59 the part on the hill.
export const hillRoad=[[-87,-30.5],[-79.44,-32.39],[-72,-37.5],[-66,-39.7],[-60,-39.6],[-55.6,-38.5],[-52.5,-39.2],...slopeWay.filter((_,i)=>i>3&&i%3===0),[-23.6,-76.4],[-24,-80],[-24,-94],[-24,-108],[-23.1,-110.1],[-21,-111],[13,-111],[15.1,-111.9],[16,-114],[16,-132.5]] as const
