import { Kit } from '../moto3d/parts';
import { panel, type Cage, type PanelOptions } from '../moto3d/subd';
import type { Mat } from '../../src/components/moto3d/real/materials';
import * as body from './bodywork';
import { headlight, tailLight } from './lights';
import { frontCaliper, frontWheel, rearCaliper, rearWheel } from './wheels';
import { engine, exhaust, filler, footboard, forkLegs, forkTubes, hugger, plaque, plateHolder, reservoirs, shocks, steps, underside } from './chassis';
import { bars, dash, mirrors, panelDetails } from './cockpit';
import { badges, engineBadges } from './badges';

/** Where the wheels turn, seen from the side. */
export const AXLE = { frontWheel: [657.5, 250], rearWheel: [-657.5, 250] };

/** The whole scooter, split into the groups that move on their own in the app. */
export function assemble() {
  const kit = { body: new Kit(), bars: new Kit(), fork: new Kit(), frontWheel: new Kit(), engine: new Kit(), rearWheel: new Kit(), shocks: new Kit(), reservoirs: new Kit() };

  /** Adds a panel and hands back its skins, for the parts that are laid on top of it. */
  const add = (to: Kit, cage: Cage, mats: Mat | Mat[], options?: PanelOptions) => {
    const { skins, seams } = panel(cage, options);
    skins.forEach((g, i) => to.add(typeof mats === 'string' ? mats : mats[i], g));
    if (seams) to.add(mats === 'paint' ? 'gap' : 'seam', seams);
    return skins;
  };

  add(kit.body, body.COWL, 'paint', { mirror: 'copy', lip: 6 });
  add(kit.body, body.FRONT_PANEL, 'paint', { mirror: 'weld', lip: 5 });
  add(kit.body, body.RAIL, 'paint', { mirror: 'weld', lip: 3 });
  add(kit.body, body.SEAT, ['seat', 'seatRib'], { mirror: 'weld', lip: 10, seamWidth: 1.4 });
  add(kit.body, body.LEG_SHIELD, 'plastic', { mirror: 'weld' });
  add(kit.body, body.FRONT_LINER, 'plastic', { mirror: 'weld' });
  add(kit.body, body.RAIL_UNDERSIDE, 'plastic', { mirror: 'weld' });
  const lower = add(kit.body, body.LOWER, 'paint', { mirror: 'copy', lip: 6 })[0];
  const tail = add(kit.body, body.TAIL, 'paint', { mirror: 'copy', lip: 5 })[0];
  const screen = add(kit.body, body.SCREEN, ['screen', 'screenBand'], { mirror: 'weld' })[1];
  const floor = add(kit.body, body.FOOTWELL, 'plastic', { mirror: 'copy' })[0];
  const inner = add(kit.body, body.INNER_COVER, 'paint', { mirror: 'weld' })[0];
  add(kit.body, body.UNDERTAIL, 'plastic', { mirror: 'weld', lip: 5 });
  headlight(kit.body);
  tailLight(kit.body);
  dash(kit.body);
  panelDetails(kit.body, inner);
  footboard(kit.body, floor, lower);
  badges(kit.body, { screen, cowl: plaque(kit.body), tail });
  plateHolder(kit.body);
  steps(kit.body);
  underside(kit.body);
  filler(kit.body);

  bars(kit.bars);
  mirrors(kit.bars);
  forkTubes(kit.bars);

  add(kit.fork, body.FENDER, 'paint', { mirror: 'weld', lip: 4 });
  forkLegs(kit.fork);
  frontCaliper(kit.fork);
  frontWheel(kit.frontWheel);

  engine(kit.engine);
  engineBadges(kit.engine);
  exhaust(kit.engine);
  hugger(kit.engine);
  rearCaliper(kit.engine);
  rearWheel(kit.rearWheel);
  shocks(kit.shocks);
  reservoirs(kit.reservoirs);
  return kit;
}
