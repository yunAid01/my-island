// Fixed-size pages keep large action lists usable without hiding the common ones.
export const actionPageSize=12
export function actionPage(count:number,index:number,size=actionPageSize){
 const pages=Math.max(1,Math.ceil(count/size)),page=Math.max(0,Math.min(pages-1,index))
 return {page,pages,start:page*size,end:Math.min(count,(page+1)*size)}
}
