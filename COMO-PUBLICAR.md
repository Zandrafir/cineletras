# CineLetras: como publicar e atualizar

Plataforma de curtas-metragens das aulas de Língua Portuguesa. É um site simples (HTML, CSS e JavaScript, sem SVG e sem servidor), feito para ser hospedado de graça no **GitHub Pages**.

## O que tem na pasta

| Pasta / arquivo | Para que serve |
|---|---|
| `index.html` | A página do site (não precisa mexer) |
| `css/` e `js/` | Visual e funcionamento (não precisa mexer) |
| `dados/catalogo.js` | **A lista de curtas. É o único arquivo que você edita.** |
| `videos/` | Os arquivos de vídeo (`curta-01.mp4`, `curta-02.mp4`…) |
| `imagens/` | As capas (`capa-01.jpg`…) e o ícone do site |

## Publicar pela primeira vez (uns 15 minutos)

1. Crie uma conta gratuita em <https://github.com>.
2. Instale o **GitHub Desktop**: <https://desktop.github.com>. Ele é necessário porque o envio pelo navegador só aceita arquivos de até 25 MB, e alguns vídeos são maiores que isso.
3. No GitHub Desktop: **File › Add local repository**, escolha a pasta `plataforma-curtas` e clique em **create a repository** quando ele pedir.
4. Clique em **Publish repository**. **Desmarque** “Keep this code private” (no plano gratuito o GitHub Pages só funciona com repositório público) e confirme.
5. No site do GitHub, abra o repositório e vá em **Settings › Pages**.
   Em “Build and deployment”, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)** e clique em **Save**.
6. Espere 1 ou 2 minutos e atualize a página: o endereço do site aparece no topo, algo como
   `https://seu-usuario.github.io/plataforma-curtas/`.

## Adicionar um curta novo

1. Converta/copie o vídeo para `videos/curta-08.mp4` (o próximo número). Cada arquivo pode ter **no máximo 100 MB**.
   Se o vídeo for maior, envie para o YouTube como **Não listado** e cole o link no campo `video`.
2. Coloque uma imagem de capa em `imagens/capa-08.jpg` (de preferência horizontal, 1280×720).
   Sem capa, o site cria uma capa elegante com o título.
3. Abra `dados/catalogo.js` (pode ser no Bloco de Notas), copie o **MODELO EM BRANCO** do fim do arquivo, cole acima dele e preencha.
4. No GitHub Desktop: escreva um resumo (ex.: “Novo curta: O Alienista”), clique em **Commit to main** e depois em **Push origin**. Em 1 ou 2 minutos o site está atualizado.

Dica: para ver o resultado antes de publicar, basta dar dois cliques no `index.html`.

## Campos do catálogo

- `titulo`, `sinopse`: o que aparece na tela.
- `obra`: livro ou conto que inspirou (ex.: `"A causa secreta, de Machado de Assis"`).
- `video`: `"videos/curta-08.mp4"` ou um link do YouTube, Google Drive ou Vimeo.
- `capa`: caminho da imagem (opcional).
- `ano`, `duracao`, `turma`, `direcao`, `elenco`, `classificacao`: ficha técnica (todos opcionais).
- `categorias`: as fileiras em que o curta aparece. Pode inventar novas, elas surgem sozinhas.
- `destaque: true`: coloca o curta no banner grande do topo.
- Em `CONFIG` (topo do arquivo): nome da plataforma, nome da escola, ordem das fileiras e as “Escolhas da professora” (fileira com números grandes).

Se o site aparecer com a mensagem “O catálogo não carregou”, faltou uma vírgula, aspa ou chave na última edição do `catalogo.js`.

## Recursos do site

- Banner rotativo com prévia do vídeo (no computador), fileiras por categoria com setas, “Lançamentos” e “Escolhas da professora”.
- “Continuar assistindo”: o site lembra onde cada pessoa parou.
- Janela de detalhes com ficha técnica e curtas parecidos.
- Player próprio: play/pausa, voltar/avançar 10 s, barra de progresso arrastável, volume, velocidade, tela cheia e “a seguir” com contagem regressiva.
  Atalhos: espaço (play/pausa), ← → (10 s), ↑ ↓ (volume), M (mudo), F (tela cheia). No celular, toque duplo nas laterais avança/volta.
- Busca por título, obra, aluno ou categoria (atalho: tecla `/`).
- “Minha lista”, salva no navegador de cada pessoa.
- Botão para copiar o link direto de cada curta.
- Funciona no celular, tablet e computador.

## Limites do plano gratuito

GitHub Pages: site de até 1 GB e cerca de 100 GB de tráfego por mês. Para uma escola isso sobra. Se um dia faltar espaço, é só passar os vídeos novos para o YouTube (Não listado).

**Atenção:** o site fica público na internet. Antes de publicar, confirme com a professora e a escola que os alunos (e responsáveis) autorizaram o uso de imagem e dos nomes que aparecem nos créditos.
