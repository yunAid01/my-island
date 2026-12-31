// One save, opened: the everyday numbers first, everything else as a tree.
let opened,draft=new Map()
const leafKind=v=>['number','boolean','string'].includes(typeof v),wordFor=k=>saveWords[k]??(/^\d+$/.test(k)?+k+1+'번째':k)
const reach=(state,path)=>path.reduce((o,k)=>o?.[k],state)
const nameOf=path=>path.map(wordFor).join(' › ')
function closeDoc(){opened=undefined;draft.clear();$('docBox').hidden=true;$('docBox').replaceChildren()}
function field(path,value,editable){
 if(!editable||!leafKind(value))return el('span',{},value===null?'없음':String(value))
 const key=JSON.stringify(path),now=draft.has(key)?draft.get(key).value:value
 const box=typeof value==='boolean'?el('select',{},new Option('예','true'),new Option('아니요','false')):el('input',typeof value==='number'?{type:'number',step:'any'}:{type:'text',maxLength:200})
 box.value=String(now);box.ariaLabel=nameOf(path);box.classList.toggle('changed',now!==value)
 box.onchange=()=>{
  const next=typeof value==='number'?Number(box.value):typeof value==='boolean'?box.value==='true':box.value
  if(next===value||typeof value==='number'&&(box.value===''||!Number.isFinite(next))){draft.delete(key);box.value=String(value)}else draft.set(key,{path,value:next,old:value})
  box.classList.toggle('changed',draft.has(key));showDraft()
 }
 return box
}
// A branch is built only when it is opened: a full save has thousands of values.
function branch(value,path,editable){
 return Object.entries(value).map(([k,v])=>{
  const next=[...path,k]
  if(v===null||typeof v!=='object')return el('div',{className:'leaf'},el('span',{title:k},wordFor(k)),field(next,v,editable))
  const count=Object.keys(v).length,box=el('details',{},el('summary',{title:k},`${wordFor(k)} (${count})`))
  box.ontoggle=()=>{if(box.open&&box.children.length===1)box.append(...branch(v,next,editable))}
  return box
 })
}
function search(value,want,path=[],found=[]){
 for(const [k,v] of Object.entries(value)){
  if(found.length>=100)break
  const next=[...path,k]
  if(v!==null&&typeof v==='object')search(v,want,next,found)
  else if((nameOf(next)+' '+next.join('.')+' '+v).toLowerCase().includes(want))found.push([next,v])
 }
 return found
}
async function openDoc(id){
 const r=await ask('doc',{id}).catch(()=>null)
 if(!r?.ok){$('tableCount').textContent=refusal(r?.status);return}
 closeDoc();opened=await r.json()
 const {state}=opened,mine=id.startsWith('e/'),account=mine&&id.split('/')[2],world=id.split('/')[1],here=mine&&latest.people?.some(p=>p.account===account&&p.world===world&&p.online)
 const tree=el('div',{className:'tree'},...branch(state,[],mine)),find=el('input',{type:'search',placeholder:'저장 안에서 찾기 (예: 마일)',ariaLabel:'저장 안에서 찾기'})
 find.oninput=()=>{const want=find.value.trim().toLowerCase();tree.replaceChildren(...want?search(state,want).map(([p,v])=>el('div',{className:'leaf'},el('span',{title:p.join('.')},nameOf(p)),field(p,v,mine))):branch(state,[],mine))}
 $('docBox').replaceChildren(el('div',{className:'bar'},el('h2',{},docName(id)),el('button',{type:'button',className:'quiet',onclick:closeDoc},'닫기')),
  el('p',{className:'hint'},`${at(opened.saved)} 저장 · ${opened.revision}번째 저장`+(mine?'':' · 함께 쓰는 문서라 볼 수만 있어요')),
  here?el('p',{className:'warn'},'지금 게임을 하고 있어요. 고치면 그 게임이 바로 끊기고, 다시 들어오면 바뀐 모습이 보여요.'):'',
  mine?el('div',{id:'quick'},...quickFields.filter(p=>leafKind(reach(state,p))).map(p=>el('label',{},wordFor(p.at(-1)),field(p,reach(state,p),true)))):'',
  el('div',{className:'bar'},el('h3',{},'모든 값'),find),tree,el('div',{id:'save',className:'bar',hidden:true}),
  mine?el('div',{id:'docActs'},el('button',{type:'button',className:'quiet',onclick:()=>kick(account)},'접속 끊기'),el('button',{type:'button',className:'danger',onclick:()=>startOver(id)},'저장을 처음으로')):'')
 $('docBox').hidden=false;$('docBox').scrollIntoView({block:'start',behavior:'smooth'})
}
function showDraft(){
 $('save').hidden=!draft.size
 $('save').replaceChildren(el('span',{},`바꾼 값 ${draft.size}개`),el('button',{type:'button',className:'quiet',onclick:()=>openDoc(opened.id)},'취소'),el('button',{type:'button',onclick:saveDraft},'저장하기'))
}
const show=v=>v===true?'예':v===false?'아니요':typeof v==='number'?v.toLocaleString():v
function saveDraft(){
 const id=opened.id,changes=[...draft.values()]
 if(changes.length>20){$('save').firstChild.textContent='한 번에 20개까지만 고칠 수 있어요';return}
 sure({title:docName(id)+' 저장 고치기',text:'바꾸기 직전 모습은 저절로 남아서, 고친 기록에서 되돌릴 수 있어요. 그 사람이 게임 중이면 바로 끊겨요.',list:changes.map(c=>`${nameOf(c.path)}: ${show(c.old)} → ${show(c.value)}`),go:'저장하기',
  act:async()=>{const r=await ask('edit',{id,revision:opened.revision,changes:changes.map(({path,value})=>({path,value}))});if(!r.ok)return refusal(r.status);await Promise.all([afterChange(),openDoc(id)])}})
}
const startOver=id=>sure({title:'저장을 처음으로 돌리기',text:`${docName(id)}의 집, 가방, 마일, 옷과 도감이 모두 지워지고, 다음에 들어올 때 처음부터 시작해요. 다른 월드 저장은 그대로예요. 지금 모습은 고친 기록에 남아서 되돌릴 수 있어요.`,phrase:savePhrase(id),go:'처음으로 돌리기',danger:true,
 act:async phrase=>{const r=await ask('reset',{id,revision:opened.revision,phrase});if(!r.ok)return refusal(r.status);closeDoc();await afterChange()}})
