import * as T from 'three'
import {landscape} from '../../render/land/land.ts'
import {landmarks} from '../../render/quests/landmarks.ts'
import {village} from '../../render/plaza/village.ts'
import {friend} from '../../render/people/friends.ts'
import {plazaFir} from '../../render/plants/plaza-fir.ts'
import {breeze} from '../../render/sky/breeze.ts'
import {standOf} from '../../render/timber/stand.ts'
import {concertStage} from '../../render/plaza/concert-stage.ts'
import {tailorShop} from '../../render/wardrobe/tailor-shop.ts'
import {villageGarage} from '../../render/vehicles/village-garage.ts'
import {nursery} from '../../render/homes/nursery.ts'
import {countryStation} from '../../render/city/city.ts'
import {fishMarketView} from '../../render/fishing/market/fish-market.ts'
import {fishingStoreExterior} from '../../render/fishing/market/fishing-store.ts'
import {watercraftSign} from '../../render/boats/watercraft-ride.ts'
import {prepareKeepers} from '../../render/people/shop-crew.ts'
import {barbecuePark} from '../../render/plaza/barbecue-park.ts'
import {barbecueCenter} from '../../world/plaza/barbecue.ts'

// Build the original home scene in its existing order; runtime wiring stays separate.
export function homeScene(scene:T.Scene){
 const home=new T.Scene()
 scene.add(home)
 const water=landscape(home,'home',0)
 landmarks(home,'home',0)
 const gifts=village(home),players=[friend(scene,false),friend(scene,true)] as const
 const fir=plazaFir(home)
 const gust=breeze(home)
 const woods=standOf(home),stage=concertStage(home)
 tailorShop(home)
 const showroom=villageGarage(home)
 const daycare=nursery(home)
 countryStation(home)
 const fishMarket=fishMarketView(home)
 fishingStoreExterior(home)
 watercraftSign(home)
 const crewShops=prepareKeepers()
 const park=barbecuePark(home,barbecueCenter.x,barbecueCenter.z)
 return {home,water,woods,gifts,players,fir,gust,stage,showroom,daycare,fishMarket,crewShops,park}
}
