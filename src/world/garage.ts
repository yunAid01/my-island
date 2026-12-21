// Speed relative to walking. Radius is the clearance around the seat in world units.
export const vehicles={
 bike:     {name:'자전거',  price:0,   speed:1.38,radius:.48},
 motorbike:{name:'오토바이',price:600, speed:1.9, radius:.58},
 car:      {name:'자동차',  price:1500,speed:2.2, radius:.94},
 tank:     {name:'탱크',    price:3200,speed:1.5, radius:1.02},
 dragon:   {name:'왕용용이',price:7500,speed:2.45,radius:1.05}
} as const
export type Vehicle=keyof typeof vehicles
type Wallet={miles:number,garage?:Vehicle[]}

export function isVehicle(id:unknown):id is Vehicle{
 return typeof id==='string'&&Object.hasOwn(vehicles,id)
}
export function validGarage(value:unknown):value is Vehicle[]{
 return Array.isArray(value)&&value.length<=4&&value.every(id=>isVehicle(id)&&id!=='bike')&&new Set(value).size===value.length
}
export function ownsVehicle(s:Wallet,id:Vehicle){
 return id==='bike'||!!s.garage?.includes(id)
}
export function buyVehicle(s:Wallet,id:unknown){
 if(!isVehicle(id)||ownsVehicle(s,id)||!Number.isSafeInteger(s.miles)||s.miles<vehicles[id].price)return false
 s.garage=[...(s.garage??[]),id]
 s.miles-=vehicles[id].price
 return true
}
