import {bedsPerField} from './fields.ts'

export type FieldScope='private'|'shared'|'unavailable'
// The original four beds are the only shared fixed slots. An online session
// without its garden transport must not silently mutate them in a local save.
export function fixedFieldScope(slot:number,online:boolean,synchronized:boolean):FieldScope{
 if(slot>=bedsPerField||!online)return 'private'
 return synchronized?'shared':'unavailable'
}
