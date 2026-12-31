// How one value of a table reads, shared by the owner page and its view inside Notion.
const cell={
 id:(v,shelf)=>shelf==='docs'||shelf==='history'||shelf==='old'?docName(v):'#'+v,doc:docName,at,resolved_at:at,day:v=>at(v).split(' ').slice(0,2).join(' '),bytes:size,world:v=>worlds[v]??v,account:v=>people[v]??v,
 kind:(v,shelf)=>shelf==='backups'?backupKinds[v]??v:logTone(v)[0],what:v=>({edit:'고침',reset:'처음으로',undo:'되돌림'}[v]??v),hung:v=>v?'예':'',home:v=>v?'예':'',seat:v=>v+1+'번',source:v=>v==='page'?'게임 화면':'서버'
}
const columnOrder=['id','doc','world','account','login','kind','what','source','message','detail','place','device','build','seat','hung','home','times','tries','docs','day','revision','bytes','at','resolved_at']
const numeric=['revision','bytes','tries','times','docs','seat']
const columnsOf=rows=>columnOrder.filter(k=>rows.some(x=>x[k]!==null&&x[k]!==undefined&&x[k]!==''))
const cellText=(shelf,k,v)=>v===null||v===undefined||v===''?'':String((cell[k]??String)(v,shelf))
