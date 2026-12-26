import {gzipSync} from 'node:zlib'

// Measured on the unchanged private game bundle at 9bc8f13 (esbuild minified ESM).
// Update explicitly, after reviewing the raw/gzip growth and recording the reason.
export const bundleBaseline=Object.freeze({raw:3571995,gzip:1713937})
// Release #48 only: owner approved +27% on 2026-12-26 after review.
// Keep the baseline and warning; further budget increases require explicit approval.
export const bundleLimitPercent=127
export function bundleSizes(bundle){
 return {raw:bundle.length,gzip:gzipSync(bundle,{level:9}).length}
}
export function bundleStatus(sizes,baseline=bundleBaseline){
 const values=['raw','gzip'].map(key=>{
  const size=sizes[key],base=baseline[key]
  if(!Number.isSafeInteger(size)||size<=0||!Number.isSafeInteger(base)||base<=0)throw new Error(`Invalid bundle size: ${key}`)
  return {size,base,status:size*100>base*bundleLimitPercent?'fail':size*100>=base*110?'warn':'ok'}
 })
 return values.some(v=>v.status==='fail')?'fail':values.some(v=>v.status==='warn')?'warn':'ok'
}
export function enforceBundleBudget(sizes,log=console,baseline=bundleBaseline){
 const status=bundleStatus(sizes,baseline)
 const item=key=>`${key}=${sizes[key]} B (${((sizes[key]/baseline[key]-1)*100).toFixed(2)}% vs ${baseline[key]} B)`
 log.log(`Bundle budget: ${item('raw')}; ${item('gzip')} [${status.toUpperCase()}]`)
 if(status==='warn')log.warn('Bundle budget warning: at least one measure is 10% or more above baseline.')
 if(status==='fail')throw new Error(`Bundle budget exceeded: more than ${bundleLimitPercent-100}% above baseline. Review growth; only update the measured baseline explicitly.`)
 return status
}