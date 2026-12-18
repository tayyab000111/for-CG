export type ZoneId = 'melter' | 'refiner' | 'forehearth';

export type ProcessScenario = {
  temperatures: Record<ZoneId, number>;
  gasConsumptionM3Day: number;
  pullRateTDay: number;
  ambientTemperatureC: number;
  batchMoisturePercent: number;
};

// Demonstration starting values only. They are scenario inputs, not plant measurements.
export const initialScenario: ProcessScenario = {
  temperatures: { melter: 1450, refiner: 1400, forehearth: 1250 },
  gasConsumptionM3Day: 6000,
  pullRateTDay: 10,
  ambientTemperatureC: 25,
  batchMoisturePercent: 4,
};

export const zoneOrder: ZoneId[] = ['melter', 'refiner', 'forehearth'];
export const zoneLabels: Record<ZoneId, string> = {
  melter: 'Melting zone',
  refiner: 'Refining zone',
  forehearth: 'Forehearth',
};

export function specificGasConsumption(scenario: ProcessScenario): number | null {
  if (!Number.isFinite(scenario.pullRateTDay) || !Number.isFinite(scenario.gasConsumptionM3Day) || scenario.pullRateTDay <= 0 || scenario.gasConsumptionM3Day < 0) return null;
  return scenario.gasConsumptionM3Day / scenario.pullRateTDay;
}

export function clampScenario(scenario: ProcessScenario): ProcessScenario {
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
  return {
    temperatures: {
      melter: clamp(scenario.temperatures.melter, 1000, 1700),
      refiner: clamp(scenario.temperatures.refiner, 1000, 1700),
      forehearth: clamp(scenario.temperatures.forehearth, 900, 1600),
    },
    gasConsumptionM3Day: clamp(scenario.gasConsumptionM3Day, 0, 100000),
    pullRateTDay: clamp(scenario.pullRateTDay, 0, 1000),
    ambientTemperatureC: clamp(scenario.ambientTemperatureC, -30, 60),
    batchMoisturePercent: clamp(scenario.batchMoisturePercent, 0, 30),
  };
}

