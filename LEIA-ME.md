# Nota da Torcida

- `public/index.html`: o app. Se a ESPN falhar, ele mostra o jogo salvo em `GAME`.
- `api/jogo.js`: busca na ESPN o último jogo encerrado do Vasco.

## Publicar na Vercel

1. Crie uma conta em vercel.com e instale o Node.js 20 ou mais novo.
2. Abra o terminal dentro desta pasta e rode `npx vercel --prod`.
3. Aceite as opções sugeridas. No fim aparece o endereço do site.
4. Teste abrindo `SEU-ENDERECO/api/jogo`: devem aparecer placar e jogadores.

## O que você pode precisar mudar

- **Técnico:** `TECNICO`, no começo de `api/jogo.js` (a ESPN não informa).
- **Nome de jogador:** `APELIDOS`, no mesmo arquivo. O número é o código no endereço do jogador na ESPN.
- **Patrocinador:** `sponsor`, dentro de `GAME`, em `public/index.html`. Vazio remove a faixa.

Depois de mudar, rode `npx vercel --prod` de novo.

A fonte da ESPN não é oficial: pode mudar ou parar sem aviso. Confira os termos de uso antes de vender patrocínio.
