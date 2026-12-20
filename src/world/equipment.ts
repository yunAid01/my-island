const tools=['','rod','net','shovel','hammer','axe','can'] as const
export type Tool=typeof tools[number]
export function isTool(value:unknown):value is Tool{
 return typeof value==='string'&&tools.some(tool=>tool===value)
}
export function availableTool(value:unknown,stock:{axe:boolean,can:boolean}):Tool{
 if(!isTool(value))return ''
 if(value==='axe'||value==='can')return stock[value]?value:''
 return value
}
