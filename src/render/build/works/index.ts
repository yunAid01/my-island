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

const makers:Record<string,()=>T.Group>={deck:deckModel,tower:towerModel,swing:swingModel,spring:springModel,
 wheel:wheelModel,round:carouselModel,seesaw:seesawModel,bounce:bounceModel,mill:millModel}
// The order book shows a deck without the long part of its piles.
export const workPicture=(code:number)=>workOf(code)!.shape.wet?deckModel(-1.1):workModel(code)
export const workModel=(code:number)=>makers[workOf(code)!.id]!()
