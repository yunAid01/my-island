import {takeLog} from '../../src/world/nature/forage.ts'
import {forgeRecipe,rarePlans} from '../../src/world/forge/rare-weapons.ts'
// Actual log collection uses the existing saved regional timber pouch.
// Give precisely the recipe's logs or seed every island for full-rack tests.
export function supplyForge(home,ids=Object.keys(rarePlans)){
 for(const id of ids)for(let i=0;i<forgeRecipe(id).timber;i++)takeLog(home,id)
 return home
}
