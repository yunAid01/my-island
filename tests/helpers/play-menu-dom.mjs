// Minimal distinct modal/element model shared by dance and toy-hammer tests.
// A reaction dialog must not change the original play dialog's open state.
export function playMenuDocument(choices){
 const element=()=>({open:false,dataset:{},style:{},children:[],
  append(...nodes){this.children.push(...nodes)},setAttribute(name,value){this[name]=value},
  close(){this.open=false},showModal(){this.open=true},
  insertAdjacentHTML(_,html){this.innerHTML=html+(this.innerHTML??'')}})
 const dialog=()=>{
  const modal=element()
  const parts=Object.fromEntries(['section','button','nav','.toys','.friends','.outings'].map(name=>[name,element()]))
  for(const part of Object.values(parts))part.append=(...nodes)=>{
   part.children.push(...nodes)
   for(const node of nodes)if(node.dataset.game)choices[node.dataset.game]=node
  }
  modal.querySelector=name=>parts[name]
  return modal
 }
 return {body:element(),querySelector(){return {before(){}}},createElement(name){return name==='dialog'?dialog():element()}}
}
