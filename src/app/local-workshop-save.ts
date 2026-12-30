import { validYardBag,type LocalDecoration,type YardToken } from './local-yard-inventory.ts'
import * as T from 'three'
import { cost,type ProjectKind } from '../world/construction/catalog.ts'
import { type Board } from '../world/construction/project.ts'
import { type Seed,type Garden,type Weather } from '../world/construction/garden.ts'
import { type FencePlan,type PathPlan,type BridgePlan } from '../world/vehicles/custom-links.ts'
import type { Region } from '../world/land/terrain.ts'
import type { Settlement } from '../world/land/settlement.ts'
import { type Site } from './local-content-state.ts'
type Context={scene:T.Scene,notice:(s:string)=>void,home:T.Scene,host:HTMLElement,player:()=>T.Object3D,active:()=>0|1,region:()=>Region,seed:()=>number,available:()=>boolean,ground:(x:number,z:number)=>number|null,blocked:(x:number,z:number)=>boolean,purse:()=>Settlement,save:()=>boolean,reset:()=>void,now:()=>number,weather:()=>Weather,gardenOpen?:()=>boolean}
type Parcel={site:Site,project:ProjectKind,yaw?:number}
type PlantSite={id:string,site:Site};type InteriorPlant={id:string,x:number,z:number,source:Seed['source']}
type Decoration=LocalDecoration
type State={board:Board,parcels:Parcel[],garden:Garden,plants:PlantSite[],gardenInterior?:InteriorPlant[],decor:Decoration[],decorBag?:YardToken[],paths:PathPlan[],fences:FencePlan[],bridges:BridgePlan[]}
const sharedConstructionEnabled=false // Deliberately paused; preserve data and art without live funding actions.
const key='kkuik.local-content.single-world.v1',members=['a','b'],worldId='local-single-world'
const empty=():State=>({board:{worldId,revision:0,members,wallets:{a:cost(),b:cost()},reserved:[],history:[]},parcels:[],garden:{worldId,revision:0,members,inventory:[],specimens:[],collected:[]},plants:[],decor:[],paths:[],fences:[],bridges:[]})
function load():State{try{const s=JSON.parse(localStorage.getItem(key)??'null') as State|null
 if(s&&s.board.worldId===worldId&&s.garden.worldId===worldId&&Array.isArray(s.parcels)&&s.parcels.length<=25&&Array.isArray(s.plants)&&s.plants.length<=50&&Array.isArray(s.decor)&&s.decor.length<=24&&Array.isArray(s.paths)&&Array.isArray(s.fences)&&s.paths.length<=8&&s.fences.length<=8)return {...s,decorBag:validYardBag(s.decorBag),gardenInterior:Array.isArray(s.gardenInterior)&&s.gardenInterior.length<=16?s.gardenInterior.filter(p=>p&&typeof p.id==='string'&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&['seed','sapling'].includes(p.source)):[],bridges:Array.isArray(s.bridges)&&s.bridges.length<=8?s.bridges:[]}
 }catch{}return empty()}
export type {Context,State,Parcel,InteriorPlant,PlantSite,Decoration}
export {sharedConstructionEnabled,key,members,worldId,load}
