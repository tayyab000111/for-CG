import './styles.extension.css';
import { useState } from 'react';
import { Activity, Factory, Gauge, Layers3, ChevronDown, CircleHelp, FlaskConical, Microscope, Radio, Settings2, Waves, ShieldCheck, Play, Pause } from 'lucide-react';
import FurnaceScene from './components/FurnaceScene';
import ProcessControls from './components/ProcessControls';
import ScenarioCharts from './components/ScenarioCharts';
import type { ZoneId } from './engineering/processModel';
import { clampScenario, initialScenario, zoneLabels } from './engineering/processModel';

const nav = [['Overview', Gauge], ['Process model', Layers3], ['Quality lab', Microscope], ['Data sources', Radio]] as const;

export default function App() {
  const [active, setActive] = useState('Overview');
  const [scenario, setScenario] = useState(initialScenario);
  const [selectedZone, setSelectedZone] = useState<ZoneId>('melter');
  const [flowRunning, setFlowRunning] = useState(false);
  const updateScenario = (next: typeof scenario) => setScenario(clampScenario(next));

  const processWorkspace = (
    <>
      <div className="section"><div><h2>Process overview</h2><p>Select a chamber to inspect and adjust its scenario setpoint.</p></div><span className="tag amber">● ILLUSTRATIVE MODEL</span></div>
      <article className="process">
        <div className="process-title"><b>Melting line 01</b><span> · Furnace & forehearth</span><button className="motion-toggle" onClick={() => setFlowRunning((value) => !value)}>{flowRunning ? <Pause size={13} /> : <Play size={13} />}{flowRunning ? 'Pause flow' : 'Animate flow'}</button><Settings2 size={15}/></div>
        <FurnaceScene temperatures={scenario.temperatures} selectedZone={selectedZone} onSelectZone={setSelectedZone} flowRunning={flowRunning} />
        <div className="legend">● Melting zone　 ● Refining zone　 ● Forehearth<span>Ink outlines · schematic glass bath · no CFD</span></div>
      </article>
      <ProcessControls scenario={scenario} selectedZone={selectedZone} onSelectZone={setSelectedZone} onChange={updateScenario} />
      <div className="section charts-head"><div><h2>Live scenario calculations</h2><p>Charts respond immediately to the editable inputs above. They are not measured plant trends.</p></div><span className="tag scenario-tag">SCENARIO / CALCULATED</span></div>
      <ScenarioCharts scenario={scenario} />
    </>
  );

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><i><Factory /></i><div><b>glassworks</b><small>ENGINEERING SUITE</small></div></div>
      <div className="workspace"><b>CG</b><span>Coastal Glass<small>Production workspace</small></span><ChevronDown size={15}/></div>
      <label>WORKSPACE</label>
      {nav.map(([name, Icon]) => <button key={name} className={`nav ${active === name ? 'sel' : ''}`} onClick={() => setActive(name)}><Icon size={17}/>{name}{name === 'Data sources' && <em/>}</button>)}
      <label className="tools">ENGINEERING TOOLS</label>
      <button className="nav" onClick={() => setActive('CFD simulation')}><Waves size={17}/>CFD simulation <small>FOUNDATION</small></button>
      <button className="nav" onClick={() => setActive('Model registry')}><FlaskConical size={17}/>Model registry</button>
      <div className="side-bottom"><div className="connect"><Radio size={18}/><b>Connect plant data</b><p>Bring in historian tags for live insights.</p><button onClick={() => setActive('Data sources')}>Set up connection →</button></div><div className="profile"><b>T</b><span>Tayyab<small>Workspace owner</small></span></div></div>
    </aside>
    <main>
      <header><span>Workspace　/　<b>{active}</b></span><aside><i/>No plant data connected <CircleHelp size={16}/></aside></header>
      <div className="content">
        <div className="heading"><div><small>PLANT OVERVIEW　·　GLASS MELTING</small><h1>{active === 'Process model' ? 'Interactive process model' : active === 'Overview' ? 'Production intelligence' : active}</h1><p>{active === 'Process model' ? 'Explore zone setpoints and transparent scenario calculations.' : 'A clear view of your process, from batch to forming.'}</p></div><button className="primary" onClick={() => setActive('Data sources')}><Radio size={15}/> Connect data</button></div>
        <div className="notice"><ShieldCheck/><div><b>Scenario mode · plant data not connected</b><p>The editable values below are demonstration inputs. Measured production metrics remain empty until you connect a historian or upload a validated dataset.</p></div><button onClick={() => setActive('Data sources')}>Configure sources →</button></div>
        {active === 'Overview' || active === 'Process model' ? <>
          <div className="metrics">
            {[['Melt temperature','°C',Gauge],['Pull rate','t / day',Waves],['Energy intensity','kWh / t',Activity],['Quality yield','%',Microscope]].map(([name, unit, Icon]: any) => <article className="metric" key={name}><div><Icon size={17}/><span className="tag">● MEASURED</span></div><small>{name}</small><strong>— <i>{unit}</i></strong><footer>No validated plant data</footer></article>)}
          </div>
          {processWorkspace}
          <div className="charts lower"><article className="lower-card"><div className="lower-title"><FlaskConical size={17}/><div><b>Quality prediction</b><small>Machine learning · ONNX ready</small></div><i className="tag">● PREDICTION</i></div><div className="empty"><b>Model not configured</b><p>Train and validate on labeled batch history before generating predictions.</p><button onClick={() => setActive('Quality lab')}>Explore setup →</button></div></article><article className="lower-card"><div className="lower-title"><Radio size={17}/><div><b>Data quality</b><small>Source health & completeness</small></div><i className="tag">● CALCULATED</i></div><div className="empty"><b>Awaiting a data source</b><p>Signal freshness, missing tags, and validation checks appear after ingestion.</p><button onClick={() => setActive('Data sources')}>Explore setup →</button></div></article></div>
        </> : <section className="placeholder-panel"><h2>{active}</h2><p>{active === 'Data sources' ? 'Plant historian and validated dataset connectors will be configured here. No credentials or production values are stored in this browser-only demonstration.' : active === 'Quality lab' ? 'Quality analysis will be enabled after validated batch, forming and defect records are connected.' : 'This engineering module is a foundation only. A validated solver workflow and engineering boundary conditions are required before CFD results can be presented.'}</p><button className="primary" onClick={() => setActive('Process model')}>Return to process model</button></section>}
        <footer className="foot">Glass Production Intelligence · Engineering workspace<span>Measured data, scenario inputs and calculated values are kept distinct.</span></footer>
      </div>
    </main>
  </div>;
}
