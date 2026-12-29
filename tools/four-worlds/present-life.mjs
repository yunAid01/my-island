import assert from 'node:assert/strict'
// Presents: two quick claims pay one set, and a neighbour's count is their own.
export async function presentStory(call,token,neighbour){
 const claim=seen=>call('profile',{op:'presentClaim',seen},{token})
 for(const r of await Promise.all([claim(0),claim(0)])){assert.equal(r.code,200);assert.equal(r.json().paid,1);assert.ok(r.json().left>7.9*3600000)}
 assert.equal((await claim(1)).json().paid,1)
 assert.deepEqual((await call('profile',{op:'presentRead'},{token:neighbour})).json(),{paid:0,left:0})
 assert.equal((await claim(-1)).code,400)
}
