import {trees} from '../land/walk.ts'
import {span} from '../harbor/harbor.ts'
// Pilot selects one canonical orchard tree; coordinates derive from the
// existing visual map. Server frozen catalog remains authoritative.
const slot=8,[x,z]=trees[slot]
export const accountSharedTree={slot,id:'home:0:tree:'+slot,x:x*span,z:z*span} as const
