// Dados inventados para a versão de exemplo (Vercel e testes). Nada aqui é conteúdo real da Lila.
window.bancoDeExemplo = () => {
  const p = n => String(n).padStart(2, '0');
  const dia = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const foto = n => `midia/exemplo-${n}.svg`;
  const um = (...n) => [{ v: 'A', nome: 'única', fotos: n.map(foto) }];
  const ab = [{ v: 'A', nome: 'faixa branca', video: 'midia/exemplo-a.mp4', capa: foto(1) }, { v: 'B', nome: 'tela cheia', video: 'midia/exemplo-b.mp4', capa: foto(2) }];
  const itens = {}, metricas = {}, secretario = {}, tendencias = {};
  const novo = (id, tipo, status, titulo, resto = {}) => itens[id] = { tipo, status, titulo, ordem: Object.keys(itens).length, ref: false, legenda: 'Legenda de exemplo para testar o painel.', criadoEm: new Date().toISOString(), ...resto };
  novo('e01', 'reel', 'aprovar', 'Exemplo: Reel com duas versões', { midias: ab, sobre: 'Vídeo de teste, só cor.' });
  novo('e02', 'carrossel', 'aprovar', 'Exemplo: carrossel de três fotos', { midias: um(3, 4, 5), redes: ['instagram', 'tiktok'] });
  novo('e03', 'post', 'aprovar', 'Exemplo: vestido no cabide', { midias: um(6) });
  novo('e04', 'serie', 'aprovar', 'Exemplo: episódio 1', { midias: [ab[1]] });
  novo('e05', 'post', 'aprovar', 'Exemplo: bolsa da semana', { midias: um(4) });
  novo('e06', 'reel', 'aprovado', 'Exemplo: Reel aprovado, com data', { midias: ab, versao: 'A', data: dia(3) + 'T19:30', avisado: true });
  novo('e07', 'post', 'aprovado', 'Exemplo: aprovado e sem data', { midias: um(5), avisado: true });
  novo('e08', 'serie', 'aprovado', 'Exemplo: episódio 2', { midias: [ab[0]], data: dia(1) + 'T12:00', avisado: true });
  [0, 1, 2, 4, 6, 9].forEach((n, k) => novo('p' + k, k % 2 ? 'reel' : 'post', 'programado', `Exemplo: programado ${k + 1}`, { midias: um(k % 6 + 1), data: dia(n) + 'T19:30', redes: k % 3 ? ['instagram'] : ['instagram', 'tiktok'] }));
  [[-1, '4,2 mil'], [-2, '1.870'], [-4, '12,5 mil'], [-6, '960'], [-9, '7,1 mil'], [-13, '3.300']].forEach(([n, v], k) => novo('o' + k, k % 2 ? 'post' : 'reel', 'postado', `Exemplo: postado ${k + 1}`, { midias: um(6 - k), data: dia(n) + 'T19:30', numeros: { views: v, envios: String(12 * (k + 2)) }, ref: k === 2, refPor: 'Davi', refNota: k === 2 ? 'Começo rápido.' : '', redes: k % 2 ? ['tiktok'] : ['instagram'] }));
  const med = (n, v, e, t) => [{ rede: 'instagram', views: v, envios: e, curtidas: Math.round(v * .05), salvos: 1, comentarios: 2, horas: Math.max(2, -n * 24), duracao: 10, tempo: t, em: new Date().toISOString() }];
  [[-3, 38000, 1100, 7, 'Exemplo: boneca falando'], [-5, 1200, 3, 2, 'Exemplo: dica rápida'], [-7, 980, 2, 2, 'Exemplo: dica rápida'], [-8, 1100, 4, 3, 'Exemplo: dica rápida'], [-10, 6200, 90, 6, 'Exemplo: cena com frase'], [-11, 5900, 80, 4, 'Exemplo: cena com frase'], [-12, 5200, 20, 6, 'Exemplo: cena com frase'], [0, 300, 1, 4, 'Exemplo: boneca falando']].forEach(([n, v, e, t, f], k) => novo('q' + k, 'reel', 'postado', `Exemplo: teste ${k + 1}`, { midias: um(k % 6 + 1), data: dia(n) + 'T12:00', numeros: { views: String(v), envios: String(e) }, medidas: med(n, v, e, t), licoes: k ? {} : { instagram: 'Exemplo: a piada aparece no primeiro segundo.' }, formato: f, redes: ['instagram'] }));
  novo('x0', 'externo', 'ref', 'Exemplo: vídeo de outra página', { numeros: { views: '2,4 mi', envios: '60 mil' }, formato: 'Exemplo: boneca falando', ref: true, refPor: 'Claude', refNota: 'Exemplo: quase sem texto na tela.', link: 'https://example.com' });
  novo('a01', 'post', 'ajustar', 'Exemplo: em ajuste', { midias: um(2), nota: 'Trocar a cor do fundo.', avisado: true });
  novo('r01', 'post', 'recusado', 'Exemplo: recusado', { midias: um(3) });
  ['Exemplo: ideia de abertura', 'Exemplo: ideia de bastidor', 'Exemplo: ideia com amigas'].forEach((t, k) => novo('i' + k, 'ideia', k === 2 ? 'aprovado' : 'aprovar', t, { cena: 'Descrição da cena de exemplo', quando: 'qualquer dia', avisado: true, redes: k ? ['instagram'] : ['tiktok'] }));
  for (let n = 0; n < 120; n++) for (const [rede, f, ganho, v] of [['instagram', 1840, 9, 900], ['tiktok', 920, 14, 1300]]) {
    const onda = 1 + .35 * Math.sin(n / 4 + ganho) + .25 * Math.sin(n / 1.7), fator = 1.5 - n / 140, views = Math.round(v * onda * fator);
    metricas[`${rede}-${dia(-n)}`] = { rede, dia: dia(-n), seguidores: Math.round(f - n * ganho * .8 - 20 * Math.sin(n / 6)), views, alcance: Math.round(views * .71), interacoes: Math.round(views * .083) };
  }
  secretario.s1 = { de: 'davi', texto: 'Exemplo: prepara três ideias para o fim de semana', em: new Date(Date.now() - 9e6).toISOString(), pedido: true, avisado: true, feito: true };
  secretario.s2 = { de: 'claude', texto: 'Exemplo: prontas, estão na pasta Ideias.', em: new Date(Date.now() - 8e6).toISOString() };
  [['meme', 'Exemplo: meme da amiga atrasada', ['instagram', 'tiktok'], 'subindo', 2], ['audio', 'Exemplo: áudio de novela', ['tiktok'], 'auge', 5], ['formato', 'Exemplo: vídeo em três cortes', ['instagram'], 'subindo', 12], ['data', 'Exemplo: volta às aulas', ['instagram', 'tiktok'], 'subindo', 20], ['tema', 'Exemplo: limpeza de armário', ['instagram'], 'caindo', 0], ['meme', 'Exemplo: tendência que passou', ['tiktok'], 'caindo', -3]].forEach(([tipo, titulo, redes, fase, n], k) => tendencias['a' + k] = { tipo, titulo, redes, fase, validade: dia(n), numero: k % 2 ? '' : 'Número de exemplo', porque: 'Explicação inventada para testar o painel.', ideia: 'Cena de exemplo com a boneca e o armário.', link: 'https://example.com', linkNome: 'Fonte de exemplo', estado: 'nova', achadoEm: new Date(Date.now() - k * 6e4).toISOString() });
  const banco = { itens, metricas, secretario, tendencias }, ouvintes = [];
  const avisa = c => ouvintes.filter(o => o.c === c).forEach(o => o.f());
  const colecao = c => { let campo, desce, max = 1e9; const q = {
    limit: n => (max = n, q), orderBy: (k, s) => (campo = k, desce = s === 'desc', q),
    onSnapshot: cb => { const f = () => { let l = Object.entries(banco[c]).map(([id, d]) => ({ id, data: () => ({ ...d }) })); if (campo) l.sort((a, b) => String(a.data()[campo]).localeCompare(String(b.data()[campo])) * (desce ? -1 : 1)); cb({ docs: l.slice(0, max) }); }; ouvintes.push({ c, f }); setTimeout(f); } }; return q; };
  return { collection: colecao, doc: cam => { const [c, id] = cam.split('/'); return {
    update: async d => { Object.assign(banco[c][id], d); avisa(c); }, set: async d => { banco[c][id] = { ...d }; avisa(c); } }; } };
};
