export const shops=[
 {id:'cafe',name:'별콩 커피',x:-17.9,z:23.4,door:{x:-17.9,z:26.2}},
 {id:'furniture',name:'나뭇결 가구점',x:-26.5,z:6.7,door:{x:-26.5,z:9.85}}
] as const
export const streetCorner={x:2.15,z:-5.3}
export function streetLight(epochMs:number){
 const hour=((epochMs/3600000+9)%24+24)%24
 const m=Math.max(0,Math.min(1,Math.max(6.5-hour,hour-17.5)))
 return m*m*(3-2*m)
}
export function storeBlocked(x:number,z:number,margin=0){
 return Math.hypot(x-streetCorner.x,z-streetCorner.z)<.6+margin||shops.some(s=>Math.abs(x-s.x)<(s.id==='cafe'?2.28:3.1)+margin&&Math.abs(z-s.z)<1.83+margin)
}
export function atStore(x:number,z:number){
 return shops.find(s=>Math.abs(s.x-x)<2.35&&z-s.z>=1.83&&z-s.z<=4.2)
}
export const duty=(now:number)=>Math.floor((now+32400000)/86400000)%4
export const price={tea:5,cookie:7}
export function order(wallet:{miles:number},kind:keyof typeof price){
 if(wallet.miles<price[kind])return false
 wallet.miles-=price[kind]
 return true
}
