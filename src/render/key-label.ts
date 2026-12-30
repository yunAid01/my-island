// Phones have no keys, so a button there says only what it does.
// Space talks, enters and uses what is nearby; F uses the tool in hand.
export const touch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches
export const spaceLabel=(label:string,tool=false)=>(touch?'':tool?'F · ':'Space · ')+label
