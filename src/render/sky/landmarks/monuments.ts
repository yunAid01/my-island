import type * as T from 'three'
import type {IslandId} from '../../../world/land/islands.ts'
import type {Mason} from './mason.ts'
import type {Weather} from './weathered.ts'
import type {Floor} from './terrace.ts'
import {amazon,amazonFloor} from './amazon.ts'
import {desert,desertFloor} from './desert.ts'
import {moon,moonFloor} from './moon.ts'
import {squirrel,squirrelFloor} from './squirrel.ts'
import {deep,deepFloor} from './deep.ts'
import {ice,iceFloor} from './ice.ts'
import {sky,skyFloor} from './sky.ts'
import {lava,lavaFloor} from './lava.ts'

export type Monument={floor:Floor,weather:Weather,build:(k:Mason,base:T.Object3D)=>(t:number)=>void}
export const monuments:Record<IslandId,Monument>={
 amazon:{floor:amazonFloor,weather:{cap:0x7fb548},build:amazon},
 ice:{floor:iceFloor,weather:{cap:0xf6fbff},build:ice},
 lava:{floor:lavaFloor,weather:{cap:0x5a4a52,day:.42},build:lava},
 sky:{floor:skyFloor,weather:{cap:0x9fd97a,grain:.2},build:sky},
 deep:{floor:deepFloor,weather:{cap:0x4fae9a},build:deep},
 desert:{floor:desertFloor,weather:{cap:0xf2d193},build:desert},
 squirrel:{floor:squirrelFloor,weather:{cap:0xb9a24a,grain:.25},build:squirrel},
 moon:{floor:moonFloor,weather:{cap:0xe4e0fa,grain:.3},build:moon}
}
