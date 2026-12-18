import ReactECharts from 'echarts-for-react';
import type { ProcessScenario } from '../engineering/processModel';
import { specificGasConsumption, zoneLabels, zoneOrder } from '../engineering/processModel';

export default function ScenarioCharts({ scenario }: { scenario: ProcessScenario }) {
  const thermalOption = {
    animationDuration: 180,
    grid: { left: 48, right: 20, top: 28, bottom: 42 },
    tooltip: { trigger: 'axis', valueFormatter: (value: number) => `${value.toFixed(0)} °C` },
    xAxis: { type: 'category', data: zoneOrder.map((zone) => zoneLabels[zone]), axisLabel: { color: '#667482', fontSize: 10 }, axisLine: { lineStyle: { color: '#d9e0e5' } } },
    yAxis: { type: 'value', name: '°C', min: 800, max: 1800, axisLabel: { color: '#8793a0' }, splitLine: { lineStyle: { color: '#e9eef1', type: 'dashed' } } },
    series: [{ type: 'line', smooth: false, symbol: 'circle', symbolSize: 9, data: zoneOrder.map((zone) => scenario.temperatures[zone]), lineStyle: { color: '#a66a32', width: 2 }, itemStyle: { color: '#a66a32' }, areaStyle: { color: 'rgba(214,153,85,.12)' } }],
  };
  const gasPerTon = specificGasConsumption(scenario);
  const gasOption = {
    animationDuration: 180,
    grid: { left: 52, right: 18, top: 28, bottom: 42 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['Gas consumption', 'Pull rate', 'Specific gas'], axisLabel: { color: '#667482', fontSize: 9, interval: 0 } },
    yAxis: { type: 'value', axisLabel: { color: '#8793a0' }, splitLine: { lineStyle: { color: '#e9eef1', type: 'dashed' } } },
    series: [{ type: 'bar', barWidth: 34, data: [
      { value: scenario.gasConsumptionM3Day, itemStyle: { color: '#719889' } },
      { value: scenario.pullRateTDay, itemStyle: { color: '#9aa9b7' } },
      { value: gasPerTon, label: { show: gasPerTon !== null }, itemStyle: { color: '#c18a4d' } },
    ], label: { show: true, position: 'top', color: '#596775', fontSize: 9, formatter: (params: { dataIndex: number; value: number }) => `${params.value.toLocaleString(undefined, { maximumFractionDigits: 1 })} ${['m³/day', 't/day', 'm³/t'][params.dataIndex]}` } }],
  };
  return <div className="scenario-charts">
    <article className="chart scenario-chart"><div className="scenario-chart-title"><b>Thermal profile</b><span>Current scenario setpoints · °C</span><i className="tag scenario-tag">SCENARIO</i></div><ReactECharts option={thermalOption} style={{ height: 225 }} /></article>
    <article className="chart scenario-chart"><div className="scenario-chart-title"><b>Fuel use & pull</b><span>Specific gas consumption is calculated as gas ÷ pull</span><i className="tag scenario-tag">CALCULATED</i></div><ReactECharts option={gasOption} style={{ height: 225 }} /><div className="specific-result">Specific gas consumption <strong>{gasPerTon === null ? '—' : `${gasPerTon.toFixed(1)} m³/t`}</strong></div></article>
  </div>;
}

