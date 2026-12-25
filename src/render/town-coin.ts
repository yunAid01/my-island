function patch(paths:string){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="#fff5d8" stroke="#593f32" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>'
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'
}

export const coin=patch('<circle cx="32" cy="32" r="22" fill="#ffc559"/><circle cx="32" cy="32" r="14.5" fill="#ffe08f"/><path fill="#d78453" stroke="none" d="M32 41q-9-2-7-8 2-4 7-5 5 1 7 5 2 6-7 8Z"/><path fill="none" stroke="#d78453" stroke-width="5" d="M23 27v.1M29 22v.1M36 22v.1M41 27v.1"/>')
