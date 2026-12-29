import * as T from 'three'
import {workOf} from '../../../world/build/works.ts'
import {deckModel} from './deck.ts'
import {springModel} from './spring.ts'
import {swingModel} from './swing.ts'
import {towerModel} from './tower.ts'

const makers:Record<string,()=>T.Group>={deck:deckModel,tower:towerModel,swing:swingModel,spring:springModel}
// The order book shows a deck without the long part of its piles.
export const workPicture=(code:number)=>workOf(code)!.shape.wet?deckModel(-1.1):workModel(code)
export const workModel=(code:number)=>makers[workOf(code)!.id]!()
