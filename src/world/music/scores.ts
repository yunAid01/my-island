// One small original tune for every island. A bar is a run of scale steps, each
// "step:eighths"; 8 is step 1 an octave up, a comma after a step drops it an
// octave, and 0 is a rest. Chords are the scale step they are built on.
import type {Region} from '../land/terrain.ts'
export type Place=Region|'park'|'city'
export type Voice='box'|'pluck'|'marimba'|'flute'|'bell'|'keys'|'harp'|'reed'|'glass'
type Part={tune:string,chords:string}
export type Score={
 // Evens out how loud the tunes are next to each other.
 level:number,bpm:number,root:number,scale:readonly number[],bar:6|8,
 lead:Voice,second:Voice,under:Voice,
 // Which chord note plays on each eighth, and where the bass and shaker fall.
 arp:string,bass:string,beat:string,pad:number,a:Part,b:Part
}
const major=[0,2,4,5,7,9,11],dorian=[0,2,3,5,7,9,10],mixolydian=[0,2,4,5,7,9,10],lydian=[0,2,4,6,7,9,11],dunes=[0,1,4,5,7,8,10]
export const scores:Record<Place,Score>={
 // A slow stroll with a guitar: the way home.
 home:{level:1.02,bpm:88,root:65,scale:major,bar:8,lead:'pluck',second:'flute',under:'marimba',arp:'0.21.32.',bass:'x..x.x..',beat:'..x...x.',pad:.5,
  a:{tune:'3:2 5 6:2 5 3:2|1:2 3 5:3 0:2|2:2 4 6:2 5 4:2|3 2 7,:2 2:4|3:2 5 6:2 8 5:2|6:2 5 3:3 1:2|4:2 6 5:2 4 2:2|1:6 0:2',chords:'16251651'},
  b:{tune:'6:3 5 4:2 6:2|5:3 3 1:4|4:3 3 2:2 4:2|3:6 0:2|6:3 8 6:2 5:2|5:2 3:2 6:4|4:2 3:2 2:2 7,:2|1:6 0:2',chords:'41214651'}},
 // Hammers far off in a dark forge, but the fire is kind.
 lava:{level:1.12,bpm:80,root:57,scale:dorian,bar:8,lead:'marimba',second:'pluck',under:'pluck',arp:'0..2.1.2',bass:'x...x.x.',beat:'x...x...',pad:.8,
  a:{tune:'1:3 3 4:2 5:2|7:2 5:2 4:4|3:3 4 3:2 1:2|2:6 0:2|1:3 3 4:2 5:2|8:2 7:2 5:4|4:2 3:2 2:2 7,:2|1:6 0:2',chords:'17454171'},
  b:{tune:'5:2 6:2 5:4|4:2 5:2 4:4|3:2 4:2 5:2 3:2|2:6 0:2|5:2 6:2 8:4|7:2 5:2 4:4|3:2 2:2 1:2 7,:2|1:6 0:2',chords:'14354711'}},
 // A harp on the clouds, always about to float off.
 sky:{level:.9,bpm:84,root:63,scale:major,bar:6,lead:'flute',second:'box',under:'pluck',arp:'012321',bass:'x.....',beat:'......',pad:.8,
  a:{tune:'3:3 4 5:2|8:4 7:2|6:3 5 3:2|5:6|4:3 5 6:2|5:4 3:2|2:2 3:2 5:2|2:6',chords:'16412155'},
  b:{tune:'5:3 6 8:2|9:4 8:2|7:2 6:2 5:2|6:6|4:2 6:2 8:2|7:4 5:2|3:2 4:2 2:2|1:6',chords:'12364551'}},
 // A music box left on a frosty sill.
 ice:{level:1,bpm:72,root:62,scale:major,bar:6,lead:'box',second:'bell',under:'box',arp:'0.2.1.',bass:'x.....',beat:'......',pad:1,
  a:{tune:'5:4 3:2|2:4 1:2|3:4 5:2|2:6|6:4 5:2|3:4 1:2|2:3 3 2:2|1:6',chords:'12354651'},
  b:{tune:'8:4 7:2|6:4 5:2|6:2 5:2 3:2|5:6|4:4 3:2|2:4 3:2|5:2 4:2 2:2|1:6',chords:'64154251'}},
 // Wooden bars and seed shakers under wide leaves.
 amazon:{level:1,bpm:104,root:67,scale:mixolydian,bar:8,lead:'marimba',second:'flute',under:'marimba',arp:'0.2.1.2.',bass:'x..x..x.',beat:'x.xxx.xx',pad:.3,
  a:{tune:'1 3 5 6:2 5 3:2|4 3 1 2:3 0:2|1 3 5 7:2 6 5:2|6 5 3 5:3 0:2|1 3 5 6:2 5 3:2|8 7 5 6:3 0:2|4 5 4 3:2 2 7,:2|1:6 0:2',chords:'17161471'},
  b:{tune:'5:3 6:3 5:2|4:3 3:3 1:2|2:3 4:3 3:2|5:6 0:2|8:3 7:3 5:2|6:3 5:3 4:2|3 4 3 2:2 7, 2:2|1:6 0:2',chords:'14751471'}},
 // Long breaths under water, light moving on the sand.
 deep:{level:.8,bpm:66,root:61,scale:major,bar:8,lead:'bell',second:'flute',under:'pluck',arp:'01232123',bass:'x.......',beat:'........',pad:1.2,
  a:{tune:'3:4 5:4|7:6 6:2|5:4 3:4|2:8|4:4 6:4|8:6 7:2|5:4 2:4|3:8',chords:'13624651'},
  b:{tune:'6:4 8:4|7:4 5:4|6:6 5:2|3:8|4:4 3:4|2:4 5:4|4:4 2:4|1:8',chords:'43614551'}},
 // Strings by a tent as the sand cools.
 desert:{level:1,bpm:86,root:62,scale:dunes,bar:8,lead:'pluck',second:'flute',under:'pluck',arp:'0...2.1.',bass:'x..x..x.',beat:'x..x..x.',pad:.6,
  a:{tune:'1:3 2 3:2 4:2|5:4 4:2 3:2|4:3 3 2:2 3:2|1:6 0:2|5:3 6 5:2 4:2|3:2 4:2 5:4|4 3 2:2 3 2 7,:2|1:6 0:2',chords:'11214171'},
  b:{tune:'8:3 7 6:2 5:2|6:4 5:4|4:3 5 6:2 5:2|4:6 0:2|3:2 4:2 5:2 6:2|5:4 4:4|3 4 3 2 2:2 7,:2|1:6 0:2',chords:'14241471'}},
 // Little feet up and down a trunk.
 squirrel:{level:1.6,bpm:108,root:72,scale:major,bar:8,lead:'pluck',second:'marimba',under:'marimba',arp:'0.2.1.2.',bass:'x...x...',beat:'..x...x.',pad:.25,
  a:{tune:'5 0 3 5 6:2 5:2|3 0 1 3 2:4|4 0 2 4 5:2 4:2|3 2 1 2 3:4|5 0 3 5 6:2 5:2|8 0 7 6 5:4|4 5 4 2 7,:2 2:2|1:4 0:4',chords:'11211451'},
  b:{tune:'6:2 8 6 5:4|4:2 6 4 3:4|2:2 4 2 1:2 3:2|5:6 0:2|6 7 8:2 6:4|5 6 5 3 1:4|2 3 4 5 4:2 2:2|1:4 0:4',chords:'64254151'}},
 // Hardly anything at all, and a great deal of room.
 moon:{level:.8,bpm:60,root:60,scale:lydian,bar:8,lead:'bell',second:'box',under:'bell',arp:'0...2...',bass:'x.......',beat:'........',pad:1.3,
  a:{tune:'5:6 4:2|3:8|2:4 5:4|7,:8|3:6 4:2|6:4 5:4|2:4 1:4|1:8',chords:'16531621'},
  b:{tune:'8:6 7:2|5:8|6:4 4:4|3:8|5:4 9:4|8:4 6:4|5:4 2:4|1:8',chords:'63215651'}},
 // The carousel at the end of the lane.
 park:{level:.95,bpm:132,root:67,scale:major,bar:6,lead:'box',second:'flute',under:'keys',arp:'..1.2.',bass:'x.....',beat:'..x.x.',pad:.2,
  a:{tune:'1:2 3:2 5:2|8:4 7:2|6:2 5:2 4:2|3:6|2:2 4:2 6:2|5:4 3:2|4:2 3:2 2:2|5:6',chords:'16412155'},
  b:{tune:'6:4 5:2|4:2 5:2 6:2|5:4 3:2|1:6|2:3 3 4:2|3:2 5:2 8:2|7:2 6 5 2:2|1:6',chords:'44112151'}},
 // Warm keys behind a rainy window, trains passing.
 city:{level:1.15,bpm:84,root:58,scale:major,bar:8,lead:'keys',second:'bell',under:'keys',arp:'0.1.2.3.',bass:'x..x..x.',beat:'..x...x.',pad:.6,
  a:{tune:'0:2 3 5 7:3 5|6:4 0:4|0:2 2 4 6:3 4|5:4 0:4|0:2 3 5 8:3 7|6:2 5:2 3:4|4:2 3:2 2:2 5:2|3:6 0:2',chords:'14256451'},
  b:{tune:'6:3 5:3 3:2|5:6 0:2|4:3 3:3 1:2|2:6 0:2|6:3 8:3 7:2|5:6 0:2|4:2 5:2 4:2 2:2|1:6 0:2',chords:'43254351'}}
}
