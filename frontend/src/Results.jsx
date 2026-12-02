import React, { useMemo, useState } from 'react';
import { BarChart, Bar, CartesianGrid, Legend, LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Search, SlidersHorizontal } from 'lucide-react';
import { adultBedDistribution, filterRows, frequency } from './analysis';

const number = value => value === null || value === undefined ? '—' : typeof value === 'number' ? value.toLocaleString('pt-BR') : value;
const filtersByQuery = {
  C1: [{key:'UF',label:'Estado (UF)'}],
  C2: [{key:'Regiao',label:'Região'}, {key:'natureza',label:'Natureza jurídica'}],
  C3: [{key:'UF',label:'Estado (UF)'}],
  C4: [{key:'Ano',label:'Ano'}],
  C5: [{key:'UF',label:'Estado (UF)'}],
  C6: [{key:'UF',label:'Estado (UF)'}],
};
const period = id => id === 'C4' ? 'Todas as competências' : id === 'C6' ? 'Janeiro e agosto de 2026' : 'Agosto de 2026';

function Chart({ id, rows }) {
  let title, caption, data, keys, chartType = 'bar', valueLabel = 'Registros', layout = 'horizontal';
  if (id === 'C1') {
    title = 'Municípios com mais leitos';
    caption = 'Os 10 municípios com mais leitos existentes entre os resultados filtrados.';
    data = [...rows].sort((a,b) => Number(b.leitos_existentes) - Number(a.leitos_existentes)).slice(0,10).map(row => ({label:`${row.Nome_Municipio} · ${row.UF}`, existentes:Number(row.leitos_existentes), sus:Number(row.leitos_sus)}));
    keys = [{key:'existentes',label:'Leitos existentes',color:'#426d58'},{key:'sus',label:'Leitos SUS',color:'#c99370'}]; layout = 'vertical';
  } else if (id === 'C2') {
    title = 'Leitos por região e natureza jurídica';
    caption = 'Leitos existentes e SUS em cada combinação de região e natureza jurídica.';
    data = rows.map(row => ({label:`${row.Regiao} · ${String(row.natureza).replace('HOSPITAL_', '')}`, existentes:Number(row.leitos_existentes), sus:Number(row.leitos_sus)}));
    keys = [{key:'existentes',label:'Leitos existentes',color:'#426d58'},{key:'sus',label:'Leitos SUS',color:'#c99370'}]; layout = 'vertical';
  } else if (id === 'C3' || id === 'C6') {
    title = id === 'C3' ? 'Municípios por estado' : 'Estabelecimentos por estado';
    caption = id === 'C3' ? 'Frequência de municípios no resultado, por UF; inclui municípios sem registro correspondente.' : 'Frequência de estabelecimentos no resultado, por UF; a ausência de registro em agosto também é incluída.';
    data = frequency(rows, 'UF'); valueLabel = id === 'C3' ? 'Municípios' : 'Estabelecimentos';
    keys = [{key:'value',label:valueLabel,color:'#628b71'}];
  } else if (id === 'C4') {
    title = 'Evolução dos leitos';
    caption = 'Totais por competência para os registros filtrados. As séries não devem ser somadas entre meses.';
    data = rows.map(row => ({label:`${String(row.Mes).padStart(2,'0')}/${row.Ano}`, existentes:Number(row.leitos_existentes), sus:Number(row.leitos_sus), uti:Number(row.uti_existentes), uti_sus:Number(row.uti_sus)}));
    keys = [{key:'existentes',label:'Leitos existentes',color:'#426d58'},{key:'sus',label:'Leitos SUS',color:'#c99370'},{key:'uti',label:'UTI existentes',color:'#527b91'},{key:'uti_sus',label:'UTI SUS',color:'#aa7ca2'}]; chartType = 'line';
  } else {
    title = 'Distribuição de leitos de UTI adulta';
    caption = 'Número de estabelecimentos em cada faixa de leitos. Inclui apenas estabelecimentos acima da média da consulta C5.';
    data = adultBedDistribution(rows); valueLabel = 'Estabelecimentos';
    keys = [{key:'value',label:valueLabel,color:'#628b71'}];
  }
  const chartHeight = layout === 'vertical' ? Math.max(260, data.length * 38 + 55) : 300;
  const content = <><CartesianGrid stroke="#edf0e8" strokeDasharray="3 3" />{layout === 'vertical' ? <><XAxis type="number" tickFormatter={number} /><YAxis dataKey="label" type="category" width={165} tick={{fontSize:11}} /></> : <><XAxis dataKey="label" tick={{fontSize:11}} /><YAxis allowDecimals={id === 'C4'} tickFormatter={number} width={65} /></>}<Tooltip formatter={value => number(value)} /><Legend />{keys.map(k => chartType === 'line' ? <Line key={k.key} type="monotone" dataKey={k.key} name={k.label} stroke={k.color} strokeWidth={2.5} dot={{r:3}} /> : <Bar key={k.key} dataKey={k.key} name={k.label} fill={k.color} radius={layout === 'vertical' ? [0,4,4,0] : [4,4,0,0]} />)}</>;
  return <div className="chart-panel"><div className="chart-heading"><div><span className="overline">VISUALIZAÇÃO DOS RESULTADOS</span><h3>{title}</h3><p>{caption}</p></div><span className="chart-count">{number(rows.length)} registros filtrados</span></div><div className="chart-scroll"><div className="chart-canvas" style={{height:chartHeight}} role="img" aria-label={`${title}. ${caption} Os valores também estão disponíveis na tabela abaixo.`}><ResponsiveContainer width="100%" height="100%">{chartType === 'line' ? <LineChart data={data} margin={{top:10,right:20,bottom:5,left:0}}>{content}</LineChart> : <BarChart data={data} layout={layout} margin={{top:10,right:20,bottom:5,left:0}}>{content}</BarChart>}</ResponsiveContainer></div></div></div>;
}

