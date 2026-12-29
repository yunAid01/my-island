import {kindOf} from '../../world/build/kinds.ts'
import {grid,type Piece} from '../../world/build/pieces.ts'
import {line,snap} from '../../world/build/rules.ts'
import type {Site} from '../../world/build/site.ts'
import type {Touch} from './gestures.ts'
import type {BuildView} from './view.ts'

// Where a piece in the hand would go for a finger on the glass.
export function target(view:BuildView,role:number,site:Site,p:Piece,at:Touch,magnet:boolean){
 const hit=view.pick(at.x,at.y,site),{x,z}=kindOf(p.code)!.flat?hit:view.rest(hit,at.x,at.y),q=grid(role,{...p,x,z})
 return magnet?snap(role,site,q):q
}
export function row(view:BuildView,role:number,site:Site,p:Piece,at:Touch,start:Touch,magnet:boolean){
 const from=view.rest(view.pick(start.x,start.y,site),start.x,start.y)
 return line(role,site,p,from,view.level(at.x,at.y,from.y),magnet)
}
export const hint=(brush?:Piece,chosen?:Piece)=>brush?kindOf(brush.code)!.run?'눌러서 놓고, 쭉 끌면 한 줄로 이어져.':'놓을 자리를 눌러 줘.':chosen?'끌어서 옮기거나 방향과 색을 바꿔 봐.':'조각을 고르거나, 놓인 것을 눌러 봐.'
