import { useState, useMemo } from 'react';
import { useProperties } from '../contexts/PropertiesContext';
import { useToast } from '../components/ui/Toast';
import { PROPERTY_TYPES, PROPERTY_STATUS } from '../data/defaults';
import { exportToExcel, PROPERTY_COLUMNS } from '../services/export';
import { formatCurrencyShort } from '../utils/format';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { Plus, Search, Download, Edit2, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const emptyProperty = {
  status: 'ativo', type: 'apartamento', productName: '', builder: '', address: '',
  city: '', neighborhood: '', unit: '', typology: '', areaM2: 0, parkingSpots: 0,
  price: 0, condoFee: 0, ownerName: '', ownerPhone: '', notes: '',
};

export default function Properties() {
  const { properties, addProperty, updateProperty, removeProperty } = useProperties();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCity, setFilterCity] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingProp, setEditingProp] = useState(null);
  const [form, setForm] = useState(emptyProperty);

  const cities = useMemo(() => [...new Set(properties.map(p => p.city).filter(Boolean))], [properties]);

  const filtered = useMemo(() => {
    return properties.filter(p => {
      if (search && !p.productName?.toLowerCase().includes(search.toLowerCase()) && !p.neighborhood?.toLowerCase().includes(search.toLowerCase()) && !p.ownerName?.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterType !== 'all' && p.type !== filterType) return false;
      if (filterStatus !== 'all' && p.status !== filterStatus) return false;
      if (filterCity !== 'all' && p.city !== filterCity) return false;
      return true;
    });
  }, [properties, search, filterType, filterStatus, filterCity]);

  const openAdd = () => { setEditingProp(null); setForm(emptyProperty); setShowModal(true); };
  const openEdit = (prop) => { setEditingProp(prop); setForm({ ...prop }); setShowModal(true); };

  const handleSave = () => {
    if (!form.productName?.trim()) return addToast('Nome do produto é obrigatório', 'error');
    if (editingProp) {
      updateProperty(editingProp.id, form);
      addToast('Imóvel atualizado!');
    } else {
      addProperty(form);
      addToast('Imóvel adicionado!');
    }
    setShowModal(false);
  };

  const handleRemove = (id) => {
    if (window.confirm('Tem certeza que deseja remover este imóvel?')) {
      removeProperty(id);
      addToast('Imóvel removido');
    }
  };

  const handleExport = () => {
    exportToExcel(filtered, PROPERTY_COLUMNS, 'imoveis_icorretor');
    addToast('Excel exportado com sucesso!');
  };

  const getTypeInfo = (type) => PROPERTY_TYPES.find(t => t.value === type) || { emoji: '🏠', label: type };
  const pricePerM2 = form.areaM2 > 0 && form.price > 0 ? Math.round(form.price / form.areaM2) : 0;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-xl font-bold text-text-primary">🏠 Imóveis</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/imoveis/dashboard')} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-secondary border border-border text-sm text-text-secondary hover:text-text-primary">
            📊 Dashboard
          </button>
          <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-secondary border border-border text-sm text-text-secondary hover:text-text-primary" disabled={properties.length === 0}>
            <Download size={14} /> Exportar
          </button>
          <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-gradient-start to-gradient-end text-white text-sm font-medium hover:opacity-90">
            <Plus size={16} /> Novo
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por produto, bairro ou proprietário..." className="w-full bg-bg-secondary border border-border rounded-lg pl-10 pr-3 py-2 text-text-primary text-sm" />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="bg-bg-secondary border border-border rounded-lg px-3 py-2 text-text-primary text-sm">
          <option value="all">Todos os tipos</option>
          {PROPERTY_TYPES.map(t => <option key={t.value} value={t.value}>{t.emoji} {t.label}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="bg-bg-secondary border border-border rounded-lg px-3 py-2 text-text-primary text-sm">
          <option value="all">Status</option>
          {PROPERTY_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        {cities.length > 0 && (
          <select value={filterCity} onChange={e => setFilterCity(e.target.value)} className="bg-bg-secondary border border-border rounded-lg px-3 py-2 text-text-primary text-sm">
            <option value="all">Cidade</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState emoji="🏠" title="Nenhum imóvel encontrado" description={properties.length === 0 ? "Adicione seu primeiro imóvel clicando em '+ Novo'" : "Tente ajustar os filtros"} />
      ) : (
        <div className="bg-bg-secondary rounded-xl border border-border overflow-hidden overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-semibold text-text-secondary uppercase px-4 py-3">Produto</th>
                <th className="text-left text-xs font-semibold text-text-secondary uppercase px-4 py-3">Tipo</th>
                <th className="text-left text-xs font-semibold text-text-secondary uppercase px-4 py-3">Bairro</th>
                <th className="text-right text-xs font-semibold text-text-secondary uppercase px-4 py-3">M²</th>
                <th className="text-right text-xs font-semibold text-text-secondary uppercase px-4 py-3">Preço</th>
                <th className="text-right text-xs font-semibold text-text-secondary uppercase px-4 py-3">R$/m²</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase px-4 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase px-4 py-3">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(prop => {
                const typeInfo = getTypeInfo(prop.type);
                return (
                  <tr key={prop.id} className="border-b border-border/50 hover:bg-bg-tertiary/50 transition-colors">
                    <td className="px-4 py-3 text-sm text-text-primary font-medium">{prop.productName}</td>
                    <td className="px-4 py-3 text-sm"><span className="inline-flex items-center gap-1">{typeInfo.emoji} {typeInfo.label}</span></td>
                    <td className="px-4 py-3 text-sm text-text-secondary">{prop.neighborhood || '—'}</td>
                    <td className="px-4 py-3 text-sm text-text-secondary text-right">{prop.areaM2 || '—'}</td>
                    <td className="px-4 py-3 text-sm text-accent-green text-right font-medium">{formatCurrencyShort(prop.price)}</td>
                    <td className="px-4 py-3 text-sm text-text-secondary text-right">{formatCurrencyShort(prop.pricePerM2)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs ${prop.status === 'ativo' ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-red/10 text-accent-red'}`}>
                        {prop.status === 'ativo' ? '🟢 Ativo' : '🔴 Inativo'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(prop)} className="text-text-secondary hover:text-accent-blue"><Edit2 size={15} /></button>
                        <button onClick={() => handleRemove(prop.id)} className="text-text-secondary hover:text-accent-red"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-3 text-xs text-text-secondary">{filtered.length} de {properties.length} imóveis</div>

      {/* Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingProp ? '✏️ Editar Imóvel' : '➕ Novo Imóvel'} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm">
                {PROPERTY_STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Tipo</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm">
                {PROPERTY_TYPES.map(t => <option key={t.value} value={t.value}>{t.emoji} {t.label}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Produto / Empreendimento *</label>
              <input type="text" value={form.productName} onChange={e => setForm({ ...form, productName: e.target.value })} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Construtora</label>
              <input type="text" value={form.builder} onChange={e => setForm({ ...form, builder: e.target.value })} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Endereço</label>
            <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Cidade</label>
              <input type="text" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Bairro</label>
              <input type="text" value={form.neighborhood} onChange={e => setForm({ ...form, neighborhood: e.target.value })} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Unidade</label>
              <input type="text" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} placeholder="Ex: apt 501" className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Tipologia</label>
              <input type="text" value={form.typology} onChange={e => setForm({ ...form, typology: e.target.value })} placeholder="Ex: 3 quartos" className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1">M²</label>
              <input type="number" value={form.areaM2} onChange={e => setForm({ ...form, areaM2: Number(e.target.value) })} min="0" className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Vagas</label>
              <input type="number" value={form.parkingSpots} onChange={e => setForm({ ...form, parkingSpots: Number(e.target.value) })} min="0" className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Condomínio (R$)</label>
              <input type="number" value={form.condoFee} onChange={e => setForm({ ...form, condoFee: Number(e.target.value) })} min="0" className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Preço (R$)</label>
              <input type="number" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} min="0" className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Preço/m² (auto)</label>
              <div className="w-full bg-bg-tertiary border border-border rounded-lg px-3 py-2 text-text-secondary text-sm">{formatCurrencyShort(pricePerM2)}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Proprietário</label>
              <input type="text" value={form.ownerName} onChange={e => setForm({ ...form, ownerName: e.target.value })} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Telefone Proprietário</label>
              <input type="text" value={form.ownerPhone} onChange={e => setForm({ ...form, ownerPhone: e.target.value })} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Observações</label>
            <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm resize-none" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary">Cancelar</button>
            <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-accent-green text-bg-primary text-sm font-medium hover:opacity-90">💾 Salvar</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
