import { Kit, loft, type V3 } from '../moto3d/parts';
import { AXLE, add, groups, running } from '../aerox155v2/assemble';
import * as v2 from '../aerox155v2/bodywork';
import { belly, exhaust, filler, reservoirs } from '../aerox155v2/chassis';
import { dash, lock, mirrors, screenDetails } from '../aerox155v2/cockpit';
import { rearSignals } from '../aerox155v2/lights';
import { frontWheel, rearWheel } from '../aerox155v2/wheels';
import { badges, chevron, stripes, wedge } from './badges';
import * as body from './bodywork';
import { headlight, tailLight } from './lights';

export { AXLE };

/** Third generation, from 2025. Besides the usual groups: what only some colours have. */
export function assemble() {
  const kit = { ...groups(), special: new Kit(), wedge: new Kit(), chevron: new Kit() };
  const nose = add(kit.body, body.NOSE, 'paint', { mirror: 'weld', lip: 4 })[0];
  const centre = add(kit.body, body.CENTRE, 'trim', { mirror: 'weld', lip: 4 })[0];
  const cowl = add(kit.body, body.COWL, 'accent', { mirror: 'copy', lip: 5 })[0];
  add(kit.body, body.DECK, 'plastic', { mirror: 'weld' });
  add(kit.body, body.FLANK, 'plastic', { mirror: 'copy', lip: 5 });
  const shield = add(kit.body, v2.SHIELD, 'plastic', { mirror: 'weld' })[0];
  add(kit.body, body.CHIN, 'chin', { mirror: 'weld', lip: 4 });
  const cheek = add(kit.body, body.CHEEK, 'paint', { mirror: 'copy', lip: 5 })[0];
  add(kit.body, body.EDGE, 'plastic', { mirror: 'copy' });
  add(kit.body, body.LINER, 'plastic', { mirror: 'weld' });
  const strip = add(kit.body, body.STRIP, 'paint', { mirror: 'copy', lip: 5 })[0];
  add(kit.body, body.SLOT, 'plastic', { mirror: 'copy' });
  add(kit.body, body.PAD, 'plastic', { mirror: 'copy', lip: 4 });
  for (const [[ax, ay, az], [bx, by, bz]] of body.LOUVRES) kit.body.both('trim', loft([[ax, ay, az], [bx, by, bz]].map(([x, y, z]): V3[] => [[x, y - 5, z - 12], [x, y - 3, z], [x, y + 3, z], [x, y + 5, z - 12]])));
  const side = add(kit.body, body.SIDE, 'plastic', { mirror: 'copy', lip: 5 })[0];
  add(kit.body, body.CORNER, 'plastic', { mirror: 'copy' });
  const floor = add(kit.body, body.FLOOR, 'plastic', { mirror: 'copy' })[0];
  add(kit.body, v2.TUNNEL, 'plastic', { mirror: 'weld' });
  add(kit.body, v2.TUNNEL_PAD, 'seatRib', { mirror: 'weld' });
  const tail = add(kit.body, body.TAIL, 'paint', { mirror: 'copy', lip: 5 })[0];
  add(kit.body, body.TAIL_TOP, ['paint', 'plastic'], { mirror: 'weld' });
  add(kit.body, body.UNDERTAIL, 'plastic', { mirror: 'copy' });
  add(kit.body, body.HOLLOW, 'plastic', { mirror: 'weld' });
  const rail = add(kit.body, body.RAIL, 'plastic', { mirror: 'copy', lip: 6 })[0];
  add(kit.body, v2.RAIL_TOP, 'plastic', { mirror: 'weld' });
  add(kit.body, v2.BELLY, 'plastic', { mirror: 'weld' });
  add(kit.body, v2.SKIRT, 'plastic', { mirror: 'copy', lip: 5 });
  add(kit.body, body.SEAT, 'seat', { mirror: 'weld', lip: 10, seamWidth: 1.6 }, 'stitch');
  headlight(kit.body);
  tailLight(kit.body);
  rearSignals(kit.body);
  lock(kit.body, shield);
  belly(kit.body);
  filler(kit.body);

  const on = { cowl, cheek, nose, tail, strip, side, rail, floor, centre };
  badges(kit.body, on);
  chevron(kit.chevron, on);
  wedge(kit.wedge, on);
  stripes(kit.special, on);
  reservoirs(kit.special);

  add(kit.bars, v2.BAR_COWL, 'plastic', { mirror: 'weld', lip: 4 });
  add(kit.bars, v2.BAR_BACK, ['plastic', 'plastic'], { mirror: 'weld' });
  add(kit.bars, v2.SCREEN, 'screen', { mirror: 'weld', lip: 3 });
  screenDetails(kit.bars, [], [[352, 1062, 90], [408, 1012, 66]]);
  dash(kit.bars);
  mirrors(kit.bars);

  add(kit.fork, v2.FENDER, 'paint', { mirror: 'weld', lip: 5 });
  add(kit.fork, v2.STAY, 'plastic', { mirror: 'copy', lip: 6 });
  running(kit);
  frontWheel(kit.frontWheel);
  exhaust(kit.engine);
  rearWheel(kit.rearWheel);
  return kit;
}
