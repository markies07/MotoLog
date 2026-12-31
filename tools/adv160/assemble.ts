import { Kit } from '../moto3d/parts';
import { panel, type Cage, type PanelOptions } from '../moto3d/subd';
import type { Mat } from '../../src/components/moto3d/real/materials';
import { engineBadges } from '../pcx160/badges';
import { engine, hugger, stands } from '../pcx160/chassis';
import { frontCaliper, rearCaliper } from '../pcx160/wheels';
import * as body from './bodywork';
import { headlight, rearSignals, tailLight } from './lights';
import { frontWheel, rearWheel } from './wheels';
import { belly, details, exhaust, filler, forkLegs, forkTubes, plateHolder, reservoirs, shocks, steps } from './chassis';
import { bars, dash, mirrors, pockets, screenDetails } from './cockpit';
import { badges } from './badges';

/** Where the wheels turn, seen from the side. */
export const AXLE = { frontWheel: [662, 263], rearWheel: [-662, 250] };

/** The whole scooter, split into the groups that move on their own in the app. It shares its engine with the PCX. */
export function assemble() {
  const kit = { body: new Kit(), bars: new Kit(), fork: new Kit(), frontWheel: new Kit(), engine: new Kit(), rearWheel: new Kit(), shocks: new Kit(), reservoirs: new Kit() };

  /** Adds a panel and hands back its skins, for the parts that are laid on top of it. */
  const add = (to: Kit, cage: Cage, mats: Mat | Mat[], options?: PanelOptions, line: Mat = mats === 'paint' ? 'gap' : 'seam') => {
    const { skins, seams } = panel(cage, options);
    skins.forEach((g, i) => to.add(typeof mats === 'string' ? mats : mats[i], g));
    if (seams) to.add(line, seams);
    return skins;
  };

  add(kit.body, body.COWL, 'paint', { mirror: 'copy', lip: 5 });
  add(kit.body, body.TUNNEL, 'paint', { mirror: 'copy', lip: 5 });
  add(kit.body, body.ARROW, 'paint', { mirror: 'copy', lip: 5 });
  add(kit.body, body.INNER, 'paint', { mirror: 'weld', lip: 4 });
  const tail = add(kit.body, body.TAIL, 'paint', { mirror: 'copy', lip: 5 })[0];
  add(kit.body, body.SEAT, ['seat', 'seatRib'], { mirror: 'weld', lip: 10, seamWidth: 1.8 }, 'stitch');
  add(kit.body, body.SLOT, 'plastic', { mirror: 'copy' });
  add(kit.body, body.EDGE, 'trim', { mirror: 'copy' });
  add(kit.body, body.LINER, 'plastic', { mirror: 'weld' });
  add(kit.body, body.MASK, 'trim', { mirror: 'weld', lip: 4 });
  add(kit.body, body.PLAQUE, 'gloss', { mirror: 'weld', lip: 4 });
  add(kit.body, body.POCKET, 'plastic', { mirror: 'copy' });
  add(kit.body, body.TOP, 'plastic', { mirror: 'weld' });
  const hood = add(kit.body, body.HOOD, 'plastic', { mirror: 'weld' })[0];
  add(kit.body, body.DECK, 'plastic', { mirror: 'weld', lip: 6 });
  const well = panel(body.WELL).skins, skirt = panel(body.SKIRT, { lip: 5 }).skins[0], boomerang = panel(body.BOOMERANG, { lip: 8, offset: 3 }).skins[0];
  kit.body.both('plastic', well[0]).both('trim', skirt).both('accent', boomerang);
  add(kit.body, body.FRAME_COVER, 'plastic', { mirror: 'copy', lip: 8 });
  add(kit.body, body.UNDERTAIL, 'plastic', { mirror: 'copy' });
  add(kit.body, body.BELLY, 'plastic', { mirror: 'weld' });
  add(kit.body, body.RAIL, 'trim', { mirror: 'copy', lip: 8 });
  const top = add(kit.body, body.TAIL_TOP, 'plastic', { mirror: 'weld' })[0];
  const screen = add(kit.body, body.SCREEN, 'clear', { mirror: 'weld' })[0];
  screenDetails(kit.body);
  headlight(kit.body);
  tailLight(kit.body);
  rearSignals(kit.body);
  dash(kit.body);
  pockets(kit.body);
  details(kit.body, well, boomerang, skirt);
  badges(kit.body, { tail, top, hood, screen });
  plateHolder(kit.body);
  steps(kit.body);
  belly(kit.body);
  stands(kit.body);
  filler(kit.body);

  bars(kit.bars);
  mirrors(kit.bars);
  forkTubes(kit.bars);

  add(kit.fork, body.FENDER, 'trim', { mirror: 'weld', lip: 4 });
  forkLegs(kit.fork);
  const borrowed = (part: (kit: Kit) => void) => { const from = new Kit(); part(from); return from; };
  kit.fork.borrow(borrowed(frontCaliper), [4.5, 13, 0]);
  frontWheel(kit.frontWheel);

  kit.engine.borrow(borrowed(engine), [-4.5, 0, 0]).borrow(borrowed(engineBadges), [-4.5, 0, 0]).borrow(borrowed(hugger), [-4.5, 0, 0]);
  kit.engine.borrow(borrowed(rearCaliper), [-4.5, 0, 0], { alloy: 'bracket' });
  exhaust(kit.engine);
  rearWheel(kit.rearWheel);
  shocks(kit.shocks);
  reservoirs(kit.reservoirs);
  return kit;
}
