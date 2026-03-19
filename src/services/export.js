import * as XLSX from 'xlsx';

export function exportToExcel(data, columns, filename) {
  const rows = data.map(item =>
    columns.reduce((row, col) => {
      row[col.label] = col.format ? col.format(item[col.key]) : item[col.key];
      return row;
    }, {})
  );

  const ws = XLSX.utils.json_to_sheet(rows);

  const colWidths = columns.map(col => ({
    wch: Math.max(col.label.length, ...data.map(item => String(item[col.key] || '').length).slice(0, 100)) + 2
  }));
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Dados');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export const CLIENT_COLUMNS = [
  { key: 'name', label: 'Nome' },
  { key: 'phone', label: 'Telefone' },
  { key: 'email', label: 'Email' },
  { key: 'classification', label: 'Tipo' },
  { key: 'isInvestor', label: 'Investidor', format: v => v ? 'Sim' : 'Não' },
  { key: 'source', label: 'Origem' },
  { key: 'notes', label: 'Observações' },
];

export const PROPERTY_COLUMNS = [
  { key: 'status', label: 'Status' },
  { key: 'type', label: 'Tipo' },
  { key: 'productName', label: 'Produto' },
  { key: 'builder', label: 'Construtora' },
  { key: 'address', label: 'Endereço' },
  { key: 'city', label: 'Cidade' },
  { key: 'neighborhood', label: 'Bairro' },
  { key: 'unit', label: 'Unidade' },
  { key: 'typology', label: 'Tipologia' },
  { key: 'areaM2', label: 'M²' },
  { key: 'parkingSpots', label: 'Vagas' },
  { key: 'price', label: 'Preço' },
  { key: 'pricePerM2', label: 'Preço/m²' },
  { key: 'condoFee', label: 'Condomínio' },
  { key: 'ownerName', label: 'Proprietário' },
  { key: 'ownerPhone', label: 'Telefone Proprietário' },
  { key: 'notes', label: 'Observações' },
];
