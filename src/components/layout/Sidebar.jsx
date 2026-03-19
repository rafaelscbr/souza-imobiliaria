import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';

const navItems = [
  { section: 'Produtividade' },
  { to: '/', icon: '📊', label: 'Dashboard' },
  { to: '/producao', icon: '📝', label: 'Produção' },
  { to: '/semanal', icon: '📅', label: 'Semanal' },
  { to: '/mensal', icon: '📈', label: 'Mensal' },
  { to: '/relatorios', icon: '📋', label: 'Relatórios' },
  { section: 'Cadastros' },
  { to: '/clientes', icon: '👥', label: 'Clientes' },
  { to: '/imoveis', icon: '🏠', label: 'Imóveis' },
  { section: 'Configurações' },
  { to: '/metas', icon: '🎯', label: 'Metas' },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-60 bg-bg-secondary border-r border-border
        flex flex-col transition-transform duration-200
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏠</span>
            <h1 className="text-lg font-bold bg-gradient-to-r from-gradient-start to-gradient-end bg-clip-text text-transparent">
              Souza Imobiliária
            </h1>
          </div>
          <button onClick={onClose} className="lg:hidden text-text-secondary hover:text-text-primary">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3">
          {navItems.map((item, i) => {
            if (item.section) {
              return (
                <div key={i} className="px-5 pt-5 pb-2 text-xs font-semibold text-text-secondary uppercase tracking-wider">
                  {item.section}
                </div>
              );
            }
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => `
                  flex items-center gap-3 px-5 py-2.5 mx-2 rounded-lg text-sm
                  transition-colors duration-150
                  ${isActive
                    ? 'bg-gradient-to-r from-gradient-start/20 to-gradient-end/20 text-accent-blue border-l-2 border-accent-blue'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'}
                `}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="text-xs text-text-secondary text-center">
            Souza Imobiliária v1.0
          </div>
        </div>
      </aside>
    </>
  );
}
