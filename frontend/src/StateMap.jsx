import React, { useMemo, useState } from 'react';

// Arranjo em mosaico por UF, equivalente à visão de estados da aplicação de referência.
const positions = {RR:[0,5],AP:[0,7],AM:[1,4],PA:[1,6],MA:[1,8],CE:[1,9],RN:[1,10],AC:[2,2],RO:[2,3],TO:[2,7],PI:[2,8],PB:[2,10],PE:[2,9],MT:[3,4],GO:[3,6],BA:[3,8],AL:[3,10],SE:[3,11],DF:[4,6],MG:[4,7],ES:[4,8],MS:[5,4],SP:[5,6],RJ:[5,7],PR:[6,5],SC:[7,5],RS:[8,5]};
const metrics = [['leitos_existentes','Leitos existentes'],['leitos_sus','Leitos SUS'],['leitos_uti','Leitos de UTI'],['estabelecimentos','Estabelecimentos'],['pct_sus','Participação SUS (%)']];
const fmt = value => Number(value).toLocaleString('pt-BR', {maximumFractionDigits:1});
export default function StateMap({rows, selected, onSelect}) {
 const [metric,setMetric]=useState('leitos_existentes');
 const data=useMemo(()=>{
  const state={}; for(const r of rows){if(!r.UF)continue;const s=state[r.UF] ||= {leitos_existentes:0,leitos_sus:0,leitos_uti:0,estabelecimentos:0};for(const key of ['leitos_existentes','leitos_sus','leitos_uti','estabelecimentos'])s[key]+=Number(r[key] || 0);}
  for(const s of Object.values(state))s.pct_sus=s.leitos_existentes ? 100*s.leitos_sus/s.leitos_existentes : 0;
  return state;
 },[rows]);
 const values=Object.values(data).map(item=>item[metric]); const min=Math.min(...values), max=Math.max(...values);
 return <section className="state-panel"><div className="state-header"><div><div className="overline">DISTRIBUIÇÃO TERRITORIAL</div><h2>Mapa por estado</h2><p>Selecione uma UF no mosaico para detalhar seus municípios.</p></div><label className="filter-field state-metric"><span>Indicador</span><select value={metric} onChange={e=>setMetric(e.target.value)}>{metrics.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label></div><div className="state-map-scroll"><div className="state-map" aria-label="Mapa em mosaico dos estados brasileiros">{Object.entries(positions).map(([uf,[row,col]])=>{const item=data[uf];if(!item)return null;const n=max===min?.5:(item[metric]-min)/(max-min);return <button key={uf} type="button" className={'state-tile '+(selected===uf?'selected':'')} aria-pressed={selected===uf} aria-label={`${uf}: ${fmt(item[metric])} ${metrics.find(x=>x[0]===metric)[1]}`} title={`${uf}: ${fmt(item[metric])}`} onClick={()=>onSelect(selected===uf?'':uf)} style={{gridRow:row+1,gridColumn:col+1,backgroundColor:`hsl(145 22% ${Math.round(82-n*43)}%)`,color:n>.48?'#fff':'#234536'}}><b>{uf}</b><span>{fmt(item[metric])}</span></button>})}</div></div><div className="map-legend"><span>Menor</span><i/><span>Maior</span><span className="map-selection">{selected ? `Filtro ativo: ${selected}` : 'Brasil · todos os estados'}</span>{selected && <button onClick={()=>onSelect('')}>Limpar seleção</button>}</div></section>;
}
