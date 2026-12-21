export const choices={
 light:['햇살','노을','달빛'],decor:['난파선','진주조개','바다 유적'],
 garden:['산호 정원','해초 숲','산호와 해초'],place:['왼쪽','가운데','오른쪽']
} as const
export type Feature=keyof typeof choices
export type TankDesign=Record<Feature,number>
export const tankKey=(owner:number)=>'kkuik.ocean.v1.'+(owner?'park':'yun')
export function tankDesign(raw:string|null):TankDesign{
 const result={light:0,decor:0,garden:2,place:1}
 if(!raw)return result
 try{
  const input=JSON.parse(raw)
  for(const key of Object.keys(result) as Feature[]){
   const n=input?.[key]
   if(Number.isInteger(n)&&n>=0&&n<choices[key].length)result[key]=n
  }
 }catch{ /* The last valid profile is independent of this local display. */ }
 return result
}
export function cycleDesign(d:TankDesign,key:Feature):TankDesign{
 return {...d,[key]:(d[key]+1)%choices[key].length}
}
