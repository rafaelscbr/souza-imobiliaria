import { useState, useMemo } from 'react';
import { useClients } from '../contexts/ClientsContext';
import { useToast } from '../components/ui/Toast';
import { CLIENT_TYPES } from '../data/defaults';
import { exportToExcel, CLIENT_COLUMNS } from '../services/export';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { Plus, Search, Download, Edit2, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const emptyClient = { name: '', phone: '', email: '', classification: 'comprador', isInvestor: false, source: '', notes: '' };

export default function Clients() {
  const { clients, addClient, updateClient, removeClient } = useClients();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterInvestor, setFilterInvestor] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [form, setForm] = useState(emptyClient);

  const filtered = useMemo(() => {
    return clients.filter(c => {
      if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.phone?.includes(search) && !c.email?.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterType !== 'all' && c.classification !== filterType) return false;
      if (filterInvestor === 'yes' && !c.isInvestor) return false;
      if (filterInvestor === 'no' && c.isInvestor) return false;
      return true;
    });
  }, [clients, search, filterType, filterInvestor]);

  const openAdd = () => { setEditingClient(null); setForm(emptyClient); setShowModal(true); };
  const openEdit = (client) => { setEditingClient(client); setForm({ ...client }); setShowModal(true); };

  const handleSave = () => {
    if (!form.name.trim()) return addToast('Nome é obrigatório', 'error');
    if (editingClient) {
      updateClient(editingClient.id, form);
      addToast('Cliente atualizado!');
    } else {
      addClient(form);
      addToast('Cliente adicionado!');
    }
    setShowModal(false);
  };

  const handleRemove = (id) => {
    if (window.confirm('Tem certeza que deseja remover este cliente?')) {
      removeClient(id);
      addToast('Cliente removido');
    }
  };

  const handleExport = () => {
    exportToExcel(filtered, CLIENT_COLUMNS, 'clientes_icorretor');
    addToast('Excel exportado com sucesso!');
  };

  const getTypeInfo = (type) => CLIENT_TYPES.find(t => t.value === type) || { emoji: '👤', label: type };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-xl font-bold text-text-primary">👥 Clientes</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/clientes/dashboard')} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-secondary border border-border text-sm text-text-secondary hover:text-text-primary">
            📊 Dashboard
          </button>
          <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-bg-secondary border border-border text-sm text-text-secondary hover:text-text-primary" disabled={clients.length === 0}>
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
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nome, telefone ou email..."
            className="w-full bg-bg-secondary border border-border rounded-lg pl-10 pr-3 py-2 text-text-primary text-sm"
          />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="bg-bg-secondary border border-border rounded-lg px-3 py-2 text-text-primary text-sm">
          <option value="all">Todos os tipos</option>
          {CLIENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.emoji} {t.label}</option>)}
        </select>
        <select value={filterInvestor} onChange={e => setFilterInvestor(e.target.value)} className="bg-bg-secondary border border-border rounded-lg px-3 py-2 text-text-primary text-sm">
          <option value="all">Investidor?</option>
          <option value="yes">✅ Sim</option>
          <option value="no">❌ Não</option>
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState emoji="👥" title="Nenhum cliente encontrado" description={clients.length === 0 ? "Adicione seu primeiro cliente clicando em '+ Novo'" : "Tente ajustar os filtros"} />
      ) : (
        <div className="bg-bg-secondary rounded-xl border border-border overflow-hidden overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-semibold text-text-secondary uppercase px-5 py-3">Nome</th>
                <th className="text-left text-xs font-semibold text-text-secondary uppercase px-5 py-3">Tipo</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase px-5 py-3">Investidor</th>
                <th className="text-left text-xs font-semibold text-text-secondary uppercase px-5 py-3">Telefone</th>
                <th className="text-left text-xs font-semibold text-text-secondary uppercase px-5 py-3">Email</th>
                <th className="text-center text-xs font-semibold text-text-secondary uppercase px-5 py-3">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(client => {
                const typeInfo = getTypeInfo(client.classification);
                return (
                  <tr key={client.id} className="border-b border-border/50 hover:bg-bg-tertiary/50 transition-colors">
                    <td className="px-5 py-3 text-sm text-text-primary font-medium">{client.name}</td>
                    <td className="px-5 py-3 text-sm">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-blue/10 text-accent-blue text-xs">
                        {typeInfo.emoji} {typeInfo.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-center text-sm">{client.isInvestor ? '✅' : '❌'}</td>
                    <td className="px-5 py-3 text-sm text-text-secondary">{client.phone || '—'}</td>
                    <td className="px-5 py-3 text-sm text-text-secondary">{client.email || '—'}</td>
                    <td className="px-5 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(client)} className="text-text-secondary hover:text-accent-blue"><Edit2 size={15} /></button>
                        <button onClick={() => handleRemove(client.id)} className="text-text-secondary hover:text-accent-red"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-3 text-xs text-text-secondary">{filtered.length} de {clients.length} clientes</div>

      {/* Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingClient ? '✏️ Editar Cliente' : '➕ Novo Cliente'}>
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-text-secondary mb-1">Nome *</label>
            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Telefone</label>
              <input type="text" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Tipo</label>
              <div className="flex gap-3">
                {CLIENT_TYPES.map(t => (
                  <label key={t.value} className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer text-sm ${form.classification === t.value ? 'border-accent-blue bg-accent-blue/10 text-accent-blue' : 'border-border text-text-secondary'}`}>
                    <input type="radio" name="classification" value={t.value} checked={form.classification === t.value} onChange={e => setForm({ ...form, classification: e.target.value })} className="hidden" />
                    {t.emoji} {t.label}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Investidor</label>
              <label className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer text-sm ${form.isInvestor ? 'border-accent-green bg-accent-green/10 text-accent-green' : 'border-border text-text-secondary'}`}>
                <input type="checkbox" checked={form.isInvestor} onChange={e => setForm({ ...form, isInvestor: e.target.checked })} className="hidden" />
                {form.isInvestor ? '✅ Sim' : '❌ Não'}
              </label>
            </div>
          </div>
          <div>
            <label className="block text-xs text-text-secondary mb-1">Origem</label>
            <input type="text" value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} placeholder="Ex: portal, indicação, redes sociais..." className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm" />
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
