import type { ProcessScenario, ZoneId } from '../engineering/processModel';
import { zoneLabels, zoneOrder } from '../engineering/processModel';

type Props = {
  scenario: ProcessScenario;
  selectedZone: ZoneId;
  onSelectZone: (zone: ZoneId) => void;
  onChange: (scenario: ProcessScenario) => void;
};

function NumberField({ label, value, unit, min, max, step = 1, onChange }: {
  label: string; value: number; unit: string; min: number; max: number; step?: number; onChange: (value: number) => void;
}) {
  return (
    <label className="scenario-field">
      <span>{label}</span>
      <div><input type="number" value={value} min={min} max={max} step={step} onChange={(event) => { const value = Number(event.target.value); if (Number.isFinite(value)) onChange(value); }} /><small>{unit}</small></div>
    </label>
  );
}

export default function ProcessControls({ scenario, selectedZone, onSelectZone, onChange }: Props) {
  const setTemperature = (zone: ZoneId, value: number) => onChange({ ...scenario, temperatures: { ...scenario.temperatures, [zone]: value } });
  return (
    <section className="scenario-panel">
      <div className="scenario-heading"><div><span className="eyebrow">INTERACTIVE SCENARIO</span><h3>Process inputs</h3><p>Change a setpoint or operating input to update the schematic and calculated charts.</p></div><span className="scenario-tag">ILLUSTRATIVE · NOT MEASURED</span></div>
      <div className="zone-tabs" role="tablist" aria-label="Furnace zones">
        {zoneOrder.map((zone) => <button key={zone} className={selectedZone === zone ? 'chosen' : ''} onClick={() => onSelectZone(zone)}>{zoneLabels[zone]}</button>)}
      </div>
      <div className="scenario-grid">
        <NumberField label={`${zoneLabels[selectedZone]} temperature`} value={scenario.temperatures[selectedZone]} unit="°C" min={selectedZone === 'forehearth' ? 900 : 1000} max={1700} onChange={(value) => setTemperature(selectedZone, value)} />
        <NumberField label="Fuel gas consumption" value={scenario.gasConsumptionM3Day} unit="m³/day" min={0} max={100000} step={50} onChange={(value) => onChange({ ...scenario, gasConsumptionM3Day: value })} />
        <NumberField label="Pull rate" value={scenario.pullRateTDay} unit="t/day" min={0} max={1000} step={0.1} onChange={(value) => onChange({ ...scenario, pullRateTDay: value })} />
        <NumberField label="Ambient temperature" value={scenario.ambientTemperatureC} unit="°C" min={-30} max={60} onChange={(value) => onChange({ ...scenario, ambientTemperatureC: value })} />
        <NumberField label="Batch moisture" value={scenario.batchMoisturePercent} unit="%" min={0} max={30} step={0.1} onChange={(value) => onChange({ ...scenario, batchMoisturePercent: value })} />
      </div>
      <p className="scenario-footnote">Ambient temperature and batch moisture are recorded as scenario inputs only. No heat-loss, viscosity, melting-rate or moisture correction model is applied yet.</p>
    </section>
  );
}

