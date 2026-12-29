// Every blow of the game shares one clock: the edge meets its target at `contact`
// seconds after the press, whichever move is played, so damage and packets never shift.
export const contact=.53/2.1,moveLength=.78
/** How long both sides stand still when a blow lands. */
export const hitStop=.085
/** Seconds into the drawn move at `age` seconds after the press. A blow that lands
 *  bites for a moment and then catches up, so the move still ends on time. */
export function drawnAge(age:number,lands:boolean){
 if(!lands||age<=contact)return age
 if(age<contact+hitStop)return contact+(age-contact)*.06
 const from=contact+hitStop*.06,left=(age-contact-hitStop)/(moveLength-contact-hitStop)
 return Math.min(moveLength,from+(moveLength-from)*left)
}
/** Seconds the target has been moving since the blow; negative until the bite is over. */
export const reelAge=(age:number)=>age-contact-hitStop
