import type {Settlement} from '../land/settlement.ts'
export const stationSize:Readonly<{half:number;back:number;front:number}>
export const westStation:Readonly<{x:number;z:number;yaw:number;seaExpress:true}>
export const westStationDoor:Readonly<{x:number;z:number}>
export const westStationApproach:readonly (readonly [number,number])[]
export const westStationLot:Readonly<{left:number;right:number;back:number;front:number}>
export function westStationBlocked(x:number,z:number):boolean
export function atPierGate(x:number,z:number):boolean
export function westStationBoarding(x:number,z:number):boolean
export function westStationReserved(x:number,z:number,margin?:number):boolean
export function westStationPlacementReserved(x:number,z:number):boolean
export function westStationConflicts(s:Pick<Settlement,'decor'|'freePlots'>):{decor:{i:number;x:number;z:number}[];plots:{x:number;z:number}[]}
