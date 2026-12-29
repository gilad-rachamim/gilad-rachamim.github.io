/* גל 46, קבוצה a: מילים באנגלית, מחשבון מנדטים, זוגות אריחים. */
(function (root) {
  'use strict';

  /* ========== 1. אוצר מילים: מילה|תרגום|משפט ========== */
  var L1 = [
    'habilidade|a capacidade ou o poder de fazer algo|Ela tem a habilidade de aprender rapidamente.',
    'ausência|o fato de estar longe; falta|A ausência dele foi notada por todos.',
    'aceitar|receber ou concordar com algo|A comissão vai aceitar novas inscrições.',
    'acesso|o direito ou o caminho para alcançar ou usar algo|Os estudantes têm acesso livre à biblioteca.',
    'alcançar|atingir ou realizar|Você pode alcançar seu objetivo com prática constante.',
    'vantagem|algo que ajuda você; um ponto a favor|Morar perto do trabalho é uma grande vantagem.',
    'afetar|ter efeito sobre|A falta de sono pode afetar a memória.',
    'antigo|muito velho|Eles visitaram uma cidade antiga.',
    'anual|que acontece todo ano|O relatório anual foi publicado hoje.',
    'aparecer|entrar no campo de visão; parecer|Nuvens começaram a aparecer no céu.',
    'abordagem|uma forma de lidar com algo; aproximar-se|Precisamos de uma nova abordagem para este problema.',
    'área|uma região ou campo|Esta área é rica em água.',
    'argumentar|afirmar; discordar|Alguns especialistas argumentam que o plano é caro demais.',
    'tentativa|um esforço; tentar|A primeira tentativa dele de consertar o relógio falhou.',
    'evitar|manter-se longe de|Tente evitar erros descuidados.',
    'ciente|sabendo de algo|Você está ciente dos riscos?',
    'comportamento|a maneira como alguém age|O estudo analisa o comportamento das aves.',
    'crença|uma convicção ou opinião|É uma crença comum que a prática ajuda.',
    'benefício|uma vantagem; ajudar|O exercício tem um claro benefício para a saúde.',
    'breve|curto e direto|Ela deu uma resposta breve.',
    'causar|um motivo; fazer acontecer|Chuva forte pode causar enchentes.',
    'desafio|uma tarefa difícil|Aprender um idioma é um desafio.',
    'afirmação|uma declaração tida como verdadeira; afirmar|A afirmação ainda não foi comprovada.',
    'comum|generalizado; compartilhado|Este é um erro comum.',
    'comparar|buscar semelhanças e diferenças|Compare os dois gráficos com atenção.',
    'complexo|complicado|O cérebro é um órgão complexo.',
    'preocupação|inquietação; dizer respeito a|Há uma preocupação crescente com a poluição do ar.',
    'concluir|decidir por raciocínio; terminar|Podemos concluir que o método funciona.',
    'considerar|pensar sobre; julgar|Por favor, considere todas as opções.',
    'constante|fixo; contínuo|A máquina mantém uma temperatura constante.',
    'conter|ter dentro de si|A caixa pode conter cartas antigas.',
    'criar|fazer algo novo|A artista quer criar algo novo.',
    'cultura|os costumes e as artes de um grupo|A comida é uma parte importante da cultura.',
    'atual|presente; um fluxo|O preço atual é maior que o do ano passado.',
    'dano|prejuízo; danificar|A tempestade causou danos graves.',
    'declínio|uma queda; recusar|Houve um declínio nas vendas.',
    'definir|estabelecer o significado de|É difícil definir a felicidade.',
    'demanda|um pedido firme; o desejo de comprar|A demanda por água aumenta no verão.',
    'descrever|dizer como algo é|Você pode descrever o que viu?',
    'apesar de|mesmo com|Apesar do barulho, ele continuou lendo.',
    'desenvolver|crescer ou se formar|As crianças se desenvolvem em ritmos diferentes.',
    'descobrir|encontrar algo|Os pesquisadores esperam descobrir uma cura.',
    'doença|uma enfermidade|A doença se espalha pela água suja.',
    'esforço|trabalho árduo|O projeto exigiu um grande esforço.',
    'encorajar|dar apoio ou confiança|Bons professores encorajam as perguntas.',
    'ambiente|entorno; o mundo natural|O lixo plástico prejudica o meio ambiente.',
    'estabelecer|fundar ou montar|Eles planejam estabelecer uma nova escola.',
    'evidência|prova ou sinais de que algo é verdadeiro|Não há evidência para essa teoria.',
    'examinar|inspecionar ou verificar|O médico vai examinar o paciente.',
    'existir|ser; viver|Muitas espécies já não existem.',
    'expandir|tornar-se ou ficar maior|Metais se expandem quando aquecidos.',
    'explorar|percorrer ou investigar|A equipe vai explorar a caverna.',
    'característica|um traço ou qualidade|Uma característica importante do celular é a bateria.',
    'frequente|que acontece com frequência|Cortes de energia são frequentes nesta região.',
    'função|finalidade ou papel|A função do coração é bombear o sangue.',
    'ganhar|um lucro; obter|Você vai ganhar experiência neste trabalho.',
    'gerar|produzir|O vento pode gerar eletricidade.',
    'crescimento|um aumento de tamanho|A cidade teve um crescimento rápido.',
    'prejudicar|causar dano; machucar|Música alta pode prejudicar sua audição.',
    'identificar|reconhecer|Você consegue identificar a ideia principal?',
    'impacto|um efeito forte|A nova lei teve um forte impacto.',
    'melhorar|tornar-se ou deixar melhor|A leitura diária vai melhorar seu vocabulário.',
    'incluir|ter como parte|O preço não inclui a entrega.',
    'aumentar|subir; tornar maior|A população continua a aumentar.',
    'indicar|apontar ou mostrar|Nuvens escuras indicam chuva.',
    'indivíduo|uma pessoa única; pessoal|Cada indivíduo tem necessidades diferentes.',
    'influência|um efeito; afetar|Os pais têm grande influência sobre os filhos.',
    'envolver|incluir ou exigir|O trabalho vai envolver viagens.',
    'questão|um tema ou problema|A moradia é uma questão séria.',
    'falta|escassez|As plantas morreram por falta de água.',
    'principal|o mais importante; grande|O petróleo é uma importante fonte de energia.',
    'método|uma forma de fazer algo|Este método economiza tempo.',
    'pequeno|de pouca dimensão; menos importante|Fizemos uma pequena mudança no plano.',
    'observar|olhar com atenção ou notar|Os cientistas observam as estrelas à noite.',
    'obter|conseguir|Você precisa obter uma autorização primeiro.',
    'ocorrer|acontecer|Terremotos ocorrem sem aviso.',
    'origem|a fonte ou o início|A origem da palavra é desconhecida.',
    'período|um intervalo de tempo|Foi um período difícil para os agricultores.',
    'política|um conjunto de regras ou planos|A escola mudou sua política.',
    'prever|dizer o que vai acontecer|Ninguém consegue prever o futuro com exatidão.',
    'impedir|evitar que aconteça|Lavar as mãos ajuda a prevenir doenças.',
    'anterior|de antes|O proprietário anterior pintou a casa.',
    'processo|uma sequência de etapas|Aprender é um processo lento.',
    'produzir|fabricar; produtos agrícolas|Estas árvores produzem azeitonas.',
    'fornecer|suprir|O hotel vai fornecer toalhas.',
    'propósito|um objetivo ou meta|Qual é o propósito desta reunião?',
    'variedade|uma amplitude ou diversidade|A loja oferece uma grande variedade de livros.',
    'raro|não comum|Este pássaro é muito raro.',
    'recente|de não faz muito tempo|Uma pesquisa recente mostra uma mudança.',
    'reduzir|diminuir|Devemos reduzir o desperdício.',
    'região|uma área ou distrito|A região é famosa por seus vinhos.',
    'exigir|precisar ou demandar|Algumas plantas exigem pouca luz.',
    'pesquisa|estudo cuidadoso|A pesquisa médica salva vidas.',
    'recurso|uma reserva útil|A água é um recurso precioso.',
    'resposta|uma reação ou retorno|Recebemos uma resposta rápida.',
    'resultado|um desfecho|O resultado surpreendeu a equipe.',
    'revelar|descobrir ou mostrar|O teste pode revelar o problema.',
    'papel|uma parte ou função|O sono desempenha um papel importante na saúde.',
    'buscar|procurar ou pedir|Muitas pessoas buscam conselhos com amigos.',
    'significativo|importante ou grande|Houve uma melhora significativa.',
    'semelhante|parecido|As duas respostas são semelhantes.',
    'fonte|de onde algo vem|Verifique a fonte da informação.',
    'espécie|um tipo biológico de ser vivo|Esta espécie vive apenas na ilha.',
    'estrutura|a forma como algo é construído|A estrutura da ponte é forte.',
    'sugerir|propor ou insinuar|Os dados sugerem uma nova tendência.',
    'suprimento|um estoque ou quantidade fornecida|O abastecimento de água foi cortado.',
    'sobreviver|continuar vivo|Camelos podem sobreviver dias sem água.',
    'teoria|uma ideia que explica algo|A teoria explica muitos fatos.',
    'ameaça|um possível perigo|O fogo é uma ameaça para a floresta.',
    'tradição|um costume transmitido de geração em geração|Acender velas é uma antiga tradição.',
    'tendência|direção geral de uma mudança|Trabalhar de casa é uma tendência crescente.',
    'valor|preço ou importância|O quadro tem um valor alto.',
    'diversos|diferentes, variados|Experimentamos diversas soluções.'
  ];
  var L2 = [
    'abandonar|deixar para trás|Eles tiveram que abandonar o navio.',
    'abundante|em grande quantidade|Há peixes abundantes neste lago.',
    'preciso|exato, correto|Precisamos de medições precisas.',
    'reconhecer|admitir ou aceitar|Ele se recusou a reconhecer seu erro.',
    'adquirir|ganhar, obter|As crianças adquirem a linguagem naturalmente.',
    'adequado|suficiente, apropriado|O quarto tem luz adequada.',
    'adaptar|ajustar-se; ajustar com precisão|Leva tempo para se adaptar a um novo clima.',
    'defender|apoiar; defensor|Muitos médicos defendem caminhadas regulares.',
    'destinar|reservar|A prefeitura vai destinar verba para parques.',
    'alterar|mudar|Não altere o documento original.',
    'ambíguo|com dois ou mais sentidos|As instruções eram ambíguas.',
    'analisar|examinar em detalhes|Os alunos aprendem a analisar um texto.',
    'antecipar|prever com antecedência|Não esperávamos um atraso assim.',
    'aparente|visível, claro|O motivo logo ficou aparente.',
    'arbitrário|aleatório, sem motivo|A escolha pareceu totalmente arbitrária.',
    'avaliar|julgar o valor de|Os engenheiros vão avaliar os danos.',
    'presumir|supor|Não presuma que ele concorda.',
    'atribuir|creditar a; característica|Eles atribuem o sucesso ao trabalho duro.',
    'autêntico|genuíno, original|A carta é autêntica.',
    'barreira|um obstáculo|O idioma pode ser uma barreira.',
    'viés|preconceito, favoritismo|Um bom estudo tenta evitar o viés.',
    'capacidade|volume; habilidade|O salão tem capacidade para 300 pessoas.',
    'cessar|parar|A fábrica vai cessar a produção.',
    'coerente|lógico, consistente|O argumento dela era claro e coerente.',
    'coincidir|acontecer ao mesmo tempo|O feriado vai coincidir com a prova.',
    'desabar|cair; colapsar|O velho muro pode desabar.',
    'compensar|reparar uma perda|A empresa vai compensar os trabalhadores.',
    'abrangente|completo, minucioso|Este é um guia abrangente.',
    'compreender|incluir, consistir em|A coleção vai compreender cinquenta selos.',
    'ocultar|esconder|Ele tentou ocultar sua surpresa.',
    'limitar|restringir|Por favor, limite sua resposta a uma página.',
    'consentimento|acordo, permissão|O paciente deu consentimento por escrito.',
    'consequência|um resultado, um efeito|Toda escolha tem uma consequência.',
    'conservar|preservar, economizar|Apague as luzes para conservar energia.',
    'considerável|significativo, grande|O conserto levou um tempo considerável.',
    'constituir|formar, compor|As mulheres constituem metade da equipe.',
    'restrição|uma limitação|O tempo é a principal restrição.',
    'contemporâneo|moderno, da nossa época|O museu exibe arte contemporânea.',
    'contradizer|entrar em conflito com|As novas descobertas contradizem as antigas.',
    'contribuir|dar, acrescentar|Todos podem contribuir com uma ideia.',
    'controvérsia|discordância pública|A decisão causou uma controvérsia.',
    'convencional|habitual, comum|Eles usaram um método convencional.',
    'transmitir|comunicar, expressar|Palavras não conseguem transmitir meus agradecimentos.',
    'crucial|decisivo, essencial|Os primeiros minutos são cruciais.',
    'apodrecer|estragar; apodrecimento|O açúcar pode fazer os dentes apodrecerem.',
    'deduzir|inferir|Pelas pegadas, podemos deduzir o caminho que ele fez.',
    'deficiência|falta, deficiência|A deficiência de ferro causa cansaço.',
    'deliberado|intencional, planejado|Foi um ato deliberado.',
    'retratar|representar, desenhar|O mural vai retratar a vida na aldeia.',
    'derivar|obter, provir de|Muitas palavras derivam do latim.',
    'deteriorar-se|piorar|A visão dele começou a se deteriorar.',
    'dedicar|devotar|Eles dedicam uma hora por dia ao estudo.',
    'diminuir|reduzir, encolher|A dor vai diminuir aos poucos.',
    'discrepância|divergência|Há uma discrepância entre os dois relatórios.',
    'disputa|desacordo, briga|A disputa foi resolvida de forma pacífica.',
    'distinto|diferente, separado|Os dois dialetos são bem distintos.',
    'distorcer|deformar|Boatos costumam distorcer a verdade.',
    'diverso|variado|A ilha tem uma fauna diversa.',
    'dominar|controlar, predominar|Árvores altas dominam a paisagem.',
    'durável|de longa duração|O aço é um material durável.',
    'eliminar|remover, acabar com|O filtro vai eliminar a maioria dos germes.',
    'emergir|aparecer, surgir|Novos fatos podem emergir.',
    'enfatizar|destacar|O professor vai enfatizar os pontos principais.',
    'permitir|tornar possível|A rampa vai permitir o acesso de cadeirantes.',
    'encontrar|deparar-se com; encontro|Os viajantes podem encontrar problemas.',
    'realçar|melhorar, intensificar|As especiarias realçam o sabor.',
    'avaliar|medir, julgar|Vamos avaliar o programa em junho.',
    'evidente|claro, óbvio|A alegria dele era evidente.',
    'exceder|ultrapassar|Não exceda o limite de velocidade.',
    'excluir|descartar, deixar de fora|Não podemos excluir essa possibilidade.',
    'esgotar|cansar, consumir totalmente|As subidas longas esgotam os trilheiros.',
    'exibir|mostrar; item em exposição|Alguns pacientes exibem sintomas leves.',
    'explícito|claramente declarado|As regras são explícitas.',
    'explorar|tirar proveito de|Não explore seus funcionários.',
    'facilitar|tornar mais fácil|Os mapas facilitam as viagens.',
    'viável|possível de fazer|O plano é viável?',
    'flexível|adaptável, que se dobra|Ela tem horário de trabalho flexível.',
    'flutuar|subir e descer|Os preços variam ao longo do ano.',
    'fundamental|básico, essencial|A honestidade é um valor fundamental.',
    'perigo|risco|Fios soltos são um perigo.',
    'atrapalhar|atrasar, dificultar|A neblina pode atrapalhar as equipes de resgate.',
    'hipótese|explicação proposta|O experimento testa uma hipótese.',
    'idêntico|exatamente igual|Os gêmeos vestiam casacos idênticos.',
    'ilustrar|tornar claro por meio de exemplo|Este exemplo vai ilustrar o ponto.',
    'implementar|pôr em prática|A escola vai implementar o plano.',
    'insinuar|sugerir, dar a entender|As palavras dele insinuam que ele sabia.',
    'impor|aplicar, forçar|O conselho pode impor uma multa.',
    'incentivo|recompensa motivadora|Um bônus é um incentivo para trabalhar mais.',
    'incidência|taxa de ocorrência|A incidência da doença caiu.',
    'inevitável|impossível de evitar|A mudança é inevitável.',
    'inerente|intrínseco|O risco é inerente à agricultura.',
    'inibir|conter, retardar|O frio vai inibir o crescimento das plantas.',
    'inicial|primeiro|Minha reação inicial foi de dúvida.',
    'percepção|compreensão profunda|O livro oferece uma percepção profunda da vida em família.',
    'integrar|combinar, incluir|Procuramos integrar os novos alunos.',
    'intenso|forte, extremo|O calor era intenso.',
    'interpretar|explicar o sentido de|Como você interpreta este poema?',
    'intervir|interferir|Um vizinho precisou intervir.',
    'justificar|mostrar que está certo|Você consegue justificar a despesa?'
  ];
  var L3 = [
    'aberração|um desvio do habitual|A semana quente de janeiro foi uma aberração.',
    'agudo|grave|Há uma escassez aguda de enfermeiros.',
    'adverso|negativo, prejudicial|O medicamento não teve efeitos adversos.',
    'agregado|combinado; juntar em um total|A pontuação agregada decide o vencedor.',
    'aliviar|amenizar (dor ou dificuldade)|O repouso pode aliviar a dor.',
    'ambivalente|com sentimentos contraditórios|Ela se sentia ambivalente em relação à mudança.',
    'análogo|comparável, paralelo|O coração é análogo a uma bomba.',
    'anomalia|uma irregularidade|O sensor detectou uma anomalia.',
    'árduo|exaustivo|Foi uma jornada árdua.',
    'articulado|bem expressado; expressar|Ele é um orador articulado.',
    'averiguar|descobrir, certificar-se|Precisamos averiguar os fatos.',
    'perspicaz|esperto, arguto|Ela é uma observadora perspicaz.',
    'aumentar|elevar, acrescentar|Ele arranjou um segundo emprego para aumentar sua renda.',
    'austero|simples, severo|O quarto era pequeno e austero.',
    'benevolente|generoso, bondoso|Um doador benevolente pagou os livros.',
    'franco|honesto, sincero|Obrigado pela sua opinião franca.',
    'contornar|driblar, evitar|Eles tentaram contornar as regras.',
    'começar|iniciar|A cerimônia vai começar ao meio-dia.',
    'complacente|autossatisfeito|O sucesso deixou a equipe complacente.',
    'conciso|breve e claro|Escreva um resumo conciso.',
    'concordar|estar de acordo|A maioria dos juízes concorda com essa visão.',
    'tolerar|fazer vista grossa, permitir|Não podemos tolerar a crueldade.',
    'propício|favorável, útil|Um quarto silencioso é propício ao estudo.',
    'conjectura|um palpite|A data é apenas uma conjectura.',
    'evidente|facilmente notado|A placa deve ser bem visível.',
    'polêmico|controverso|Os impostos são um assunto polêmico.',
    'corroborar|confirmar|Uma segunda testemunha pode corroborar a história.',
    'reduzir|cortar|A companhia aérea teve de reduzir os voos.',
    'desanimador|intimidante|A tarefa parecia desanimadora no início.',
    'deferência|respeito, consideração|Eles se levantaram em deferência aos anciãos.',
    'delinear|descrever os contornos de|O relatório vai delinear o problema.',
    'prejudicial|nocivo|Fumar é prejudicial à saúde.',
    'dicotomia|divisão em dois opostos|Ele rejeita a dicotomia entre trabalho e fé.',
    'diligente|trabalhador, aplicado|Um aluno diligente revisa a matéria todos os dias.',
    'discernir|distinguir, perceber|Era difícil discernir o caminho.',
    'disparidade|diferença, desigualdade|Há uma disparidade na renda.',
    'disseminar|espalhar (informação)|Os jornais disseminam informações.',
    'adormecido|inativo, latente|O vulcão ficou adormecido por séculos.',
    'duvidoso|incerto, questionável|A oferta parecia duvidosa.',
    'eclético|formado por fontes variadas|Ele tem um gosto musical eclético.',
    'eficácia|efetividade|A eficácia da vacina foi testada.',
    'provocar|suscitar uma resposta|A pergunta pode provocar uma reação forte.',
    'eloquente|fluente e expressivo|Seu discurso eloquente emocionou a plateia.',
    'esquivo|difícil de alcançar ou conquistar|O sucesso se mostrou esquivo.',
    'empírico|baseado na observação|A afirmação precisa de apoio empírico.',
    'empreendimento|esforço, ambição|Viajar ao espaço é um empreendimento ousado.',
    'gerar|dar origem a, provocar|A gentileza pode gerar confiança.',
    'enigma|um mistério|O mapa antigo continua sendo um enigma.',
    'efêmero|de curta duração|A fama costuma ser efêmera.',
    'ambíguo|pouco claro, aberto a interpretações|Os resultados foram ambíguos.',
    'errôneo|equivocado|Essa é uma suposição errônea.',
    'agravar|piorar|O calor vai agravar a seca.',
    'exemplificar|servir de exemplo de|Essas casas exemplificam o estilo local.',
    'inocentar|livrar da culpa|Novas provas podem inocentá-lo.',
    'agilizar|acelerar|Um telefonema pode agilizar o pedido.',
    'falácia|erro de raciocínio|É uma falácia achar que mais sempre é melhor.',
    'meticuloso|exigente, detalhista|Ele é meticuloso com a limpeza.',
    'fraco|débil|O paciente falava com uma voz fraca.',
    'frugal|econômico, poupador|Uma família frugal desperdiça pouco.',
    'fútil|inútil|Discutir com ele era inútil.',
    'gregário|sociável|Os golfinhos são animais gregários.',
    'dificultar|atrasar, obstruir|Malas pesadas dificultam o movimento.',
    'aleatório|ao acaso, desorganizado|Os livros estavam empilhados de forma aleatória.',
    'atentar para|prestar atenção a, obedecer|Por favor, atente para o aviso.',
    'hierarquia|organização por níveis|Todo exército tem uma hierarquia clara.',
    'imutável|que não muda|As leis da natureza parecem imutáveis.',
    'imparcial|sem preconceito|Um juiz deve ser imparcial.',
    'impedir|atrasar, bloquear|A neve pode impedir o trânsito.',
    'inverossímil|improvável, difícil de acreditar|A desculpa dele era inverossímil.',
    'incessante|que não para|O barulho incessante nos manteve acordados.',
    'nativo|autóctone, local|A planta é nativa do deserto.',
    'indispensável|impossível de dispensar|Um bom dicionário é indispensável.',
    'engenhoso|brilhante, inteligente|É uma solução engenhosa.',
    'inato|de nascença|Os bebês têm uma capacidade inata de aprender.',
    'inofensivo|sem perigo|O comentário parecia inofensivo.',
    'intrincado|complexo, com detalhes finos|O tapete tem um desenho intrincado.',
    'lúcido|claro, fácil de acompanhar|Ele deu uma explicação lúcida.',
    'lucrativo|rentável|Eles encontraram um mercado lucrativo.',
    'meticuloso|muito cuidadoso com os detalhes|O escriba fez um trabalho meticuloso.',
    'mitigate|aliviar, suavizar|As árvores aliviam o calor do verão.',
    'mundane|rotineiro, do dia a dia|Até as tarefas rotineiras exigem cuidado.',
    'negligible|insignificante, pequeno demais para importar|A diferença é insignificante.',
    'notorious|famoso por algo ruim|A estrada é famosa pelos acidentes.',
    'nuance|nuance, matiz sutil de sentido|Um tradutor precisa captar cada nuance.',
    'obsolete|obsoleto, fora de uso|A máquina de fax está quase obsoleta.',
    'ominous|de mau agouro, que anuncia algo ruim|Ouvimos um estalo de mau agouro.',
    'onerous|oneroso, pesado|As novas funções eram onerosas.',
    'ostensibly|aparentemente, supostamente|Ele veio aparentemente para ajudar.',
    'paramount|de máxima importância|A segurança é de importância primordial.',
    'paucity|escassez, falta|A escassez de dados limita o estudo.',
    'pervasive|presente em toda parte, que se espalha|As telas têm um efeito penetrante em nossas vidas.',
    'plausible|plausível, verossímil|Essa é uma explicação plausível.',
    'pragmatic|pragmático, prático|Precisamos de uma solução prática.',
    'precário|instável, inseguro|A escada estava em uma posição precária.',
    'preclude|impedir de antemão|A lesão pode impedi-lo de jogar.',
    'predominant|predominante, principal|O verde é a cor predominante.',
    'prolific|muito produtivo|Ele era um escritor prolífico.',
    'prudent|prudente, sensato|É prudente guardar algum dinheiro.',
    'reconcile|conciliar, tornar compatível|É difícil conciliar os dois relatos.',
    'redundant|redundante, desnecessário|A segunda frase é redundante.',
    'refute|refutar, provar o contrário|Ela usou fatos para refutar a acusação.',
    'relinquish|abrir mão de, renunciar a|O rei teve de abrir mão do poder.',
    'resilient|resiliente, que se recupera|As crianças costumam ser resilientes.',
    'reticent|reservado, que fala pouco|Ele é reservado sobre o próprio passado.',
    'scrutinize|examinar com atenção|Os auditores examinam as contas com atenção.',
    'spurious|falso, espúrio|A ligação entre os dois fatos é espúria.',
    'substantiate|comprovar com evidências|Você consegue comprovar a acusação?',
    'superfluous|supérfluo, desnecessário|Corte todas as palavras supérfluas.',
    'tangible|concreto, real|Queremos resultados concretos.',
    'tenacious|tenaz, persistente|Um escalador tenaz não desiste.',
    'tentative|provisório, hesitante|Fizemos um plano provisório.',
    'ubiquitous|onipresente, encontrado em toda parte|Celulares são onipresentes.',
    'unprecedented|sem precedentes, nunca visto antes|A enchente foi sem precedentes.',
    'viable|viável, sustentável|A energia solar é uma opção viável.',
    'volatile|volátil, instável, muda rapidamente|O mercado é volátil.',
    'wane|diminuir, enfraquecer|O interesse começou a diminuir.',
    'zealous|zeloso, entusiasmado, dedicado|Ele é um voluntário dedicado.'
  ];
  var WORDS = [];
  [L1, L2, L3].forEach(function (list, i) {
    list.forEach(function (s) { var p = s.split('|'); WORDS.push({ w: p[0], he: p[1], ex: p[2], lv: i + 1 }); });
  });

  function shuffle(a, rnd) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((rnd || Math.random)() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function quizOptions(word, pool, rnd) {
    var others = shuffle(pool.filter(function (x) { return x.he !== word.he; }), rnd).slice(0, 3).map(function (x) { return x.he; });
    return shuffle(others.concat(word.he), rnd);
  }

  /* ========== 2. מנדטים: סעיפים 81 ו-82 לחוק הבחירות לכנסת ========== */
  var SEATS = 120, PCT = 3.25;
  /* חלוקת total מנדטים בין units ([{v}]) לפי המודד ואז מודדי רשימה. cap = כלל מחצית המנדטים (81(ד)(4)) */
  function divide(units, total, cap) {
    var sum = units.reduce(function (s, u) { return s + u.v; }, 0), measure = Math.floor(sum / total), tie = false;
    if (measure < 1) return null;
    var seats = units.map(function (u) { return Math.floor(u.v / measure); });
    var given = seats.reduce(function (s, n) { return s + n; }, 0), rounds = [];
    if (given > total) return null;
    var base = seats.slice();
    while (given < total) {
      var best = -1;
      for (var i = 0; i < units.length; i++) {
        if (cap && units[i].v * 2 <= sum && seats[i] >= total / 2) continue;
        if (best < 0) { best = i; continue; }
        var d = units[i].v * (seats[best] + 1) - units[best].v * (seats[i] + 1);
        if (d > 0 || (d === 0 && units[i].v > units[best].v)) best = i;
        if (d === 0) tie = true;
      }
      if (best < 0) return null;
      rounds.push({ i: best, value: Math.floor(units[best].v / (seats[best] + 1)) });
      seats[best]++; given++;
    }
    return { measure: measure, sum: sum, base: base, seats: seats, rounds: rounds, tie: tie };
  }

  /* lists: [{name, v, pair}] ; other: קולות כשרים נוספים של רשימות שלא פורטו */
  function mandates(lists, other) {
    var items = lists.filter(function (l) { return l.v > 0; }).map(function (l, i) {
      return { name: l.name || 'Lista ' + (i + 1), v: Math.floor(l.v), pair: l.pair || '', seats: 0, base: 0 };
    });
    var valid = items.reduce(function (s, l) { return s + l.v; }, Math.floor(other || 0));
    if (!items.length) return { error: 'Informe votos para pelo menos uma lista.' };
    items.forEach(function (l) { l.passed = l.v * 10000 >= valid * PCT * 100; });
    var groups = {}, notes = [];
    items.forEach(function (l) { if (l.pair) (groups[l.pair] = groups[l.pair] || []).push(l); });
    var units = [], done = {};
    for (var k in groups) {
      if (groups[k].length > 2) return { error: 'Um acordo de sobras de votos inclui apenas duas listas. Verifique a marca ' + k + '.' };
      if (groups[k].length === 1) notes.push('A marca ' + k + ' está atribuída a apenas uma lista, por isso não tem efeito.');
      else if (!(groups[k][0].passed && groups[k][1].passed)) notes.push('O acordo ' + k + ' não é válido: pelo menos uma lista nele não atingiu a cláusula de barreira.');
    }
    items.forEach(function (l) {
      if (!l.passed) return;
      var g = l.pair && groups[l.pair];
      if (g && g.length === 2 && g[0].passed && g[1].passed) {
        if (done[l.pair]) return;
        done[l.pair] = true;
        units.push({ v: g[0].v + g[1].v, members: g, name: g[0].name + ' + ' + g[1].name });
      } else units.push({ v: l.v, members: [l], name: l.name });
    });
    if (!units.length) return { error: 'Nenhuma lista atingiu a cláusula de barreira.' };
    var passedSum = units.reduce(function (s, u) { return s + u.v; }, 0), measure = Math.floor(passedSum / SEATS);
    var bad = { error: 'Os números são pequenos demais ou não servem para o cálculo. Informe a quantidade de votos, não percentuais.' };
    if (measure < 1) return bad;
    /* שלב א: מנדטים לפי המודד לכל רשימה; שלב ב: העודפים, כשזוג קשור נחשב רשימה אחת */
    units.forEach(function (u) {
      u.members.forEach(function (m) { m.base = Math.floor(m.v / measure); });
      u.seats = u.members.reduce(function (s, m) { return s + m.base; }, 0);
    });
    var given = units.reduce(function (s, u) { return s + u.seats; }, 0), rounds = [], tie = false;
    if (given > SEATS) return bad;
    while (given < SEATS) {
      var best = null;
      units.forEach(function (u) {
        if (u.v * 2 <= passedSum && u.seats >= SEATS / 2) return;
        if (!best) { best = u; return; }
        var d = u.v * (best.seats + 1) - best.v * (u.seats + 1);
        if (d > 0 || (d === 0 && u.v > best.v)) best = u;
        if (d === 0) tie = true;
      });
      if (!best) return bad;
      rounds.push({ name: best.name, value: Math.floor(best.v / (best.seats + 1)) });
      best.seats++; given++;
    }
    for (var n = 0; n < units.length; n++) {
      var u = units[n];
      if (u.members.length === 1) u.members[0].seats = u.seats;
      else {
        var inner = u.seats ? divide(u.members, u.seats, false) : null;
        if (!inner) return bad;
        u.members.forEach(function (m, j) { m.seats = inner.seats[j]; });
        tie = tie || inner.tie;
      }
    }
    return { valid: valid, passedSum: passedSum, measure: measure, threshold: Math.ceil(valid * PCT / 100), perSeat: Math.round(valid / SEATS),
      lists: items, units: units, rounds: rounds, notes: notes, tie: tie };
  }

  /* תוצאות הבחירות לכנסת ה-26, 27.10.2026. מקור: ועדת הבחירות המרכזית */
  var K26 = [
    { name: 'Machal – Likud', v: 1167591, pair: 'A' }, { name: 'Derech – Yashar!', v: 913629, pair: 'Bet' }, { name: 'Rak – Together', v: 532018, pair: 'Gimel' },
    { name: 'Vadam – Joint List', v: 500755, pair: 'Dalet' }, { name: 'Emet – The Democrats', v: 366278, pair: 'Bet' }, { name: 'Am – Ra\'am', v: 337720, pair: 'Dalet' },
    { name: 'Lamed – Yisrael Beiteinu', v: 337450, pair: 'Gimel' }, { name: 'Bet – Otzma Yehudit', v: 326793, pair: '' }, { name: 'Gimel – United Torah Judaism', v: 312632, pair: 'H' },
    { name: 'Shas – Shas', v: 299533, pair: 'H' }, { name: 'Tet – Religious Zionism', v: 290549, pair: 'A' }, { name: 'Dai – The Reservists', v: 155199, pair: '' },
    { name: 'Kaf final – Amcha Yisrael', v: 95764, pair: '' }
  ];
  var K26_OTHER = 55515;
  var DEMO = [
    { name: 'Partido A', v: 1400000, pair: 'A' }, { name: 'Partido B', v: 1100000, pair: '' }, { name: 'Partido C', v: 700000, pair: 'A' },
    { name: 'Partido D', v: 500000, pair: '' }, { name: 'Partido E', v: 120000, pair: '' }
  ];

  /* ========== 3. זוגות אריחים ========== */
  /* קואורדינטות בחצאי אריח: אריח תופס 2x2 */
  function block(out, x, y, z, cols, rows, skip) {
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) if (!skip || !skip(c, r)) out.push({ x: x + 2 * c, y: y + 2 * r, z: z });
  }
  var LAYOUTS = {
    steps: { name: 'Degraus (fácil)', build: function () { var o = []; block(o, 0, 0, 0, 6, 6); block(o, 2, 4, 1, 4, 2); block(o, 4, 4, 2, 2, 2); return o; } },
    pyramid: { name: 'Pirâmide', build: function () {
      var o = []; block(o, 0, 0, 0, 8, 8, function (c, r) { return (c === 0 || c === 7) && (r === 0 || r === 7); });
      block(o, 2, 4, 1, 6, 4); block(o, 4, 6, 2, 4, 2); return o; } },
    window: { name: 'janela', build: function () {
      var o = []; block(o, 0, 0, 0, 8, 9, function (c, r) { return c > 1 && c < 6 && r > 2 && r < 6; });
      block(o, 2, 2, 1, 6, 7, function (c, r) { return c > 0 && c < 5 && r > 0 && r < 6; }); return o; } }
  };
  var FACES = 36;
  /* אריח חופשי: אין אריח מעליו, ולפחות אחד הצדדים (ימין או שמאל) פנוי */
  function isFree(pos, alive, i) {
    var t = pos[i], left = false, right = false;
    for (var j = 0; j < pos.length; j++) {
      if (j === i || !alive[j]) continue;
      var o = pos[j], dx = o.x - t.x, dy = o.y - t.y;
      if (o.z === t.z + 1 && Math.abs(dx) < 2 && Math.abs(dy) < 2) return false;
      if (o.z === t.z && Math.abs(dy) < 2) { if (dx === -2) left = true; if (dx === 2) right = true; }
    }
    return !(left && right);
  }
  /* בונים את הלוח מהסוף להתחלה: מוציאים זוגות חופשיים מהצורה ונותנים לכל זוג ציור זהה,
     כך שסדר ההוצאה הוא בעצמו פתרון. */
  function deal(pos, live, pairFaces, rnd) {
    rnd = rnd || Math.random;
    for (var attempt = 0; attempt < 400; attempt++) {
      var alive = live.slice(), faces = [], order = [], bag = shuffle(pairFaces.slice(), rnd), ok = true;
      for (var k = 0; k < bag.length; k++) {
        var free = [];
        for (var i = 0; i < pos.length; i++) if (alive[i] && isFree(pos, alive, i)) free.push(i);
        if (free.length < 2) { ok = false; break; }
        /* עדיפות לאריחים גבוהים, כדי שלא יישאר מגדל שאי אפשר לפרק */
        free.sort(function (a, b) { return pos[b].z - pos[a].z || rnd() - 0.5; });
        var first = rnd() < 0.6 ? free.shift() : free.splice(Math.floor(rnd() * free.length), 1)[0];
        var second = free[Math.floor(rnd() * free.length)];
        faces[first] = faces[second] = bag[k];
        alive[first] = alive[second] = false;
        order.push([first, second]);
      }
      if (ok) return { faces: faces, order: order };
    }
    return null;
  }
  function newGame(key, rnd) {
    var pos = LAYOUTS[key].build(), live = pos.map(function () { return true; }), bag = [];
    for (var i = 0; i < pos.length / 2; i++) bag.push(i % FACES);
    var d = deal(pos, live, bag, rnd);
    return d && { pos: pos, alive: live, faces: d.faces, order: d.order };
  }
  function reshuffle(g, rnd) {
    var count = {}, bag = [];
    g.faces.forEach(function (f, i) { if (g.alive[i]) count[f] = (count[f] || 0) + 1; });
    for (var f in count) for (var n = 0; n < count[f] / 2; n++) bag.push(+f);
    var d = deal(g.pos, g.alive, bag, rnd);
    if (!d) return false;
    g.faces = g.faces.map(function (old, i) { return g.alive[i] ? d.faces[i] : old; });
    g.order = d.order;
    return true;
  }
  function findPair(g) {
    var seen = {};
    for (var i = 0; i < g.pos.length; i++) {
      if (!g.alive[i] || !isFree(g.pos, g.alive, i)) continue;
      if (seen[g.faces[i]] !== undefined) return [seen[g.faces[i]], i];
      seen[g.faces[i]] = i;
    }
    return null;
  }

  var api = { WORDS: WORDS, quizOptions: quizOptions, mandates: mandates, divide: divide, K26: K26, K26_OTHER: K26_OTHER, DEMO: DEMO,
    LAYOUTS: LAYOUTS, isFree: isFree, newGame: newGame, reshuffle: reshuffle, findPair: findPair };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;

  /* ========== ממשק ========== */
  var doc = root.document;
  function $(el, attr) { return el.querySelector('[data-g46-' + attr + ']'); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(n) { return n.toLocaleString('en-US'); }
  function copy(text, btn) {
    var ok = function () { var t = btn.textContent; btn.textContent = 'Copiado'; setTimeout(function () { btn.textContent = t; }, 1500); };
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(ok, function () {});
  }
  function load(key) { try { return JSON.parse(root.localStorage.getItem(key)) || {}; } catch (e) { return {}; } }
  function save(key, v) { try { root.localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* אין אחסון */ } }

  /* ----- מילים ----- */
  function psy(box) {
    var KEY = 'gal46-psy', st = load(KEY), known = st.k || {}, missed = st.m || {};
    var level = $(box, 'level'), mode = $(box, 'mode'), stage = $(box, 'stage'), bar = $(box, 'progress');
    var queue = [], cur = null, shown = false;
    if (st.lv) level.value = st.lv;
    if (st.md) mode.value = st.md;
    function pool() { return WORDS.filter(function (x) { return level.value === '0' || String(x.lv) === level.value || (level.value === 'm' && missed[x.w]); }); }
    function persist() { save(KEY, { k: known, m: missed, lv: level.value, md: mode.value }); }
    function progress() {
      var p = pool(), n = p.filter(function (x) { return known[x.w]; }).length;
      bar.textContent = 'Conhecidas ' + n + ' de ' + p.length + ' · Para revisar: ' + Object.keys(missed).length;
    }
    function next() {
      if (!queue.length) queue = shuffle(pool().filter(function (x) { return !known[x.w]; }));
      cur = queue.shift() || null;
      shown = false;
      draw();
    }
    function draw(picked, options) {
      progress();
      if (!cur) {
        stage.innerHTML = '<p class="g46-out">' + (pool().length ? 'Você terminou todas as palavras deste nível. Escolha outro nível ou reinicie.' : 'Não há palavras para revisar agora.') + '</p>';
        return;
      }
      var h = '<p class="psy-word" dir="ltr" lang="en">' + cur.w + '</p>';
      if (mode.value === 'quiz') {
        var opts = options || quizOptions(cur, WORDS.filter(function (x) { return x.lv === cur.lv; }));
        h += '<div class="psy-opts">' + opts.map(function (o) {
          var cls = picked === undefined ? '' : o === cur.he ? ' psy-ok' : o === picked ? ' psy-no' : '';
          return '<button type="button" class="g46-b' + cls + '" data-g46-opt="' + esc(o) + '"' + (picked === undefined ? '' : ' disabled') + '>' + esc(o) + '</button>';
        }).join('') + '</div>';
        if (picked !== undefined) h += '<p class="g46-note">' + (picked === cur.he ? 'Correto!' : 'Não exatamente.') + '</p><p class="psy-ex" dir="ltr" lang="en">' + esc(cur.ex) + '</p>' +
          '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-next>Próxima palavra</button></div>';
        stage.innerHTML = h;
        stage._opts = opts;
      } else {
        if (shown) h += '<p class="psy-he">' + esc(cur.he) + '</p><p class="psy-ex" dir="ltr" lang="en">' + esc(cur.ex) + '</p>' +
          '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-yes>Eu sabia</button><button type="button" class="g46-b" data-g46-no>Ainda não</button></div>';
        else h += '<div class="g46-btns"><button type="button" class="g46-b g46-main" data-g46-show>Mostrar significado e frase</button></div>';
        stage.innerHTML = h;
      }
    }
    function mark(ok) {
      if (ok) { known[cur.w] = 1; delete missed[cur.w]; }
      else { missed[cur.w] = 1; delete known[cur.w]; queue.splice(Math.min(5, queue.length), 0, cur); }
      persist();
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-show')) { shown = true; draw(); }
      else if (b.hasAttribute('data-g46-yes')) { mark(true); next(); }
      else if (b.hasAttribute('data-g46-no')) { mark(false); next(); }
      else if (b.hasAttribute('data-g46-next')) next();
      else if (b.hasAttribute('data-g46-opt')) { var v = b.getAttribute('data-g46-opt'); mark(v === cur.he); draw(v, stage._opts); }
      else if (b.hasAttribute('data-g46-reset')) {
        if (!root.confirm('Redefinir seu progresso nesta página?')) return;
        known = {}; missed = {}; queue = []; persist(); next();
      }
    });
    function change() { queue = []; persist(); next(); }
    level.addEventListener('change', change);
    mode.addEventListener('change', change);
    next();
    if (mode.value === 'cards' && cur) { shown = true; draw(); }
  }

  /* ----- מנדטים ----- */
  function mandat(box) {
    var rows = $(box, 'rows'), other = $(box, 'other'), out = $(box, 'out'), table = $(box, 'result'), info = $(box, 'info'), last = '';
    var PAIRS = ['', 'A', 'Bet', 'Gimel', 'Dalet', 'H', 'e o', 'Zayin'];
    function row(l) {
      var d = doc.createElement('div');
      d.className = 'md-row';
      d.innerHTML = '<input type="text" class="g46-in" aria-label="Nome da lista" value="' + esc(l.name) + '">' +
        '<input type="number" class="g46-in" inputmode="numeric" min="0" aria-label="Votos válidos" value="' + (l.v || '') + '">' +
        '<select class="g46-in" aria-label="Acordo de sobras de votos">' + PAIRS.map(function (p) {
          return '<option value="' + p + '"' + (p === l.pair ? ' selected' : '') + '>' + (p || '—') + '</option>';
        }).join('') + '</select>';
      rows.appendChild(d);
    }
    function fill(list, extra) { rows.innerHTML = ''; list.forEach(row); other.value = extra || ''; calc(); }
    function calc() {
      var lists = [].map.call(rows.children, function (d) { var f = d.children; return { name: f[0].value.trim(), v: +f[1].value || 0, pair: f[2].value }; });
      var r = mandates(lists, +other.value || 0);
      if (r.error) { out.textContent = r.error; table.innerHTML = ''; info.textContent = ''; last = r.error; return; }
      out.textContent = 'Uma cadeira equivale a ' + num(r.measure) + ' votos (a medida da cadeira) · Cláusula de barreira: ' + num(r.threshold) + ' votos';
      var sorted = r.lists.slice().sort(function (a, b) { return b.v - a.v; });
      table.innerHTML = '<tr><th>Lista</th><th>Votos</th><th>Cadeiras</th></tr>' + sorted.map(function (l) {
        return '<tr><th scope="row">' + esc(l.name) + '</th><td>' + num(l.v) + '</td><td>' + (l.passed ? '<b>' + l.seats + '</b>' : 'Não atingiu a cláusula de barreira') + '</td></tr>';
      }).join('');
      info.textContent = 'Total de votos válidos: ' + num(r.valid) + '. Cadeiras atribuídas na etapa de sobras: ' + r.rounds.length + '. ' + r.notes.join(' ') +
        (r.tie ? ' Foi encontrado um empate exato: pela lei, a Comissão Eleitoral decide por sorteio, e a calculadora deu a cadeira à lista maior.' : '');
      last = 'Distribuição de cadeiras: ' + sorted.filter(function (l) { return l.seats; }).map(function (l) { return l.name + ' ' + l.seats; }).join(', ');
    }
    box.addEventListener('input', calc);
    box.addEventListener('change', calc);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-add')) row({ name: 'Lista ' + (rows.children.length + 1), v: 0, pair: '' });
      else if (b.hasAttribute('data-g46-k26')) fill(K26, K26_OTHER);
      else if (b.hasAttribute('data-g46-demo')) fill(DEMO, 0);
      else if (b.hasAttribute('data-g46-clear')) fill([1, 2, 3, 4].map(function (i) { return { name: 'Lista ' + i, v: 0, pair: '' }; }), 0);
      else if (b.hasAttribute('data-g46-copy')) copy(last, b);
    });
    fill(K26, K26_OTHER);
  }

  /* ----- אריחים ----- */
  var INK = ['#0a4fc4', '#0c7a3d', '#b3261e', '#6b21a8'];
  var PICS = [
    '<path d="M20 4l4.5 11H36l-9 7 3.5 12L20 27l-10.5 7L13 22l-9-7h11.500z" fill="#d97706"/>',
    '<path d="M20 34C4 23 3 13 9 8c5-3 9 0 11 4 2-4 6-7 11-4 6 5 5 15-11 26z" fill="#c0262d"/>',
    '<path d="M6 34C6 14 18 5 35 5c0 19-10 29-27 29l10-13z" fill="#15803d"/>',
    '<path d="M26 4a17 17 0 1 0 10 26A14 14 0 0 1 26 4z" fill="#1d4ed8"/>',
    '<circle cx="20" cy="20" r="8" fill="#ea580c"/><path d="M20 2v7M20 31v7M2 20h7M31 20h7M7 7l5 5M28 28l5 5M7 33l5-5M28 12l5-5" stroke="#ea580c" stroke-width="3.500"/>',
    '<path d="M20 3c8 12 12 17 12 23a12 12 0 0 1-24 0c0-6 4-11 12-23z" fill="#0891b2"/>',
    '<path d="M3 20L20 5l17 15h-5v16h-9V26h-6v10H8V20z" fill="#7c3aed"/>',
    '<g fill="#db2777"><circle cx="20" cy="9" r="7"/><circle cx="31" cy="20" r="7"/><circle cx="20" cy="31" r="7"/><circle cx="9" cy="20" r="7"/></g><circle cx="20" cy="20" r="6" fill="#facc15"/>',
    '<path d="M4 32L6 9l9 10 5-13 5 13 9-10 2 23z" fill="#a16207"/>'
  ];
  var PIC_NAMES = ['estrela-do-mar', 'Coração', 'folha', 'lua', 'sol', 'Gota', 'casa', 'flor', 'Coroa'];
  function faceSvg(f) {
    var suit = Math.floor(f / 9), n = f % 9 + 1, body = '', i, cols = n < 4 ? 1 : n < 7 ? 2 : 3, rows = Math.ceil(n / cols);
    if (suit === 0) for (i = 0; i < n; i++) body += '<circle cx="' + (40 / cols) * (i % cols + 0.5) + '" cy="' + (40 / rows) * (Math.floor(i / cols) + 0.5) + '" r="5.5" fill="' + INK[0] + '"/>';
    else if (suit === 1) for (i = 0; i < n; i++) body += '<rect x="' + ((40 / cols) * (i % cols + 0.5) - 3) + '" y="' + ((40 / rows) * (Math.floor(i / cols) + 0.5) - 5.5) + '" width="6" height="11" rx="2" fill="' + INK[1] + '"/>';
    else if (suit === 2) body = '<text x="20" y="32" text-anchor="middle" font-size="36" font-weight="800" fill="' + INK[2] + '">' + 'ABCDEFGHI'.charAt(n - 1) + '</text>';
    else body = PICS[n - 1];
    return '<svg viewBox="0 0 40 40" aria-hidden="true">' + body + '</svg>';
  }
  function faceName(f) {
    var suit = Math.floor(f / 9), n = f % 9 + 1;
    return suit === 0 ? n + ' círculos' : suit === 1 ? n + ' listras' : suit === 2 ? 'Letra ' + 'ABCDEFGHI'.charAt(n - 1) : PIC_NAMES[n - 1];
  }
  function tiles(box) {
    var board = $(box, 'board'), status = $(box, 'status'), msg = $(box, 'msg'), layout = $(box, 'layout');
    var g, sel = -1, history = [], seconds = 0, timer = null, hinted = [];
    function stop() { clearInterval(timer); timer = null; }
    function time() { return Math.floor(seconds / 60) + ':' + ('0' + seconds % 60).slice(-2); }
    function left() { return g.alive.filter(Boolean).length; }
    function head() { status.textContent = 'Tempo ' + time() + ' · Restantes: ' + left() + ' peças'; }
    function start() {
      if (!timer) timer = setInterval(function () { seconds++; head(); }, 1000);
    }
    function reset() { stop(); seconds = 0; sel = -1; history = []; hinted = []; g = newGame(layout.value); msg.textContent = 'Toque em duas peças iguais e abertas.'; draw(); }
    function draw() {
      var maxX = 0, maxY = 0, maxZ = 0;
      g.pos.forEach(function (p) { maxX = Math.max(maxX, p.x + 2); maxY = Math.max(maxY, p.y + 2); maxZ = Math.max(maxZ, p.z); });
      var lift = 4, width = board.parentNode.clientWidth || 340;
      var tw = Math.min(48, Math.floor((width - maxZ * lift - 4) / (maxX / 2))), th = Math.round(tw * 1.25);
      board.style.width = (tw * maxX / 2 + maxZ * lift + 3) + 'px';
      board.style.height = (th * maxY / 2 + maxZ * lift + 4) + 'px';
      var h = '';
      g.pos.forEach(function (p, i) {
        if (!g.alive[i]) return;
        var open = isFree(g.pos, g.alive, i);
        h += '<button type="button" class="mj-t' + (open ? '' : ' mj-shut') + (i === sel ? ' mj-sel' : '') + (hinted.indexOf(i) >= 0 ? ' mj-hint' : '') +
          '" data-g46-t="' + i + '" aria-label="' + faceName(g.faces[i]) + (open ? ', livre' : ', bloqueada') + '" style="left:' + (p.x * tw / 2 + p.z * lift) + 'px;top:' +
          (p.y * th / 2 + (maxZ - p.z) * lift) + 'px;width:' + tw + 'px;height:' + th + 'px;z-index:' + (p.z * 100 + p.y * 2 + p.x + 1) + '">' + faceSvg(g.faces[i]) + '</button>';
      });
      board.innerHTML = h;
      head();
    }
    function after() {
      if (!left()) { stop(); msg.textContent = 'Muito bem! Você limpou o tabuleiro com tempo de ' + time() + '.'; }
      else if (!findPair(g)) msg.textContent = 'Não há par livre agora. Toque em Embaralhar ou Desfazer.';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g46-t')) {
        var i = +b.getAttribute('data-g46-t');
        if (!isFree(g.pos, g.alive, i)) { msg.textContent = 'Esta peça está bloqueada: coberta por cima ou travada dos dois lados.'; return; }
        start(); hinted = [];
        if (sel === i) sel = -1;
        else if (sel >= 0 && g.faces[sel] === g.faces[i]) { g.alive[sel] = g.alive[i] = false; history.push([sel, i]); sel = -1; msg.textContent = 'Um par!'; }
        else { sel = i; msg.textContent = 'Selecionada: ' + faceName(g.faces[i]) + '. Encontre o par dela.'; }
        draw(); after();
      } else if (b.hasAttribute('data-g46-hint')) {
        hinted = findPair(g) || []; sel = -1; msg.textContent = hinted.length ? 'As duas peças destacadas formam um par.' : 'Nenhum par livre. Tente embaralhar.'; draw();
      } else if (b.hasAttribute('data-g46-mix')) {
        sel = -1; hinted = [];
        msg.textContent = reshuffle(g) ? 'As peças restantes foram embaralhadas, e há um jeito de remover todas.' : 'A disposição restante não tem solução. Toque em Desfazer e depois em Embaralhar.';
        draw();
      } else if (b.hasAttribute('data-g46-undo')) {
        var last = history.pop();
        if (last) { g.alive[last[0]] = g.alive[last[1]] = true; sel = -1; hinted = []; msg.textContent = 'O último par voltou ao tabuleiro.'; draw(); }
        else msg.textContent = 'Nada para desfazer.';
      } else if (b.hasAttribute('data-g46-new')) reset();
    });
    layout.addEventListener('change', reset);
    var rt;
    root.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(draw, 150); });
    reset();
  }

  var KINDS = { psy: psy, mandat: mandat, tiles: tiles };
  [].forEach.call(doc.querySelectorAll('[data-g46]'), function (el) {
    var f = KINDS[el.getAttribute('data-g46')];
    if (f) f(el);
  });
})(typeof window !== 'undefined' ? window : globalThis);
