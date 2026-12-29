// Every world keeps its own complete save. Nothing travels between worlds:
// not the house, pets, clothes, miles, tools or quests. The document is named
// after the world and the person, so two worlds can never touch each other.
import {initialAccountProfile} from '../account-profile-fields.js'
export const startMiles=2000
// Each world starts new. The old island's saves are neither read nor changed.
export function firstSave(seat){
 const p=initialAccountProfile(seat%2)
 p.home.miles=startMiles
 return p
}
