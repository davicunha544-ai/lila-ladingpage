import { abre, confere, daqui, diz, fecha, pronta } from './_porta.js';

// Param as tentativas por 15 minutos nesta máquina do servidor: cinco erros do mesmo lugar, ou 40 somando todos.
const erros = new Map(), ESPERA = 15 * 6e4;
let geral = { n: 0, em: 0 };

export async function POST(req) {
  if (!pronta()) return diz(503, { motivo: 'sem-senha' });
  if (!daqui(req)) return diz(403, { motivo: 'origem' });
  const ip = req.headers.get('x-real-ip') || 'local';
  let c = erros.get(ip);
  if (!c || Date.now() - c.em > ESPERA) { if (erros.size > 5000) erros.clear(); erros.set(ip, c = { n: 0, em: Date.now() }); }
  if (Date.now() - geral.em > ESPERA) geral = { n: 0, em: Date.now() };
  if (c.n >= 5 || geral.n >= 40) return diz(429, { motivo: 'espera' });
  // Conta antes de conferir: tentativas ao mesmo tempo também entram na conta.
  c.n++; geral.n++; c.em = Date.now();
  const { senha } = await req.json().catch(() => ({}));
  if (!confere(senha ?? '')) { await new Promise(r => setTimeout(r, 700)); return diz(401, { motivo: 'senha' }); }
  erros.delete(ip); geral.n--;
  return diz(200, { ok: true }, { 'set-cookie': abre() });
}

export async function DELETE(req) {
  if (!daqui(req)) return diz(403, { motivo: 'origem' });
  return diz(200, { ok: true }, { 'set-cookie': fecha() });
}
