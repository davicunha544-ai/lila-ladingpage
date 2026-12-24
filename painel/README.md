# Painel da Lila

Central das redes sociais da Lila: evolução, quadro da operação, tendências em alta, aprovação e agenda. O Claude sobe, o Davi aprova, o Claude programa.

- `index.html` é a página inteira. Ela é publicada como artefato privado no projeto "Lila app" do Claude Code, não no GitHub Pages (o deploy deste repositório só copia o `index.html` da raiz e os PNGs).
- `exemplo.js` e `midia/exemplo-*` são dados inventados. Entram só quando a página abre fora do Claude e ainda não existe senha no Vercel (ou no arquivo local) e nunca gravam nada.
- `api/` é o servidor do Vercel: login, dados e vídeos privados. `ferramentas/` é como o Claude grava lá. Ver **Vercel**.
- Este repositório é **público**: não coloque aqui vídeos, artes, legendas ou ideias que ainda não saíram. Eles ficam no banco e nos arquivos do artefato.

## Telas

O desenho segue o protótipo do CLIVO: mesmas cores, mesmo menu lateral, mesmas peças. A flor da Lila fica só como logo.

| Tela | O que tem |
|---|---|
| Início | quadros que o Davi liga, desliga e arrasta em **Personalizar**. Registro na constante `W`; ordem guardada no navegador (`localStorage.painel`) |
| Aprovar | conteúdos e ideias na fila. Atalhos: A aprova, E pede ajuste, R recusa, setas trocam |
| Em ajuste | os três passos de cada pedido e **Avisar só os ajustes** |
| Agenda | semana ou mês; **+** num dia vazio escolhe um aprovado sem data |
| Conteúdo | abas Quadro (arrastar muda a etapa, com as mesmas regras dos botões), Por estilo, Programados, Postados e Arquivo |
| Em alta | tendências, com **Ver vídeos** (busca no TikTok) |
| Resultados | abas Evolução, Formatos e Validação |

A tela Secretário saiu. A coleção `secretario` continua, para os pedidos dos botões. Endereços antigos (`#pastas`, `#ideias`, `#secretario`...) abrem a tela nova certa.

## Dados

Coleção `itens`, um documento por conteúdo:

| Campo | O que é |
|---|---|
| `tipo` | `reel`, `serie`, `carrossel`, `post`, `ideia` ou `externo` (referência de outra página) |
| `status` | `aprovar`, `aprovado`, `ajustar`, `recusado`, `programado`, `postado`; `ref` para os externos |
| `titulo`, `legenda`, `cena`, `sobre`, `quando`, `link`, `linkNome` | textos |
| `midias` | lista de versões: `{v, nome, video, capa, deitado}` ou `{v, nome, fotos}`; caminhos `midia/...` ou `/_blob/<id>` |
| `versao` | versão aprovada (`A`, `B` ou `A e B`) |
| `data` | data e hora local para postar, `AAAA-MM-DDTHH:MM` |
| `ate` | último dia que vale postar, `AAAA-MM-DD`; vazio se não vence |
| `nota` | comentário do Davi |
| `ref`, `refPor`, `refNota` | referência, quem marcou e por quê |
| `numeros` | resultados depois de postar, `{rótulo: valor}` |
| `arquivo` | onde está o original para programar |
| `avisado` | o Claude já recebeu essa decisão |
| `ordem` | posição na fila |
| `formato` | formato do conteúdo, em texto livre, igual em todos do mesmo formato. Vazio, vale o padrão do tipo (`PADRAO`) |
| `resultado` | só se o Davi marcou à mão: `viral`, `bem`, `meio` ou `flop`. Vazio, vale a conta |
| `medidas` | leituras de cada rede: `{rede, em, horas, views, envios, curtidas, comentarios, salvos, seguidores, tempo, duracao, completo, naoSeguidores}`. `horas` é há quanto tempo saiu; `tempo` e `duracao` em segundos. Só acrescentar, nunca trocar as antigas |
| `licoes` | `{instagram, tiktok}`: por que deu certo ou flopou |
| `redes` | onde postar: lista com `instagram` e/ou `tiktok`. Sem o campo, episódio vale para as duas e o resto para o Instagram |

Coleção `metricas`, um documento por rede e dia, id `<rede>-AAAA-MM-DD`:

