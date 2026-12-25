import type {Local} from '../../community.ts'
import type {Greet} from './greeting.ts'
export type Guest={dist:number,line:string,local:Local&{greet:Greet}}
