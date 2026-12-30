// The parts of check.mjs. CI and check-all.mjs run each one on its own, so every
// part starts from a fresh visit and stays near three minutes on a GitHub machine.
export const browserParts=['shows','together','together-trip',
 '1280','1280-work','1280-trip','1280-village','1280-outings','1280-shop',
 '390','390-work','390-trip','390-village','390-outings','390-shop']
// The unit tests in CI, split evenly by file. Locally verify:ai runs them whole.
export const testShards=[['world','1/2'],['world','2/2'],['render','1/2'],['render','2/2']]
