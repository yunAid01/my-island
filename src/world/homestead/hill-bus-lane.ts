import {hillSlope,slopeWay} from './hill-slope.ts'

/** The round crossing before the big station, where all ways of the hill meet. */
export const stationCross={x:-24.3,z:-99.8,r:2.6} as const
// A level lane over the lawn, between the park and the boulders of the falls,
// passes straight before the friends' two houses and joins the way from the
// house on the hill to the big station. World metres.
export const hillBusLane=[[stationCross.x,stationCross.z],[-13.5,-99.8],[-7.5,-97.7],[-2.5,-96.1],[2,-96],[23.6,-96]] as const
// From the top of the slope over the lawn to the crossing before the big station.
export const slopeTopLane=[[-23.6,-73.05],[-23.6,-76.4],[-25.2,-82],[-26.4,-88],[-25.8,-94],[stationCross.x,stationCross.z]] as const
// The mouth of the slope, where it leaves the lane to the crossing.
export const slopeFootLanes=[[[-57,-39.5],[-52.8,-39.2],[-50.5,-hillSlope.mouth]],[[-48.6,-38.5],[-50.5,-hillSlope.mouth]]] as const
// The whole way of the hill's own minibus: from the station in the village up
// the slope, past the big station and over the lawn to the house. It starts
// beyond the stop, which lies on the lane to the crossing.
export const hillRoad=[[-87,-30.5],[-79.44,-32.39],[-72,-37.5],[-66,-39.7],[-60,-39.6],[-55.6,-38.5],[-52.5,-39.2],...slopeWay.filter((_,i)=>i>3&&i%3===0),[-23.6,-76.4],[-25.2,-82],[-26.4,-88],[-25.8,-94],...hillBusLane,[27,-94],[34,-85],[39.4,-72.8],[49,-77.5],[53,-83],[53,-124.5]] as const
/** Where the bus calls at the big station on its way. */
export const hillCall=[-26.1,-91] as const
