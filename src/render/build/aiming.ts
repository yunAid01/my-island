import {heavy,kindOf,type Kind} from '../../world/build/kinds.ts'
import {grid,type Piece} from '../../world/build/pieces.ts'
import {line,ownIsland,snap,tryPiece,type World} from '../../world/build/rules.ts'
import {backYard,hillLot,plotHome} from '../../world/build/plots.ts'
import {nearestPier} from '../../world/build/shoreline.ts'
import type {Site} from '../../world/build/site.ts'
import type {Touch} from './gestures.ts'
import type {BuildView} from './view.ts'

// The table opens over the owner when they stand on their own ground.
export function begin(view:BuildView,role:number,p:{x:number,y:number,z:number}){
 if(ownIsland(role,p.x,p.z))view.go(p.x,p.z-Math.max(0,p.y)*.77)
}
// Where a piece in the hand would go for a finger on the glass.
export function target(view:BuildView,role:number,site:Site,p:Piece,at:Touch,magnet:boolean){
 const kind=kindOf(p.code)!,{x,z}=spot(view,kind,site,at),q=grid(role,{...p,x,z})
 return magnet?snap(role,site,q):q
}
// A pier is pointed at low over the beach, a big build at the bare ground.
function spot(view:BuildView,kind:Kind,site:Site,at:Touch):{x:number,z:number}{
 if(kind.wet)return view.level(at.x,at.y,-1.2)
 if(heavy(kind))return view.floor(at.x,at.y)
 const hit=view.pick(at.x,at.y,site)
 return kind.flat?hit:view.rest(hit,at.x,at.y)
}
// Taking a pier in hand looks out over the closest beach where it fits.
export function seek(view:BuildView,world:World,site:Site,p:Piece){
 if(!kindOf(p.code)!.wet)return ''
 const fit=(x:number,z:number)=>{const q=snap(world.role,site,grid(world.role,{...p,x,z}));return tryPiece(site,world,q).error?undefined:q}
 const at=nearestPier(view.focus,fit)??nearestPier(world.role===hillLot?backYard:plotHome(world.role)!,fit)
 if(!at)return '여기에는 데크를 놓을 바닷가가 없어.'
 view.go(at.x,at.z);return ''
}
export function row(view:BuildView,role:number,site:Site,p:Piece,at:Touch,start:Touch,magnet:boolean){
 const from=view.rest(view.pick(start.x,start.y,site),start.x,start.y)
 return line(role,site,p,from,view.level(at.x,at.y,from.y),magnet)
}
export const hint=(brush?:Piece,chosen?:Piece)=>brush?kindOf(brush.code)!.run?'눌러서 놓고, 쭉 끌면 한 줄로 이어져.':kindOf(brush.code)!.wet?'바닷가 근처를 눌러 줘. 바다 쪽으로 알아서 뻗어 나가.':'놓을 자리를 눌러 줘.':chosen?!heavy(kindOf(chosen.code)!)?'끌어서 옮기거나 방향과 색을 바꿔 봐.':'끌어서 옮기거나 방향을 돌려 봐.':'조각을 고르거나, 놓인 것을 눌러 봐.'
