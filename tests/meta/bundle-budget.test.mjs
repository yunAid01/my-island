import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {bundleBaseline,bundleLimitPercent,bundleSizes,bundleStatus,enforceBundleBudget} from '../../tools/bundle-budget.mjs'

test('bundle measurement reports raw and gzip level 9 byte counts',()=>{
 const bytes=Buffer.from('abc'.repeat(1000))
 assert.deepEqual(bundleSizes(bytes),{raw:bytes.length,gzip:gzipSync(bytes,{level:9}).length})
 assert.deepEqual(bundleBaseline,{raw:3571995,gzip:1713937})
 assert.equal(bundleLimitPercent,120)
})
test('raw and gzip have independent exact thresholds, including growth in only one measure',()=>{
 const base={raw:1000,gzip:500}
 assert.equal(bundleStatus({raw:1099,gzip:549},base),'ok')
 for(const sizes of [{raw:1100,gzip:500},{raw:1000,gzip:550},{raw:1200,gzip:500},{raw:1000,gzip:600}])assert.equal(bundleStatus(sizes,base),'warn')
 for(const sizes of [{raw:1201,gzip:500},{raw:1000,gzip:601}])assert.equal(bundleStatus(sizes,base),'fail')
 assert.throws(()=>bundleStatus({raw:0,gzip:500},base),/Invalid bundle size/)
 assert.throws(()=>bundleStatus({raw:1000,gzip:NaN},base),/Invalid bundle size/)
})
test('the actual build gate logs both measurements and fails rather than silently lifting the budget',()=>{
 const lines=[],logger={log:s=>lines.push(s),warn:s=>lines.push(s)},base={raw:1000,gzip:500}
 assert.equal(enforceBundleBudget({raw:1100,gzip:500},logger,base),'warn')
 assert.match(lines[0],/raw=1100 B .*gzip=500 B .*WARN/)
 assert.match(lines[1],/warning/)
 assert.throws(()=>enforceBundleBudget({raw:1000,gzip:601},logger,base),/Bundle budget exceeded/)
 assert.match(lines[2],/raw=1000 B .*gzip=601 B .*FAIL/)
})