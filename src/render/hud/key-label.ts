// Phones have no keys, so a button there says only what it does.
// Space talks, enters and uses what is nearby; F uses the tool in hand.
export const touch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches
export const spaceLabel=(label:string,tool=false)=>(touch?'':tool?'F · ':'Space · ')+label
/** Shows what the button does now, or hides it when there is nothing to do. */
export function offer(button:HTMLElement,label='',tool=false){
 button.hidden=!label
 const text=label&&spaceLabel(label,tool)
 if(text&&button.textContent!==text)button.textContent=text
}
