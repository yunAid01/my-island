import type * as T from 'three'
import type {Region} from '../../../world/land/terrain.ts'
import {newcomer} from '../newcomers/newcomer.ts'
import type {Newcomer} from '../newcomers/kit.ts'
import {sky,deep} from './sky-deep.ts'
import {moon,squirrel} from './moon-squirrel.ts'

const towns:Partial<Record<Region,readonly Newcomer[]>>={sky,deep,moon,squirrel}
export function townsfolk(model:T.Group,id:Region,index:number){
 const person=towns[id]?.[index]
 if(!person)return undefined
 model.name='folk-'+id+'-'+index
 return newcomer(model,person,(index+1)*1.83).perform
}
