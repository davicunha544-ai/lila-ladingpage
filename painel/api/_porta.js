// Quem pode entrar. A senha fica só na variável PAINEL_SENHA do Vercel, criada pelo dono.
// A chave da sessão nasce da senha: trocar a senha derruba todos os aparelhos.
import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';

const DIAS = 30, NOME = '__Host-painel';
export const MINIMO = 6;
let guardada, chave;
// O segredo do servidor entra na conta: com a senha sozinha ninguém fabrica uma sessão.
const daSenha = s => scryptSync(s, 'painel-da-lila' + (process.env.BLOB_READ_WRITE_TOKEN || ''), 32);

export function pronta() {
  const s = process.env.PAINEL_SENHA || '';
  if (s.length < MINIMO) return false;
  if (s !== guardada) { guardada = s; chave = daSenha(s); }
  return true;
}
export const confere = s => typeof s === 'string' && s.length <= 200 && timingSafeEqual(daSenha(s), chave);

const assina = v => createHmac('sha256', chave).update(v).digest('base64url');
const cookie = (v, seg) => `${NOME}=${v}; Path=/; Max-Age=${seg}; HttpOnly; Secure; SameSite=Strict`;
export const abre = () => { const ate = String(Date.now() + DIAS * 864e5); return cookie(`${ate}.${assina(ate)}`, DIAS * 86400); };
export const fecha = () => cookie('', 0);

export function dentro(req) {
  const c = (req.headers.get('cookie') || '').split(/;\s*/).find(x => x.startsWith(NOME + '='));
  const [ate, sinal = ''] = (c || '').slice(NOME.length + 1).split('.');
  if (!/^\d+$/.test(ate) || +ate < Date.now()) return false;
  const a = Buffer.from(sinal), b = Buffer.from(assina(ate));
  return a.length === b.length && timingSafeEqual(a, b);
}
// Só a própria página pode gravar.
export const daqui = req => req.headers.get('origin') === new URL(req.url).origin || req.headers.get('sec-fetch-site') === 'same-origin';

export const diz = (status, corpo, extra = {}) => new Response(corpo === null ? null : JSON.stringify(corpo), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'private, no-store', ...extra } });
// Devolve a resposta de recusa, ou nada quando pode passar.
export const barra = req => !pronta() ? diz(503, { motivo: 'sem-senha', curta: !!process.env.PAINEL_SENHA }) : !dentro(req) ? diz(401, { motivo: 'entrar' }) : null;
