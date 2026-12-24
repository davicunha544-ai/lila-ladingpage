// Os conteúdos ficam num arquivo só, no armazenamento privado do Vercel. Nada aqui apaga documento.
import { BlobPreconditionFailedError, get, put } from '@vercel/blob';
import { barra, daqui, diz } from './_porta.js';

const ARQUIVO = 'painel.json', COLECOES = ['itens', 'metricas', 'tendencias', 'secretario'];

// O arquivo vem comprimido e a marca de versão ganha um W/ na frente. A gravação só aceita sem ele.
const marca = e => e.replace(/^W\//, '');

async function le(se) {
  const r = await get(ARQUIVO, { access: 'private', useCache: false, ...(se ? { ifNoneMatch: se } : {}) });
  if (!r) return null;
  return { etag: marca(r.blob.etag) || se, dados: r.statusCode === 304 ? null : await new Response(r.stream).json() };
}
const falhou = e => { console.error(e); return diz(502, { motivo: 'armazenamento' }); };

export async function GET(req) {
  const nao = barra(req); if (nao) return nao;
  try {
    const r = await le(new URL(req.url).searchParams.get('etag'));
    return !r ? diz(404, { motivo: 'sem-dados' }) : diz(200, r);
  } catch (e) { return falhou(e); }
}

export async function PATCH(req) {
  const nao = barra(req); if (nao) return nao;
  if (!daqui(req)) return diz(403, { motivo: 'origem' });
  const texto = await req.text();
  if (texto.length > 2e5) return diz(413, { motivo: 'tamanho' });
  let p; try { p = JSON.parse(texto); } catch { return diz(400, { motivo: 'pedido' }); }
  const [c, id, sobra] = String(p?.caminho).split('/');
  if (!COLECOES.includes(c) || !/^[\w-]{1,120}$/.test(id || '') || id === '__proto__' || sobra !== undefined || !p.dados || typeof p.dados !== 'object' || Array.isArray(p.dados)) return diz(400, { motivo: 'pedido' });
  try {
    // Se alguém gravou no meio, lê de novo e tenta outra vez, para não apagar a mudança do outro.
    for (let n = 0; n < 6; n++) {
      const r = await le(); if (!r) return diz(404, { motivo: 'sem-dados' });
      const grupo = r.dados[c] ??= {}, tem = Object.hasOwn(grupo, id);
      if (!p.novo && !tem) return diz(404, { motivo: 'sem-documento' });
      if (p.novo && tem) return diz(409, { motivo: 'ja-existe' });
      grupo[id] = p.novo ? p.dados : { ...grupo[id], ...p.dados };
      try {
        const g = await put(ARQUIVO, JSON.stringify(r.dados), { access: 'private', allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60, ifMatch: r.etag });
        return diz(200, { etag: g.etag });
      } catch (e) { if (!(e instanceof BlobPreconditionFailedError)) throw e; await new Promise(f => setTimeout(f, 80 * (n + 1))); }
    }
    return diz(409, { motivo: 'ocupado' });
  } catch (e) { return falhou(e); }
}
