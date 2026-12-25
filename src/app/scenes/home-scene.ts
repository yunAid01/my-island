import * as T from 'three'
import {landscape} from '../../render/land.ts'
import {landmarks} from '../../render/landmarks.ts'
import {village} from '../../render/village.ts'
import {friend} from '../../render/friends.ts'
import {plazaFir} from '../../render/plaza-fir.ts'
import {breeze} from '../../render/breeze.ts'
import {concertStage} from '../../render/concert-stage.ts'
import {petShopExterior} from '../../render/pet-shop-exterior.ts'
import {tailorShop} from '../../render/tailor-shop.ts'
import {villageGarage} from '../../render/village-garage.ts'
import {nursery} from '../../render/nursery.ts'
import {countryStation} from '../../render/city.ts'
import {fishMarketView} from '../../render/fish-market.ts'
import {fishingStoreExterior} from '../../render/fishing-store.ts'
import {watercraftSign} from '../../render/watercraft-ride.ts'
import {shopCrewView} from '../../render/shop-crew.ts'
import {barbecuePark} from '../../render/barbecue-park.ts'
import {barbecueCenter} from '../../world/barbecue.ts'

// Build the original home scene in its existing order; runtime wiring stays separate.
export function homeScene(scene:T.Scene){
 const home=new T.Scene()
 scene.add(home)
 const water=landscape(home,'home',0)
 landmarks(home,'home',0)
 const orchard:T.Group[]=[]
 const gifts=village(home,orchard),players=[friend(scene,false),friend(scene,true)] as const
 const fir=plazaFir(home)
 const gust=breeze(home)
 const stage=concertStage(home)
 tailorShop(home);petShopExterior(home)
 const showroom=villageGarage(home)
 const daycare=nursery(home)
 countryStation(home)
 const fishMarket=fishMarketView(home)
 fishingStoreExterior(home)
 watercraftSign(home)
 const crewShops=shopCrewView(home)
 const park=barbecuePark(home,barbecueCenter.x,barbecueCenter.z)
 return {home,water,orchard,gifts,players,fir,gust,stage,showroom,daycare,fishMarket,crewShops,park}
}
