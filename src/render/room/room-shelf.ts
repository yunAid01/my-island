import {furnishings} from '../../world/furniture/furniture.ts'

// A room draft can consume units from the account shelf. The caller owns the
// ledger calculation; keep only the actual units still available for placement.
export function shelfInventory(owned:readonly number[],free:(index:number)=>number){
 return [...new Set(owned)].filter(i=>!!furnishings[i]).map(index=>({index,count:free(index)})).filter(row=>row.count>0)
}
