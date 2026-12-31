// The database as tables: pick one, search it, open a save.
let shelf='docs',skip=0,shelvesReady=false
const idOf=text=>{
 const word=text.trim(),match=(book,exact)=>Object.entries(book).find(([,name])=>exact?name===word:word.length>1&&name.startsWith(word))?.[0]
 return match(people,true)??match(worlds,true)??match(partWords,true)??match(worlds)??word
}
const cell={
 id:v=>shelf==='docs'||shelf==='history'||shelf==='old'?docName(v):'#'+v,doc:docName,at,resolved_at:at,day:v=>at(v).split(' ').slice(0,2).join(' '),bytes:size,world:v=>worlds[v]??v,account:v=>people[v]??v,
 kind:v=>shelf==='backups'?backupKinds[v]??v:logTone(v)[0],what:v=>({edit:'고침',reset:'처음으로',undo:'되돌림'}[v]??v),hung:v=>v?'예':'',home:v=>v?'예':'',seat:v=>v+1+'번',source:v=>v==='page'?'게임 화면':'서버'
}
const columnOrder=['id','doc','world','account','login','kind','what','source','message','detail','place','device','build','seat','hung','home','times','tries','docs','day','revision','bytes','at','resolved_at']
const numeric=['revision','bytes','tries','times','docs','seat']
async function openData(){
 const r=await ask('tables').catch(()=>null)
 $('dataNotice').hidden=!!r?.ok;$('tableBox').hidden=!r?.ok
 if(!r?.ok){$('dataNotice').textContent=r?.status===501?'데이터베이스를 보려면 새 관리실 SQL을 한 번 실행해야 해요.':'지금은 데이터베이스를 볼 수 없어요. 잠시 후 다시 열어 주세요.';$('shelves').replaceChildren();return}
 const list=await r.json(),order=Object.keys(shelfWords)
 list.sort((a,b)=>order.indexOf(a.name)-order.indexOf(b.name))
 $('shelves').replaceChildren(...list.map(t=>{
  const button=el('button',{type:'button',ariaPressed:String(t.name===shelf),onclick:()=>{shelf=t.name;skip=0;$('find').value='';closeDoc();for(const b of $('shelves').children)b.ariaPressed=String(b===button);void readRows()}},shelfWords[t.name][0],el('small',{},`${t.rows.toLocaleString()}줄 · ${size(t.bytes)}`))
  return button
 }))
 if(!shelvesReady){shelvesReady=true;await readRows()}
}
let asked=0
async function readRows(){
 const turn=++asked,[name,hint]=shelfWords[shelf]
 $('tableName').textContent=name;$('tableHint').textContent=hint
 const r=await ask('rows',{table:shelf,find:idOf($('find').value),skip}).catch(()=>null)
 if(turn!==asked)return
 if(!r?.ok){$('tableCount').textContent=refusal(r?.status);return}
 const {rows,total}=await r.json(),columns=rows.length?columnOrder.filter(k=>rows.some(x=>x[k]!==null&&x[k]!==undefined&&x[k]!=='')):[]
 const actions={docs:x=>x.id.startsWith('e/')||!x.id.includes('/mail-')?['열기',()=>openDoc(x.id)]:null,changes:x=>['되돌리기',()=>undo(x)],attempts:x=>['잠금 풀기',()=>unlock(x.account)],sessions:x=>['끊기',()=>kick(x.account)]}[shelf]
 $('table').replaceChildren(el('thead',{},el('tr',{},...columns.map(k=>el('th',{className:numeric.includes(k)?'num':''},columnWords[k]??k)),...actions?[el('th',{})]:[])),
  el('tbody',{},...rows.map(x=>{const act=actions?.(x);return el('tr',{},...columns.map(k=>el('td',{className:['message','detail'].includes(k)?'long':numeric.includes(k)?'num':''},x[k]===null||x[k]===''?'':String((cell[k]??String)(x[k])))),...actions?[el('td',{className:'act'},act?el('button',{type:'button',className:'quiet',onclick:act[1]},act[0]):'')]:[])})))
 $('tableCount').textContent=total?`${(skip+1).toLocaleString()}–${(skip+rows.length).toLocaleString()} / ${total.toLocaleString()}줄`:'찾은 게 없어요'
 $('prev').disabled=!skip;$('next').disabled=skip+rows.length>=total
}
$('prev').onclick=()=>{skip=Math.max(0,skip-50);void readRows()}
$('next').onclick=()=>{skip+=50;void readRows()}
let typing
$('find').oninput=()=>{clearTimeout(typing);typing=setTimeout(()=>{skip=0;void readRows()},300)}
const unlock=account=>sure({title:`${people[account]} 님 로그인 잠금 풀기`,text:'틀린 횟수를 지워서 바로 다시 로그인할 수 있게 해요.',go:'잠금 풀기',act:async()=>{const r=await ask('unlock',{account});if(!r.ok)return refusal(r.status);await afterChange()}})
const savePhrase=id=>{const [,world,account]=id.split('/');return worlds[world]+' '+people[account]}
const undo=x=>sure({title:'고치기 전으로 되돌리기',text:`${docName(x.doc)} 저장이 ${at(x.at)}에 고치기 직전 모습으로 돌아가요. 지금 모습도 고친 기록에 남아요. 그 사람 게임은 바로 끊겨요.`,phrase:savePhrase(x.doc),go:'되돌리기',danger:true,
 act:async phrase=>{const r=await ask('undo',{change:x.id,phrase});if(!r.ok)return r.status===404?'되돌릴 내용이 없어요.':refusal(r.status);await afterChange()}})
async function afterChange(){await Promise.all([refresh(),openData(),readRows()])}
function clearData(){closeDoc();shelvesReady=false;$('table').replaceChildren();$('shelves').replaceChildren();$('logList').replaceChildren();logged=[]}
