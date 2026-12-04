type Speech = { speaker: string; title: string; text: string };
type Chapter = {
  arrival: Speech;
  keepsake: string;
  memory: Speech;
  theories: [string, string];
  responses: [string, string];
  discovery: Speech;
  enemy: string;
  actions: [string, string];
  answers: string[];
  transition: Speech;
};

export const chapters: Chapter[] = [
  {
    arrival: {
      speaker: "Sarga · bilheteiro",
      title: "Duas almas, uma tarifa",
      text: "Atrás do vidro, um senhor de quepe vinho trança uma meia minúscula. Um dos fios ficou preso no bigode. Quando vê o broche de vocês, larga uma agulha. “Sana ainda faz pão com sal demais?”",
    },
    keepsake: "Lenço de farinha",
    memory: {
      speaker: "Memória de Luz",
      title: "O nó torto",
      text: "Na vida anterior, Luz tinha dedos de pianista. Renasceu incapaz de fechar a mão sobre um botão. Foi Sana quem embrulhou seus dedos neste lenço e esperou a primeira faísca. Ainda tem farinha dentro do nó.",
    },
    theories: [
      "“São duas vidas anteriores e dois corpos atuais. Se ele cobrar quatro passagens, eu quero desconto pelas duas pessoas mortas.” Luz já está somando nos dedos.",
      "“A tarifa é por cabeça? Eu tenho duas infâncias na minha. Se a segunda pagar inteira, exijo um banco para ela sentar.” Nico espia o tamanho dos bancos.",
    ],
    responses: [
      "“Vocês têm duas bundas”, diz Sarga. “Cobro pelo desgaste do banco.” Nico fecha o caderno de contabilidade espiritual.",
      "“Claro”, diz Sarga. “Vendo duas meias para cada fantasma.” Ele levanta o tricô. Luz olha para os pés. Sarga abre um sorriso terrível.",
    ],
    discovery: {
      speaker: "Sarga",
      title: "Passagem de volta",
      text: "Sarga tira um bilhete de dentro da meia. Na letra de criança de Sana, lê-se “Pai, quando o rio baixar, vem me buscar”. “Demorei trinta anos para conseguir tricotar um bolso que esse bilhete aceitasse.” O portão dobra as suas pernas de latão e bloqueia a saída.",
    },
    enemy: "Fiscal de Latão",
    actions: [
      "A faísca de Luz salta de dobradiça em dobradiça.",
      "Nico acerta a junta com uma gota de água comprimida.",
    ],
    answers: [
      "O fiscal exige uma assinatura. Nico oferece os nomes das duas vidas e pergunta se deve assinar quatro vezes.",
      "Sarga carimba os tickets. O fiscal baixa um braço para ouvir melhor.",
      "“Podem passar. Se mais uma pessoa me explicar impostos, eu largo o serviço.”",
    ],
    transition: {
      speaker: "Sarga",
      title: "A plataforma de trás",
      text: "Sarga devolve a agulha à meia. “Quando virem o vigia, digam que o rio baixou.” No arquivo, uma prensa bate como um coração.",
    },
  },
  {
    arrival: {
      speaker: "Eto · arquivista",
      title: "A coruja que encadernava chuva",
      text: "Uma coruja azul de avental torce um livro sobre um balde. Uma pena encharcada cai da ponta de sua asa. “Toda noite chove dentro do mesmo relatório.” Uma gota sobe do chão até a manga de Nico. O feitiço reconhece nele o aprendiz de Sana.",
    },
    keepsake: "Carta dobrada",
    memory: {
      speaker: "Memória de Nico",
      title: "Receita para uma despedida",
      text: "Na Terra, Nico deixou uma mensagem da mãe sem resposta por seis anos. Aqui, aos oito, escreveu a Sana uma carta de despedida para uma viagem de duas horas. A carta acabou virando receita de biscoito. Sana guardou o envelope mesmo assim.",
    },
    theories: [
      "“Se o relatório molha todas as noites, a chuva já está registrada. A de hoje só pode ser uma segunda via. Quem autorizou a cópia?”",
      "“Se esse livro prevê chuva, a gente pode encapar com uma toalha e vender sol. Luz, pede um empréstimo antes que ele seque.”",
    ],
    responses: [
      "Eto mostra a lombada. “É o registro de um único dia. Faz trinta anos que alguém pede para ler o último parágrafo de novo.”",
      "Eto abre a gaveta. Há três empréstimos recusados e uma toalha. “O mofo comeu meus dividendos.” Depois mostra a data na lombada.",
    ],
    discovery: {
      speaker: "Eto",
      title: "Sete minutos emprestados",
      text: "O pai de Sana deu ao rio sete minutos da própria vida para esvaziar um trem na enchente. Pediu ao sino que só encerrasse o feitiço quando ouvisse a voz da filha. Na memória do papel, uma menina chega ao cais sete minutos tarde.",
    },
    enemy: "Prensa das Horas",
    actions: [
      "Luz quebra um dente da engrenagem com luz sólida.",
      "Uma palavra de água escorre da prensa e apaga um selo.",
    ],
    answers: [
      "Nico pede para ler a última linha. A prensa solta um pouco o papel.",
      "Luz soletra o nome da menina. A tinta começa a secar.",
      "A prensa cospe a folha. Pela primeira vez, a data no canto muda.",
    ],
    transition: {
      speaker: "Eto",
      title: "A página seguinte",
      text: "Entre as folhas secas aparece um mapa. Atrás do arquivo há uma porta que ninguém desenhou. Do outro lado, alguém ensaia o mesmo pedido de desculpas para um casaco vazio.",
    },
  },
  {
    arrival: {
      speaker: "Aren · vigia do sino",
      title: "A plataforma à beira do rio",
      text: "Sob a galhada de Aren, uma lamparina acesa ocupa o lugar do rosto. Ele abre o casaco azul e a chama ilumina um broche igual ao de vocês. “Minha menina tem sete anos. Pode estar na última escada.” Nico tira o chapéu. “Ela tem trinta e sete. E me obriga a usar isto mesmo no verão.” O apito do trem corta a resposta.",
    },
    keepsake: "Apito de barro",
    memory: {
      speaker: "Memória de Aren",
      title: "Uma nota só",
      text: "O apito tem as marcas de dentes de uma criança. Luz sopra. O homem responde, distraído, com a mesma nota. Ele manteve um som tão pequeno na memória por trinta anos.",
    },
    theories: [
      "“O regulamento diz que atrasos dão direito a jantar. Estamos falando de trinta anos. Qual é a capacidade estrutural do vagão-restaurante?” A luz do vigia estala como um riso.",
      "“Se passarmos trinta anos atrasados, precisam nos dar trinta festas de aniversário. Posso trocar as velas por uma conversa com o chefe da estação?”",
    ],
    responses: [
      "“Ela ainda tira as passas do pão?”, pergunta Aren. Os dois respondem juntos. “Uma por uma.” A mão dele treme em cima do freio.",
      "“O primeiro aniversário é por conta da casa.” Aren dobra um bilhete em forma de vela. “Eu fazia isso para ela.”",
    ],
    discovery: {
      speaker: "Aren",
      title: "A dívida do sino",
      text: "“Se eu abrir a mão, talvez ela não se lembre de mim.” O sino toma essa dúvida como ordem. As lanternas se voltam para a dupla. Luz entende o preço da magia. O trem parte quando alguém aceita perder aqueles sete minutos.",
    },
    enemy: "Vigia do Sino",
    actions: [
      "Luz racha o aro que prende Aren ao freio.",
      "Nico força água pelas fissuras da runa e o metal cede.",
    ],
    answers: [
      "“Sua filha abriu uma padaria”, diz Nico. A chama de Aren vacila. “Ela queima o fundo do pão?” “Até de propósito.”",
      "Luz descreve a cicatriz de Sana, feita ao tirar a primeira fornada. Aren finalmente olha para quem está na sua frente.",
      "Aren afrouxa os dedos. A próxima onda de sinos soa mais distante.",
    ],
    transition: {
      speaker: "Sana",
      title: "Amanhecer",
      text: "Do outro lado da plataforma, cheira a pão.",
    },
  },
];

