import React, { useState } from 'react';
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
  { id: 'C3', title: 'Estabelecimentos sem UTI', text: 'Distribuição por município e unidade federativa.', page: 'facilities', icon: Building2 },
  { id: 'C4', title: 'Evolução mensal', text: 'Leitos e UTIs ao longo das competências.', page: 'evolution', icon: Activity },
  { id: 'C5', title: 'UTI adulta acima da média', text: 'Estabelecimentos com maior oferta de UTI adulta.', page: 'facilities', icon: Stethoscope },
  { id: 'C6', title: 'Mudanças em UTI neonatal', text: 'Estabelecimentos entre janeiro e agosto de 2026.', page: 'facilities', icon: HeartPulse },
];
function App() {
  const [page, setPage] = useState('overview');
  const content = pageContent[page];
  const visibleQueries = page === 'overview' ? queries : queries.filter(q => q.page === page);
  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Activity size={22}/></div><div><strong>Leitos<span>.</span></strong><small>EM PERSPECTIVA</small></div></div>
      <div className="nav-label">EXPLORAR</div>
      <nav aria-label="Navegação principal">{pages.map(({id,label,icon:Icon}) => <button key={id} className={'nav-item '+(page===id?'active':'')} onClick={()=>setPage(id)}><Icon size={19}/><span>{label}</span>{page===id && <i/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="nav-label">GERENCIAR</div><button className={'nav-item '+(page==='settings'?'active':'')} onClick={()=>setPage('settings')}><Settings2 size={19}/><span>Configurações</span></button><button className="nav-item disabled" disabled title="Autenticação não configurada"><LogOut size={19}/><span>Sair</span></button><div className="sidebar-note"><div className="note-icon"><Database size={17}/></div><div><strong>Banco de Dados I</strong><span>Trabalho final · Parte 4</span></div></div></div>
    </aside>
    <main className="main"><header className="topbar"><div className="breadcrumb">Painel <span>/</span> <strong>{page === 'settings' ? 'Configurações' : pages.find(p=>p.id===page)?.label}</strong></div><div className="top-right"><span className="data-tag"><span/> DADOS DE 2026</span><div className="avatar">BD</div></div></header>
      <div className="content"><div className="hero"><div><div className="eyebrow"><span/> {content.eyebrow}</div><h1>{content.title}<em>.</em></h1><p>{content.description}</p></div><div className="hero-badge"><span className="badge-icon"><HeartPulse size={21}/></span><div><small>UM PROJETO SOBRE</small><strong>Saúde em dados</strong></div></div></div>
      <div className="section-heading"><div><div className="overline">VISÃO DO PAINEL</div><h2>{content.section}</h2><p>{content.detail}</p></div><div className="period"><span>Competência</span><strong>2026 <ChevronDown size={15}/></strong></div></div>
      {page !== 'settings' && <><div className="metrics">{metrics.map(({label,sub,icon:Icon})=><article className="metric" key={label}><div className="metric-top"><span>{label}</span><Icon size={19}/></div><strong>—</strong><p>{sub}</p></article>)}</div><div className="notice"><CircleHelp size={17}/><span>Visualização ilustrativa: os resultados aparecerão após a integração com o banco de dados.</span></div></>}
      {page === 'overview' && <div className="feature"><div className="feature-copy"><div className="overline">POR QUE EXPLORAR?</div><h2>Os dados contam<br/>uma história maior<span>.</span></h2><p>Da distribuição territorial à evolução mensal, cada consulta oferece uma nova perspectiva sobre a rede hospitalar.</p><button onClick={()=>setPage('territory')}>Explorar território <ArrowUpRight size={16}/></button></div><div className="feature-art" aria-hidden="true"><div className="art-circle c1"/><div className="art-circle c2"/><div className="art-circle c3"/><Activity className="art-line" size={76} strokeWidth={1}/><div className="art-caption">DADOS QUE<br/>APROXIMAM.</div></div></div>}
      {page === 'settings' ? <div className="settings-card"><Database size={22}/><div><h3>Fonte dos dados</h3><p>Dados de leitos hospitalares de 2026, disponibilizados no projeto acadêmico. A conexão ainda não foi configurada.</p></div></div> : <section className="explore"><div className="explore-heading"><div><div className="overline">CAMINHOS PARA EXPLORAR</div><h2>{page==='overview'?'Comece por uma pergunta':'Consultas desta página'}</h2></div><span>{visibleQueries.length} CONSULTAS</span></div><div className="query-grid">{visibleQueries.map(({id,title,text,page:target,icon:Icon})=><button className="query-card" key={id} onClick={()=>setPage(target)}><div className="query-top"><div className="query-icon"><Icon size={19}/></div><span>{id}</span></div><h3>{title}</h3><p>{text}</p><div className="query-link">Ver categoria <ArrowUpRight size={15}/></div></button>)}</div></section>}
      <footer><span>LEITOS EM PERSPECTIVA</span><span>Um projeto acadêmico de Banco de Dados I</span></footer></div></main></div>
}

createRoot(document.getElementById('root')).render(<App/>);
