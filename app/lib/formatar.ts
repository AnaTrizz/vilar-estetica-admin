const TZ = 'America/Fortaleza';
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function hojeBR(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
}

export function inicioDoMes(data: string): string {
  return `${data.slice(0, 7)}-01`;
}

export function fimDoMes(data: string): string {
  const ano = Number(data.slice(0, 4));
  const mes = Number(data.slice(5, 7));
  const ultimo = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  return `${data.slice(0, 7)}-${String(ultimo).padStart(2, '0')}`;
}

// mesAno no formato AAAA-MM
export function somarMeses(mesAno: string, n: number): string {
  const ano = Number(mesAno.slice(0, 4));
  const mes = Number(mesAno.slice(5, 7)) - 1 + n;
  const d = new Date(Date.UTC(ano, mes, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function limitesISO(de: string, ate: string) {
  return { inicio: `${de}T00:00:00-03:00`, fim: `${ate}T23:59:59.999-03:00` };
}

export function mesDoTimestamp(iso: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ })
    .format(new Date(iso))
    .slice(0, 7);
}

export function nomeMes(mesAno: string): string {
  return `${MESES[Number(mesAno.slice(5, 7)) - 1]}/${mesAno.slice(2, 4)}`;
}

export function mesExtenso(mesAno: string): string {
  const d = new Date(Date.UTC(Number(mesAno.slice(0, 4)), Number(mesAno.slice(5, 7)) - 1, 1));
  return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function dataBR(data: string): string {
  const [ano, mes, dia] = data.slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

export function dataHoraBR(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    timeZone: TZ,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function brl(valor: number | null | undefined): string {
  return Number(valor ?? 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function ehData(v: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(v);
}

export function ehMes(v: string): boolean {
  return /^\d{4}-\d{2}$/.test(v);
}

export function um(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export function primeiro<T>(v: T | T[] | null | undefined): T | undefined {
  if (Array.isArray(v)) return v[0];
  return v ?? undefined;
}

export function whatsapp(telefone: string): string {
  const n = telefone.replace(/\D/g, '');
  const completo = n.startsWith('55') && n.length > 11 ? n : `55${n}`;
  return `https://wa.me/${completo}`;
}
