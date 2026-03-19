import { useState } from 'react';
import { useGoals } from '../contexts/GoalsContext';
import { useToast } from '../components/ui/Toast';
import { Trash2, Plus } from 'lucide-react';

const PERIODS = [
  { key: 'daily', label: 'Diárias', emoji: '📅' },
  { key: 'weekly', label: 'Semanais', emoji: '📆' },
  { key: 'monthly', label: 'Mensais', emoji: '📈' },
];

const EMOJI_OPTIONS = ['📞', '🏠', '💬', '📧', '🤝', '📋', '🏆', '💰', '📊', '🎯', '🚀', '💡', '🔥', '⭐', '📱', '🖥️'];

export default function GoalsConfig() {
  const { goals, updateGoal, addGoal, removeGoal } = useGoals();
  const { addToast } = useToast();
  const [activePeriod, setActivePeriod] = useState('daily');
  const [showAdd, setShowAdd] = useState(false);
  const [newGoal, setNewGoal] = useState({ label: '', emoji: '📞', target: 1, weight: 1.0 });

  const currentGoals = goals[activePeriod] || [];

  const handleAdd = () => {
    if (!newGoal.label.trim()) return;
    addGoal(activePeriod, newGoal);
    setNewGoal({ label: '', emoji: '📞', target: 1, weight: 1.0 });
    setShowAdd(false);
    addToast('Meta adicionada com sucesso!');
  };

  const handleRemove = (goalId) => {
    if (window.confirm('Tem certeza que deseja remover esta meta?')) {
      removeGoal(activePeriod, goalId);
      addToast('Meta removida');
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-text-primary">🎯 Configuração de Metas</h1>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-gradient-start to-gradient-end text-white text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus size={16} />
          Nova Meta
        </button>
      </div>

      {/* Period Tabs */}
      <div className="flex gap-2 mb-6">
        {PERIODS.map(p => (
          <button
            key={p.key}
            onClick={() => setActivePeriod(p.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${activePeriod === p.key
                ? 'bg-gradient-to-r from-gradient-start/20 to-gradient-end/20 text-accent-blue border border-accent-blue/30'
                : 'bg-bg-secondary text-text-secondary hover:text-text-primary border border-border'
              }`}
          >
            <span>{p.emoji}</span> {p.label}
          </button>
        ))}
      </div>

      {/* Add New Goal Form */}
      {showAdd && (
        <div className="bg-bg-secondary rounded-xl border border-accent-blue/30 p-5 mb-6">
          <h3 className="text-sm font-semibold text-text-primary mb-4">➕ Nova Meta {PERIODS.find(p => p.key === activePeriod)?.label}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1">Emoji</label>
              <select
                value={newGoal.emoji}
                onChange={e => setNewGoal({ ...newGoal, emoji: e.target.value })}
                className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-lg"
              >
                {EMOJI_OPTIONS.map(e => <option key={e} value={e}>{e}</option>)}
              </select>
            </div>
            <div className="sm:col-span-1">
              <label className="block text-xs text-text-secondary mb-1">Nome</label>
              <input
                type="text"
                value={newGoal.label}
                onChange={e => setNewGoal({ ...newGoal, label: e.target.value })}
                placeholder="Ex: Ligações"
                className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Meta</label>
              <input
                type="number"
                value={newGoal.target}
                onChange={e => setNewGoal({ ...newGoal, target: Number(e.target.value) })}
                min="1"
                className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-text-secondary mb-1">Peso</label>
              <input
                type="number"
                value={newGoal.weight}
                onChange={e => setNewGoal({ ...newGoal, weight: Number(e.target.value) })}
                min="0.1"
                step="0.1"
                className="w-full bg-bg-input border border-border rounded-lg px-3 py-2 text-text-primary text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button onClick={() => setShowAdd(false)} className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary">
              Cancelar
            </button>
            <button onClick={handleAdd} className="px-4 py-2 rounded-lg bg-accent-green text-bg-primary text-sm font-medium hover:opacity-90">
              💾 Salvar
            </button>
          </div>
        </div>
      )}

      {/* Goals Table */}
      <div className="bg-bg-secondary rounded-xl border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left text-xs font-semibold text-text-secondary uppercase px-5 py-3">Emoji</th>
              <th className="text-left text-xs font-semibold text-text-secondary uppercase px-5 py-3">Nome</th>
              <th className="text-center text-xs font-semibold text-text-secondary uppercase px-5 py-3">Meta</th>
              <th className="text-center text-xs font-semibold text-text-secondary uppercase px-5 py-3">Peso</th>
              <th className="text-center text-xs font-semibold text-text-secondary uppercase px-5 py-3">Ativo</th>
              <th className="text-center text-xs font-semibold text-text-secondary uppercase px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {currentGoals.map(goal => (
              <tr key={goal.id} className="border-b border-border/50 hover:bg-bg-tertiary/50 transition-colors">
                <td className="px-5 py-3 text-xl">{goal.emoji}</td>
                <td className="px-5 py-3 text-sm text-text-primary">{goal.label}</td>
                <td className="px-5 py-3 text-center">
                  <input
                    type="number"
                    value={goal.target}
                    onChange={e => updateGoal(activePeriod, goal.id, { target: Number(e.target.value) })}
                    min="1"
                    className="w-20 bg-bg-input border border-border rounded-lg px-2 py-1 text-center text-text-primary text-sm"
                  />
                </td>
                <td className="px-5 py-3 text-center">
                  <input
                    type="number"
                    value={goal.weight}
                    onChange={e => updateGoal(activePeriod, goal.id, { weight: Number(e.target.value) })}
                    min="0.1"
                    step="0.1"
                    className="w-20 bg-bg-input border border-border rounded-lg px-2 py-1 text-center text-text-primary text-sm"
                  />
                </td>
                <td className="px-5 py-3 text-center">
                  <button
                    onClick={() => updateGoal(activePeriod, goal.id, { active: !goal.active })}
                    className={`w-10 h-6 rounded-full transition-colors ${goal.active ? 'bg-accent-green' : 'bg-bg-tertiary'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform mx-1 ${goal.active ? 'translate-x-4' : ''}`} />
                  </button>
                </td>
                <td className="px-5 py-3 text-center">
                  <button
                    onClick={() => handleRemove(goal.id)}
                    className="text-text-secondary hover:text-accent-red transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 p-4 bg-bg-secondary/50 rounded-lg border border-border/50">
        <p className="text-xs text-text-secondary">
          💡 O <strong>peso</strong> define a importância relativa de cada meta no cálculo do score.
          Peso maior = mais impacto no score final. Altere os valores diretamente na tabela.
        </p>
      </div>
    </div>
  );
}
