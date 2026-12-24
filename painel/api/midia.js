// Vídeos e artes que ainda não saíram: só abre com a sessão.
// Imagem vem direto e fica guardada no aparelho, para gastar pouco do plano grátis. Vídeo abre por um endereço que vence em uma hora.
import { get, issueSignedToken, presignUrl } from '@vercel/blob';
import { barra, diz } from './_porta.js';

export async function GET(req) {
  const nao = barra(req); if (nao) return nao;
  const f = new URL(req.url).searchParams.get('f') || '';
  if (!/^(midia|_blob)\/[\w.\/-]{1,200}$/.test(f) || f.includes('..')) return diz(400, { motivo: 'pedido' });
  try {
    if (!/\.mp4$/i.test(f)) {
      const r = await get(f, { access: 'private' });
      if (!r) return diz(404, { motivo: 'sem-arquivo' });
      if (r.blob.contentType.startsWith('image/')) return new Response(r.stream, { headers: { 'content-type': r.blob.contentType, 'cache-control': 'private, max-age=2592000', 'x-content-type-options': 'nosniff' } });
      await r.stream.cancel();
    }
    const validUntil = Date.now() + 36e5, t = await issueSignedToken({ pathname: f, operations: ['get'], validUntil });
    const { presignedUrl } = await presignUrl(t, { access: 'private', operation: 'get', pathname: f, validUntil });
    return new Response(null, { status: 302, headers: { location: presignedUrl, 'cache-control': 'private, max-age=3000' } });
  } catch (e) { console.error(e); return diz(502, { motivo: 'armazenamento' }); }
}
