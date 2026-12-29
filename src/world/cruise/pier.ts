// The high pier of 언덕항구 in the terminal's own frame: +u is north, +v east,
// y=0 the hill top. The trunk keeps inside the old railway's reserved strip,
// so nothing players placed there has to move.
export const pier={
 floor:.3,
 trunk:{from:-8.5,to:57.9,center:-2.78,half:1.7},
 head:{u:60.1,half:2.2,from:-1,to:-51.6},
 crown:{u:60.1,v:-2.78,r:4.1},
 light:{u:60.1,v:-53.2,r:2.3},
 /** Where the gangways cross to the stern terraces. */
 gate:{v:-22.1,half:.8},
 /** Sea level seen from the hill top. */
 sea:-7.46,bed:-15.6
} as const