export const opening =
  "Quando Luz e Nico morreram, esperavam respostas. Acordaram em berços de madeira, numa aldeia onde até acender o forno exigia saber uma palavra de magia. Sana os criou. Dezesseis anos depois, o trem que levou o pai dela surge no porão da padaria. A porta fica aberta por sete minutos.";

export function finale(peace: boolean, memories: number) {
  const pages: Speech[] = peace
    ? [
        {
          speaker: "Luz",
          title: "A voz no papel",
          text: "Luz encosta a passagem no sino. De dentro do papel sai uma voz de sete anos. “Pai, vem me buscar.” A tinta continua andando. Sua última linha, já com letra de adulta, diz: “Mudei de endereço. Tem um quarto em cima da padaria.”",
        },
        {
          speaker: "Aren",
          title: "Viagem de volta",
          text: "Aren larga o freio. Na cozinha, Sana reconhece o broche no casaco do pai. Trinta anos de frases disputam o caminho até a boca dela. “Lava as mãos”, consegue dizer. Ele lava. Os quatro comem de pé, porque só há três cadeiras.",
        },
      ]
    : [
        {
          speaker: "Nico",
          title: "O sino partido",
          text: "O bronze se parte. Os sete minutos guardados chegam de uma vez. Aren cai no banco. A geada cobre a sua galhada, e a chama do seu rosto diminui até caber numa xícara. “Conta a ela que tentei.” Nico segura o casaco. Na sua primeira vida teria aceitado o recado. Desta vez responde: “Escreve você.”",
        },
        {
          speaker: "Sana",
          title: "O primeiro trem",
          text: "O portal fecha. No bolso de Luz fica uma carta de três linhas, com duas palavras riscadas e um desenho de uma torta torta. Sana lê na cozinha. No dia seguinte, põe na vitrine uma torta tão feia quanto o desenho. A primeira fatia é por conta da casa.",
        },
      ];
  if (memories === 3)
    pages[1].text += peace
      ? " No bolso, Nico sopra o apito de barro. Sana e o pai respondem juntos."
      : " Sana encontra o apito entre as dobras da carta. Ainda sabe a nota de cor.";
  return pages;
}
