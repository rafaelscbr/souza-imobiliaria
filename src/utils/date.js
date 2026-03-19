import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, getISOWeek, isWithinInterval, parseISO, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function formatDate(date, pattern = 'dd/MM/yyyy') {
  return format(new Date(date), pattern, { locale: ptBR });
}

export function formatDateLong(date) {
  return format(new Date(date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
}

export function formatWeekday(date) {
  return format(new Date(date), 'EEE', { locale: ptBR });
}

export function toDateKey(date) {
  return format(new Date(date), 'yyyy-MM-dd');
}

export function today() {
  return toDateKey(new Date());
}

export function getWeekRange(date) {
  const d = new Date(date);
  const start = startOfWeek(d, { weekStartsOn: 1 });
  const end = endOfWeek(d, { weekStartsOn: 1 });
  return { start, end };
}

export function getMonthRange(date) {
  const d = new Date(date);
  return { start: startOfMonth(d), end: endOfMonth(d) };
}

export function getDaysInRange(start, end) {
  return eachDayOfInterval({ start: new Date(start), end: new Date(end) });
}

export function getWeekNumber(date) {
  return getISOWeek(new Date(date));
}

export function isInRange(date, start, end) {
  return isWithinInterval(new Date(date), { start: new Date(start), end: new Date(end) });
}

export function getDayOfMonth(date) {
  return new Date(date).getDate();
}

export function getDaysInMonth(date) {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

export function getMonthName(date) {
  return format(new Date(date), 'MMMM yyyy', { locale: ptBR });
}

export function getWeekLabel(date) {
  const { start, end } = getWeekRange(date);
  const weekNum = getWeekNumber(date);
  return `Sem ${weekNum} (${format(start, 'dd/MM')} - ${format(end, 'dd/MM')})`;
}