| Campo | O que é |
|---|---|
| `rede` | `instagram` ou `tiktok` |
| `dia` | `AAAA-MM-DD` |
| `seguidores` | total no fim do dia (número) |
| `views`, `alcance`, `interacoes` | soma daquele dia (número). Sem dado, deixe o campo de fora; não use zero |
| `desde` | `AAAA-MM-DD`, só quando o número soma vários dias (de `desde` até `dia`) |
| `total` | `{views, interacoes}`: soma de todos os posts da rede naquela leitura. O dia seguinte é a diferença |
| `lidoEm` | hora ISO da leitura |

Coleção `secretario`, um documento por mensagem:

| Campo | O que é |
|---|---|
| `de` | `davi`, `secretario` (resposta na página) ou `claude` (resposta do chat da Lila) |
| `texto`, `em` | mensagem e hora ISO |
| `pedido`, `avisado`, `feito` | se é um pedido, se o Claude já recebeu e se já fez |

## Programação padrão

Um conteúdo por dia, no horário de Recife: segunda 19h Reel, terça 19h post estilo X, quarta 20h Reel, quinta 18h episódio da série, sexta 20h Reel, sábado 20h post estilo X, domingo 20h carrossel. Fica na constante `GRADE` do `index.html`.

Aprovar sem escolher o dia deixa o conteúdo **sem data** (`data` vazia): ele espera na lista "Sem dia marcado" da Agenda e o Claude **não programa** até o Davi marcar. Se ele escolheu só o dia, vale o melhor horário livre daquele dia. A opção **Sugerido** é o próximo dia livre do formato; se `ate` vence antes, qualquer dia livre até o prazo.

Em **Quando postar**, ele escolhe o dia (hoje, próximo dia útil, fim de semana, sugerido ou no calendário) e vê os horários de pico livres. Livre é daqui a 3 horas ou mais e a 2 horas ou mais de outro conteúdo com data. Os horários ficam em `PICOS` e são os gerais do Brasil, não medidos na conta da Lila. Os feriados ficam em `FERIADO`.

Isso só marca a data no painel; quem programa no Instagram é o Claude, depois do aviso.

## Funil dos formatos

Tela **Resultados, Formatos**. O mapa liga cada formato ao resultado dos posts; o funil diz o próximo passo.

- Cada post, em cada rede, recebe o veredito da tela **Validação** (`julga()`), 48 horas depois de sair: chegou em gente, prendeu, foi enviado.
- **Viralizou**: 5x o normal e 5 mil views ou mais. **Foi bem**: passou em duas perguntas ou mais. **Na média**: em uma. **Flopou**: em nenhuma.
- O formato fica **Em teste** até ter 3 posts medidos. Depois: maioria boa, **Fazer mais**; maioria ruim, **Parar**; no meio, **Mudar e testar de novo**. Um viral já basta para **Fazer mais**.
- Todo conteúdo novo entra com `formato`. Referência de fora (`tipo: externo`) também, para servir de molde.

## Em ajuste

Tela **Em ajuste**: tudo com `status: ajustar`, com o vídeo e a `nota` do Davi, separado pelo campo `avisado` (falta avisar ou já recebeu). Ao subir a versão corrigida, voltar para `status: aprovar`.

## Programados e Postados

Abas de **Conteúdo**. **Programados**: `status: programado`, mais os aprovados com data que ainda faltam programar. **Postados**: `status: postado`, do mais novo para o mais antigo.

Davi tira o conteúdo dos aprovados com **Programei** ou **Postei**. Isso só muda o painel, não mexe nas redes. O que ele move para postado ganha `postadoEm` (hora ISO) e pode voltar. Antes de programar, confira o `status`: `postado` já saiu.

## Aprovados por estilo

Aba **Por estilo**: tudo que está `aprovado`, separado por `formato`, com vídeos e imagens em abas. Os que estão em `ajustar` também aparecem, no fim da fileira, com a etiqueta "Em ajuste" e o que foi pedido. Mostra só a versão aprovada (`versao`). O player segue sozinho para o próximo do mesmo estilo. O mesmo vídeo com ficha separada para cada rede (título com "(TikTok)" no fim) aparece uma vez só.

## Ciclo

1. Claude sobe a mídia como asset do artefato e cria o documento com `status: aprovar`.
2. Davi aprova, pede ajuste ou recusa, e toca em **Avisar o Claude**.
3. Claude programa os `aprovado` que têm `data` e muda para `programado`; produz as ideias aprovadas; refaz os `ajustar` e devolve para `aprovar`.
4. Depois de postar: `postado`, `link` e `numeros`. O que foi bem recebe `ref: true`.

Coleção `tendencias`, um documento por tendência (tela **Em alta**):

