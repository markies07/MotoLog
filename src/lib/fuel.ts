import { FuelLog } from '@/types';

export type FuelEfficiencyPoint = { log: FuelLog; kmPerLiter: number; distanceKm: number };

/**
 * Full-to-full method: the fuel added since the previous full tank (including partial fills in between)
 * is what was burned over that distance.
 */
export function fuelEfficiency(logs: FuelLog[]): FuelEfficiencyPoint[] {
  const sorted = [...logs].sort((a, b) => a.odo - b.odo);
  const points: FuelEfficiencyPoint[] = [];
  let lastFull: FuelLog | null = null;
  let litersSinceFull = 0;

  for (const log of sorted) {
    if (lastFull) litersSinceFull += log.liters;
    if (log.fullTank) {
      if (lastFull && litersSinceFull > 0 && log.odo > lastFull.odo) {
        const distanceKm = log.odo - lastFull.odo;
        points.push({ log, distanceKm, kmPerLiter: distanceKm / litersSinceFull });
      }
      lastFull = log;
      litersSinceFull = 0;
    }
  }
  return points;
}

export function fuelSummary(logs: FuelLog[]) {
  const points = fuelEfficiency(logs);
  const totalDistance = points.reduce((s, p) => s + p.distanceKm, 0);
  const totalLiters = points.reduce((s, p) => s + p.distanceKm / p.kmPerLiter, 0);
  return {
    averageKmPerLiter: totalLiters > 0 ? totalDistance / totalLiters : null,
    lastKmPerLiter: points.length > 0 ? points[points.length - 1].kmPerLiter : null,
    totalSpent: logs.reduce((s, l) => s + l.totalCost, 0),
    totalLiters: logs.reduce((s, l) => s + l.liters, 0),
    efficiencyByLogId: new Map(points.map(p => [p.log.id, p.kmPerLiter])),
  };
}
