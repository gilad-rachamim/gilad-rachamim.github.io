/* גל 46, קבוצה a: מילים באנגלית, מחשבון מנדטים, זוגות אריחים. */
(function (root) {
  'use strict';

  /* ========== 1. אוצר מילים: מילה|תרגום|משפט ========== */
  var L1 = [
    'habilidade|a capacidade ou competência de fazer algo|Ela tem a habilidade de aprender rapidamente.',
    'ausência|o estado de estar longe ou de faltar algo|Sua ausência foi notada por todos.',
    'aceitar|concordar em receber ou pegar|A comissão vai aceitar novas inscrições.',
    'acesso|a possibilidade de alcançar ou usar|Os alunos têm acesso livre à biblioteca.',
    'alcançar|conseguir chegar a algo|Você pode alcançar seu objetivo com prática constante.',
    'vantagem|algo que coloca você em melhor posição|Morar perto do trabalho é uma grande vantagem.',
    'afetar|exercer influência sobre|A falta de sono pode afetar a memória.',
    'antigo|muito velho|Eles visitaram uma cidade antiga.',
    'anual|que acontece uma vez por ano|O relatório anual foi publicado hoje.',
    'aparecer|surgir à vista; parecer|Nuvens começaram a aparecer no céu.',
    'abordagem|um modo de lidar com algo; aproximar-se|Precisamos de uma nova abordagem para este problema.',
    'área|uma região ou campo|Esta área é rica em água.',
    'argumentar|afirmar ou discordar|Alguns especialistas argumentam que o plano é caro demais.',
    'tentativa|uma tentativa; tentar|Sua primeira tentativa de consertar o relógio falhou.',
    'evitar|manter-se afastado de|Tente evitar erros descuidados.',
    'ciente|que sabe de algo|Você está ciente dos riscos?',
    'comportamento|a maneira como alguém age|O estudo analisa o comportamento das aves.',
    'crença|algo considerado verdadeiro, uma opinião|É uma crença comum que a prática ajuda.',
    'benefício|uma vantagem; ajudar|O exercício traz um benefício claro para a saúde.',
    'breve|curto e conciso|Ela deu uma resposta breve.',
    'causar|um motivo; fazer acontecer|Chuva forte pode causar inundações.',
    'desafio|uma tarefa difícil|Aprender um idioma é um desafio.',
    'alegação|uma afirmação de que algo é verdadeiro; afirmar|A alegação não foi comprovada.',
    'comum|generalizado ou compartilhado|Este é um erro comum.',
    'comparar|buscar semelhanças e diferenças|Compare os dois gráficos com atenção.',
    'complexo|formado por muitas partes conectadas|O cérebro é um órgão complexo.',
    'preocupação|receio; dizer respeito a|Há uma preocupação crescente com a poluição do ar.',
    'concluir|decidir a partir de evidências; encerrar|Podemos concluir que o método funciona.',
    'considerar|pensar sobre; ver como|Por favor, considere todas as opções.',
    'constante|que não muda ou é contínuo|A máquina mantém uma temperatura constante.',
    'conter|ter dentro de si|A caixa pode conter cartas antigas.',
    'criar|fazer algo novo|O artista quer criar algo novo.',
    'cultura|os costumes e as artes de um grupo|A comida é uma parte importante da cultura.',
    'atual|que acontece agora; uma corrente|O preço atual é maior do que no ano passado.',
    'dano|prejuízo; prejudicar|A tempestade causou sérios danos.',
    'declínio|uma redução; recusar|Houve um declínio nas vendas.',
    'definir|estabelecer o significado de|É difícil definir felicidade.',
    'demanda|um pedido firme, o desejo de comprar|A demanda por água aumenta no verão.',
    'descrever|dizer como algo é|Você pode descrever o que viu?',
    'apesar de|a despeito de|Apesar do barulho, ele continuou lendo.',
    'desenvolver|crescer ou se aprimorar|As crianças se desenvolvem em ritmos diferentes.',
    'descobrir|encontrar pela primeira vez|Os pesquisadores esperam descobrir uma cura.',
    'doença|um adoecimento|A doença se espalha pela água contaminada.',
    'esforço|trabalho duro ou energia dedicada a algo|O projeto exigiu grande esforço.',
    'encorajar|dar apoio ou confiança|Bons professores encorajam perguntas.',
    'ambiente|o entorno, o mundo natural|O lixo plástico prejudica o meio ambiente.',
    'estabelecer|fundar ou montar|Eles planejam estabelecer uma nova escola.',
    'evidência|prova ou sinais de que algo é verdadeiro|Não há evidências para essa teoria.',
    'examinar|inspecionar ou verificar|O médico vai examinar o paciente.',
    'existir|ser real ou estar vivo|Muitas espécies não existem mais.',
    'expandir|tornar-se ou ficar maior|Os metais se expandem quando aquecidos.',
    'explorar|percorrer ou investigar|A equipe vai explorar a caverna.',
    'característica|um traço ou parte distintiva|Uma característica principal do celular é a bateria.',
    'frequente|que acontece com frequência|Quedas de energia são frequentes nesta região.',
    'função|o papel ou propósito de algo|A função do coração é bombear sangue.',
    'ganhar|um lucro; obter|Você vai ganhar experiência neste trabalho.',
    'gerar|produzir|O vento pode gerar eletricidade.',
    'crescimento|um aumento de tamanho ou quantidade|A cidade viu um crescimento rápido.',
    'prejudicar|dano; machucar|Música alta pode prejudicar sua audição.',
    'identificar|reconhecer e nomear|Você consegue identificar a ideia principal?',
    'impacto|um efeito forte|A nova lei teve um forte impacto.',
    'melhorar|tornar-se ou deixar melhor|A leitura diária vai melhorar seu vocabulário.',
    'incluir|ter como parte|O preço não inclui a entrega.',
    'aumentar|subir ou tornar maior|A população continua a aumentar.',
    'indicar|apontar ou mostrar|Nuvens escuras indicam chuva.',
    'indivíduo|uma só pessoa; pessoal|Cada indivíduo tem necessidades diferentes.',
    'influência|um efeito; afetar|Os pais têm grande influência sobre os filhos.',
    'envolver|incluir ou exigir|O trabalho vai envolver viagens.',
    'questão|um tema ou problema|A moradia é uma questão séria.',
    'falta|escassez ou ausência|As plantas morreram por falta de água.',
    'principal|central ou grande|O petróleo é uma grande fonte de energia.',
    'método|um modo de fazer algo|Este método economiza tempo.',
    'secundário|pequeno ou menos importante|Fizemos uma pequena mudança no plano.',
    'observar|olhar ou perceber|Os cientistas observam as estrelas à noite.',
    'obter|conseguir|Você precisa obter uma autorização primeiro.',
    'ocorrer|acontecer|Terremotos ocorrem sem aviso.',
    'origem|o ponto de partida ou fonte|A origem da palavra é desconhecida.',
    'período|um intervalo de tempo|Foi um período difícil para os agricultores.',
    'política|um plano ou regra oficial|A escola mudou sua política.',
    'prever|dizer o que vai acontecer|Ninguém consegue prever o futuro com exatidão.',
    'prevenir|impedir que algo aconteça|Lavar as mãos ajuda a prevenir doenças.',
    'anterior|que vem antes|O proprietário anterior pintou a casa.',
    'processo|uma série de etapas|Aprender é um processo lento.',
    'produzir|fabricar; produtos agrícolas|Essas árvores produzem azeitonas.',
    'fornecer|suprir|O hotel vai fornecer toalhas.',
    'propósito|um objetivo ou motivo|Qual é o propósito desta reunião?',
    'variedade|uma gama ou diversidade|A loja oferece uma grande variedade de livros.',
    'raro|não encontrado com frequência|Este pássaro é muito raro.',
    'recente|de não muito tempo atrás|Uma pesquisa recente mostra uma mudança.',
    'reduzir|diminuir|Devemos reduzir o desperdício.',
    'região|uma área ou zona|A região é famosa pelo seu vinho.',
    'exigir|precisar ou demandar|Algumas plantas exigem pouca luz.',
    'pesquisa|estudo cuidadoso|A pesquisa médica salva vidas.',
    'recurso|um suprimento útil|A água é um recurso precioso.',
    'resposta|uma reação ou retorno|Recebemos uma resposta rápida.',
    'resultado|um desfecho|O resultado surpreendeu a equipe.',
    'revelar|descobrir ou mostrar|O exame pode revelar o problema.',
    'papel|uma parte ou função|O sono desempenha um papel importante na saúde.',
    'buscar|procurar ou pedir|Muitas pessoas buscam conselhos com amigos.',
    'significativo|importante ou relevante|Houve uma melhora significativa.',
    'semelhante|parecido|As duas respostas são semelhantes.',
    'fonte|de onde algo vem|Verifique a fonte da informação.',
    'espécie|um tipo biológico de ser vivo|Esta espécie vive apenas nesta ilha.',
    'estrutura|a forma como algo é construído|A estrutura da ponte é forte.',
    'sugerir|propor ou insinuar|Os dados sugerem uma nova tendência.',
    'suprimento|um estoque ou fornecimento de algo|O abastecimento de água foi cortado.',
    'sobreviver|continuar vivo|Camelos conseguem sobreviver dias sem água.',
    'teoria|uma ideia que explica algo|A teoria explica muitos fatos.',
    'ameaça|um possível perigo|O fogo é uma ameaça para a floresta.',
    'tradição|um costume transmitido de geração em geração|Acender velas é uma tradição antiga.',
    'tendência|uma direção geral de mudança|Trabalhar de casa é uma tendência crescente.',
    'valor|quanto algo vale|O quadro tem um valor alto.',
    'vários|diferentes tipos de|Experimentamos várias soluções.'
  ];
  var L2 = [
    'abandonar|deixar para trás|Eles tiveram que abandonar o navio.',
    'abundante|em grande quantidade|Peixes são abundantes neste lago.',
    'preciso|exato e correto|Precisamos de medições precisas.',
    'reconhecer|admitir ou aceitar|Ele se recusou a reconhecer o próprio erro.',
    'adquirir|obter ou ganhar|As crianças adquirem a linguagem naturalmente.',
    'adequado|suficiente ou apropriado|O quarto tem luz suficiente.',
    'adaptar-se|ajustar-se ou fazer pequenos ajustes|Leva um tempo para se adaptar a um clima novo.',
    'defender|apoiar; defensor|Muitos médicos defendem caminhadas regulares.',
    'alocar|reservar para uma finalidade|A prefeitura vai alocar verba para parques.',
    'alterar|mudar|Não altere o documento original.',
    'ambíguo|com mais de um sentido|As instruções eram ambíguas.',
    'analisar|examinar em detalhe|Os alunos aprendem a analisar um texto.',
    'antecipar|prever com antecedência|Não previmos um atraso assim.',
    'evidente|fácil de perceber, claro|O motivo logo ficou evidente.',
    'arbitrário|baseado no acaso e não na razão|A escolha pareceu totalmente arbitrária.',
    'avaliar|julgar|Os engenheiros vão avaliar os danos.',
    'presumir|supor sem prova|Não presuma que ele concorda.',
    'atribuir|creditar a uma causa; uma qualidade|Eles atribuem o sucesso ao trabalho duro.',
    'autêntico|genuíno, original|A carta é autêntica.',
    'barreira|um obstáculo|O idioma pode ser uma barreira.',
    'viés|uma inclinação injusta para um dos lados|Um bom estudo tenta evitar viés.',
    'capacidade|quantidade que algo comporta, ou habilidade|O salão tem capacidade para 300 pessoas.',
    'cessar|parar|A fábrica vai cessar a produção.',
    'coerente|lógico e consistente|O argumento dela era claro e coerente.',
    'coincidir|acontecer ao mesmo tempo|O feriado vai coincidir com a prova.',
    'desabar|cair; um colapso|O velho muro pode desabar.',
    'compensar|pagar por uma perda|A empresa vai compensar os trabalhadores.',
    'abrangente|completo, minucioso|Este é um guia abrangente.',
    'compreender|incluir, consistir em|A coleção vai compreender cinquenta selos.',
    'ocultar|esconder|Ele tentou ocultar a surpresa.',
    'limitar|restringir|Por favor, limite sua resposta a uma página.',
    'consentimento|permissão, concordância|A paciente deu consentimento por escrito.',
    'consequência|resultado, efeito|Toda escolha tem uma consequência.',
    'conservar|preservar, economizar|Apague as luzes para conservar energia.',
    'considerável|significativo, grande|O conserto levou um tempo considerável.',
    'constituir|formar, compor|As mulheres constituem metade da equipe.',
    'restrição|limitação|O tempo é a principal restrição.',
    'contemporâneo|da mesma época, atual|O museu exibe arte contemporânea.',
    'contradizer|entrar em conflito com|As novas descobertas contradizem as antigas.',
    'contribuir|dar, doar|Todos podem contribuir com uma ideia.',
    'controvérsia|discordância pública|A decisão causou uma controvérsia.',
    'convencional|habitual, padrão|Eles usaram um método convencional.',
    'transmitir|comunicar, expressar|Palavras não conseguem transmitir meus agradecimentos.',
    'crucial|decisivo, essencial|Os primeiros minutos são cruciais.',
    'deteriorar|apodrecer; deterioração|O açúcar pode fazer os dentes se deteriorarem.',
    'deduzir|concluir|A partir das pegadas podemos deduzir o caminho dele.',
    'deficiência|falta, insuficiência|A deficiência de ferro causa cansaço.',
    'deliberado|intencional, planejado|Foi um ato deliberado.',
    'retratar|representar, desenhar|O mural vai retratar a vida na aldeia.',
    'derivar|obter de, originar-se|Muitas palavras derivam do latim.',
    'piorar|ficar pior|A visão dele começou a piorar.',
    'dedicar|consagrar|Eles dedicam uma hora por dia aos estudos.',
    'diminuir|reduzir, encolher|A dor vai diminuir aos poucos.',
    'discrepância|divergência, inconsistência|Há uma discrepância entre os dois relatórios.',
    'disputa|desacordo, conflito|A disputa foi resolvida pacificamente.',
    'distinto|diferente, separado|Os dois dialetos são bem distintos.',
    'distorcer|deformar, adulterar|Boatos costumam distorcer a verdade.',
    'diverso|variado|A ilha tem uma fauna diversa.',
    'dominar|controlar, predominar|Árvores altas dominam a paisagem.',
    'durável|de longa duração, resistente|O aço é um material durável.',
    'eliminar|remover, acabar com|O filtro vai eliminar a maioria dos germes.',
    'surgir|aparecer, vir à tona|Novos fatos podem surgir.',
    'enfatizar|destacar|O professor vai enfatizar os pontos principais.',
    'permitir|tornar possível|A rampa vai permitir o acesso de cadeirantes.',
    'deparar-se|encontrar; um encontro|Os viajantes podem se deparar com problemas.',
    'realçar|melhorar, intensificar|Os temperos realçam o sabor.',
    'avaliar|julgar|Vamos avaliar o programa em junho.',
    'evidente|claro, perceptível|A alegria dele era evidente.',
    'exceder|ultrapassar|Não ultrapasse o limite de velocidade.',
    'excluir|descartar, deixar de fora|Não podemos descartar essa possibilidade.',
    'esgotar|cansar muito, consumir totalmente|As subidas longas esgotam os trilheiros.',
    'exibir|mostrar; peça de exposição|Alguns pacientes apresentam sintomas leves.',
    'explícito|claramente declarado|As regras são explícitas.',
    'explorar|tirar proveito de forma injusta|Não explore seus funcionários.',
    'facilitar|tornar mais fácil|Mapas facilitam as viagens.',
    'viável|possível de fazer|O plano é viável?',
    'flexível|adaptável, maleável|Ela tem horário de trabalho flexível.',
    'oscilar|variar, subir e descer|Os preços oscilam ao longo do ano.',
    'fundamental|básico, essencial|A honestidade é um valor fundamental.',
    'perigo|risco|Fios soltos são um perigo.',
    'atrapalhar|atrasar, dificultar|A neblina pode atrapalhar as equipes de resgate.',
    'hipótese|explicação proposta|O experimento testa uma hipótese.',
    'idêntico|exatamente igual|Os gêmeos usavam casacos idênticos.',
    'ilustrar|demonstrar, deixar claro|Este exemplo vai ilustrar o ponto.',
    'implementar|pôr em prática|A escola vai implementar o plano.',
    'insinuar|sugerir indiretamente|As palavras dele insinuam que ele sabia.',
    'impor|aplicar, forçar|A prefeitura pode impor uma multa.',
    'incentivo|motivação para agir|Um bônus é um incentivo para trabalhar mais.',
    'incidência|taxa de ocorrência|A incidência da doença caiu.',
    'inevitável|impossível de evitar|A mudança é inevitável.',
    'inerente|intrínseco, próprio|O risco é inerente à agricultura.',
    'inibir|conter, refrear|O frio vai inibir o crescimento das plantas.',
    'inicial|primeiro, precoce|Minha reação inicial foi de dúvida.',
    'percepção|compreensão profunda|O livro oferece uma visão profunda da vida familiar.',
    'integrar|combinar, incorporar|Procuramos integrar os novos alunos.',
    'intenso|forte, feroz|O calor era intenso.',
    'interpretar|explicar o sentido de|Como você interpreta este poema?',
    'intervir|interferir|Um vizinho precisou intervir.',
    'justificar|mostrar que está certo|Você consegue justificar a despesa?'
  ];
  var L3 = [
    'aberração|afastamento do normal|A semana quente de janeiro foi uma aberração.',
    'agudo|grave, intenso|Há uma escassez aguda de enfermeiros.',
    'adverso|negativo, prejudicial|O medicamento não teve efeitos adversos.',
    'agregado|total somado; agregar|A pontuação agregada define o vencedor.',
    'aliviar|atenuar (dor ou dificuldade)|O repouso pode aliviar a dor.',
    'ambivalente|com sentimentos contraditórios|Ela se sentia ambivalente sobre a mudança.',
    'análogo|comparável, paralelo|O coração é análogo a uma bomba.',
    'anomalia|irregularidade|O sensor detectou uma anomalia.',
    'árduo|exaustivo|Foi uma jornada árdua.',
    'eloquente|de fala clara; expressar-se|Ele é um orador eloquente.',
    'ascertain|averiguar, certificar-se|Precisamos apurar os fatos.',
    'astute|perspicaz, sagaz|Ela é uma observadora perspicaz.',
    'augment|aumentar, reforçar|Ele arranjou um segundo emprego para aumentar a renda.',
    'austere|simples, austero|O quarto era pequeno e austero.',
    'benevolent|benevolente, generoso|Um doador benevolente pagou os livros.',
    'candid|franco, sincero|Obrigado pela sua opinião franca.',
    'circumvent|contornar, burlar|Eles tentaram contornar as regras.',
    'commence|começar|A cerimônia vai começar ao meio-dia.',
    'complacent|acomodado, presunçoso|O sucesso deixou a equipe acomodada.',
    'concise|conciso, breve e claro|Escreva um resumo conciso.',
    'concur|concordar|A maioria dos juízes concorda com essa visão.',
    'condone|tolerar, permitir|Não podemos tolerar a crueldade.',
    'conducive|propício, favorável|Um quarto silencioso é propício para estudar.',
    'conjecture|conjectura, suposição|A data é apenas uma conjectura.',
    'conspicuous|visível, de destaque|A placa deve ser bem visível.',
    'contentious|controverso|Impostos são um assunto controverso.',
    'corroborate|corroborar, confirmar|Uma segunda testemunha pode corroborar a história.',
    'curtail|reduzir, cortar|A companhia aérea precisou reduzir os voos.',
    'daunting|intimidante, assustador|A tarefa parecia intimidante no início.',
    'deference|deferência, respeito|Eles se levantaram em deferência aos anciãos.',
    'delineate|delinear, descrever|O relatório vai delinear o problema.',
    'detrimental|prejudicial|Fumar é prejudicial à saúde.',
    'dichotomy|dicotomia, divisão em dois opostos|Ele rejeita a dicotomia entre trabalho e fé.',
    'diligent|diligente, aplicado|Um estudante diligente revisa a matéria todos os dias.',
    'discern|discernir, distinguir|Era difícil discernir o caminho.',
    'disparity|disparidade, diferença|Há uma disparidade na renda.',
    'disseminate|disseminar, espalhar|Os jornais disseminam informações.',
    'dormant|inativo, adormecido|O vulcão está inativo há séculos.',
    'dubious|duvidoso, questionável|A oferta parecia duvidosa.',
    'eclectic|eclético, de fontes variadas|Ele tem um gosto musical eclético.',
    'efficacy|eficácia|A eficácia da vacina foi testada.',
    'elicit|provocar, suscitar|A pergunta pode provocar uma forte reação.',
    'eloquent|eloquente, expressivo|Seu discurso eloquente emocionou a plateia.',
    'elusive|esquivo, difícil de alcançar|O sucesso se mostrou difícil de alcançar.',
    'empirical|empírico, baseado na observação|A afirmação precisa de apoio empírico.',
    'endeavor|empreendimento, esforço|Viajar ao espaço é um empreendimento ousado.',
    'engender|gerar, provocar|A bondade pode gerar confiança.',
    'enigma|enigma, mistério|O velho mapa continua sendo um enigma.',
    'ephemeral|efêmero, passageiro|A fama costuma ser efêmera.',
    'equivocal|ambíguo, equívoco|Os resultados foram ambíguos.',
    'erroneous|errôneo, equivocado|Essa é uma suposição errônea.',
    'exacerbate|agravar, piorar|O calor vai agravar a seca.',
    'exemplify|exemplificar, ser exemplo de|Essas casas exemplificam o estilo local.',
    'exonerate|inocentar, isentar de culpa|Novas provas podem inocentá-lo.',
    'expedite|agilizar, acelerar|Uma ligação pode agilizar o pedido.',
    'fallacy|falácia, erro de raciocínio|É uma falácia achar que mais é sempre melhor.',
    'fastidious|meticuloso, exigente|Ele é muito exigente com a limpeza.',
    'feeble|fraco|O paciente falava com uma voz fraca.',
    'frugal|frugal, econômico|Uma família frugal desperdiça pouco.',
    'futile|inútil, vão|Discutir com ele era inútil.',
    'gregarious|sociável, gregário|Os golfinhos são animais gregários.',
    'hamper|dificultar, atrapalhar|Malas pesadas dificultam o movimento.',
    'haphazard|aleatório, desorganizado|Os livros estavam empilhados de forma aleatória.',
    'heed|dar atenção a, obedecer|Por favor, preste atenção ao aviso.',
    'hierarchy|hierarquia|Todo exército tem uma hierarquia clara.',
    'immutable|imutável|As leis da natureza parecem imutáveis.',
    'impartial|imparcial|Um juiz deve ser imparcial.',
    'impede|impedir, obstruir|A neve pode atrapalhar o trânsito.',
    'implausible|pouco plausível, difícil de acreditar|A desculpa dele era pouco plausível.',
    'incessant|incessante, contínuo|O barulho incessante nos manteve acordados.',
    'indigenous|nativo, local|A planta é nativa do deserto.',
    'indispensable|indispensável|Um bom dicionário é indispensável.',
    'ingenious|engenhoso, brilhante|É uma solução engenhosa.',
    'innate|inato|Os bebês têm uma capacidade inata de aprender.',
    'innocuous|inofensivo|O comentário parecia inofensivo.',
    'intricate|intrincado, complexo|O tapete tem um desenho intrincado.',
    'lucid|lúcido, claro|Ele deu uma explicação lúcida.',
    'lucrative|lucrativo|Eles encontraram um mercado lucrativo.',
    'meticulous|meticuloso, cuidadoso|O escriba fez um trabalho meticuloso.',
    'mitigate|atenuar, amenizar|As árvores amenizam o calor do verão.',
    'mundane|corriqueiro, do dia a dia|Até as tarefas corriqueiras exigem cuidado.',
    'negligible|insignificante, desprezível|A diferença é insignificante.',
    'notorious|famoso por algo ruim, notório|A estrada é notória por seus acidentes.',
    'nuance|nuance, matiz de sentido|Um tradutor deve captar cada nuance.',
    'obsolete|obsoleto, fora de uso|O aparelho de fax está quase obsoleto.',
    'ominous|ameaçador, agourento|Ouvimos um estalo ameaçador.',
    'onerous|oneroso, pesado|As novas funções eram pesadas.',
    'ostensibly|aparentemente, supostamente|Ele veio, aparentemente, para ajudar.',
    'paramount|de suma importância, primordial|A segurança é de suma importância.',
    'paucity|escassez|A escassez de dados limita o estudo.',
    'pervasive|onipresente, generalizado|As telas têm um efeito onipresente em nossas vidas.',
    'plausible|plausível, crível|Essa é uma explicação plausível.',
    'pragmatic|pragmático, prático|Precisamos de uma solução pragmática.',
    'precarious|precário, instável|A escada estava em uma posição precária.',
    'preclude|impedir de antemão, excluir|A lesão pode impedi-lo de jogar.',
    'predominant|predominante, principal|O verde é a cor predominante.',
    'prolific|prolífico, muito produtivo|Ele foi um escritor prolífico.',
    'prudent|prudente, sensato|É prudente guardar um pouco de dinheiro.',
    'reconcile|conciliar, fazer bater|É difícil conciliar as duas versões.',
    'redundant|redundante, desnecessário|A segunda frase é redundante.',
    'refute|refutar, desmentir|Ela usou fatos para refutar a acusação.',
    'relinquish|abrir mão de, renunciar a|O rei teve de abrir mão do poder.',
    'resilient|resiliente, que se recupera|As crianças costumam ser resilientes.',
    'reticent|reservado, pouco falante|Ele é reservado sobre o seu passado.',
    'scrutinize|examinar minuciosamente|Os auditores examinam minuciosamente as contas.',
    'spurious|falso, espúrio|A ligação entre os dois fatos é falsa.',
    'substantiate|comprovar com provas|Você consegue comprovar a acusação?',
    'superfluous|supérfluo, desnecessário|Corte todas as palavras supérfluas.',
    'tangible|tangível, concreto|Queremos resultados tangíveis.',
    'tenacious|tenaz, determinado|Um escalador tenaz não desiste.',
    'tentative|provisório, hesitante|Fizemos um plano provisório.',
    'ubiquitous|onipresente, encontrado em toda parte|Os celulares são onipresentes.',
    'unprecedented|sem precedentes|A enchente foi sem precedentes.',
    'viable|viável, exequível|A energia solar é uma opção viável.',
    'volatile|volátil, instável|O mercado é volátil.',
    'wane|diminuir, enfraquecer|O interesse começou a diminuir.',
    'zealous|zeloso, fervoroso|Ele é um voluntário dedicado.'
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
      if (groups[k].length > 2) return { error: 'Apenas duas listas podem participar de um acordo de sobras de votos. Verifique a marca ' + k + '.' };
      if (groups[k].length === 1) notes.push('A marca ' + k + ' foi atribuída a apenas uma lista, por isso não tem efeito.');
      else if (!(groups[k][0].passed && groups[k][1].passed)) notes.push('Acordo ' + k + ' não é válido: pelo menos uma de suas listas não atingiu a cláusula de barreira.');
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
    var bad = { error: 'Os números são muito pequenos ou não servem para o cálculo. Informe a quantidade de votos, não percentuais.' };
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
    { name: 'MHL – Likud', v: 1167591, pair: 'א' }, { name: 'DRK – Yashar!', v: 913629, pair: 'ב' }, { name: 'RK – Beyachad', v: 532018, pair: 'ג' },
    { name: 'VDM – Lista Conjunta', v: 500755, pair: 'ד' }, { name: 'EMT – Os Democratas', v: 366278, pair: 'ב' }, { name: 'AM – Ra\'am', v: 337720, pair: 'ד' },
    { name: 'L – Yisrael Beiteinu', v: 337450, pair: 'ג' }, { name: 'B – Otzma Yehudit', v: 326793, pair: '' }, { name: 'G – Judaísmo Unido da Torá', v: 312632, pair: 'ה' },
    { name: 'SHS – Shas', v: 299533, pair: 'ה' }, { name: 'T – Sionismo Religioso', v: 290549, pair: 'א' }, { name: 'DY – Os Reservistas', v: 155199, pair: '' },
    { name: 'KH – Amcha Yisrael', v: 95764, pair: '' }
  ];
  var K26_OTHER = 55515;
  var DEMO = [
    { name: 'Partido A', v: 1400000, pair: 'א' }, { name: 'Partido B', v: 1100000, pair: '' }, { name: 'Partido C', v: 700000, pair: 'א' },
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
        stage.innerHTML = '<p class="g46-out">' + (pool().length ? 'Você concluiu todas as palavras deste nível. Escolha outro nível ou reinicie.' : 'No momento, não há palavras para revisar.') + '</p>';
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
        if (!root.confirm('Reiniciar seu progresso nesta página?')) return;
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
    var PAIRS = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'e', 'ז'];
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
      out.textContent = 'Uma cadeira equivale a ' + num(r.measure) + ' votos (o quociente) · Cláusula de barreira: ' + num(r.threshold) + ' votos';
      var sorted = r.lists.slice().sort(function (a, b) { return b.v - a.v; });
      table.innerHTML = '<tr><th>Lista</th><th>Votos</th><th>Cadeiras</th></tr>' + sorted.map(function (l) {
        return '<tr><th scope="row">' + esc(l.name) + '</th><td>' + num(l.v) + '</td><td>' + (l.passed ? '<b>' + l.seats + '</b>' : 'Não passou') + '</td></tr>';
      }).join('');
      info.textContent = 'Total de votos válidos: ' + num(r.valid) + '. Cadeiras distribuídas na etapa das sobras: ' + r.rounds.length + '. ' + r.notes.join(' ') +
        (r.tie ? ' Houve empate exato: pela lei, a comissão eleitoral realiza sorteio, e a calculadora atribuiu a cadeira à lista maior.' : '');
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
  var PIC_NAMES = ['estrela', 'lev (coração)', 'folha', 'lua', 'Sol', 'Soltar', 'Início', 'flor; cadete', 'coroa, cercado'];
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
          '" data-g46-t="' + i + '" aria-label="' + faceName(g.faces[i]) + (open ? ', aberta' : ', bloqueada') + '" style="left:' + (p.x * tw / 2 + p.z * lift) + 'px;top:' +
          (p.y * th / 2 + (maxZ - p.z) * lift) + 'px;width:' + tw + 'px;height:' + th + 'px;z-index:' + (p.z * 100 + p.y * 2 + p.x + 1) + '">' + faceSvg(g.faces[i]) + '</button>';
      });
      board.innerHTML = h;
      head();
    }
    function after() {
      if (!left()) { stop(); msg.textContent = 'Muito bem! Você limpou o tabuleiro. Tempo: ' + time() + '.'; }
      else if (!findPair(g)) msg.textContent = 'No momento não há um par aberto. Toque em Embaralhar ou Desfazer.';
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
        else { sel = i; msg.textContent = 'Selecionada: ' + faceName(g.faces[i]) + '. Encontre o seu par.'; }
        draw(); after();
      } else if (b.hasAttribute('data-g46-hint')) {
        hinted = findPair(g) || []; sel = -1; msg.textContent = hinted.length ? 'As duas peças destacadas formam um par.' : 'Não há par aberto. Tente embaralhar.'; draw();
      } else if (b.hasAttribute('data-g46-mix')) {
        sel = -1; hinted = [];
        msg.textContent = reshuffle(g) ? 'As peças restantes foram embaralhadas, e existe um jeito de remover todas.' : 'A disposição restante não tem como ser concluída. Toque em Desfazer e, depois, em Embaralhar.';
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
