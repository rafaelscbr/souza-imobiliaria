export const DEFAULT_GOALS = {
  daily: [
    { id: 'contact_leads', label: 'Contatos com Leads', emoji: '📞', target: 10, weight: 1.0, active: true },
    { id: 'contact_sellers', label: 'Contatos com Captadores', emoji: '🏠', target: 10, weight: 1.0, active: true },
    { id: 'whatsapp_blasts', label: 'Disparos WhatsApp', emoji: '💬', target: 300, weight: 0.5, active: true },
    { id: 'email_blasts', label: 'Disparos E-mail', emoji: '📧', target: 300, weight: 0.5, active: true },
  ],
  weekly: [
    { id: 'client_appointments', label: 'Atendimentos', emoji: '🤝', target: 2, weight: 3.0, active: true },
    { id: 'proposals', label: 'Propostas', emoji: '📋', target: 1, weight: 5.0, active: true },
  ],
  monthly: [
    { id: 'sales', label: 'Vendas', emoji: '🏆', target: 2, weight: 10.0, active: true },
  ],
};

export const RATING_THRESHOLDS = [
  { min: 90, label: 'Excelente', emoji: '🔥', color: 'accent-green' },
  { min: 70, label: 'Bom', emoji: '💪', color: 'accent-blue' },
  { min: 50, label: 'Regular', emoji: '⚡', color: 'accent-orange' },
  { min: 0, label: 'Precisa Melhorar', emoji: '⚠️', color: 'accent-red' },
];

export const PROPERTY_TYPES = [
  { value: 'apartamento', label: 'Apartamento', emoji: '🏢' },
  { value: 'casa', label: 'Casa', emoji: '🏡' },
  { value: 'sala_comercial', label: 'Sala Comercial', emoji: '🏢' },
  { value: 'terreno', label: 'Terreno', emoji: '🏗️' },
];

export const PROPERTY_STATUS = [
  { value: 'ativo', label: 'Ativo' },
  { value: 'inativo', label: 'Inativo' },
];

export const CLIENT_TYPES = [
  { value: 'comprador', label: 'Comprador', emoji: '🛒' },
  { value: 'vendedor', label: 'Vendedor', emoji: '🏷️' },
];
