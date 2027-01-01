import * as T from 'three'
import {workOf} from '../../../world/build/works.ts'
import {deckModel} from './deck.ts'
import {springModel} from './spring.ts'
import {swingModel} from './swing.ts'
import {towerModel} from './tower.ts'
import {carouselModel} from './carousel.ts'
import {millModel} from './mill.ts'
import {wheelModel} from './wheel.ts'
import {bounceModel,seesawModel} from './yard-play.ts'

import {balloonModel} from './balloon.ts'
import {trainModel} from './train.ts'
import {vikingModel} from './viking.ts'
import {cupsModel} from './cups.ts'
import {slideModel} from './slide.ts'
import {fountainModel,poolModel} from './water.ts'
import {treehouseModel} from './treehouse.ts'
import {pavilionModel} from './pavilion.ts'
import {campfireModel} from './campfire.ts'

const makers:Record<string,()=>T.Group>={deck:deckModel,tower:towerModel,swing:swingModel,spring:springModel,
 wheel:wheelModel,round:carouselModel,seesaw:seesawModel,bounce:bounceModel,mill:millModel,
 balloon:balloonModel,train:trainModel,viking:vikingModel,cups:cupsModel,slide:slideModel,pool:poolModel,treehouse:treehouseModel,pavilion:pavilionModel,campfire:campfireModel,fountain:fountainModel}
// The order book shows a deck without the long part of its piles.
export const workPicture=(code:number)=>workOf(code)!.shape.wet?deckModel(-1.1):workModel(code)
export const workModel=(code:number)=>makers[workOf(code)!.id]!()
