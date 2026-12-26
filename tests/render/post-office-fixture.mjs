// A small DOM surface for the modal's controls. Keep actual network and saves out of UI tests.
export function ui(t){
 const original={document:globalThis.document,window:globalThis.window}
 t.after(()=>Object.assign(globalThis,original))
 function element(tag){
  return {tag,children:[],dataset:{},textContent:'',value:'',open:false,focus(){},
   setAttribute(k,v){this[k]=v},append(...nodes){this.children.push(...nodes)},
   replaceChildren(...nodes){this.children=nodes},showModal(){this.open=true},close(){this.open=false}}
 }
 const body=element('body')
 globalThis.document={body,head:element('head'),createElement:element}
 globalThis.window={setTimeout:()=>1}
 function flatten(n){return [n,...n.children.flatMap(flatten)]}
 const nodes=()=>flatten(body)
 const find=label=>nodes().find(n=>n.className===label||n.textContent===label)
 const write=msg=>{const field=find('words');field.value=msg;field.oninput()}
 const click=label=>find(label).onclick()
 return {nodes,find,write,click,text:()=>nodes().map(n=>n.textContent).join(' ')}
}
