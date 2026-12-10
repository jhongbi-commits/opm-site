/* =========================================================
   OPM Vision — demonstração interativa do vídeo wall
   8 TVs + controle remoto no celular + drill-down + IA
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (a, b) => Math.round(rnd(a, b));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (v, f) => {
    if (f === 'raw') return v;
    if (f === 'pct') return v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
    if (f === 'dec') return v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    if (f === 'mi') return (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' Mi';
    if (f === 'min') return Math.round(v) + ' min';
    return Math.round(v).toLocaleString('pt-BR');
  };
  const wall = $('#wall');
  if (!wall) return;

  // gradiente compartilhado dos gráficos de linha
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9142" stop-opacity=".45"/><stop offset="1" stop-color="#FF9142" stop-opacity="0"/></linearGradient></defs></svg>');

  /* ---------------- Áreas ---------------- */
  const AREAS = [
    { id: 'geral', name: 'Visão geral', ic: 'i-layers' },
    { id: 'recebimento', name: 'Recebimento', ic: 'i-box' },
    { id: 'armazenagem', name: 'Armazenagem', ic: 'i-chart' },
    { id: 'separacao', name: 'Separação', ic: 'i-users' },
    { id: 'expedicao', name: 'Expedição', ic: 'i-truck' },
    { id: 'transporte', name: 'Transporte', ic: 'i-target' },
    { id: 'divergencias', name: 'Divergências', ic: 'i-bell' },
    { id: 'velocidade', name: 'Velocidade', ic: 'i-trend' },
  ];
  const AREA = Object.fromEntries(AREAS.map(a => [a.id, a]));

  /* ---------------- Geradores ---------------- */
  const series = (n, base, amp, trend = 0) => Array.from({ length: n }, (_, i) => base + trend * i + rnd(-amp, amp));
  const heat = () => Array.from({ length: 40 }, () => Math.random() ** 1.6);
  const ops = ['Ana P.', 'Bruno S.', 'Carla M.', 'Diego R.', 'Elaine T.', 'Fábio L.', 'Gabi N.', 'Hugo A.'];

  /* ---------------- Visão geral (8 TVs) ---------------- */
  const GENERAL = () => [
    { area: 'geral', title: 'Controle operacional', parts: [
      { t: 'hex', items: [
        { l: 'Produtividade', v: 104, f: 'pct', c: 'good', j: 1 },
        { l: 'Dispersão D-1', v: 5.8, f: 'dec', j: .1 },
        { l: 'Peças semana', v: 1462000, f: 'mi', j: 900, up: 1 },
        { l: 'Quadro do dia', v: 74, f: 'int' },
        { l: 'Quadro TCR', v: 61, f: 'int' },
        { l: 'Absenteísmo', v: 2.4, f: 'pct', c: 'bad', j: .1 },
      ] }] },
    { area: 'recebimento', title: 'Recebimento', parts: [{ t: 'pr', prog: 40010, real: 35120, step: 60, lp: 'Programado', lr: 'Recebido' }] },
    { area: 'armazenagem', title: 'Armazenagem / Ressuprimento', parts: [
      { t: 'kpis', items: [{ l: 'Endereçados', v: 684, f: 'int', j: 4, up: 1 }, { l: 'Pendentes', v: 2, f: 'int' }, { l: 'Ressup.', v: 148, f: 'int', j: 1, up: 1 }] },
      { t: 'bars', grow: 1, items: [{ l: 'Rua A', v: 92 }, { l: 'Rua B', v: 78 }, { l: 'Rua C', v: 85 }, { l: 'Rua D', v: 61 }], suf: '%' }] },
    { area: 'separacao', title: 'Separação', parts: [
      { t: 'kpis', items: [{ l: 'Pedidos', v: 23068, f: 'int', j: 12, up: 1 }, { l: 'Peças', v: 69409, f: 'int', j: 40, up: 1 }, { l: 'Pç/h', v: 412, f: 'int', j: 6 }] },
      { t: 'rings', grow: 1, items: [{ l: '1ª onda', p: 96 }, { l: '2ª onda', p: 81 }, { l: '3ª onda', p: 58 }, { l: '4ª onda', p: 27 }] }] },
    { area: 'divergencias', title: 'Ocorrências · Divergências', parts: [
      { t: 'kpis', items: [{ l: 'Programado', v: 24350, f: 'int' }, { l: 'Realizado', v: 24312, f: 'int', j: 3, up: 1 }, { l: 'Abertas', v: 38, f: 'int', c: 'bad' }] },
      { t: 'table', grow: 1, cols: ['Erro', 'Endereço', 'Status'], rows: [
        ['Armazenagem não autorizada', 'RTV-14', ['Pendente', 'r']],
        ['Saldo divergente', 'A-03-021', ['Pendente', 'r']],
        ['Endereço bloqueado', 'C-11-004', ['Análise', 'y']],
        ['Container sem leitura', 'DOCA 07', ['Pendente', 'r']],
      ], pool: [
        ['Armazenagem não autorizada', 'UNLOC-02', ['Pendente', 'r']],
        ['Ruptura no picking', 'B-14-010', ['Análise', 'y']],
        ['Saldo divergente', 'D-02-118', ['Pendente', 'r']],
        ['Volume sem etiqueta', 'DOCA 03', ['Resolvido', 'g']],
      ] }] },
    { area: 'expedicao', title: 'Expedição · Docas', parts: [
      { t: 'kpis', items: [{ l: 'Carregando', v: 7, f: 'int' }, { l: 'Liberadas', v: 46, f: 'int', j: .6, up: 1 }, { l: 'Atrasadas', v: 1, f: 'int', c: 'bad' }] },
      { t: 'docks', grow: 1 }] },
    { area: 'velocidade', title: 'Velocidade · Hora a hora', parts: [
      { t: 'kpis', items: [{ l: 'Peças/hora', v: 6240, f: 'int', j: 60 }, { l: 'Meta/hora', v: 6000, f: 'int' }] },
      { t: 'line', grow: 1, pts: series(14, 5600, 500, 40), meta: 6000, max: 8000 }] },
    { area: 'transporte', title: 'Transporte · Rotas', parts: [
      { t: 'kpis', items: [{ l: 'Em rota', v: 18, f: 'int' }, { l: 'No prazo', v: 96.4, f: 'pct', j: .2, c: 'good' }, { l: 'Ocorr.', v: 1, f: 'int' }] },
      { t: 'bars', grow: 1, items: [{ l: 'Rota Sul', v: 88 }, { l: 'Rota Norte', v: 64 }, { l: 'Capital', v: 95 }, { l: 'Interior', v: 41 }], suf: '%' }] },
  ];

  /* ---------------- Drill-down por área ---------------- */
  const DRILL = {
    recebimento: {
      kpis: [{ l: 'Caixas recebidas', v: 35120, f: 'int', j: 40, up: 1 }, { l: 'NFs conferidas', v: 412, f: 'int', j: 1, up: 1 }, { l: 'Tempo doca', v: 38, f: 'min', j: 1 }, { l: 'Avarias', v: .3, f: 'pct' }],
      gauge: 92, rankT: 'Produtividade por doca', rank: ['Doca 01', 'Doca 02', 'Doca 03', 'Doca 04', 'Doca 05', 'Doca 06'],
      heatT: 'Docas × hora', tableT: 'Notas pendentes', cols: ['Nota', 'Doca', 'Status'],
      rows: [['NF 48.213', 'Doca 03', ['Conferência', 'y']], ['NF 48.220', 'Doca 05', ['Aguardando', 'y']], ['NF 48.231', 'Doca 01', ['Divergente', 'r']], ['NF 48.236', 'Doca 06', ['Liberada', 'g']]],
      ai: [['Doca 03 com tempo médio 22% acima do padrão. Sugestão: deslocar 2 conferentes da doca 06.', 0], ['Recebimento projetado para fechar em 98% do programado às 21h40.', 0], ['NF 48.231 com divergência de quantidade. Fornecedor já notificado.', 1]],
    },
    armazenagem: {
      kpis: [{ l: 'Endereçados', v: 18240, f: 'int', j: 20, up: 1 }, { l: 'Pendentes', v: 2, f: 'int' }, { l: 'Ressuprimentos', v: 148, f: 'int', j: 1, up: 1 }, { l: 'Ocupação', v: 87, f: 'pct', j: .2 }],
      gauge: 101, rankT: 'Produtividade por operador', rank: ops.slice(0, 6),
      heatT: 'Ocupação por rua', tableT: 'Ressuprimentos pendentes', cols: ['Endereço', 'SKU', 'Status'],
      rows: [['A-03-021', 'SKU 77812', ['Em rota', 'y']], ['B-07-002', 'SKU 10293', ['Aguardando', 'y']], ['C-01-011', 'SKU 44120', ['Ruptura', 'r']], ['D-12-030', 'SKU 55001', ['Concluído', 'g']]],
      ai: [['Rua D com ocupação de 97%. Sugestão: liberar endereços de curva C para a rua B.', 1], ['Ressuprimento em dia: 148 tarefas concluídas, 2 pendentes.', 0], ['Endereço C-01-011 com risco de ruptura em 40 min.', 1]],
    },
    separacao: {
      kpis: [{ l: 'Peças separadas', v: 69409, f: 'int', j: 40, up: 1 }, { l: 'Pedidos', v: 23068, f: 'int', j: 12, up: 1 }, { l: 'Pç/h/pessoa', v: 412, f: 'int', j: 6 }, { l: 'Ondas abertas', v: 4, f: 'int' }],
      gauge: 82, rankT: 'Ranking de separadores', rank: ops.slice(0, 6),
      heatT: 'Pendências por rua', tableT: 'Pedidos em atraso', cols: ['Pedido', 'Rua', 'Status'],
      rows: [['PD 99.120', 'Rua 14', ['Atrasado', 'r']], ['PD 99.134', 'Rua 14', ['Atrasado', 'r']], ['PD 99.140', 'Rua 09', ['Em curso', 'y']], ['PD 99.152', 'Rua 03', ['Em curso', 'y']]],
      ai: [['Produtividade da separação 18% abaixo da meta no 2º turno.', 1], ['Rua 14 concentra 62% das pendências. Sugestão: reforçar com 3 pessoas da 1ª onda.', 1], ['Mantido o ritmo atual, a 4ª onda fecha às 22h10 (meta 21h30).', 0]],
    },
    expedicao: {
      kpis: [{ l: 'Pedidos expedidos', v: 21380, f: 'int', j: 15, up: 1 }, { l: 'Docas ativas', v: 12, f: 'int' }, { l: 'Cargas liberadas', v: 46, f: 'int', j: .6, up: 1 }, { l: 'Atrasadas', v: 1, f: 'int' }],
      gauge: 97, rankT: 'Carregamento por doca', rank: ['Doca 07', 'Doca 08', 'Doca 09', 'Doca 10', 'Doca 11', 'Doca 12'],
      heatT: 'Docas × hora', tableT: 'Cargas em aberto', cols: ['Carga', 'Doca', 'Status'],
      rows: [['CG 3.310', 'Doca 09', ['Carregando', 'y']], ['CG 3.312', 'Doca 11', ['Atrasada', 'r']], ['CG 3.315', 'Doca 07', ['Conferência', 'y']], ['CG 3.318', 'Doca 08', ['Liberada', 'g']]],
      ai: [['Carga 3.312 com 35 min de atraso. Veículo já na doca 11.', 1], ['Janela das 20h com 92% de aderência ao agendamento.', 0], ['Sugestão: antecipar a carga 3.320 para a doca 08, que está livre.', 0]],
    },
    transporte: {
      kpis: [{ l: 'Veículos em rota', v: 18, f: 'int' }, { l: 'No prazo', v: 96.4, f: 'pct', j: .2 }, { l: 'Km rodados', v: 4812, f: 'int', j: 12, up: 1 }, { l: 'Ocorrências', v: 1, f: 'int' }],
      gauge: 96, rankT: 'Desempenho por transportadora', rank: ['Transp. A', 'Transp. B', 'Transp. C', 'Transp. D', 'Transp. E', 'Frota própria'],
      heatT: 'Entregas · região × hora', tableT: 'Ocorrências de transporte', cols: ['Veículo', 'Rota', 'Status'],
      rows: [['ABC-1D23', 'Interior', ['Atraso', 'r']], ['FGH-4J56', 'Rota Sul', ['Em rota', 'y']], ['KLM-7N89', 'Capital', ['Entregue', 'g']], ['PQR-0S12', 'Rota Norte', ['Em rota', 'y']]],
      ai: [['Veículo ABC-1D23 parado há 25 min fora da rota prevista.', 1], ['Rota Interior com risco de atraso na janela das 23h.', 1], ['96,4% das entregas dentro do prazo hoje.', 0]],
    },
    divergencias: {
      kpis: [{ l: 'Programado', v: 24350, f: 'int' }, { l: 'Realizado', v: 24312, f: 'int', j: 3, up: 1 }, { l: 'Abertas', v: 38, f: 'int' }, { l: 'Acurácia', v: 99.8, f: 'pct' }],
      gauge: 99, rankT: 'Divergências por tipo', rank: ['Armaz. não autorizada', 'Saldo divergente', 'Endereço bloqueado', 'Sem leitura', 'Ruptura', 'Sem etiqueta'],
      heatT: 'Divergências por rua', tableT: 'Ocorrências em aberto', cols: ['Erro', 'Endereço', 'Status'],
      rows: [['Armazenagem não autorizada', 'RTV-14', ['Pendente', 'r']], ['Saldo divergente', 'A-03-021', ['Pendente', 'r']], ['Endereço bloqueado', 'C-11-004', ['Análise', 'y']], ['Container sem leitura', 'DOCA 07', ['Pendente', 'r']]],
      ai: [['Nova divergência: armazenagem não autorizada no endereço RTV-14.', 1], ['3 divergências na rua 14 em 20 min. Padrão indica erro de endereçamento.', 1], ['Acurácia de estoque em 99,8%, acima da meta de 99,5%.', 0]],
    },
    velocidade: {
      kpis: [{ l: 'Peças/hora', v: 6240, f: 'int', j: 60 }, { l: 'Meta/hora', v: 6000, f: 'int' }, { l: 'Pico do dia', v: 7120, f: 'int' }, { l: 'Projeção turno', v: 104, f: 'pct', j: .3 }],
      gauge: 104, rankT: 'Velocidade por área', rank: ['Recebimento', 'Armazenagem', 'Separação', 'Expedição', 'Transporte', 'Devolução'],
      heatT: 'Ritmo · área × hora', tableT: 'Paradas registradas', cols: ['Área', 'Motivo', 'Duração'],
      rows: [['Separação', 'Falta de caixa', ['12 min', 'y']], ['Expedição', 'Veículo atrasado', ['35 min', 'r']], ['Recebimento', 'Sistema', ['6 min', 'g']], ['Armazenagem', 'Empilhadeira', ['18 min', 'y']]],
      ai: [['Ritmo geral 4% acima da meta. Projeção: fechar o turno em 104%.', 0], ['Queda de 11% na separação entre 15h e 16h. Coincide com a troca de turno.', 1], ['Pico de produtividade às 10h: 7.120 peças/hora.', 0]],
    },
  };

  const drillSpecs = id => {
    const d = DRILL[id];
    return [
      { area: id, title: 'Indicadores do turno', parts: [{ t: 'kpis', n: 2, big: 1, items: d.kpis.map(k => ({ ...k })) }] },
      { area: id, title: 'Meta × realizado', parts: [{ t: 'gauge', v: d.gauge }] },
      { area: id, title: 'Hora a hora', parts: [{ t: 'line', pts: series(14, d.gauge * 60, 650, 25), meta: 6000, max: 8500 }] },
      { area: id, title: 'Por turno', parts: [{ t: 'rings', items: [{ l: '1º turno', p: ri(92, 104) }, { l: '2º turno', p: clamp(d.gauge + ri(-6, 4), 40, 110) }, { l: '3º turno', p: ri(55, 80) }, { l: 'Dia', p: d.gauge }] }] },
      { area: id, title: d.rankT, parts: [{ t: 'bars', rank: 1, items: d.rank.map(l => ({ l, v: ri(55, 118) })), suf: '%' }] },
      { area: id, title: d.heatT, parts: [{ t: 'heat', cells: heat() }] },
      { area: id, title: d.tableT, parts: [{ t: 'table', cols: d.cols, rows: d.rows.map(r => r.slice()), pool: d.rows.map(r => r.slice()).reverse() }] },
      { area: id, title: 'Leitura da IA', ai: 1, parts: [{ t: 'ai', pool: d.ai, shown: 2 }] },
    ];
  };

  const BI = [
    { title: 'Power BI · Custo por pedido', parts: [{ t: 'bi' }] },
    { title: 'Power BI · Nível de serviço', parts: [{ t: 'bi' }] },
    { title: 'Power BI · Produtividade mensal', parts: [{ t: 'bi' }] },
    { title: 'Power BI · Absenteísmo por setor', parts: [{ t: 'bi' }] },
  ];
  const BI_SLOTS = [1, 2, 5, 6];

  /* ---------------- Render de cada parte ---------------- */
  const ringSVG = p => `<svg viewBox="0 0 36 36"><circle class="bg" cx="18" cy="18" r="15.915"/><circle class="fg ${p < 70 ? 'bad' : p < 90 ? 'warn' : ''}" cx="18" cy="18" r="15.915" stroke-dasharray="100" stroke-dashoffset="${100 - clamp(p, 0, 100)}"/></svg>`;
  const linePaths = (pts, max) => {
    const n = pts.length;
    const xy = pts.map((v, i) => [i / (n - 1) * 100, 40 - clamp(v / max, 0, 1) * 37]);
    const l = 'M' + xy.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' L');
    return { l, a: l + ' L100,40 L0,40 Z' };
  };
  const heatColor = v => v > .82 ? `rgba(239,68,68,${.55 + v * .4})` : v > .55 ? `rgba(242,107,29,${.35 + v * .5})` : `rgba(91,147,230,${.12 + v * .45})`;
  const barCls = (p, i, items) => {
    if (!p.rank) return '';
    const sorted = items.map(x => x.v).sort((a, b) => b - a);
    return items[i].v === sorted[0] ? 'top' : items[i].v < 70 ? 'low' : '';
  };

  const R = {
    hex: p => `<div class="w-hex">${p.items.map((k, i) => `<div class="hex ${k.c || ''}"><small>${k.l}</small><b data-k="${i}">${fmt(k.v, k.f)}</b></div>`).join('')}</div>`,
    kpis: p => `<div class="w-kpis" style="--n:${p.n || p.items.length}">${p.items.map((k, i) => `<div><b data-k="${i}" class="${k.c === 'bad' ? 'c-bad' : k.c === 'good' ? 'c-good' : ''}">${fmt(k.v, k.f)}</b><small>${k.l}</small></div>`).join('')}</div>`,
    pr: p => {
      const pct = p.real / p.prog * 100;
      return `<div class="w-pr"><div class="col"><b class="num">${fmt(p.prog)}</b><div class="bar" style="height:78%"></div><span class="tv-tag">${p.lp}</span></div>
        <div class="col real"><b class="num" data-real>${fmt(p.real)}</b><div class="bar" data-bar style="height:${78 * p.real / p.prog}%"></div><span class="tv-tag">${p.lr}</span></div>
        <div class="ringbox"><div class="ring" data-ring>${ringSVG(pct)}<b>${Math.round(pct)}%</b></div></div></div>`;
    },
    rings: p => `<div class="w-rings">${p.items.map((k, i) => `<div><div class="ring" data-k="${i}">${ringSVG(k.p)}<b>${Math.round(k.p)}%</b></div><small>${k.l}</small></div>`).join('')}</div>`,
    docks: p => {
      p.s = p.s || Array.from({ length: 18 }, () => ['', 'load', 'ok', 'ok', 'load', ''][ri(0, 5)]);
      if (!p.s.includes('late')) p.s[ri(0, 17)] = 'late';
      return `<div class="w-docks">${p.s.map((s, i) => `<div class="dock ${s}">${String(i + 1).padStart(2, '0')}</div>`).join('')}</div>
        <div class="w-legend"><span><i style="background:rgba(242,107,29,.6)"></i>Carregando</span><span><i style="background:rgba(34,197,94,.6)"></i>Liberada</span><span><i style="background:rgba(239,68,68,.8)"></i>Atrasada</span></div>`;
    },
    table: p => `<table class="w-table"><thead><tr>${p.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${p.rows.slice(0, 5).map((r, i) => `<tr class="${r.isNew ? 'new' : ''}">${r.map((c, j) => `<td style="width:${j === 0 ? 48 : 26}%">${Array.isArray(c) ? `<span class="pill ${c[1]}">${c[0]}</span>` : c}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
    line: p => {
      const { l, a } = linePaths(p.pts, p.max);
      const my = 40 - p.meta / p.max * 37;
      return `<div class="w-line"><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path class="area" d="${a}"/><line class="meta" x1="0" x2="100" y1="${my}" y2="${my}" vector-effect="non-scaling-stroke"/><path class="ln" d="${l}"/></svg></div>`;
    },
    bars: p => `<div class="w-bars">${p.items.map((k, i) => `<div class="r ${barCls(p, i, p.items)}"><span>${k.l}</span><div class="t"><i style="width:${clamp(k.v / 120 * 100, 2, 100)}%"></i></div><b class="num">${Math.round(k.v)}${p.suf || ''}</b></div>`).join('')}</div>`,
    gauge: p => {
      const L = 125.66, off = L * (1 - clamp(p.v, 0, 120) / 120);
      const col = p.v < 90 ? '#EF4444' : p.v < 100 ? '#F5B93A' : '#22C55E';
      return `<div class="w-gauge"><svg viewBox="0 0 100 62"><path class="g-bg" d="M10 52 A40 40 0 0 1 90 52"/><path class="g-fg" d="M10 52 A40 40 0 0 1 90 52" stroke="${col}" stroke-dasharray="${L}" stroke-dashoffset="${off}"/><line x1="${50 + 46 * Math.cos(Math.PI - Math.PI * 100 / 120)}" y1="${52 - 46 * Math.sin(Math.PI - Math.PI * 100 / 120)}" x2="${50 + 34 * Math.cos(Math.PI - Math.PI * 100 / 120)}" y2="${52 - 34 * Math.sin(Math.PI - Math.PI * 100 / 120)}" stroke="#fff" stroke-width="1.5"/><text class="g-val" x="50" y="50" text-anchor="middle">${Math.round(p.v)}%</text><text class="g-lbl" x="50" y="60" text-anchor="middle">da meta · traço = 100%</text></svg></div>`;
    },
    heat: p => `<div class="w-heat">${p.cells.map(v => `<i style="background:${heatColor(v)}"></i>`).join('')}</div>`,
    ai: p => `<div class="w-ai">${p.pool.slice(0, p.shown).map(([t, r]) => `<div class="ai-row ${r ? 'r' : ''}"><b>IA</b><span>${t}</span></div>`).join('')}</div>`,
    bi: p => `<div class="w-bi"><div class="bi-top"><div><b>${ri(82, 99)}%</b><small>Meta</small></div><div><b>R$ ${ri(1, 4)},${ri(10, 99)}</b><small>Custo/pedido</small></div><div><b>${ri(90, 99)}%</b><small>OTIF</small></div></div><div class="bi-ch">${Array.from({ length: 10 }, () => `<i style="height:${ri(25, 100)}%"></i>`).join('')}</div><div class="bi-pie"><div></div></div></div>`,
  };

  /* ---------------- Atualização ao vivo ---------------- */
  const U = {
    hex: (p, el) => p.items.forEach((k, i) => { if (!k.j) return; k.v = k.up ? k.v + rnd(0, k.j) : k.v + rnd(-k.j, k.j); el.querySelector(`[data-k="${i}"]`).textContent = fmt(k.v, k.f); }),
    kpis: (p, el) => U.hex(p, el),
    pr: (p, el) => {
      p.real = Math.min(p.prog * 1.01, p.real + rnd(0, p.step));
      const pct = p.real / p.prog * 100;
      el.querySelector('[data-real]').textContent = fmt(p.real);
      el.querySelector('[data-bar]').style.height = (78 * p.real / p.prog) + '%';
      el.querySelector('[data-ring]').innerHTML = ringSVG(pct) + `<b>${Math.round(pct)}%</b>`;
    },
    rings: (p, el) => p.items.forEach((k, i) => {
      k.p = clamp(k.p + rnd(-1.5, 2.2), 5, 110);
      const r = el.querySelector(`[data-k="${i}"]`);
      const fg = r.querySelector('.fg');
      fg.setAttribute('stroke-dashoffset', 100 - clamp(k.p, 0, 100));
      fg.setAttribute('class', `fg ${k.p < 70 ? 'bad' : k.p < 90 ? 'warn' : ''}`);
      r.querySelector('b').textContent = Math.round(k.p) + '%';
    }),
    docks: (p, el) => {
      for (let n = 0; n < 2; n++) { const i = ri(0, 17); p.s[i] = ['', 'load', 'ok', 'load'][ri(0, 3)]; }
      if (!p.s.includes('late')) p.s[ri(0, 17)] = 'late';
      $$('.dock', el).forEach((d, i) => d.className = 'dock ' + p.s[i]);
    },
    table: (p, el) => {
      if (Math.random() < .45) {
        const nx = p.pool.shift(); p.pool.push(nx);
        p.rows.forEach(r => r.isNew = false);
        const row = nx.slice(); row.isNew = true;
        p.rows.unshift(row); p.rows.length = Math.min(p.rows.length, 6);
        el.innerHTML = R.table(p);
      }
    },
    line: (p, el) => {
      const last = p.pts[p.pts.length - 1];
      p.pts.shift(); p.pts.push(clamp(last + rnd(-420, 460), p.max * .45, p.max * .97));
      const { l, a } = linePaths(p.pts, p.max);
      el.querySelector('.ln').setAttribute('d', l); el.querySelector('.area').setAttribute('d', a);
    },
    bars: (p, el) => {
      p.items.forEach(k => k.v = clamp(k.v + rnd(-3, 3.4), 20, 119));
      $$('.r', el).forEach((r, i) => {
        r.className = 'r ' + barCls(p, i, p.items);
        r.querySelector('i').style.width = clamp(p.items[i].v / 120 * 100, 2, 100) + '%';
        r.querySelector('b').textContent = Math.round(p.items[i].v) + (p.suf || '');
      });
    },
    gauge: (p, el) => { p.v = clamp(p.v + rnd(-1.2, 1.4), 60, 118); el.innerHTML = R.gauge(p); },
    heat: (p, el) => { const cells = $$('i', el); for (let n = 0; n < 7; n++) { const i = ri(0, 39); p.cells[i] = Math.random() ** 1.6; cells[i].style.background = heatColor(p.cells[i]); } },
    ai: (p, el) => { p.tk = (p.tk || 0) + 1; if (p.tk % 3) return; p.pool.push(p.pool.shift()); el.innerHTML = R.ai(p); },
    bi: (p, el) => $$('.bi-ch i', el).forEach(i => i.style.height = ri(25, 100) + '%'),
  };

  /* ---------------- TVs ---------------- */
  const TV_COUNT = 8;
  const tvs = [];
  for (let i = 0; i < TV_COUNT; i++) {
    const tv = document.createElement('div'); tv.className = 'tv';
    tv.innerHTML = '<div class="tv-screen"></div>';
    wall.appendChild(tv);
    tvs.push({ el: tv, scr: tv.firstChild, spec: null });
  }
  function paint(tv, spec) {
    tv.spec = spec;
    tv.el.classList.toggle('bi', spec.parts[0].t === 'bi');
    const single = spec.parts.length === 1;
    tv.scr.innerHTML = `<div class="tv-head"><i></i><span>${spec.title}</span><em>ao vivo</em></div>
      <div class="tv-body ${single ? 'single' : ''}">${spec.parts.map((p, k) => `<div class="part p-${p.t} ${p.grow || single ? 'grow' : ''} ${p.big ? 'big' : ''}" data-p="${k}">${R[p.t](p)}</div>`).join('')}</div>`;
  }

  /* ---------------- Estado ---------------- */
  let mode = 'geral', bi = false, rotate = false, rotTimer = null;
  const alerts = new Set();
  let specsNow = GENERAL();
  specsNow.forEach((s, i) => paint(tvs[i], s));

  const crumb = $('#crumb'), crumbB = crumb.querySelector('b'), crumbSub = $('#crumbSub'), syncTxt = $('#syncTxt'), sweep = $('#wallSweep');

  function syncAnim() {
    let n = 0;
    const iv = setInterval(() => { n++; syncTxt.textContent = n < TV_COUNT ? `Enviando comando… ${n}/${TV_COUNT}` : `${TV_COUNT}/${TV_COUNT} TVs sincronizadas`; if (n >= TV_COUNT) clearInterval(iv); }, 70);
    sweep.classList.remove('go'); void sweep.offsetWidth; sweep.classList.add('go');
  }
  function applySpecs(specs) {
    specsNow = specs;
    tvs.forEach((tv, i) => {
      setTimeout(() => {
        tv.el.classList.add('flip');
        setTimeout(() => { paint(tv, specs[i]); tv.el.classList.remove('flip'); refreshAlerts(); }, 230);
      }, i * 65);
    });
    syncAnim();
  }
  function composeSpecs() {
    let s = mode === 'geral' ? GENERAL() : drillSpecs(mode);
    if (bi) { s = s.slice(); BI_SLOTS.forEach((slot, k) => s[slot] = BI[k]); }
    return s;
  }
  function setMode(id) {
    if (id === mode && !bi) return;
    mode = id;
    alerts.delete(id);
    updateUI();
    applySpecs(composeSpecs());
    log(id === 'geral' ? 'Supervisor voltou para a <b>visão geral</b> · 8/8 TVs' : `Supervisor enviou <b>drill-down: ${AREA[id].name}</b> · 8/8 TVs`);
  }
  function setBI(on) {
    bi = on; updateUI(); applySpecs(composeSpecs());
    log(on ? '<b>Power BI</b> exibido em 4 TVs' : '<b>Power BI</b> removido das TVs');
  }
  function setRotate(on) {
    rotate = on; clearInterval(rotTimer);
    if (on) {
      rotTimer = setInterval(() => {
        const idx = AREAS.findIndex(a => a.id === mode);
        setMode(AREAS[(idx + 1) % AREAS.length].id);
      }, 6000);
    }
    updateUI();
  }
  function updateUI() {
    const a = AREA[mode];
    crumb.classList.toggle('drill', mode !== 'geral');
    crumbB.textContent = mode === 'geral' ? 'Visão geral' : 'Drill-down: ' + a.name;
    crumbSub.textContent = mode === 'geral' ? `8 TVs · todas as áreas${bi ? ' · Power BI' : ''}` : `8 TVs mostrando só ${a.name.toLowerCase()}${bi ? ' · Power BI' : ''}`;
    $$('.ph-btn').forEach(b => { b.classList.toggle('active', b.dataset.area === mode); b.classList.toggle('warn', alerts.has(b.dataset.area)); });
    $$('.ph-mode').forEach(b => b.classList.toggle('active', b.dataset.mode === 'bi' ? bi : rotate));
    paintFloor();
  }
  function refreshAlerts() {
    tvs.forEach(tv => tv.el.classList.toggle('alert', !!tv.spec && mode === 'geral' && alerts.has(tv.spec.area)));
  }

  /* ---------------- TVs na operação + log ---------------- */
  const FLOOR = [
    { area: 'recebimento', loc: 'Doca 03 · Recebimento', l: 'Caixas/h', v: 1240, f: 'int', j: 30 },
    { area: 'separacao', loc: 'Rua 14 · Separação', l: 'Pç/h/pessoa', v: 412, f: 'int', j: 6, bad: 'Meta −18%' },
    { area: 'expedicao', loc: 'Doca 11 · Expedição', l: 'Cargas liberadas', v: 46, f: 'int', j: 0, bad: 'Atraso 35 min' },
    { area: 'divergencias', loc: 'Inventário', l: 'Acurácia', v: 99.8, f: 'pct', j: 0, bad: 'RTV-14' },
  ];
  const floor = $('#floor'), logEl = $('#log');
  floor.innerHTML = FLOOR.map((t, i) => `<div class="ftv" data-f="${i}"><div class="ftv-scr"><b>${fmt(t.v, t.f)}</b><small>${t.l}</small></div><span>${t.loc}</span></div>`).join('');
  function paintFloor() {
    FLOOR.forEach((t, i) => {
      const el = floor.children[i], bad = alerts.has(t.area);
      el.classList.toggle('bad', bad);
      el.classList.toggle('focus', mode === t.area);
      el.querySelector('b').textContent = bad && t.bad ? t.bad : fmt(t.v, t.f);
      el.querySelector('small').textContent = bad ? 'Alerta IA' : t.l;
    });
  }
  function log(html, cls = 'cmd') {
    const li = document.createElement('li'); li.className = cls;
    li.innerHTML = `<time>${new Date().toLocaleTimeString('pt-BR')}</time><span>${html}</span>`;
    logEl.prepend(li);
    while (logEl.children.length > 5) logEl.lastChild.remove();
  }
  log('Painel iniciado · <b>8/8 TVs</b> conectadas', 'sys');

  /* ---------------- Celular ---------------- */
  const grid = $('#phGrid');
  grid.innerHTML = AREAS.map(a => `<button class="ph-btn" data-area="${a.id}"><svg class="ic"><use href="#${a.ic}"/></svg>${a.id === 'geral' ? 'Geral' : a.name}</button>`).join('');
  const tapFx = el => { el.classList.remove('tap'); void el.offsetWidth; el.classList.add('tap'); setTimeout(() => el.classList.remove('tap'), 650); };
  grid.addEventListener('click', e => { const b = e.target.closest('.ph-btn'); if (!b) return; tapFx(b); if (rotate) setRotate(false); setMode(b.dataset.area); });
  $$('.ph-mode').forEach(b => b.addEventListener('click', () => {
    tapFx(b);
    if (b.dataset.mode === 'bi') setBI(!bi);
    else setRotate(!rotate);
  }));

  const notifBox = $('#phNotif');
  const ALERTS = {
    separacao: { msg: 'Separação <strong>18% abaixo da meta</strong> no 2º turno. Rua 14 concentra 62% das pendências.', to: 'Supervisor da separação · Líder 2º turno' },
    divergencias: { msg: 'Nova divergência: <strong>armazenagem não autorizada</strong> no endereço RTV-14.', to: 'Analista de inventário · Supervisor' },
    expedicao: { msg: 'Carga 3.312 <strong>35 min atrasada</strong> na doca 11.', to: 'Líder de expedição' },
    transporte: { msg: 'Veículo ABC-1D23 <strong>parado há 25 min</strong> fora da rota.', to: 'Torre de controle · Transporte' },
  };
  function raiseAlert(id) {
    const a = ALERTS[id]; if (!a) return;
    alerts.add(id); updateUI(); refreshAlerts();
    log(`IA detectou: <b>${AREA[id].name}</b> · notificado: ${a.to}`, 'ai');
    const n = document.createElement('div'); n.className = 'notif';
    n.innerHTML = `<div class="notif-h"><i>IA</i>OPM Vision · Alerta<span>agora</span></div><p>${a.msg}</p><div class="notif-to">Enviado para: ${a.to}</div><button data-open="${id}">Abrir na parede</button>`;
    notifBox.prepend(n);
    while (notifBox.children.length > 1) notifBox.lastChild.remove();
    setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 450); }, 9000);
  }
  notifBox.addEventListener('click', e => {
    const b = e.target.closest('[data-open]'); if (!b) return;
    const id = b.dataset.open; const btn = grid.querySelector(`[data-area="${id}"]`);
    if (btn) tapFx(btn);
    if (rotate) setRotate(false);
    setMode(id);
    const n = b.closest('.notif'); n.classList.add('out'); setTimeout(() => n.remove(), 450);
  });

  /* ---------------- Demonstração automática ---------------- */
  const phAuto = $('#phAuto');
  let userTook = false, autoT = null, idleT = null, visible = false, autoStep = 0;
  const tap = id => { const b = grid.querySelector(`[data-area="${id}"]`); if (b) tapFx(b); setMode(id); };
  const tapMode = m => { const b = $(`.ph-mode[data-mode="${m}"]`); tapFx(b); m === 'bi' ? setBI(!bi) : setRotate(!rotate); };
  const SCRIPT = [
    [1800, () => raiseAlert('separacao')],
    [2600, () => tap('separacao')],
    [8000, () => tap('geral')],
    [2600, () => raiseAlert('divergencias')],
    [2600, () => tap('divergencias')],
    [7500, () => tap('geral')],
    [2500, () => tapMode('bi')],
    [6500, () => tapMode('bi')],
    [2200, () => raiseAlert('expedicao')],
    [2400, () => tap('expedicao')],
    [7000, () => tap('geral')],
  ];
  function runAuto() {
    clearTimeout(autoT);
    if (userTook || !visible) return;
    const [delay, fn] = SCRIPT[autoStep % SCRIPT.length];
    autoT = setTimeout(() => { if (userTook || !visible) return; fn(); autoStep++; runAuto(); }, delay);
  }
  $('#remote').addEventListener('pointerdown', () => {
    userTook = true; clearTimeout(autoT); phAuto.classList.add('off');
    clearTimeout(idleT);
    idleT = setTimeout(() => { userTook = false; phAuto.classList.remove('off'); if (rotate) setRotate(false); runAuto(); }, 40000);
  }, true);

  /* ---------------- Loop ao vivo ---------------- */
  const demo = $('#demo');
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) runAuto(); else clearTimeout(autoT);
  }, { threshold: .3 }).observe(demo);

  setInterval(() => {
    if (!visible || document.hidden) return;
    tvs.forEach(tv => {
      if (!tv.spec || tv.el.classList.contains('flip')) return;
      tv.spec.parts.forEach((p, k) => { const el = tv.scr.querySelector(`[data-p="${k}"]`); if (el && U[p.t]) U[p.t](p, el); });
    });
  }, 1800);

  // TVs da operação ao vivo
  setInterval(() => { if (!visible) return; FLOOR.forEach(t => { if (t.j) t.v += rnd(-t.j, t.j); }); paintFloor(); }, 2200);

  // relógios
  const clk = $('#demoClock'), phClk = $('#phClock');
  const tick = () => {
    const d = new Date();
    clk.textContent = d.toLocaleTimeString('pt-BR');
    phClk.textContent = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };
  tick(); setInterval(tick, 1000);
  updateUI();
})();
