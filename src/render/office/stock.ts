import {formula,orders,refusal,stockRows,totals,type Row} from '../../world/office/ledger.ts'
import {workQueue} from '../../world/office/queue.ts'
import type {OfficeContext} from './context.ts'
import {spare,type Cell,type Page} from './grid.ts'

const heads=['품번','창고','품목','진행률','상태','출고 예정'],first=4
const clock=new Intl.DateTimeFormat('ko-KR',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})
const date=new Intl.DateTimeFormat('ko-KR',{dateStyle:'medium'})
const n=(v:number)=>v.toLocaleString('ko-KR')
type Choice={label:string,real:string,run:()=>void}

/** The farm page. Pressing a state sends the player to do that job. */
export function stockPage(ctx:OfficeContext,say:(text:string)=>void,choose:(at:DOMRect,list:Choice[])=>void){
 const {farm}=ctx
 let rows:Row[]=[]
 const queue=workQueue({busy:ctx.busy,free:ctx.outdoors,refused:()=>say('지금은 처리할 수 없어요. 꾸익섬 바깥에서 산책 중일 때 다시 눌러 주세요.')})
 function start(key:string,crop?:number){
  // The bed may have changed while this job waited its turn.
  const row=stockRows(farm.state(),farm.now()).find(r=>r.key===key),job=row?.job
  if(!row||!job)return
  const no=refusal(farm.state(),row)
  if(no||job==='plant'&&crop===undefined){say(no);return}
  const t=row.target
  if(t.kind==='free')farm.free(job,t,crop);else farm[t.kind](job,t.i,crop)
 }
 function press(row:Row,at:DOMRect){
  if(queue.place(row.key)){queue.drop(row.key);return}
  const no=refusal(farm.state(),row)
  if(no){say(no);return}
  if(row.job==='plant')choose(at,orders(farm.state(),row.target).map(o=>({label:o.label,real:o.real,run:()=>queue.add(row.key,()=>start(row.key,o.crop))})))
  else queue.add(row.key,()=>start(row.key))
 }
 function state(row:Row):Cell{
  const place=queue.place(row.key),real=formula(row)
  if(place!==undefined)return {text:place?'대기 '+place:'처리 중…',cls:'mid wait',formula:real,run:at=>press(row,at)}
  return {text:row.state,cls:'mid '+(row.job==='harvest'?'done':row.job?'todo':''),formula:real,run:at=>press(row,at)}
 }
 function cell(r:number,c:number):Cell|undefined{
  if(!r)return c?undefined:{text:quarter()+' 재고 현황',cls:'title'}
  if(r===1)return c?undefined:{text:'기준일 '+date.format(farm.now()),cls:'small'}
  if(c>6)return summary(r,c)
  if(r===first-1)return heads[c]?{text:heads[c],cls:'head'}:undefined
  const row=rows[r-first]
  if(!row)return
  if(c===0)return {text:'ST-'+String(r-first+101),formula:row.place}
  if(c===1)return {text:row.store,cls:'mid',formula:row.place}
  if(c===2)return {text:row.item}
  if(c===3)return row.percent===undefined?{text:''}:{text:row.percent+'%',cls:'num part',part:row.percent}
  if(c===4)return state(row)
  if(c===5)return {text:row.due?clock.format(row.due):'',cls:'mid'}
 }
 function summary(r:number,c:number):Cell|undefined{
  if(r===first-1)return c===7?{text:'구분',cls:'head'}:c===8?{text:'수량',cls:'head'}:undefined
  const line=totals(farm.state())[r-first]
  if(line)return c===7?{text:line[0]}:c===8?{text:n(line[1]),cls:'num'}:undefined
 }
 const page:Page={title:'재고 현황',widths:[76,82,108,92,96,96,40,108,92,...spare],rows:40,cell}
 const refresh=()=>{rows=stockRows(farm.state(),farm.now());page.rows=Math.max(40,rows.length+first+8)}
 refresh()
 return {page,refresh,tick:queue.tick}
}
export const quarter=(at=new Date())=>Math.floor(at.getMonth()/3)+1+'분기'