| Campo | O que é |
|---|---|
| `titulo`, `porque`, `ideia` | o que é, por que está em alta e como a Lila usa |
| `tipo` | `meme`, `audio`, `formato`, `tema` ou `data` |
| `redes`, `fase` | lista de redes; `subindo`, `auge` ou `caindo` |
| `numero` | número visto na fonte, em texto. Sem número, vazio. Nunca estimar |
| `link`, `linkNome` | fonte, obrigatória, com https |
| `validade`, `achadoEm` | até quando vale postar (`AAAA-MM-DD`) e hora ISO da busca |
| `estado` | `nova`, `salva`, `usada` ou `descartada` |
| `ideiaId` | documento criado em `itens` quando virou ideia (`tipo: ideia`, `status: aprovar`) |

O botão **Procurar** pesquisa na web pela página. O Claude também pode gravar aqui pelo chat.

## Conexão com o chat da Lila

O Claude lê e grava as quatro coleções pelas ferramentas de banco do artefato (MCP). O artefato precisa declarar `db` com regras para `itens`, `metricas`, `secretario` e `tendencias` (leitura `view`, escrita `admin`), `comments`, `assets` e `sample` com `webSearch: true` (busca de tendências).

1. Pedido novo: ler `secretario` com `pedido: true` e sem `feito`, fazer, responder com `de: claude` e marcar `feito: true`.
2. Números: ler os insights do Instagram e o TikTok Studio e gravar em `metricas`, `medidas` e `numeros`. O botão **Atualizar agora**, na Evolução, pede isso ao Claude. Nunca estimar.

## Vercel

O projeto `lila-painel` publica esta pasta. Quem decide o que aparece é a variável `PAINEL_SENHA`:

- **Sem senha criada**: só os dados de exemplo. O servidor não entrega nada real.
- **Com senha (6 letras ou mais; 12 é melhor)**: pede a senha e abre os dados reais. A sessão dura 30 dias, num cookie que a página não lê. Trocar a senha derruba todos os aparelhos.

A senha é criada pelo Davi no Vercel, nunca no código nem no chat.

| Arquivo | O que faz |
|---|---|
| `api/_porta.js` | confere a senha e a sessão |
| `api/entrar.js` | entrar e sair; cinco erros do mesmo lugar, ou 40 somando todos, param por 15 minutos em cada máquina do servidor |
| `api/dados.js` | lê tudo e grava um documento por vez em `painel.json`. Não existe apagar |
| `api/midia.js` | artes direto, vídeos por um endereço que vence em uma hora; só com a sessão |

`painel.json` é `{itens, metricas, tendencias, secretario}`, cada um `{id: documento}`, com os mesmos campos do artefato. Ele e os arquivos `midia/...` e `_blob/...` ficam num armazenamento **privado** do Vercel (Blob `lila-painel-privado`, em São Paulo), ligado ao projeto.

O plano grátis (1 GB guardado e 10 GB de tráfego por mês) é da conta inteira, dividido com outros projetos. Se passar, tudo trava por 30 dias. Por isso os vídeos vão em versão leve (720 de largura), as imagens ficam guardadas no aparelho e a ferramenta para em 600 MB. Os originais para postar continuam onde o campo `arquivo` diz.

### O Claude atualiza por aqui

`ferramentas/painel.mjs` usa o login do Vercel do computador do Davi. Nenhuma chave fica em arquivo.

```
node ferramentas/painel.mjs ler itens/ID              # ou só: ler, ler itens
node ferramentas/painel.mjs gravar mudancas.json      # [{"caminho":"itens/ID","dados":{...},"novo":true}]
node ferramentas/painel.mjs subir video.mp4 nome.mp4  # mostra o caminho para usar em "midias"
node ferramentas/painel.mjs trazer itens=a.txt        # traz o que mudou no artefato (saída do db_list com as_file)
node ferramentas/painel.mjs conferir                  # espaço usado e mídias que faltam
```

- `gravar` só troca os campos enviados e não apaga nada. Antes da primeira mudança do dia, guarda uma cópia em `copias/`.
- `trazer` compara com a última vez. Se os dois lados mudaram o mesmo campo, fica o do Vercel e o campo aparece em `conflitos`.
- O caminho é um só: do artefato para o Vercel. O que o Davi decide no Vercel não volta para o artefato, então leia as decisões dele com `ler`.

No artefato, **Avisar o Claude** manda o recado; no Vercel, copia o recado para colar no chat.
