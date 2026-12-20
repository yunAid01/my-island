import type {Region} from '../world/terrain.ts'
const art:Record<Region,[string,string]>={
 home:['#8dc75c','<path fill="#fff1bb" d="M32 34h39v25H32z"/><path fill="#e46948" d="M22 38 51 12 80 38Z"/><rect x="45" y="43" width="12" height="16" rx="6" fill="#a7633a"/><path fill="#277948" d="M13 52 25 24 38 52M63 53 76 20 90 53"/>'],
 ice:['#def9ff','<path fill="#68b6e6" d="M9 55 31 16 42 36 57 5 89 55Z"/><path fill="#fff" d="M20 37 31 16 40 33 30 29M42 36 57 5 76 35 60 27 56 35 51 28"/><path fill="#9de2ff" d="M46 56 57 5 63 55Z"/>'],
 lava:['#864844','<path fill="#5e3945" d="M8 56 34 25 61 25 91 56Z"/><path fill="#ff702c" d="m24 37 10-12h27l19 20-19-9 1 15-16-20-12 19 1-16Z"/><path fill="#ffd35a" d="M32 23 20 6 41 15 47 1 52 17 71 7 60 23Z"/>'],
 sky:['#d2f8ff','<path fill="#fff" d="M19 61a13 13 0 1 1 7-24 24 24 0 0 1 48 0 15 15 0 1 1 6 24Z"/><path fill="#e9a242" d="M31 46 38 38V25Q50 7 62 25V38L69 46Z"/><circle cx="50" cy="49" r="4" fill="#b96429"/>'],
 desert:['#ffd176','<path fill="#ee9b42" d="M7 57 39 12 66 56M53 54 72 28 91 55Z"/><path fill="#fff0a2" d="M7 57 39 12 32 56M53 54 72 28 69 54Z"/><ellipse cx="64" cy="58" rx="14" ry="4" fill="#39c6c0"/>'],
 deep:['#278eab','<path stroke="#ff9689" fill="none" stroke-width="7" stroke-linecap="round" d="M49 58V20M49 41Q23 40 24 25M49 50Q75 49 77 31M65 46V34"/><g fill="none" stroke="#e3ffff" stroke-width="3"><circle cx="70" cy="14" r="7"/><circle cx="27" cy="10" r="4"/></g>'],
 amazon:['#589f4f','<path stroke="#965a32" stroke-width="7" d="M35 56 31 25M64 55 68 18"/><g fill="#1e794e"><circle cx="31" cy="29" r="18"/><circle cx="65" cy="22" r="19"/></g><path stroke="#76e2ee" fill="none" stroke-width="7" d="M49 41Q30 50 50 52T48 65"/><g fill="#9ac94d"><circle cx="20" cy="23" r="9"/><circle cx="56" cy="14" r="11"/></g>'],
 moon:['#34316a','<path fill="#fff0bb" d="M57 9a28 28 0 1 0 24 39Q45 54 57 9"/><path fill="#fff" d="M72 10l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/><path fill="#af95c9" d="M26 42l6-6 9 4-1 6-11 2Z"/>'],
 squirrel:['#f2b85a','<path fill="#905334" d="M32 59 44 42 43 22H58L57 42 70 59Z"/><g fill="#df6536"><circle cx="32" cy="30" r="17"/><circle cx="68" cy="30" r="17"/></g><circle cx="50" cy="20" r="19" fill="#ffa137"/><circle cx="45" cy="13" r="6" fill="#ffce63"/>']
}
export function islet(id:Region){
 const [land,icon]=art[id]
 return '<svg viewBox="0 0 100 78" aria-hidden="true"><ellipse cx="50" cy="61" rx="48" ry="15" fill="#fff" opacity=".6"/><ellipse cx="50" cy="57" rx="44" ry="15" fill="#edae68"/><ellipse cx="50" cy="53" rx="44" ry="14" fill="'+land+'"/>'+icon+'</svg>'
}
