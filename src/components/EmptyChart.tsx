import ReactECharts from 'echarts-for-react';
import { measurements } from '../data/measurements';
export default function EmptyChart({title,unit}:{title:string;unit:string}){
  const kind=/thermal|temperature/i.test(title)?/temp/i:/energy|pull/i.test(title)?/energy|pull/i:/.*/;
  const points=measurements.filter(m=>kind.test(m.tag)&&m.quality==='good'&&m.unit===unit).sort((a,b)=>a.timestamp.localeCompare(b.timestamp));
  const option={animation:false,grid:{left:48,right:18,top:18,bottom:35},xAxis:{type:'time',axisLabel:{color:'#8a96a2',fontSize:10},axisLine:{lineStyle:{color:'#e8edf2'}},splitLine:{show:false}},yAxis:{type:'value',name:unit,nameTextStyle:{color:'#8793a0'},axisLabel:{color:'#8793a0',fontSize:10},splitLine:{lineStyle:{color:'#edf1f4',type:'dashed'}}},series:points.length?[{type:'line',name:title,data:points.map(m=>[m.timestamp,m.value]),smooth:false,showSymbol:false,lineStyle:{color:'#4f9278',width:2},areaStyle:{color:'rgba(79,146,120,.08)'}}]:[],tooltip:{trigger:'axis'},graphic:points.length?[]:[{type:'text',left:'center',top:'middle',style:{text:'Waiting for connected measurements',fill:'#8b97a5',fontSize:12}}]};
  return <div><ReactECharts option={option} style={{height:210}}/><div className="chart-caption">{title} · {unit}{points.length?' · '+points.length+' validated readings':''}</div></div>;
}
