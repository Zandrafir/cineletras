/* =====================================================================
   CATÁLOGO DE CURTAS — este é o ÚNICO arquivo que você precisa editar.
   ---------------------------------------------------------------------
   COMO ADICIONAR UM CURTA NOVO
   1. Copie um bloco inteiro que começa com {  e termina com  },
   2. Cole logo abaixo do último curta da lista.
   3. Troque os textos entre aspas "assim".

   Dicas:
   - "video": o caminho do arquivo dentro da pasta "videos"
     (ex.: "videos/curta-08.mp4", cada arquivo com no máximo 100 MB)
     OU um link do YouTube (pode ser "Não listado"), do Google Drive
     ("Qualquer pessoa com o link") ou do Vimeo. O site descobre sozinho.
   - "obra": opcional. O livro/conto que inspirou o curta.
   - "capa": opcional. Se o vídeo for do YouTube, a capa sai sozinha.
     Para Drive/Vimeo, coloque o link de uma imagem ou o nome de um
     arquivo que você enviou para a pasta "imagens" (ex.: "imagens/meu-curta.jpg").
   - "destaque": true  coloca o curta no banner grande do topo.
   - "categorias": em quais fileiras o curta aparece. Pode criar novas!
   - Mantenha as aspas e as vírgulas. Se o site ficar em branco,
     provavelmente faltou uma vírgula ou uma aspa.
   ===================================================================== */

const CONFIG = {
  nomeDaPlataforma: "CineLetras",
  slogan: "Curtas-metragens produzidos nas aulas de Língua Portuguesa",
  professora: "",
  escola: "",
  // Ordem em que as fileiras aparecem na página inicial.
  // Categorias que não estiverem aqui aparecem depois, em ordem alfabética.
  ordemDasCategorias: ["Literatura em cena", "Suspense e mistério", "Crônicas do cotidiano", "Para refletir"],
  // Fileira especial com números grandes (opcional). Coloque os "id" dos curtas, em ordem.
  // Deixe [] para não mostrar essa fileira.
  escolhasDaProfessora: ["venha-ver-o-por-do-sol", "o-azarado", "a-causa-secreta"],
};

const CURTAS = [
  {
    id: "do-outro-lado-da-tela",
    titulo: "Do Outro Lado da Tela",
    sinopse:
      "Nos vídeos, Alice tem uma vida perfeita. Fora das câmeras, ela cansou de fingir. Com a ajuda das amigas, descobre que o mundo pode admirar a aparência, mas Deus conhece o coração.",
    video: "videos/curta-01.mp4",
    capa: "imagens/capa-01.jpg",
    ano: 2026,
    duracao: "2 min",
    classificacao: "Livre",
    categorias: ["Crônicas do cotidiano", "Para refletir"],
  },
  {
    id: "o-caderno",
    titulo: "O Caderno",
    sinopse:
      "Um caderno escondido no tronco de uma árvore guarda mais do que anotações. Entre o parque e a amizade, um segredo precisa vir à tona.",
    video: "videos/curta-02.mp4",
    capa: "imagens/capa-02.jpg",
    ano: 2026,
    duracao: "4 min",
    classificacao: "Livre",
    categorias: ["Crônicas do cotidiano"],
  },
  {
    id: "um-convite-para-o-por-do-sol",
    titulo: "Um Convite para o Pôr do Sol",
    sinopse:
      "Uma releitura em animação do conto de Lygia Fagundes Telles que se transforma em alerta: elas tinham planos para o amanhã. Um curta sobre a violência contra a mulher. Denuncie: Ligue 180.",
    obra: "Venha ver o pôr do sol, de Lygia Fagundes Telles",
    video: "videos/curta-03.mp4",
    capa: "imagens/capa-03.jpg",
    ano: 2026,
    duracao: "3 min",
    classificacao: "14 anos",
    categorias: ["Literatura em cena", "Para refletir"],
  },
  {
    id: "essencia",
    titulo: "Essência",
    sinopse:
      "Léo é o líder da turma. Ale, o influenciado, troca até de roupa diante do espelho para ser aceito, enquanto Luna, a amiga de infância, e Sofia tentam mostrar que ele já é suficiente do jeito que é.",
    obra: "O espelho, de Machado de Assis",
    video: "videos/curta-04.mp4",
    capa: "imagens/capa-04.jpg",
    ano: 2026,
    duracao: "2 min",
    elenco: "Victor, Luiz, Lohanny, Isadora, Ana",
    direcao: "Layla (gravação)",
    classificacao: "Livre",
    categorias: ["Literatura em cena", "Crônicas do cotidiano", "Para refletir"],
  },
  {
    id: "o-azarado",
    titulo: "O “Azarado”",
    sinopse:
      "Tudo dá errado para ele, e a culpa é sempre de alguém ou de alguma coisa. Quando tentamos fugir da responsabilidade pelos nossos atos, podemos destruir muito mais do que aquilo.",
    obra: "O gato preto, de Edgar Allan Poe",
    video: "videos/curta-05.mp4",
    capa: "imagens/capa-05.jpg",
    ano: 2026,
    duracao: "5 min",
    direcao: "Nicolas Gomes, Fabiano",
    elenco: "Gabriel Iran, Manuel Gustavo, Jeremy Joram, Arthur de Mello, Santiago José",
    classificacao: "10 anos",
    categorias: ["Literatura em cena", "Suspense e mistério"],
  },
  {
    id: "venha-ver-o-por-do-sol",
    titulo: "Venha Ver o Pôr do Sol",
    sinopse:
      "Ricardo convida Raquel para um último encontro. O que parecia uma despedida inocente revela o lado mais sombrio do ciúme. Adaptação moderna do conto clássico.",
    obra: "Venha ver o pôr do sol, de Lygia Fagundes Telles",
    video: "videos/curta-06.mp4",
    capa: "imagens/capa-06.jpg",
    ano: 2026,
    duracao: "6 min",
    direcao: "Gabrielle Vitória, Ana Júlia, Amanda, Maria Eduarda Fagundes",
    elenco: "Isabella (Ricardo), Lívia (Raquel), Gabrielly Duarte, Maria Eduarda Fagundes",
    classificacao: "14 anos",
    categorias: ["Literatura em cena", "Suspense e mistério"],
    destaque: true,
  },
  {
    id: "a-causa-secreta",
    titulo: "A Causa Secreta",
    sinopse:
      "Bilhetes, telefonemas e uma noite que esconde mais do que mostra. Uma leitura sombria e atual do conto de Machado de Assis.",
    obra: "A causa secreta, de Machado de Assis",
    video: "videos/curta-07.mp4",
    capa: "imagens/capa-07.jpg",
    ano: 2026,
    duracao: "5 min",
    direcao: "Cristina S., Tainá, Luiz M.",
    elenco: "Cristina S., Tainá, Luiz M. (produção e dublagem)",
    classificacao: "12 anos",
    categorias: ["Literatura em cena", "Suspense e mistério"],
  },

  /* ----------- MODELO EM BRANCO (copie, cole acima desta linha e preencha) -----------
  {
    id: "nome-curto-sem-espacos",
    titulo: "Título do curta",
    sinopse: "Resumo de uma ou duas frases.",
    obra: "Conto ou livro que inspirou (opcional)",
    video: "videos/curta-08.mp4",
    capa: "imagens/capa-08.jpg",
    ano: 2026,
    duracao: "5 min",
    turma: "9º ano A",
    direcao: "Nomes dos alunos",
    elenco: "Nomes dos alunos",
    classificacao: "Livre",
    categorias: ["Literatura em cena"],
    destaque: false,
  },
  ------------------------------------------------------------------------------------- */
];
