// The free pieces on one home island, shared by the game and the server.
// Eight letters a piece, in the order they were set down: what it is and its
// colour, then x, z and heading from the owner's house, two letters each.
// Height is never saved: it follows from the ground and the pieces beneath.
export const buildLimit=2000,pieceSize=8
export const letters='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
export function validBuild(v){
 if(typeof v!=='string'||v.length%pieceSize||v.length>buildLimit*pieceSize||!/^[-\w]*$/.test(v))return false
 for(let i=6;i<v.length;i+=pieceSize)if(letters.indexOf(v[i])*64+letters.indexOf(v[i+1])>359)return false
 return true
}
