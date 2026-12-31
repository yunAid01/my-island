import type * as T from 'three'
import type {IslandId} from '../../../world/land/islands.ts'
import type {Mason} from './mason.ts'
import type {Weather} from './weathered.ts'
import type {Floor} from './terrace.ts'
import {amazon,amazonFloor} from './amazon.ts'
import {lava,lavaFloor} from './lava.ts'

export type Monument={floor:Floor,weather:Weather,build:(k:Mason,base:T.Object3D)=>(t:number)=>void}
const a:Monument={floor:amazonFloor,weather:{cap:0x7fb548},build:amazon}
export const monuments:Record<IslandId,Monument>={amazon:a,ice:a,lava:{floor:lavaFloor,weather:{cap:0x5a4a52,day:.42},build:lava},sky:a,deep:a,desert:a,squirrel:a,moon:a}
