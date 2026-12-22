# Painel da Lila

Fila de aprovação de conteúdo do @lila.armario. O Claude sobe, o Davi aprova, o Claude programa.

- `index.html` é a página inteira. Ela é publicada como artefato privado no projeto "Lila app" do Claude Code, não no GitHub Pages (o deploy deste repositório só copia o `index.html` da raiz e os PNGs).
- Este repositório é **público**: não coloque aqui vídeos, artes, legendas ou ideias que ainda não saíram. Eles ficam no banco e nos arquivos do artefato.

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
| `nota` | comentário do Davi |
| `ref`, `refPor`, `refNota` | referência, quem marcou e por quê |
| `numeros` | resultados depois de postar, `{rótulo: valor}` |
| `arquivo` | onde está o original para programar |
| `avisado` | o Claude já recebeu essa decisão |
| `ordem` | posição na fila |

## Ciclo

1. Claude sobe a mídia como asset do artefato e cria o documento com `status: aprovar`.
2. Davi aprova, pede ajuste ou recusa, e toca em **Avisar o Claude**.
3. Claude programa os `aprovado` e muda para `programado`; produz as ideias aprovadas; refaz os `ajustar` e devolve para `aprovar`.
4. Depois de postar: `postado`, `link` e `numeros`. O que foi bem recebe `ref: true`.
