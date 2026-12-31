import type * as T from 'three'
import type {IslandId} from '../../../world/land/islands.ts'
import {mason,type Mason} from '../../sky/landmarks/mason.ts'
import {fire,type Fire} from '../../sky/landmarks/fire.ts'
import {mastShoe,survey,type Dock} from './frame.ts'
import {iceDock} from './ice.ts'
import {lavaDock} from './lava.ts'
import {skyDock} from './sky.ts'
import {amazonDock} from './amazon.ts'
import {deepDock} from './deep.ts'
import {desertDock} from './desert.ts'
import {squirrelDock} from './squirrel.ts'
import {moonDock} from './moon.ts'

// The pier of each travel island. `cap` is what gathers on its top faces,
// `bay` the distance between posts, `metal` the shoe of the flag pole.
type Look={bay:number,cap:number,metal:number,build:(k:Mason,d:Dock)=>Fire[]|void}
const looks:Record<IslandId,Look>={
 ice:{bay:2.4,cap:0xf6fbff,metal:0x2f4a63,build:iceDock},lava:{bay:2.2,cap:0x8d7a7c,metal:0x35292f,build:lavaDock},
 sky:{bay:3.1,cap:0xffffff,metal:0xe2b04a,build:skyDock},amazon:{bay:2.1,cap:0x86a94e,metal:0x4f3423,build:amazonDock},
 deep:{bay:3.3,cap:0xcfe0cf,metal:0x5d6f9c,build:deepDock},desert:{bay:2.2,cap:0xf6dcab,metal:0x7a4c2c,build:desertDock},
 squirrel:{bay:2.2,cap:0xa3a544,metal:0x4a2d1b,build:squirrelDock},moon:{bay:2.2,cap:0xe4e2f6,metal:0x4c4a82,build:moonDock}
}
export function dock(port:T.Object3D,id:IslandId,seed:number){
 const {bay,cap,metal,build}=looks[id],k=mason(id.charCodeAt(0)*31+id.length),d=survey(id,seed,bay),flames=build(k,d)
 mastShoe(k,d,metal);k.finish(port,'dock-'+id,{cap,grain:.45})
 return flames?fire(port,flames):undefined
}
