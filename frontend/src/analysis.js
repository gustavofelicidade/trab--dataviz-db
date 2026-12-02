export const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');

export function filterRows(rows, search, selections) {
  const term = normalize(search.trim());
  return rows.filter(row => (!term || Object.values(row).some(value => normalize(value).includes(term))) &&
    Object.entries(selections).every(([key, value]) => !value || String(row[key] ?? '') === value));
}

export function frequency(rows, key) {
  const counts = new Map();
  rows.forEach(row => { const label = row[key] || 'Não informado'; counts.set(label, (counts.get(label) || 0) + 1); });
  return Array.from(counts, ([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, 'pt-BR'));
}

export function adultBedDistribution(rows) {
  const bins = [
    {label:'0–9', min:0, max:10}, {label:'10–19', min:10, max:20},
    {label:'20–49', min:20, max:50}, {label:'50–99', min:50, max:100},
    {label:'100 ou mais', min:100, max:Infinity},
  ];
  for (const row of rows) {
    const value = Number(row.UTI_Adulto_Exist);
    if (!Number.isFinite(value) || row.UTI_Adulto_Exist == null) continue;
    const bin = bins.find(item => value >= item.min && value < item.max);
    if (bin) bin.value = (bin.value || 0) + 1;
  }
  return bins.map(({label,value}) => ({label,value:value || 0}));
}
