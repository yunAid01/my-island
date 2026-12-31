// 복슬's face as line art, shared by the cards and by the lives he stands for.
// Traced from the owner's drawing, in that drawing's own coordinates.
export const ink='#111'
export const headPath='M342 410C342 262 430 170 520 110C600 62 700 45 790 45C880 46 960 66 1030 112C1095 172 1130 250 1132 330C1134 380 1128 400 1142 440C1172 530 1150 620 1080 668C1020 706 880 720 750 718C640 716 560 702 480 684C380 656 322 590 326 500C328 460 342 440 342 410Z'
export const wet=(x:number,y:number)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="80" ry="76" fill="'+ink+'"/><g fill="#fff" stroke="none"><ellipse cx="'+(x-18)+'" cy="'+(y-31)+'" rx="33" ry="22" transform="rotate(-24 '+(x-18)+' '+(y-31)+')"/><ellipse cx="'+(x+32)+'" cy="'+(y+12)+'" rx="15" ry="14"/><ellipse cx="'+(x-34)+'" cy="'+(y+33)+'" rx="16" ry="13"/></g>'
export const smile=(x:number)=>'<path d="M'+(x-66)+' 418Q'+x+' 330 '+(x+66)+' 418"/>'
export const doze=(x:number)=>'<path d="M'+(x-66)+' 392Q'+x+' 432 '+(x+66)+' 392"/>'
export const earPaths={left:'M384 272C350 240 280 244 252 286C230 320 232 346 262 346C300 342 306 288 376 288Z',right:'M1122 248C1150 226 1204 236 1228 280C1246 318 1242 344 1214 344C1180 336 1186 296 1130 280Z'} as const
export const pout='M588 562Q640 540 672 562Q720 536 768 552Q800 570 796 596Q786 626 740 624Q700 618 640 636Q590 634 570 606Q562 578 588 562Z'
const muzzle='<path d="M556 516Q606 470 680 470Q756 474 800 522"/><ellipse cx="680" cy="505" rx="36" ry="23" fill="'+ink+'" stroke="none"/><path d="'+pout+'" fill="#fd8b82" stroke-width="18"/>'
/** One life. Bold lines, because it is drawn about 30 px wide. Put `lost` on the
 *  picture or on anything around it and he dozes off in grey; needs boksulLifeCss. */
export const boksulLife='<svg class="boksulLife" viewBox="205 18 1068 730" aria-hidden="true"><g stroke="'+ink+'" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" fill="none">'+
 '<path class="fur" d="'+earPaths.left+'"/><path class="fur" d="'+earPaths.right+'"/><path class="fur" d="'+headPath+'"/>'+muzzle+
 '<g class="awake"><path d="M512 246L606 302M774 295L908 240"/>'+wet(560,395)+wet(820,390)+'</g><g class="asleep">'+doze(560)+doze(820)+'</g></g></svg>'
export const boksulLifeCss=`.boksulLife{display:block;overflow:visible}.boksulLife .fur{fill:#fffcfa}.boksulLife .asleep,.boksulLife.lost .awake,.lost .boksulLife .awake{display:none}.boksulLife.lost .asleep,.lost .boksulLife .asleep{display:inline}
.boksulLife.lost,.lost .boksulLife{filter:grayscale(1);opacity:.6}.boksulLife.lost .fur,.lost .boksulLife .fur{fill:#b9c2c4}`