export default function Results({ selected, result, loading, error, onClose }) {
  const [search, setSearch] = useState('');
  const [selections, setSelections] = useState({});
  const [page, setPage] = useState(0);
  const rows = result?.resultados || [];
  const filtered = useMemo(() => filterRows(rows, search, selections), [rows, search, selections]);
  const fields = filtersByQuery[selected.id];
  const resetPage = fn => { fn(); setPage(0); };
  const totalPages = Math.ceil(filtered.length / 20);
  return <section className="results" aria-label={`Resultado da consulta ${selected.id}`}><div className="explore-heading"><div><div className="overline">RESULTADO · {selected.id}</div><h2>{selected.title}</h2><p>{selected.text}</p></div><button className="close-result" onClick={onClose}>Fechar</button></div>
    {loading && <p className="result-status" role="status">Executando consulta...</p>}{error && <p className="result-status error" role="alert">{error}</p>}
    {result && <><div className="result-meta">{number(result.total)} registros na consulta · {period(selected.id)}</div>
      {result.total > 0 ? <><div className="filter-panel"><div className="filter-title"><SlidersHorizontal size={16}/><span>Refine os resultados</span></div><div className="filter-controls"><label className="filter-field filter-search"><span>Buscar nos resultados</span><div className="search-input"><Search size={17}/><input type="search" value={search} onChange={e=>resetPage(()=>setSearch(e.target.value))} placeholder="Município, estabelecimento, CNES..." /></div></label>{fields.map(({key,label}) => { const options = [...new Set(rows.map(row=>row[key]).filter(value=>value!==null && value!==undefined && value!==''))].sort((a,b)=>String(a).localeCompare(String(b),'pt-BR')); return options.length ? <label className="filter-field" key={key}><span>{label}</span><select value={selections[key] || ''} onChange={e=>{const value=e.target.value;resetPage(()=>setSelections(old=>({...old,[key]:value})));}}><option value="">Todos</option>{options.map(value=><option key={value} value={value}>{value}</option>)}</select></label> : null; })}<button className="clear-filters" onClick={()=>{setSearch('');setSelections({});setPage(0);}} disabled={!search && !Object.values(selections).some(Boolean)}>Limpar filtros</button></div></div>
      <div className="filtered-count" role="status">Exibindo <strong>{number(filtered.length)}</strong> de {number(result.total)} registros · Filtros aplicados à tabela e ao gráfico</div>
      {filtered.length ? <><Chart id={selected.id} rows={filtered}/><div className="table-heading"><h3>Detalhamento dos registros</h3><span>20 por página</span></div><div className="table-wrap"><table><thead><tr>{Object.keys(rows[0]).map(key=><th key={key}>{key.replaceAll('_',' ')}</th>)}</tr></thead><tbody>{filtered.slice(page*20,page*20+20).map((row,index)=><tr key={index}>{Object.entries(row).map(([key,value])=><td key={key}>{number(value)}</td>)}</tr>)}</tbody></table></div><div className="pagination"><button disabled={page===0} onClick={()=>setPage(page-1)}>Anterior</button><span>Página {page+1} de {totalPages}</span><button disabled={page+1>=totalPages} onClick={()=>setPage(page+1)}>Próxima</button></div></> : <p className="result-status empty-state">Nenhum resultado encontrado. Tente ajustar ou limpar os filtros.</p>}</> : <p className="result-status">A consulta não retornou registros.</p>}</>}
  </section>;
}
