import type {PersonalCraft} from './personal-fleet.ts'
// Where the pets sit on each boat: to port, above the waterline and ahead, in
// metres, measured on the drawn decks. `size` keeps them off each other.
type Spot=readonly [number,number,number]
const both=(u:number,y:number,v:number):Spot[]=>[[u,y,v],[-u,y,v]]
export const deckPets:Record<PersonalCraft,{size:number,spots:readonly Spot[]}>={
 raft:{size:.52,spots:[...both(.56,.2,1),...both(.5,.2,-1.55)]},kayak:{size:.42,spots:[[0,.39,1.5],[0,.33,-1.05],[0,.34,-1.65],[0,.42,2]]},
 pedal:{size:.46,spots:[[.4,.82,.02],...both(.5,.43,.95),[0,.43,-1]]},banana:{size:.42,spots:[...both(.42,.58,0),...both(.42,.68,-2.05)]},
 motorboat:{size:.48,spots:[...both(.4,.58,-1.5),...both(.4,.76,1.3)]},skiff:{size:.45,spots:[...both(.42,.16,-1.15),...both(.4,.86,1.15)]},
 sailboat:{size:.46,spots:[...both(.45,.19,.7),...both(.42,.19,-1.75)]},yacht:{size:.55,spots:[...both(.45,.38,-3.05),...both(.42,.93,2.45)]},
 catamaran:{size:.6,spots:[...both(.42,.71,-2),...both(1.25,.71,-2.05)]},cruise:{size:.6,spots:[...both(.8,2.43,1.55),...both(.8,2.43,2.3)]}
}
export const petSpot=(id:PersonalCraft,index:number)=>{const {spots}=deckPets[id];return spots[index%spots.length]!}
