const tools=['','rod','net','shovel','hammer','axe','can','sword','spear','pick','bugnet'] as const
export type Tool=typeof tools[number]
export function isTool(value:unknown):value is Tool{
 return typeof value==='string'&&tools.some(tool=>tool===value)
}
// The wooden pickaxe is everybody's from the start: it is never bought, sold or lost.
export function availableTool(value:unknown,stock:{axe:boolean,can:boolean}):Tool{
 if(!isTool(value))return ''
 if(value==='axe'||value==='can')return stock[value]?value:''
 return value
}

/** Tools drawn from the tackle a player has chosen; friends are sent that choice. */
export const isTackle=(t:unknown):t is 'rod'|'net'|'bugnet'=>t==='rod'||t==='net'||t==='bugnet'

export type Weapon='sword'|'spear'
export const isWeapon=(t:unknown):t is Weapon=>t==='sword'||t==='spear'
export function canStrike(t:unknown,distance:number){
 return isWeapon(t)&&distance>=0&&distance<=(t==='spear'?3.04:2.34)
}
