import type * as T from 'three'
import {workModel} from '../../src/render/build/works/index.ts'
// The third page, five to a picture: `more.ts` and `more-b.ts`.
export const line=(codes:readonly (readonly [number,number])[])=>codes.map(([code,x])=>({name:String(code),object:workModel(code) as T.Object3D,x}))
export const row=()=>line([[329,-14],[330,-7.5],[331,0],[332,7.2],[333,13.2]])
