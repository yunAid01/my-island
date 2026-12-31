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
/** What the hand feels: the bite comes `quick` seconds after the press, and the next swing may follow after `swingTime`. */
export const quick=.12,swingTime=.44
/** Where the drawn move is, `s` seconds after the press. The wind-up is hurried most, so a press answers at once. */
export const paced=(s:number,whole=swingTime)=>s<=quick?s/quick*contact:Math.min(moveLength,contact+(s-quick)/(whole-quick)*(moveLength-contact))
/** Where a friend's move is, `since` seconds after they said it was at `drawn`: it runs on at the pace it has over there. */
export function carriedOn(drawn:number,since:number){
 const s=drawn<=contact?drawn/contact*quick:quick+(drawn-contact)/(moveLength-contact)*(swingTime-quick)
 return paced(s+Math.max(0,since))
}
