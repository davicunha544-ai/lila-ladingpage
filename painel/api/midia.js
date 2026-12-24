// Vídeos e artes que ainda não saíram: só abre com a sessão, por um endereço que vence em uma hora.
import { issueSignedToken, presignUrl } from '@vercel/blob';
import { barra, diz } from './_porta.js';

export async function GET(req) {
  const nao = barra(req); if (nao) return nao;
  const f = new URL(req.url).searchParams.get('f') || '';
  if (!/^(midia|_blob)\/[\w.\/-]{1,200}$/.test(f) || f.includes('..')) return diz(400, { motivo: 'pedido' });
  try {
    const validUntil = Date.now() + 36e5, t = await issueSignedToken({ pathname: f, operations: ['get'], validUntil });
    const { presignedUrl } = await presignUrl(t, { access: 'private', operation: 'get', pathname: f, validUntil });
    return new Response(null, { status: 302, headers: { location: presignedUrl, 'cache-control': 'private, max-age=3000' } });
  } catch (e) { console.error(e); return diz(502, { motivo: 'armazenamento' }); }
}
