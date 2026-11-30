import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, ArrowUpRight, BarChart3, Building2, ChevronDown, CircleHelp, Database, HeartPulse, LayoutGrid, LogOut, MapPin, Settings2, ShieldPlus, Stethoscope } from 'lucide-react';
import './style.css';

const pages = [
  { id: 'overview', label: 'Visão geral', icon: LayoutGrid },
  { id: 'territory', label: 'Território', icon: MapPin },
  { id: 'facilities', label: 'Estabelecimentos', icon: Building2 },
  { id: 'evolution', label: 'Evolução mensal', icon: BarChart3 },
];
const pageContent = {
  overview: { eyebrow: 'PANORAMA NACIONAL', title: 'Um olhar sobre os leitos', description: 'Explore a distribuição de leitos hospitalares e conheça a estrutura de atendimento no Brasil.', section: 'Visão geral dos dados', detail: 'Um ponto de partida para explorar a rede hospitalar.' },
  territory: { eyebrow: 'DISTRIBUIÇÃO TERRITORIAL', title: 'Leitos pelo território', description: 'Observe como os leitos se distribuem entre municípios, regiões e naturezas jurídicas.', section: 'Distribuição por localidade', detail: 'Compare a oferta de leitos nas diferentes localidades.' },
  facilities: { eyebrow: 'REDE HOSPITALAR', title: 'Conheça os estabelecimentos', description: 'Explore informações sobre estabelecimentos e a disponibilidade de leitos de UTI.', section: 'Estabelecimentos em foco', detail: 'Uma visão da estrutura de atendimento hospitalar.' },
  evolution: { eyebrow: 'SÉRIE HISTÓRICA', title: 'Acompanhe a evolução', description: 'Observe a evolução mensal dos leitos hospitalares e de UTI ao longo de 2026.', section: 'Evolução ao longo do tempo', detail: 'Compare os registros de cada competência.' },
  settings: { eyebrow: 'PREFERÊNCIAS', title: 'Configurações', description: 'Informações sobre a visualização e a fonte de dados do projeto.', section: 'Sobre este painel', detail: 'Trabalho final de Banco de Dados I · Parte 4.' },
};
const metrics = [
  { label: 'Leitos existentes', sub: 'Capacidade hospitalar total', icon: ShieldPlus },
  { label: 'Leitos SUS', sub: 'Disponíveis para o SUS', icon: HeartPulse },
  { label: 'Leitos de UTI', sub: 'Capacidade de terapia intensiva', icon: Activity },
  { label: 'Estabelecimentos', sub: 'Unidades na base de dados', icon: Building2 },
];
const queries = [
  { id: 'C1', title: 'Leitos por município', text: 'Totais de leitos existentes e disponíveis ao SUS.', page: 'territory', icon: MapPin },
  { id: 'C2', title: 'Região e natureza jurídica', text: 'Oferta de leitos e estabelecimentos por categoria.', page: 'territory', icon: BarChart3 },
  { id: 'C3', title: 'Municípios sem UTI', text: 'Municípios sem leitos de UTI em agosto de 2026.', page: 'facilities', icon: Building2 },
  { id: 'C4', title: 'Evolução mensal', text: 'Leitos e UTIs ao longo das competências.', page: 'evolution', icon: Activity },
  { id: 'C5', title: 'UTI adulta acima da média', text: 'Estabelecimentos com maior oferta de UTI adulta.', page: 'facilities', icon: Stethoscope },
  { id: 'C6', title: 'Mudanças em UTI neonatal', text: 'Compara registros de janeiro e agosto de 2026; inclui ausência de registro em agosto.', page: 'facilities', icon: HeartPulse },
];
function App() {
  const [page, setPage] = useState('overview');
  const [summary, setSummary] = useState(null);
  const [apiError, setApiError] = useState('');
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);
  const [queryError, setQueryError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultPage, setResultPage] = useState(0);
  const api = import.meta.env.VITE_API_URL || '';
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${api}/api/resumo`, { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('Não foi possível consultar o banco de dados. Verifique se a API e o MySQL estão em execução.');
      return response.json();
    }).then(setSummary).catch(error => { if (error.name !== 'AbortError') setApiError('Não foi possível consultar o banco de dados. Verifique se a API e o MySQL estão em execução.'); });
    return () => controller.abort();
  }, [api]);
  async function openQuery(query) {
    setPage(query.page); setSelected(query); setResult(null); setQueryError(''); setResultPage(0); setLoading(true);
    try {
      const response = await fetch(`${api}/api/consultas/${query.id}`);
      if (!response.ok) throw new Error('Não foi possível executar a consulta. Confira a conexão com o banco.');
      setResult(await response.json());
    } catch (error) { setQueryError(error.message === 'Failed to fetch' ? 'Não foi possível acessar a API. Confira se ela está em execução.' : error.message); }
    finally { setLoading(false); }
  }
  function navigate(id) { setPage(id); setSelected(null); setResult(null); }
  const latest = summary?.mais_recente;
  const metricValues = [latest?.leitos_existentes, latest?.leitos_sus, latest?.uti_existentes, latest?.estabelecimentos_reportando];
  const format = value => value === null || value === undefined ? '—' : typeof value === 'number' ? value.toLocaleString('pt-BR') : value;
  const content = pageContent[page];
  const visibleQueries = page === 'overview' ? queries : queries.filter(q => q.page === page);
  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Activity size={22}/></div><div><strong>Leitos<span>.</span></strong><small>EM PERSPECTIVA</small></div></div>
      <div className="nav-label">EXPLORAR</div>
      <nav aria-label="Navegação principal">{pages.map(({id,label,icon:Icon}) => <button key={id} className={'nav-item '+(page===id?'active':'')} onClick={()=>navigate(id)}><Icon size={19}/><span>{label}</span>{page===id && <i/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="nav-label">GERENCIAR</div><button className={'nav-item '+(page==='settings'?'active':'')} onClick={()=>navigate('settings')}><Settings2 size={19}/><span>Configurações</span></button><button className="nav-item disabled" disabled title="Autenticação não configurada"><LogOut size={19}/><span>Sair</span></button><div className="sidebar-note"><div className="note-icon"><Database size={17}/></div><div><strong>Banco de Dados I</strong><span>Trabalho final · Parte 4</span></div></div></div>
    </aside>
    <main className="main"><header className="topbar"><div className="breadcrumb">Painel <span>/</span> <strong>{page === 'settings' ? 'Configurações' : pages.find(p=>p.id===page)?.label}</strong></div><div className="top-right"><span className="data-tag"><span/> DADOS DE 2026</span><div className="avatar">BD</div></div></header>
      <div className="content"><div className="hero"><div><div className="eyebrow"><span/> {content.eyebrow}</div><h1>{content.title}<em>.</em></h1><p>{content.description}</p></div><div className="hero-badge"><span className="badge-icon"><HeartPulse size={21}/></span><div><small>UM PROJETO SOBRE</small><strong>Saúde em dados</strong></div></div></div>
      <div className="section-heading"><div><div className="overline">VISÃO DO PAINEL</div><h2>{content.section}</h2><p>{content.detail}</p></div><div className="period"><span>Competência</span><strong>{latest ? `${String(latest.Mes ?? latest.mes).padStart(2, '0')}/${latest.Ano ?? latest.ano}` : '—'}</strong></div></div>
      {page !== 'settings' && <><div className="metrics">{metrics.map(({label,sub,icon:Icon}, index)=><article className="metric" key={label}><div className="metric-top"><span>{label}</span><Icon size={19}/></div><strong>{format(metricValues[index])}</strong><p>{sub} · última competência</p></article>)}</div><div className="notice"><CircleHelp size={17}/><span>{apiError || (latest ? 'Indicadores referentes à última competência disponível no banco; as consultas seguem os períodos definidos no trabalho.' : 'Carregando dados do banco...')}</span></div></>}
      {page === 'overview' && <div className="feature"><div className="feature-copy"><div className="overline">POR QUE EXPLORAR?</div><h2>Os dados contam<br/>uma história maior<span>.</span></h2><p>Da distribuição territorial à evolução mensal, cada consulta oferece uma nova perspectiva sobre a rede hospitalar.</p><button onClick={()=>navigate('territory')}>Explorar território <ArrowUpRight size={16}/></button></div><div className="feature-art" aria-hidden="true"><div className="art-circle c1"/><div className="art-circle c2"/><div className="art-circle c3"/><Activity className="art-line" size={76} strokeWidth={1}/><div className="art-caption">DADOS QUE<br/>APROXIMAM.</div></div></div>}
      {page === 'settings' ? <div className="settings-card"><Database size={22}/><div><h3>Fonte dos dados</h3><p>Dados do projeto acadêmico consultados no MySQL por meio da API. As consultas usam as competências definidas pelo grupo.</p></div></div> : <section className="explore"><div className="explore-heading"><div><div className="overline">CAMINHOS PARA EXPLORAR</div><h2>{page==='overview'?'Comece por uma pergunta':'Consultas desta página'}</h2></div><span>{visibleQueries.length} CONSULTAS</span></div><div className="query-grid">{visibleQueries.map((query)=> { const {id,title,text,icon:Icon} = query; return <button className="query-card" key={id} onClick={()=>openQuery(query)}><div className="query-top"><div className="query-icon"><Icon size={19}/></div><span>{id}</span></div><h3>{title}</h3><p>{text}</p><div className="query-link">Executar consulta <ArrowUpRight size={15}/></div></button> })}</div></section>}
      {selected && page !== 'settings' && <section className="results" aria-live="polite"><div className="explore-heading"><div><div className="overline">RESULTADO · {selected.id}</div><h2>{selected.title}</h2><p>{selected.text}</p></div><button className="close-result" onClick={()=>setSelected(null)}>Fechar</button></div>{loading && <p className="result-status">Executando consulta...</p>}{queryError && <p className="result-status error">{queryError}</p>}{result && <><div className="result-meta">{result.total.toLocaleString('pt-BR')} {result.total === 1 ? 'registro encontrado' : 'registros encontrados'} · {selected.id === 'C4' ? 'Todas as competências' : selected.id === 'C6' ? 'Janeiro e agosto de 2026' : 'Agosto de 2026'}</div>{result.total > 0 ? <><div className="table-wrap"><table><thead><tr>{Object.keys(result.resultados[0]).map(key=><th key={key}>{key.replaceAll('_',' ')}</th>)}</tr></thead><tbody>{result.resultados.slice(resultPage*20, resultPage*20+20).map((row,index)=><tr key={index}>{Object.entries(row).map(([key,value])=><td key={key}>{format(value)}</td>)}</tr>)}</tbody></table></div><div className="pagination"><button disabled={resultPage===0} onClick={()=>setResultPage(resultPage-1)}>Anterior</button><span>Página {resultPage+1} de {Math.ceil(result.total/20)}</span><button disabled={(resultPage+1)*20>=result.total} onClick={()=>setResultPage(resultPage+1)}>Próxima</button></div></> : <p className="result-status">A consulta não retornou registros.</p>}</>}</section>}
      <footer><span>LEITOS EM PERSPECTIVA</span><span>Um projeto acadêmico de Banco de Dados I</span></footer></div></main></div>
}

createRoot(document.getElementById('root')).render(<App/>);
