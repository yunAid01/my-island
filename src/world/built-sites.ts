// Ground taken by the permanent buildings on the home island.
import {streetBlocked} from './high-street.ts'
import {townBlocked} from './new-town.ts'
import {fishMarketBlocked} from './fish-market.ts'
import {fishingStoreBlocked} from './fishing-store.ts'
import {stationBlocked} from './city.ts'
import {garageBlocked} from './village-garage.ts'
import {mailboxBlocked} from './mailbox.ts'
import {tailorBlocked} from './tailor-shop.ts'
import {nurseryBlocked} from './boksul-yard.ts'
import {barbecueBlocked} from './barbecue.ts'

export const builtSites=(x:number,z:number,online:boolean)=>fishingStoreBlocked(x,z)||fishMarketBlocked(x,z)||stationBlocked(x,z)||streetBlocked(x,z)||barbecueBlocked(x,z)||tailorBlocked(x,z)||townBlocked(x,z)||garageBlocked(x,z)||nurseryBlocked(x,z)||mailboxBlocked(x,z,online)
