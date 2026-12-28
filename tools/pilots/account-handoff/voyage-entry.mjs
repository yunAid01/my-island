import {localMain as start} from '../../../src/app/session/account-main-local.ts'
import {pass} from '../../../server/account-movement/ground.mjs'
import {voyagePath,encounter} from './voyage-path.mjs'
export const localMain=(...args)=>start(...args,{route:voyagePath,pass,slot:encounter.slot,hp:encounter.hp})
