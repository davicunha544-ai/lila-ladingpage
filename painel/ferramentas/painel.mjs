#!/usr/bin/env node
// O Claude lê e grava o painel do Vercel por aqui. A chave vem do login do Vercel neste computador e nunca fica em arquivo.
//   node ferramentas/painel.mjs ler [itens | itens/ID]
//   node ferramentas/painel.mjs gravar mudancas.json      [{"caminho":"itens/ID","dados":{...},"novo":true}]
//   node ferramentas/painel.mjs subir arquivo.mp4 [nome]  guarda uma versão leve e mostra o caminho para usar em "midias"
//   node ferramentas/painel.mjs trazer itens=a.txt metricas=b.txt   traz do artefato só o que mudou lá
//   node ferramentas/painel.mjs conferir                  mostra o que falta e quanto espaço está em uso
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PASTA = dirname(dirname(fileURLToPath(import.meta.url))), COLECOES = ['itens', 'metricas', 'tendencias', 'secretario'];
// O limite grátis é da conta inteira e outros projetos dividem. Passou, tudo trava por 30 dias.
const TETO = 600e6, PRIVADO = { access: 'private' };
const TIPOS = { '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b), diz = x => console.log(typeof x === 'string' ? x : JSON.stringify(x, null, 1));

export const caminhos = d => [...new Set(JSON.stringify(d).match(/"(midia\/|\/_blob\/)[\w.\/-]+"/g)?.map(x => x.slice(1, -1).replace(/^\//, '')))];

// Junta o que mudou no artefato (lá) desde a última vez (antes) com o que está no Vercel (aqui).
// Se os dois mudaram o mesmo campo, fica o do Vercel e o campo sai na lista de conflitos.
export function junta(aqui, antes, la) {
  const novos = [], mudou = [], conflitos = [];
  for (const c of Object.keys(la)) for (const [id, d] of Object.entries(la[c])) {
    const a = aqui[c] ??= {}, b = antes[c]?.[id] ?? {}, nome = `${c}/${id}`;
    if (!Object.hasOwn(a, id)) { if (!antes[c]?.[id]) { a[id] = d; novos.push(nome); } continue; }
    let tocou = false;
    for (const k of new Set([...Object.keys(d), ...Object.keys(b)])) {
      if (igual(d[k], b[k]) || igual(d[k], a[id][k])) continue;
      if (!igual(a[id][k], b[k])) { conflitos.push(`${nome}.${k}`); continue; }
      if (d[k] === undefined) delete a[id][k]; else a[id][k] = d[k];
      tocou = true;
    }
    if (tocou) mudou.push(nome);
  }
  return { novos, mudou, conflitos };
}

export function aplica(tudo, mudancas) {
  if (!Array.isArray(mudancas) || !mudancas.length) throw Error('O arquivo precisa ser uma lista de mudanças.');
  for (const { caminho, dados, novo } of mudancas) {
    const [c, id, sobra] = String(caminho).split('/');
    if (!COLECOES.includes(c) || !/^[\w-]{1,120}$/.test(id || '') || id === '__proto__' || sobra !== undefined || !dados || typeof dados !== 'object' || Array.isArray(dados)) throw Error('Mudança errada: ' + caminho);
    const g = tudo[c] ??= {}, tem = Object.hasOwn(g, id);
    if (tem && novo) throw Error('Já existe: ' + caminho);
    if (!tem && !novo) throw Error('Não existe: ' + caminho);
    g[id] = { ...g[id], ...dados };
  }
}

export const leExportado = t => Object.fromEntries(t.split('\n').filter(l => l.trim()).map(l => JSON.parse(l)).filter(l => l.id && l.data).map(l => [l.id, l.data]));

export async function principal([acao, ...resto], b) {
  const le = async (nome, falta) => { const r = await b.get(nome, { ...PRIVADO, useCache: false }); if (!r) { if (falta) return { dados: falta }; throw Error(nome + ' ainda não existe.'); } return { etag: r.blob.etag.replace(/^W\//, ''), dados: await new Response(r.stream).json() }; };
  const poe = (nome, d, o = {}) => b.put(nome, JSON.stringify(d), { ...PRIVADO, contentType: 'application/json', cacheControlMaxAge: 60, allowOverwrite: true, ...o });
  // Guarda uma cópia do dia antes da primeira mudança. Se alguém gravou no meio, começa de novo.
  const muda = async (faz, vazio) => {
    for (let n = 0; n < 6; n++) {
      const { etag, dados } = await le('painel.json', vazio);
      if (etag) await poe(`copias/${new Date().toISOString().slice(0, 10)}.json`, dados, { allowOverwrite: false }).catch(e => { if (!/already exists/i.test(e.message)) throw e; });
      const r = faz(dados);
      try { await poe('painel.json', dados, etag ? { ifMatch: etag } : { allowOverwrite: false }); return r; }
      catch (e) { if (!(e instanceof b.BlobPreconditionFailedError)) throw e; }
    }
    throw Error('Outra pessoa está gravando. Tente de novo.');
  };
  const lista = async () => { const l = []; let cursor; do { const r = await b.list({ limit: 1000, cursor }); l.push(...r.blobs); cursor = r.cursor; } while (cursor); return l; };

  if (acao === 'ler') { const [c, id] = (resto[0] || '').split('/'), { dados } = await le('painel.json'); return diz(!c ? dados : id ? dados[c]?.[id] ?? null : dados[c]); }
  if (acao === 'gravar') { const m = JSON.parse(readFileSync(resto[0], 'utf8')); await muda(d => aplica(d, m)); return diz(`${m.length} gravados.`); }
  if (acao === 'trazer') {
    const la = Object.fromEntries(resto.map(x => { const i = x.indexOf('='), c = x.slice(0, i); if (!COLECOES.includes(c)) throw Error('Coleção errada: ' + c); return [c, leExportado(readFileSync(x.slice(i + 1), 'utf8'))]; }));
    const antes = (await le('espelho.json', {})).dados, r = await muda(d => junta(d, antes, la), { itens: {}, metricas: {}, tendencias: {}, secretario: {} });
    await poe('espelho.json', { ...antes, ...la }); return diz(r);
  }
  if (acao === 'conferir') {
    const l = await lista(), tem = new Set(l.map(x => x.pathname)), { dados } = await le('painel.json');
    return diz({ usado: Math.round(l.reduce((s, x) => s + x.size, 0) / 1e6) + ' MB', arquivos: l.length, documentos: Object.fromEntries(COLECOES.map(c => [c, Object.keys(dados[c] || {}).length])), faltam: caminhos(dados).filter(x => !tem.has(x)) });
  }
  if (acao === 'subir') {
    const [arq, nome = basename(arq)] = resto, ext = extname(nome).toLowerCase(), caminho = /^(midia|_blob)\//.test(nome) ? nome : 'midia/' + nome;
    const e = TIPOS[ext] ? ext : extname(arq).toLowerCase();
    if (!TIPOS[e] || !/^(midia|_blob)\/[\w.\/-]{1,200}$/.test(caminho) || caminho.includes('..')) throw Error('Use mp4, jpg, png ou webp, com nome sem espaço nem acento.');
    const tmp = mkdtempSync(join(tmpdir(), 'painel-'));
    try {
      let vai = arq;
      if (e === '.mp4') { vai = join(tmp, 'leve.mp4'); execFileSync('ffmpeg', leve(arq, vai)); if (statSync(vai).size > statSync(arq).size) vai = arq; }
      const usado = (await lista()).reduce((s, x) => s + x.size, 0);
      if (usado + statSync(vai).size > TETO) throw Error('O espaço seguro acabou. Não subi, para não travar os outros projetos da conta.');
      await b.put(caminho, readFileSync(vai), { ...PRIVADO, contentType: TIPOS[e] });
      return diz(caminho.startsWith('_blob/') ? '/' + caminho : caminho);
    } finally { rmSync(tmp, { recursive: true }); }
  }
  throw Error('Use: ler, gravar, subir, trazer ou conferir.');
}
export const leve = (de, para) => ['-v', 'error', '-y', '-i', de, '-vf', "scale='trunc(min(720,iw)/2)*2':-2", '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-maxrate', '1800k', '-bufsize', '3600k', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', para];

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.PAINEL_VOLTA) {
    const r = spawnSync('vercel', ['env', 'run', '-e', 'development', '--cwd', PASTA, '--', process.execPath, ...process.argv.slice(1)], { stdio: ['inherit', 'inherit', 'pipe'], encoding: 'utf8', env: { ...process.env, PAINEL_VOLTA: '1' } });
    if (r.status) console.error(r.stderr); process.exit(r.status ?? 1);
  }
  principal(process.argv.slice(2), await import('@vercel/blob')).catch(e => { console.error(e.message); process.exit(1); });
}
