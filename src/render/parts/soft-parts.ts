import * as T from 'three'
import {ball,both,grow,limb,melt,type Field,type Paint,type Piece} from './soft-form.ts'

// Small parts every soft-sculpted animal shares: cloth, cheeks, nose and mouth.
const ink=0x2b262c,blush=0xf0a596
export const mix=(a:number,b:number,t:number)=>{const k=T.MathUtils.clamp(t,0,1),part=(s:number)=>Math.round((a>>s&255)*(1-k)+(b>>s&255)*k)<<s;return part(16)|part(8)|part(0)}
// A patch of another colour lies a hair above the skin it covers.
export const patch=(on:Field,where:Field,paint:Paint,lift=.012,cell=.045):Piece=>({form:grow(on,lift*.5),within:where,paint,cell})
export const cloth=(on:Field,where:Field,paint:Paint,thick=.032,cell=.045):Piece=>({form:grow(on,thick),within:where,lip:thick*1.2,paint,cell})
export const cheeks=(on:Field,x:number,y:number,z:number,c=blush)=>patch(on,both(ball(x,y,z,.1,.065,.16)),c,.009,.04)
export const nose=(x:number,y:number,z:number,w:number,h:number,c=ink):Piece=>({form:melt(.04,ball(x,y,z,w,h,h*.8),ball(x,y-h*.6,z-.01,w*.45,h*.6,h*.6)),paint:c,cell:.022})
// Two soft curves meeting under the nose.
export const smile=(y:number,z:number,w=.075,c=0x6b3f3a):Piece=>({form:both(limb([[0,y+.028,z],[w*.45,y,z+.002],[w,y+.004,z-.014],[w*1.35,y+.034,z-.04]],[.011,.013,.012,.008])),paint:c,cell:.018})
export const brow=(x:number,y:number,z:number,tilt:number,c:number,w=.075):Piece=>({form:both(limb([[x-w,y+tilt*w,z+.02],[x,y+.012,z+.012],[x+w,y-tilt*w,z-.03]],[.014,.021,.013])),paint:c,cell:.018})
