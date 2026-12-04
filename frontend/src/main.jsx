import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, BarChart3, Building2, Database, HeartPulse, LayoutGrid, LogOut, Map, MapPin, Settings2, ShieldPlus, Stethoscope } from 'lucide-react';
import Results from './Results';
import StateMap from './StateMap';
import './style.css';

const pages = [
 {id:'overview',label:'Visão geral',icon:LayoutGrid,q:4,description:'Acompanhe a evolução da capacidade hospitalar por competência.'},
 {id:'map',label:'Mapa por estado',icon:Map,q:1,description:'Explore a distribuição de leitos e estabelecimentos entre as unidades federativas.'},
 {id:'municipios',label:'Municípios',icon:MapPin,q:1,description:'Compare a oferta de leitos por município e unidade federativa.'},
 {id:'natureza',label:'Região e natureza',icon:BarChart3,q:2,description:'Compare estabelecimentos, leitos e participação do SUS por região e natureza jurídica.'},
 {id:'sem-uti',label:'Sem UTI',icon:Building2,q:3,description:'Municípios com estabelecimentos reportando, mas sem registro positivo de UTI na competência.'},
 {id:'uti-adulta',label:'UTI adulta',icon:Stethoscope,q:5,description:'Estabelecimentos com UTI adulta acima da média entre os que possuem esses leitos.'},
 {id:'uti-neonatal',label:'UTI neonatal',icon:HeartPulse,q:6,description:'Compare estabelecimentos com registro positivo de UTI neonatal entre duas competências.'},
];
const api = import.meta.env.VITE_API_URL || '';
const fmt = value => value == null ? '—' : Number(value).toLocaleString('pt-BR');
const compLabel = value => {const [year,month]=value.split('-');return `${String(month).padStart(2,'0')}/${year}`};
function App(){
 const [page,setPage]=useState('overview'); const [options,setOptions]=useState(null); const [error,setError]=useState('');
 const [loading,setLoading]=useState(true); const [result,setResult]=useState(null); const [comp,setComp]=useState(''); const [initial,setInitial]=useState(''); const [final,setFinal]=useState(''); const [uf,setUf]=useState('');
 const active=pages.find(x=>x.id===page); const [selectedMap,setSelectedMap]=useState('');
 useEffect(()=>{const ctrl=new AbortController();fetch(`${api}/api/opcoes`,{signal:ctrl.signal}).then(r=>{if(!r.ok)throw new Error();return r.json()}).then(o=>{setOptions(o);const all=o.competencias || []; if(all.length){const value=x=>`${x.Ano}-${x.Mes}`;setComp(value(all.at(-1)));setInitial(value(all[0]));setFinal(value(all.at(-1)));}else{setLoading(false);setError('Não há competências disponíveis no banco de dados.');}}).catch(e=>{if(e.name!=='AbortError'){setLoading(false);setError('Não foi possível carregar as opções. Verifique a conexão com a API.')}});return()=>ctrl.abort()},[]);
 useEffect(()=>{if(!comp||!initial||!final)return;const ctrl=new AbortController();const params=new URLSearchParams();const append=(v,a,m)=>{const [year,month]=v.split('-');params.set(a,year);params.set(m,month)};append(comp,'ano','mes');append(initial,'ano1','mes1');append(final,'ano2','mes2');if(page!=='map')params.set('uf',uf);setLoading(true);setResult(null);setError('');fetch(`${api}/api/consultas/${active.q}?${params}`,{signal:ctrl.signal}).then(r=>{if(!r.ok)throw new Error();return r.json()}).then(setResult).catch(e=>{if(e.name!=='AbortError')setError('Não foi possível executar a consulta. Verifique a conexão com a API.')}).finally(()=>{if(!ctrl.signal.aborted)setLoading(false)});return()=>ctrl.abort()},[page,comp,initial,final,uf]);
 const rows=result?.rows || result?.resultados || []; const displayed=useMemo(()=>page==='map'&&selectedMap?rows.filter(x=>x.UF===selectedMap):rows,[page,selectedMap,rows]);
 const normalized=useMemo(()=>displayed.map(r=>({...r,...(active.q===4?{uti_existentes:r.uti_existentes??r.leitos_uti,estabelecimentos_reportando:r.estabelecimentos_reportando??r.estabelecimentos}:{}),...(active.q===3?{estabelecimentos_sem_uti:r.estabelecimentos_sem_uti??r.estabelecimentos}:{})})),[displayed,active.q]);
 const latest=active.id==='overview'?rows.at(-1):null;
 const query={id:`C${active.q}`,title:active.label,text:result?.descricao || active.description};
 const period = active.q===4?'Todas as competências':active.q===6?`${initial?compLabel(initial):'—'} a ${final?compLabel(final):'—'}`:comp?compLabel(comp):'—';
 const navigate=id=>{setPage(id);setUf('');setSelectedMap('')};
 const selectComp=(value,set,label)=><label className="filter-field"><span>{label}</span><select value={value} onChange={e=>set(e.target.value)}>{options?.competencias?.map(c=><option key={`${c.Ano}-${c.Mes}`} value={`${c.Ano}-${c.Mes}`}>{String(c.Mes).padStart(2,'0')}/{c.Ano}</option>)}</select></label>;
 return <div className="app"><aside className="sidebar"><div className="brand"><div className="brand-icon"><Activity size={22}/></div><div><strong>Leitos<span>.</span></strong><small>EM PERSPECTIVA</small></div></div><div className="nav-label">EXPLORAR</div><nav aria-label="Navegação principal">{pages.map(({id,label,icon:Icon})=><button key={id} className={'nav-item '+(page===id?'active':'')} onClick={()=>navigate(id)}><Icon size={19}/><span>{label}</span>{page===id&&<i/>}</button>)}</nav><div className="sidebar-bottom"><div className="nav-label">PROJETO</div><div className="sidebar-note"><div className="note-icon"><Database size={17}/></div><div><strong>Banco de Dados I</strong><span>Trabalho final · Parte 4</span></div></div></div></aside>
 <main className="main"><header className="topbar"><div className="breadcrumb">Painel <span>/</span> <strong>{active.label}</strong></div><div className="top-right"><span className="data-tag"><span/> CNES / DATASUS</span><div className="avatar">BD</div></div></header><div className="content"><div className="hero"><div><div className="eyebrow"><span/> CAPACIDADE HOSPITALAR NO BRASIL</div><h1>{active.label}<em>.</em></h1><p>{active.description}</p></div><div className="hero-badge"><span className="badge-icon"><HeartPulse size={21}/></span><div><small>UM PROJETO SOBRE</small><strong>Saúde em dados</strong></div></div></div>
 <div className="global-filters"><div><div className="overline">ESCOLHA O RECORTE</div><h2>Explore os dados</h2></div><div className="global-controls">{active.q!==4&&active.q!==6&&selectComp(comp,setComp,'Competência')}{active.q===6&&<>{selectComp(initial,setInitial,'Competência inicial')}{selectComp(final,setFinal,'Competência final')}</>}{page!=='map'&&<label className="filter-field"><span>Estado (UF)</span><select value={uf} onChange={e=>setUf(e.target.value)}><option value="">Brasil</option>{options?.ufs?.map(x=><option key={x} value={x}>{x}</option>)}</select></label>}</div></div>
 {active.id==='overview'&&latest&&<div className="metrics summary-cards">{[['Leitos existentes',latest.leitos_existentes,ShieldPlus],['Leitos SUS',latest.leitos_sus,HeartPulse],['Leitos de UTI',latest.leitos_uti??latest.uti_existentes,Activity],['Estabelecimentos',latest.estabelecimentos??latest.estabelecimentos_reportando,Building2]].map(([label,value,Icon])=><article className="metric" key={label}><div className="metric-top"><span>{label}</span><Icon size={19}/></div><strong>{fmt(value)}</strong><p>Última competência · {String(latest.Mes).padStart(2,'0')}/{latest.Ano}</p></article>)}</div>}
 {page==='map'&&result&&<StateMap rows={rows} selected={selectedMap} onSelect={setSelectedMap}/>}
 <Results key={`${page}-${comp}-${initial}-${final}-${uf}-${selectedMap}`} selected={query} result={result?{total:normalized.length,resultados:normalized}:null} loading={loading} error={error} periodLabel={period} onClose={null} />
 <footer><span>LEITOS EM PERSPECTIVA</span><span>Dados CNES / DataSUS · Projeto acadêmico</span></footer></div></main></div>
}
createRoot(document.getElementById('root')).render(<App/>);
