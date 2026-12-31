type Spot={x:number,y:number,z:number}
/** A coin or parcel that lies on the ground, still to be fetched. */
export type Loose=Readonly<Spot>&{readonly gift:boolean}
/** Where the pets and the coins meet. The reward is in the bag before anything falls, so whatever
 *  happens here is only for show. `watched` is set by the pets in every frame in which they look after it: with nobody
 *  to fetch them, the coins fly to the hunter by themselves. */
export const litter:{watched:boolean,magnet:boolean,lying?:(t:number)=>readonly Loose[],
 /** A pet picks one up. `mouth` says where it is held from then on. */
 scoop?:(piece:Loose,mouth:()=>Spot|undefined,t:number)=>void,
 /** All that is carried goes over to the hunter. */
 deliver?:(t:number)=>void}={watched:false,magnet:false}
