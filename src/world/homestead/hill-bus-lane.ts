import {westStationApproach} from './west-station-geometry.js'

// A level lane over the lawn, between the park and the boulders of the falls,
// joins the way from the house on the hill to the big station. World metres.
export const hillBusLane=[westStationApproach[1]!,[-16,-99.4],[-8,-98],[0,-95.3],[11,-94.3],[20,-93.7],[27,-94]] as const
// The whole way of the hill's own minibus, from the station to the house. It
// starts inside the forecourt, so that the stop itself lies near the door.
export const hillRoad=[[-46,-100],[-38,-100],...hillBusLane,[34,-85],[39.4,-72.8],[48.5,-79],[51.4,-95],[51,-110],[46,-121],[45.7,-124.5]] as const
