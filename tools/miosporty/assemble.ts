import type { Mat } from '../../src/components/moto3d/real/materials';
import { Kit } from '../moto3d/parts';
import { panel, type Cage, type PanelOptions } from '../moto3d/subd';
import { badges, engineBadge } from './badges';
import * as body from './bodywork';
import { details, engine, exhaust, filler, forkLegs, forkTubes, plateHolder, shock, stands, steps } from './chassis';
import { bars, dash, lock, mirrors } from './cockpit';
import { frontLamps, headlight, tailLight } from './lights';
import { FRONT, REAR, caliper, frontWheel, rearWheel } from './wheels';

/** Where the wheels turn, seen from the side. */
export const AXLE = { frontWheel: [FRONT.x, FRONT.y], rearWheel: [REAR.x, REAR.y] };

/** The whole scooter, split into the groups that move on their own in the app. */
export function assemble() {
  const kit = { body: new Kit(), bars: new Kit(), fork: new Kit(), frontWheel: new Kit(), engine: new Kit(), rearWheel: new Kit(), shocks: new Kit() };

  /** Adds a panel and hands back its skins, for the parts that are laid on top of it. */
  const add = (to: Kit, cage: Cage, mats: Mat | Mat[], options?: PanelOptions, line: Mat = mats === 'paint' ? 'gap' : 'seam') => {
    const { skins, seams } = panel(cage, options);
    skins.forEach((g, i) => to.add(typeof mats === 'string' ? mats : mats[i], g));
    if (seams) to.add(line, seams);
    return skins;
  };

  const apron = add(kit.body, body.APRON, 'paint', { mirror: 'weld', lip: 5 })[0];
  add(kit.body, body.DOME, 'paint', { mirror: 'weld', lip: 6, offset: 2 });
  add(kit.body, body.NOSTRIL, 'plastic', { mirror: 'copy', levels: 2 });
  const shield = add(kit.body, body.SHIELD, 'plastic', { mirror: 'weld' })[0];
  add(kit.body, body.LID, 'plastic', { mirror: 'weld' });
  add(kit.body, body.FAIRING, 'plastic', { mirror: 'copy', lip: 6 });
  const liner = add(kit.body, body.LINER, 'plastic', { mirror: 'weld' })[0];
  const floor = add(kit.body, body.FLOOR, 'plastic', { mirror: 'weld' })[0];
  add(kit.body, body.SKIRT, 'plastic', { mirror: 'copy', lip: 6 });
  add(kit.body, body.BELLY, 'plastic', { mirror: 'weld' });
  const under = add(kit.body, body.BODY, 'plastic', { mirror: 'weld', lip: 4 })[0];
  const [paint, tail] = add(kit.body, body.TAIL, ['paint', 'accent'], { mirror: 'copy', lip: 5 });
  add(kit.body, body.TAIL_TOP, 'gloss', { mirror: 'weld' });
  add(kit.body, body.UNDERTAIL, 'plastic', { mirror: 'weld' });
  add(kit.body, body.SEAT, 'seat', { mirror: 'weld', lip: 10, seamWidth: 1.6 }, 'stitch');
  add(kit.body, body.RAIL, 'gloss', { mirror: 'weld', lip: 13 });
  frontLamps(kit.body);
  tailLight(kit.body);
  lock(kit.body, shield);
  details(kit.body, { floor, liner, body: under });
  badges(kit.body, { apron, paint, tail });
  plateHolder(kit.body);
  steps(kit.body);
  filler(kit.body);

  add(kit.bars, body.COWL, 'paint', { mirror: 'weld', lip: 4 });
  add(kit.bars, body.NECK, 'paint', { mirror: 'weld' });
  add(kit.bars, body.REAR_COVER, 'plastic', { mirror: 'weld' });
  headlight(kit.bars);
  dash(kit.bars);
  bars(kit.bars);
  mirrors(kit.bars);
  forkTubes(kit.bars);

  add(kit.fork, body.FENDER, 'paint', { mirror: 'weld', lip: 5 });
  forkLegs(kit.fork);
  caliper(kit.fork);
  frontWheel(kit.frontWheel);

  engine(kit.engine);
  engineBadge(kit.engine);
  exhaust(kit.engine);
  stands(kit.engine);
  rearWheel(kit.rearWheel);
  shock(kit.shocks);
  return kit;
}
