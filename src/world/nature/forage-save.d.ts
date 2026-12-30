export type Forage={flower:number,mushroom:number,timber:number[],picked:Record<number,number>}
export const habitatLimit:number
export function validForage(v:unknown):v is Forage
export type Insects={counts:number[],total:number[],donated:number[],ready:number[]}
export function validInsects(v:unknown):v is Insects
