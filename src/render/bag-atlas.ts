// Small offline atlas with the same six cells as the rendered stills.
const log='<path fill="#c48444" stroke="#864822" d="M7 26L30 10Q36 7 41 14Q46 20 43 24L19 42Z"/><path d="M15 26L35 13M22 34L41 20" stroke="#e9b071"/><ellipse cx="14" cy="34" rx="8" ry="10" transform="rotate(-31 14 34)" fill="#ffdfa0" stroke="#894721"/><path d="M14 36C12 39 7 32 11 30Q15 28 18 35" stroke="#d08a47" fill="none"/>'
const leaf='<path fill="#4c9e5f" stroke="#346849" d="M20 16Q7 13 7 5Q18 4 22 11Q22 4 26 2Q30 7 27 12Q34 6 41 8Q39 17 26 17Z"/>'
const orange='#ef9441'
const art=[
 '<g transform="translate(5,-4)">'+log+'</g><g transform="translate(15,5) scale(.86)">'+log+'</g>',
 '<path d="M7 32C7 39 27 42 21 27Q15 14 29 12C41 11 43 31 32 31" stroke="#873845" fill="none" stroke-width="13"/><path d="M7 32C7 39 27 42 21 27Q15 14 29 12C41 11 43 31 32 31" stroke="#f78486" fill="none" stroke-width="10"/><path d="M12 34L11 40M18 34L21 39M18 29L24 27M15 20L22 22" stroke="#d05a6a"/><circle cx="33" cy="27" r="1.6" fill="#732839" stroke="none"/>',
 '<g transform="rotate(35 24 24)"><path d="M11 20C10 7 38 8 37 20Q33 37 24 46Q16 39 11 20Z" fill="#ff8936" stroke="#b45527"/>'+leaf+'<path d="M14 23H21M28 29H34M20 35H25" stroke="#b65729"/><path d="M16 17Q18 15 21 15" stroke="#ffe281"/></g>',
 '<path d="M5 25C4 14 14 8 24 11C37 7 44 16 43 27C42 46 8 50 5 25Z" fill="#f45d44" stroke="#b63f34"/><path d="M11 25Q11 20 15 19" stroke="#ffc2a2" stroke-width="3"/>'+leaf,
 '<rect x="21" y="4" width="7" height="14" rx="2" transform="rotate(10 24 11)" fill="#87a843" stroke="#706337"/><g fill="'+orange+'" stroke="#b65824"><ellipse cx="16" cy="26" rx="13" ry="14"/><ellipse cx="32" cy="26" rx="13" ry="14"/><ellipse cx="24" cy="27" rx="10" ry="16" fill="#ffb350"/></g><path d="M17 26Q17 21 20 18" stroke="#ffe69e" stroke-width="3"/>',
 '<circle cx="24" cy="25" r="20" fill="#da8627" stroke="#965220"/><circle cx="24" cy="22" r="19" fill="#ffc343" stroke="#ba741f"/><circle cx="24" cy="22" r="15" fill="#ffc244" stroke="#ffed93"/><path fill="#fff4b8" stroke="#de9429" d="M24 9L28 17L37 19L30 25L32 35L24 30L16 35L18 25L11 19L21 17Z"/>'
]
const strip='<svg xmlns="http://www.w3.org/2000/svg" width="768" height="128" viewBox="0 0 288 48" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+
 art.map((p,i)=>'<g transform="translate('+i*48+',0)">'+p+'</g>').join('')+'</svg>'
export const bagAtlas='data:image/svg+xml,'+encodeURIComponent(strip)
