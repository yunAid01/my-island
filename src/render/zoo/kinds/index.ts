import type {Kind,Plan} from '../plan.ts'
import {elephant,rhino} from './giants.ts'
import {deer,giraffe,zebra} from './hoofed.ts'
import {bear,lion,panda,tiger} from './hunters.ts'
import {flamingo,seal} from './water.ts'

/** How an animal looks. Does and lionesses share everything with their kind but the antlers and the mane. */
export type Look=Kind|'doe'|'lioness'
export const kinds:Record<Look,()=>Plan>={elephant,rhino,deer:()=>deer(),doe:()=>deer(false),lion:()=>lion(),lioness:()=>lion(false),giraffe,zebra,bear,panda,tiger,flamingo,seal}
