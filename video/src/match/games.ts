// The two real moments the hero video uses.
//
// VIC: Melbourne Victory 3-4 Western United (match 1959846), Victory's counter from Western United's corner (see
// video/breakdowns/05-sixteen-seconds.md). Valadon wins it at 36:44.2, Fornaroli carries it 37 m, Arzani runs in
// behind, Fornaroli finds him, Arzani cuts it back from the byline and Fornaroli scores at 36:56.3. Victory (home,
// navy) attack towards +x.
//
// WEL: Western Sydney 4-1 Wellington (match 1927964), 58:40.1, before Wellington's goal (see breakdown 4). Payne,
// wide on the right, has a pullback and two crosses on. Wellington (away, yellow) attack towards +x.
//
// AUC: Auckland FC 2-1 Wellington (match 1899585), Sakai's goal at 30:15.3 (see breakdown 3). Wellington's back line is
// set; Sakai runs into the gap between Wootton and Sutton, Brimmer finds him, and he scores. Auckland (home, blue)
// attack towards -x. The opening's Tapp'd preview.
import { makeMatch } from './match'
import { AUCKLAND } from './aucklandData'
import { VICTORY } from './victoryData'
import { WELLINGTON } from './wellingtonData'

export const VIC = makeMatch(VICTORY)
export const WEL = makeMatch(WELLINGTON)
export const AUC = makeMatch(AUCKLAND)

export const V = {
  FORNAROLI: VIC.byNum('h', 10),
  ARZANI: VIC.byNum('h', 7),
  VALADON: VIC.byNum('h', 14),
  RUSSELL: VIC.byNum('a', 13),
  VICKERY: VIC.byNum('a', 37),
  BOZINOVSKI: VIC.byNum('a', 23),
}

/** Key frames of Victory's counter. */
export const VF = {
  corner: VIC.frameAt(36, 40),
  win: 22042, // 36:44.2, Valadon wins it
  carry: 22055, // 36:45.5, Fornaroli receives and carries
  drawAt: VIC.frameAt(36, 48), // where Draw on it pauses
  pass: 22102, // 36:50.2, Fornaroli's pass to Arzani
  receive: 22132, // 36:53.2, Arzani receives
  cutback: 22153, // 36:55.3
  goal: 22163, // 36:56.3
  clipStart: 22013, // the 36:44 moment's clip (the app adds 3s either side)
  clipEnd: 22162,
  clipExtended: VIC.frameAt(36, 59), // Build the clip drags the end out to here
}

export const W = {
  PAYNE: WEL.byNum('a', 6),
  SHERIDAN: WEL.byNum('a', 27),
  NAGASAWA: WEL.byNum('a', 25),
  ISHIGE: WEL.byNum('a', 9),
  WALKER: WEL.byNum('a', 41),
}
export const WF = { options: 36578 } // 58:38.8, Payne's four options all on at once

export const A = {
  SAKAI: AUC.byNum('h', 2),
  BRIMMER: AUC.byNum('h', 22),
  // Wellington's back line, top of the plot to the bottom.
  BACK_LINE: [AUC.byNum('a', 19), AUC.byNum('a', 4), AUC.byNum('a', 15), AUC.byNum('a', 27)],
}
/** Key frames of Sakai's goal. */
export const AF = {
  pass: 18136, // 30:12.6, Brimmer's pass
  receive: 18146, // 30:13.6, Sakai receives in the gap
  shot: 18163, // 30:15.3
}
