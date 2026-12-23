// Shared terrain footprint for the buildable annex; the save stores only built state.
export const constructionSite={x:24,z:31}
export function constructionReserved(x:number,z:number,padding=0){
 return Math.abs(x-constructionSite.x)<5+padding&&Math.abs(z-constructionSite.z)<6.5+padding
}
