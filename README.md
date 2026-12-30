# Nota da Torcida

App para a torcida do Vasco dar nota aos jogadores depois de cada partida e gerar um card para postar nas redes.

**Acesse:** https://nota-da-torcida.vercel.app

## Como funciona

1. O app busca o último jogo encerrado do Vasco, com placar e escalação.
2. O torcedor dá uma nota de 0 a 10 para cada titular, para quem entrou durante o jogo e para o técnico.
3. Depois escolhe o melhor e o pior em campo.
4. O app gera um card com as notas, a média do time e a escalação no campo, em formato para o X ou para o Story.
5. O torcedor salva a imagem, copia a legenda e publica.

Não há cadastro. As notas ficam salvas só no aparelho de cada pessoa.

## Tecnologias

**Interface** (`public/index.html`)
- HTML, CSS e JavaScript puros, sem framework, sem dependências e sem etapa de build
- Canvas 2D para desenhar o card e exportá-lo em PNG
- SVG para a camisa e a Cruz de Malta
- `localStorage` para guardar as notas no aparelho
- Clipboard API para copiar a legenda
- Fontes Saira e Saira Condensed, do Google Fonts
- Ícone do X, do Font Awesome 6

**Servidor** (`api/jogo.js`)
- Node.js 20 ou mais novo, em uma Vercel Function
- API pública da ESPN como fonte dos jogos, sem chave de acesso
- Cache de 1 minuto na CDN da Vercel, para uma consulta atender muitos torcedores

**Hospedagem**
- Vercel, com cabeçalhos de segurança definidos em `vercel.json`

## Estrutura

```
api/jogo.js         busca o último jogo na ESPN
public/index.html   o app completo
vercel.json         cabeçalhos de segurança
package.json        versão do Node.js
```

## Publicar

Com o Node.js instalado, rode dentro da pasta do projeto:

```bash
npx vercel --prod
```

Para testar, abra `/api/jogo` no endereço publicado: devem aparecer o placar e os jogadores.

## O que pode precisar de ajuste

| O quê | Onde |
|---|---|
| Técnico (a ESPN não informa) | `TECNICO`, em `api/jogo.js` |
| Nome de um jogador | `APELIDOS`, em `api/jogo.js`, pelo código do jogador na ESPN |
| Esquema tático desconhecido (o card usa um desenho simples) | `ESQUEMAS`, em `api/jogo.js` |
| Patrocinador do card | `sponsor`, dentro de `GAME`, em `public/index.html` (vazio remove a faixa) |
| Jogo mostrado se a ESPN falhar | `GAME`, em `public/index.html` |

## Aviso

A API da ESPN usada aqui não é oficial e pode mudar ou parar sem aviso. Confira os termos de uso antes de qualquer uso comercial.
