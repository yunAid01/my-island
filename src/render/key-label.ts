// Phones have no Space bar, so a button there says only what it does.
export const touch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches
export const spaceLabel=(label:string)=>(touch?'':'Space · ')+label
