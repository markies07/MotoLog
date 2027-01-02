import { AXLE, add, groups, running } from '../aerox155v2/assemble';
import * as v2 from '../aerox155v2/bodywork';
import { belly, filler } from '../aerox155v2/chassis';
import { dash, lock, mirrors, screenDetails } from '../aerox155v2/cockpit';
import { rearSignals, signalLamps } from '../aerox155v2/lights';
import { frontWheel, rearWheel } from '../aerox155v2/wheels';
import { badges } from './badges';
import { decal } from '../moto3d/parts';
import * as body from './bodywork';
import { exhaust } from './chassis';
import { headlight, signals, tailLight } from './lights';

export { AXLE };

/** First generation, 2017 to 2020. */
export function assemble() {
  const kit = groups();
  const cowl = add(kit.body, body.COWL, 'paint', { mirror: 'copy', lip: 5 })[0];
  const centre = add(kit.body, body.CENTRE, 'trim', { mirror: 'weld', lip: 4 })[0];
  const deck = add(kit.body, body.DECK, 'plastic', { mirror: 'weld' })[0];
  add(kit.body, body.FLANK, 'plastic', { mirror: 'copy', lip: 5 });
  const shield = add(kit.body, body.SHIELD, 'plastic', { mirror: 'weld' })[0];
  add(kit.body, body.ARM, 'trim', { mirror: 'copy', lip: 5 });
  const cheek = add(kit.body, body.CHEEK, 'paint', { mirror: 'copy', lip: 5 })[0];
  const lower = add(kit.body, body.LOWER, 'plastic', { mirror: 'copy', lip: 5 })[0];
  add(kit.body, body.MASK, 'plastic', { mirror: 'weld', lip: 4 });
  add(kit.body, body.EDGE, 'plastic', { mirror: 'copy' });
  add(kit.body, body.LINER, 'plastic', { mirror: 'weld' });
  const side = add(kit.body, body.SIDE, 'accent', { mirror: 'copy', lip: 5 })[0];
  add(kit.body, body.TUNNEL, 'plastic', { mirror: 'weld' });
  add(kit.body, body.TAIL_TOP, 'paint', { mirror: 'weld' });
  const tail = add(kit.body, body.TAIL, 'paint', { mirror: 'copy', lip: 5 })[0];
  const under = add(kit.body, body.UNDERTAIL, 'plastic', { mirror: 'copy' })[0];
  add(kit.body, body.HOLLOW, 'plastic', { mirror: 'weld' });
  add(kit.body, body.RAIL, 'plastic', { mirror: 'copy', lip: 6 });
  add(kit.body, v2.RAIL_TOP, 'plastic', { mirror: 'weld' });
  add(kit.body, v2.BELLY, 'plastic', { mirror: 'weld' });
  add(kit.body, body.WELL, 'plastic', { mirror: 'copy' });
  add(kit.body, body.SKIRT, 'plastic', { mirror: 'copy', lip: 5 });
  add(kit.body, body.SEAT, 'seat', { mirror: 'weld', lip: 10, seamWidth: 1.6 }, 'stitch');
  headlight(kit.body);
  signalLamps(kit.body, signals);
  tailLight(kit.body);
  // Openings either side of the lamp, seen from behind
  for (const s of [1, -1]) kit.body.add('void', decal(under, [([[80, 846], [116, 834], [138, 806], [140, 786], [84, 806]] as [number, number][]).map(([z, y]) => [z * s, y])], 1, { at: [0, 0, 0], right: [0, 0, 1], up: [0, 1, 0] }));
  rearSignals(kit.body, [-842, 774, 86]);
  lock(kit.body, shield, 846, 118);
  badges(kit.body, { cowl, cheek, tail, side, lower, centre, deck });
  belly(kit.body);
  filler(kit.body);

  add(kit.bars, body.BAR_COWL, ['plastic', 'paint'], { mirror: 'weld', lip: 4 });
  add(kit.bars, body.BAR_BACK, ['paint', 'paint'], { mirror: 'weld' });
  add(kit.bars, body.SCREEN, 'screen', { mirror: 'weld', lip: 3 });
  screenDetails(kit.bars, [], [[346, 1052, 90], [408, 1006, 66]]);
  dash(kit.bars, { foot: [204, 1010, 0], top: [286, 1082, 0] });
  mirrors(kit.bars, { dx: -6, dy: -4 });

  add(kit.fork, v2.FENDER, 'paint', { mirror: 'weld', lip: 5 });
  add(kit.fork, v2.STAY, 'plastic', { mirror: 'copy', lip: 6 });
  running(kit);
  frontWheel(kit.frontWheel, [15, -25, -109, -154, 118, 78], 0.85);
  exhaust(kit.engine);
  rearWheel(kit.rearWheel, [6, 46, 126, 166, 246, 286], 0.85);
  return kit;
}
