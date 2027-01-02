import type { Mat } from '../../src/components/moto3d/real/materials';
import { Kit } from '../moto3d/parts';
import { panel, type Cage, type PanelOptions } from '../moto3d/subd';
import { badges } from './badges';
import * as body from './bodywork';
import { belly, engine, exhaust, filler, forkLegs, forkTubes, hugger, plateHolder, shocks, stands, steps } from './chassis';
import { bars, dash, lock, mirrors, screenDetails } from './cockpit';
import { frontSignals, headlight, rearSignals, tailLight } from './lights';
import { FRONT, REAR, caliper, frontWheel, rearArm, rearWheel } from './wheels';

/** Where the wheels turn, seen from the side. */
export const AXLE = { frontWheel: [FRONT.x, FRONT.y], rearWheel: [REAR.x, REAR.y] };

export const groups = () => ({ body: new Kit(), bars: new Kit(), fork: new Kit(), frontWheel: new Kit(), engine: new Kit(), rearWheel: new Kit(), shocks: new Kit() });

/** Adds a panel and hands back its skins, for the parts that are laid on top of it. */
export const add = (to: Kit, cage: Cage, mats: Mat | Mat[], options?: PanelOptions, line: Mat = mats === 'paint' ? 'gap' : 'seam') => {
  const { skins, seams } = panel(cage, options);
  skins.forEach((g, i) => to.add(typeof mats === 'string' ? mats : mats[i], g));
  if (seams) to.add(line, seams);
  return skins;
};

/** Everything below the bodywork, the same on all three generations. */
export function running(kit: ReturnType<typeof groups>) {
  plateHolder(kit.body);
  steps(kit.body);
  stands(kit.body);
  forkTubes(kit.bars);
  bars(kit.bars);
  forkLegs(kit.fork);
  kit.fork.borrow(caliper());
  engine(kit.engine);
  hugger(kit.engine);
  rearArm(kit.engine);
  shocks(kit.shocks);
}

/** Second generation, 2021 to 2025. */
export function assemble() {
  const kit = groups();
  const cowl = add(kit.body, body.COWL, 'paint', { mirror: 'weld', lip: 5 })[0];
  add(kit.body, body.FLANK, 'plastic', { mirror: 'copy', lip: 5 });
  const shield = add(kit.body, body.SHIELD, 'plastic', { mirror: 'weld' })[0];
  add(kit.body, body.DECK, 'plastic', { mirror: 'weld' });
  add(kit.body, body.MASK, 'plastic', { mirror: 'weld', lip: 4 });
  const cheek = add(kit.body, body.CHEEK, 'paint', { mirror: 'copy', lip: 5 })[0];
  add(kit.body, body.EDGE, 'plastic', { mirror: 'copy' });
  add(kit.body, body.LINER, 'plastic', { mirror: 'weld' });
  const slot = add(kit.body, body.SLOT, 'plastic', { mirror: 'copy' })[0];
  add(kit.body, body.PAD, 'plastic', { mirror: 'copy', lip: 4 });
  const strip = add(kit.body, body.STRIP, 'accent', { mirror: 'copy', lip: 5 })[0];
  add(kit.body, body.TUNNEL, 'plastic', { mirror: 'weld' });
  add(kit.body, body.TUNNEL_PAD, 'seatRib', { mirror: 'weld' });
  const tail = add(kit.body, body.TAIL, 'paint', { mirror: 'copy', lip: 5 })[0];
  add(kit.body, body.TAIL_TOP, ['paint', 'plastic'], { mirror: 'weld' });
  add(kit.body, body.UNDERTAIL, 'plastic', { mirror: 'copy' });
  add(kit.body, body.HOLLOW, 'plastic', { mirror: 'weld' });
  const rail = add(kit.body, body.RAIL, 'plastic', { mirror: 'copy', lip: 6 })[0];
  add(kit.body, body.RAIL_TOP, 'plastic', { mirror: 'weld' });
  add(kit.body, body.BELLY, 'plastic', { mirror: 'weld' });
  add(kit.body, body.WELL, 'plastic', { mirror: 'copy' });
  add(kit.body, body.SKIRT, 'plastic', { mirror: 'copy', lip: 5 });
  add(kit.body, body.SEAT, 'seat', { mirror: 'weld', lip: 10, seamWidth: 1.6 }, 'stitch');
  headlight(kit.body);
  frontSignals(kit.body);
  tailLight(kit.body);
  rearSignals(kit.body);
  lock(kit.body, shield);
  badges(kit.body, { cowl, strip, tail, cheek, slot, rail });
  belly(kit.body);
  filler(kit.body);

  add(kit.bars, body.BAR_COWL, 'plastic', { mirror: 'weld', lip: 4 });
  add(kit.bars, body.BAR_BACK, ['plastic', 'paint'], { mirror: 'weld' });
  add(kit.bars, body.SCREEN, 'screen', { mirror: 'weld', lip: 3 });
  screenDetails(kit.bars, [], [[352, 1062, 90], [408, 1012, 66]]);
  dash(kit.bars);
  mirrors(kit.bars);

  add(kit.fork, body.FENDER, 'paint', { mirror: 'weld', lip: 5 });
  add(kit.fork, body.STAY, 'plastic', { mirror: 'copy', lip: 6 });
  running(kit);
  frontWheel(kit.frontWheel);
  exhaust(kit.engine);
  rearWheel(kit.rearWheel);
  return kit;
}

