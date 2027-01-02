import { BodyType, MaintenanceCategory } from '@/types';

export type ModelPreset = {
  make: string;
  model: string;
  bodyType: BodyType;
  liquidCooled: boolean;
};

export const BODY_TYPE_LABELS: Record<BodyType, string> = {
  scooter: 'Scooter (Click, Beat, Mio)',
  maxi_scooter: 'Maxi scooter (PCX, NMAX, Aerox)',
  underbone: 'Underbone (Wave, Raider, Sniper)',
  standard: 'Standard / Sport (TMX, Barako, R15)',
};

export const POPULAR_MODELS: ModelPreset[] = [
  { make: 'Honda', model: 'Click 125', bodyType: 'scooter', liquidCooled: true },
  { make: 'Honda', model: 'Click 160', bodyType: 'scooter', liquidCooled: true },
  { make: 'Honda', model: 'Beat', bodyType: 'scooter', liquidCooled: false },
  { make: 'Honda', model: 'Airblade 160', bodyType: 'scooter', liquidCooled: true },
  { make: 'Honda', model: 'PCX 160', bodyType: 'maxi_scooter', liquidCooled: true },
  { make: 'Honda', model: 'ADV 160', bodyType: 'maxi_scooter', liquidCooled: true },
  { make: 'Honda', model: 'Wave 110', bodyType: 'underbone', liquidCooled: false },
  { make: 'Honda', model: 'XRM 125', bodyType: 'underbone', liquidCooled: false },
  { make: 'Honda', model: 'Winner X', bodyType: 'underbone', liquidCooled: true },
  { make: 'Honda', model: 'TMX 125 Alpha', bodyType: 'standard', liquidCooled: false },
  { make: 'Yamaha', model: 'Mio i 125', bodyType: 'scooter', liquidCooled: false },
  { make: 'Yamaha', model: 'Mio Sporty', bodyType: 'scooter', liquidCooled: false },
  { make: 'Yamaha', model: 'Mio Gravis', bodyType: 'scooter', liquidCooled: false },
  { make: 'Yamaha', model: 'NMAX 155', bodyType: 'maxi_scooter', liquidCooled: true },
  { make: 'Yamaha', model: 'Aerox 155 V1', bodyType: 'maxi_scooter', liquidCooled: true },
  { make: 'Yamaha', model: 'Aerox 155 V2', bodyType: 'maxi_scooter', liquidCooled: true },
  { make: 'Yamaha', model: 'Aerox 155 V3', bodyType: 'maxi_scooter', liquidCooled: true },
  { make: 'Yamaha', model: 'Sniper 155', bodyType: 'underbone', liquidCooled: true },
  { make: 'Yamaha', model: 'YTX 125', bodyType: 'standard', liquidCooled: false },
  { make: 'Yamaha', model: 'R15', bodyType: 'standard', liquidCooled: true },
  { make: 'Suzuki', model: 'Raider R150 Fi', bodyType: 'underbone', liquidCooled: true },
  { make: 'Suzuki', model: 'Smash 115', bodyType: 'underbone', liquidCooled: false },
  { make: 'Suzuki', model: 'Burgman Street 125', bodyType: 'scooter', liquidCooled: false },
  { make: 'Suzuki', model: 'Gixxer 150', bodyType: 'standard', liquidCooled: false },
  { make: 'Kawasaki', model: 'Barako 175', bodyType: 'standard', liquidCooled: false },
  { make: 'Kawasaki', model: 'Rouser NS200', bodyType: 'standard', liquidCooled: true },
];

export const presetKey = (p: ModelPreset) => `${p.make} ${p.model}`;

export type ScheduleTemplate = {
  name: string;
  category: MaintenanceCategory;
  intervalKm: number;
  /** Alternates with the template at this index, every N-th cycle (e.g. gear oil every 2nd oil change). */
  alternateWith?: { index: number; frequency: number };
};

/**
 * Typical intervals used by Philippine riders and shops. They are a starting point only:
 * the owner's manual of the specific model takes precedence.
 */
export function suggestedSchedule(bodyType: BodyType, liquidCooled: boolean): ScheduleTemplate[] {
  const isScooter = bodyType === 'scooter' || bodyType === 'maxi_scooter';
  const oilInterval = bodyType === 'standard' ? 3000 : 2000;
  const schedule: ScheduleTemplate[] = [
    { name: 'Engine Oil Change', category: 'engine_oil', intervalKm: oilInterval },
  ];
  if (isScooter) {
    schedule.push(
      { name: 'Gear Oil Change', category: 'gear_oil', intervalKm: oilInterval * 2, alternateWith: { index: 0, frequency: 2 } },
      { name: 'CVT Cleaning', category: 'other', intervalKm: 5000 },
    );
  } else {
    schedule.push({ name: 'Chain Clean & Lube', category: 'other', intervalKm: 500 });
  }
  schedule.push(
    { name: 'Brake Pads Check', category: 'brake_pads', intervalKm: 5000 },
    { name: 'Spark Plug', category: 'spark_plug', intervalKm: 8000 },
    { name: 'Air Filter', category: 'air_filter', intervalKm: 12000 },
  );
  if (liquidCooled) schedule.push({ name: 'Coolant Replacement', category: 'coolant', intervalKm: 20000 });
  return schedule;
}

/** Places a new task on its interval grid, e.g. 2,150 km with a 2,000 km interval is next due at 4,000 km. */
export function initialScheduleFor(intervalKm: number, currentOdo: number) {
  const nextScheduledOdo = (Math.floor(currentOdo / intervalKm) + 1) * intervalKm;
  return { lastDoneOdo: nextScheduledOdo - intervalKm, nextScheduledOdo };
}
