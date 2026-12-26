import type {StopId} from '../../../world/island-rail/route.ts'
import {breakfastStation} from './breakfast.ts'
import {gatherStation} from './gather.ts'
import {lanternStation} from './lantern.ts'
import type {Station} from './platform.ts'
import {sparkleStation} from './sparkle.ts'
import {sunsetStation} from './sunset.ts'

export const stationModels:Record<StopId,()=>Station>={sunset:sunsetStation,breakfast:breakfastStation,lantern:lanternStation,sparkle:sparkleStation,gather:gatherStation}
