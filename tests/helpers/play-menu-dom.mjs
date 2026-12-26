// Minimal distinct modal/element model shared by dance and toy-hammer tests.
// A reaction dialog must not change the original play dialog's open state.
export function playMenuDocument(choices){
 const element=()=>({open:false,dataset:{},style:{},children:[],
  append(...nodes){this.children.push(...nodes)},setAttribute(name,value){this[name]=value},
  close(){this.open=false},showModal(){this.open=true},
  insertAdjacentHTML(_,html){this.innerHTML=html+(this.innerHTML??'')}})
 const dialog=()=>{
  const section=element(),button=element(),modal=element()
  section.append=(...nodes)=>{section.children.push(...nodes);for(const node of nodes)if(node.dataset.game)choices[node.dataset.game]=node}
  modal.querySelector=name=>name==='section'?section:name==='button'?button:undefined
  return modal
 }
 return {body:element(),querySelector(){return {before(){}}},createElement(name){return name==='dialog'?dialog():element()}}
}
