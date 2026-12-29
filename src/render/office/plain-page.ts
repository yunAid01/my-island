import {plainHeads,plainRows} from '../../world/office/plain.ts'
import {spare,type Page} from './grid.ts'

const first=3
export function plainPage():Page{
 const rows=plainRows()
 return {title:'비품 관리',widths:[52,118,128,56,84,64,64,76,88,104,...spare],rows:40,cell(r,c){
  if(!r)return c?undefined:{text:'사무용 비품 관리 대장',cls:'title'}
  if(r===first-1)return plainHeads[c]?{text:plainHeads[c],cls:'head'}:undefined
  const v=rows[r-first]?.[c]
  if(v===undefined)return
  const sum=r-first===rows.length-1?' sum':'',cls=(typeof v==='number'&&c?'num':c===1||c===2?'':'mid')+sum
  return {text:typeof v==='number'?v.toLocaleString('ko-KR'):v,cls,formula:c===7&&!sum?`=E${r+1}+F${r+1}-G${r+1}`:c===9&&!sum?`=H${r+1}*I${r+1}`:undefined}
 }}
}
