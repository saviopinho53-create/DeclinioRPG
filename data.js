// =============================================================================
// DECLÍNIO: RPG (BETA 1.1+ PARANORMALSUP) — BANCO DE DADOS OFICIAL DO SISTEMA
// =============================================================================

export const DICE_STEPS = ['d4', 'd6', 'd8', 'd10', 'd12'];

export const TIPOS = {
  robusto: {
    id: 'robusto',
    name: 'Robusto',
    attrBonus: 'corpo',
    pvBase: 8,
    pvStep: 3,
    pcBase: 3,
    pcStep: 1,
    skillGrants: { d6: 3, d8: 1, d10: 0 },
    abilityName: 'Duro na Queda',
    abilityCost: '1 Estresse (Nv 10: ou 3 PC)',
    abilityDesc: 'Receba um marcador de estresse e reduza o dano de um golpe sofrido em 1d6.',
    abilityNv10Desc: 'MELHORIA NV. 10: Seus PV máximos aumentam em +1. Além disso, pode gastar 3 PC ao invés de receber um marcador de estresse e a redução de dano aumenta para 1d10.'
  },
  esperto: {
    id: 'esperto',
    name: 'Esperto',
    attrBonus: 'intelecto',
    pvBase: 4,
    pvStep: 1,
    pcBase: 4,
    pcStep: 2,
    skillGrants: { d6: 4, d8: 2, d10: 1 },
    abilityName: 'Clarear Ideias',
    abilityCost: '1 PC',
    abilityDesc: 'Gaste 1 PC e adicione +2 ao resultado de um teste de perícia geral ou técnica na qual seja treinado antes de informar o resultado final.',
    abilityNv10Desc: 'MELHORIA NV. 10: Você aumenta o passo de duas perícias quaisquer à sua escolha, além disso, pode usar Clarear Ideias para qualquer perícia na qual tenha treinamento.'
  },
  inspirador: {
    id: 'inspirador',
    name: 'Inspirador',
    attrBonus: 'alma',
    pvBase: 6,
    pvStep: 2,
    pcBase: 5,
    pcStep: 3,
    skillGrants: { d6: 2, d8: 2, d10: 0 },
    abilityName: 'Ânimo',
    abilityCost: '1x / Dia',
    abilityDesc: 'Uma vez por dia, conceda um marcador de vontade para até 2 sobreviventes diferentes.',
    abilityNv10Desc: 'MELHORIA NV. 10: Você pode conceder até 4 marcadores de vontade e distribuí-los como quiser para um máximo de 2 por sobrevivente.'
  },
  sensitivo: {
    id: 'sensitivo',
    name: 'Sensitivo',
    paranormal: true,
    attrBonus: 'alma',
    pvBase: 4,
    pvStep: 1,
    pcBase: 6,
    pcStep: 3,
    skillGrants: { d6: 2, d8: 1, d10: 0 },
    fixedSkills: { ocultismo: 'd6' },
    abilityName: 'Sexto Sentido',
    abilityCost: '2 PC (Nv 10: Grau I = 1 PC)',
    abilityDesc: 'Gaste 2 PC para detectar presenças invisíveis, auras ou rituais ativos a até 15m até o fim da cena.',
    abilityNv10Desc: 'MELHORIA NV. 10: Passa a conjurar rituais de Grau I gastando apenas 1 PC.'
  },
  tocado: {
    id: 'tocado',
    name: 'Tocado',
    paranormal: true,
    attrBonus: 'alma',
    allowAttrChoice: ['corpo', 'alma'],
    pvBase: 6,
    pvStep: 2,
    pcBase: 4,
    pcStep: 2,
    skillGrants: { d6: 2, d8: 1, d10: 0 },
    fixedSkills: { ocultismo: 'd6' },
    abilityName: 'Canalizar Trauma',
    abilityCost: '1 Estresse (1x/cena)',
    abilityDesc: 'Uma vez por cena, ao conjurar um ritual ou atacar uma criatura paranormal, pode receber 1 Marcador de Estresse para ganhar +1 passo no teste.',
    abilityNv10Desc: 'MELHORIA NV. 10: Seu limite máximo de Efeitos de Estresse Permanentes sobe de 4 para 5.'
  }
};

export const ESTILOS = {
  pratico: {
    id: 'pratico',
    name: 'Prático',
    initiative: 'Age PRIMEIRO na ordem natural da iniciativa (exceto se um Pragmático intervir).',
    lv1: {
      name: 'Impulso',
      cost: '2 PC',
      desc: 'Gaste 2 PC e receba +1d4 adicional para o teste.'
    },
    lv6: {
      name: 'Surto de Vontade',
      cost: '1 Vontade + Estresse',
      desc: 'Após realizar um ataque bem-sucedido, gaste um marcador de Vontade e realize um ataque adicional contra o mesmo alvo. Ao fim da cena, receba marcadores de estresse igual ao número de vezes que usou durante o combate.'
    }
  },
  tatico: {
    id: 'tatico',
    name: 'Tático',
    initiative: 'Age POR ÚLTIMO na ordem natural da iniciativa.',
    lv1: {
      name: 'Analisar Probabilidades',
      cost: '1 PC',
      desc: 'Gaste 1 PC e mude o resultado de uma de suas rolagens em +1 ou -1.'
    },
    lv6: {
      name: 'Leitura Fria',
      cost: '1 Estresse ou 5 PC',
      desc: 'Conceda-se um marcador de Estresse ou gaste 5 PC e mude o resultado de uma de suas rolagens para qualquer outro número possível (não pode gerar crítico nem ser o valor máximo ou mínimo do dado).'
    }
  },
  pragmatico: {
    id: 'pragmatico',
    name: 'Pragmático',
    initiative: 'ESCOLHE quando agir na ordem de iniciativa; pode realizar ações não-ofensivas na Fase de Ataques.',
    lv1: {
      name: 'Improviso',
      cost: '2 PC',
      desc: 'Gaste 2 PC e faça um personagem rolar novamente qualquer dado lançado, desde que o resultado atual não seja 1.'
    },
    lv6: {
      name: 'Abertura de Ataque',
      cost: 'Reação',
      desc: 'Após um inimigo adjacente a você realizar um ataque contra outro alvo, realize um ataque de oportunidade contra ele gastando sua reação. Em caso de acerto, utilize a Rolagem Alta (RA) para calcular o dano.'
    }
  }
};

export const ARQUETIPOS = {
  artista_marcial: {
    id: 'artista_marcial',
    name: 'Artista Marcial',
    skills: { briga: 'd8', reflexos: 'd6' },
    abilities: [
      { id: 'postura_luta', name: 'Postura de Luta', cost: '3 PC', desc: 'Gaste 3 PC; sua Guarda aumenta em +2 até o fim da cena.' },
      { id: 'tatica_ringue', name: 'Tática de Ringue', cost: 'Passiva', desc: 'Receba +1 em testes de acerto e dano em ataques desarmados.' },
      { id: 'step', name: 'Step', cost: 'Passiva', desc: 'Após realizar um ataque bem-sucedido com arma corpo a corpo ou desarmado, pode deslocar-se até metade do seu deslocamento sem sofrer ataques de oportunidade.' },
      { id: 'derrubada', name: 'Derrubada', cost: 'Reação', desc: 'Alvo de ataque corpo a corpo: use sua reação para rolar Briga contra o atacante. Se vencer, ambos ficam Caídos e você não sofre o dano (alvos até tamanho Grande).' },
      { id: 'quebra_guarda', name: 'Quebra-Guarda', cost: 'Passiva', desc: 'Se acertar um ataque desarmado utilizando a RA (Rolagem Alta), o alvo perde a reação até o próximo turno.' }
    ]
  },
  acrobata: {
    id: 'acrobata',
    name: 'Acrobata',
    skills: { atletismo: 'd8', reflexos: 'd6' },
    abilities: [
      { id: 'passos_largos', name: 'Passos Largos', cost: 'Passiva', desc: 'Seu deslocamento base aumenta de 9m para 12m.' },
      { id: 'esquiva_explosiva', name: 'Esquiva Explosiva', cost: 'Passiva', desc: 'Ao utilizar a reação Esquiva e ser bem-sucedido, pode deslocar-se até 3m sem sofrer ataques de oportunidade.' },
      { id: 'tecnica_amortecimento', name: 'Técnica de Amortecimento', cost: '4 PC', desc: 'Ao sofrer dano contundente de fontes naturais (queda, destroços), gaste 4 PC para reduzir o dano pela metade. Se ainda sofrer mais de 5 de dano, recebe 1 Estresse.' },
      { id: 'ataque_acrobatico', name: 'Ataque Acrobático', cost: '1 Vontade', desc: 'Gastando 1 Marcador de Vontade, realize um ataque desarmado usando Reflexos ou Atletismo no lugar de Briga e use o dado da perícia para o dano.' },
      { id: 'salto_cobertura', name: 'Salto de Cobertura', cost: '1 PC', desc: 'Ao usar seu deslocamento para saltar obstáculos ou mudar de posição, gaste 1 PC para ganhar +2 na Guarda contra ataques à distância até seu próximo turno.' }
    ]
  },
  ator: {
    id: 'ator',
    name: 'Ator',
    skills: { performance: 'd8', enganacao: 'd6' },
    abilities: [
      { id: 'roteiro_improvisado', name: 'Roteiro Improvisado', cost: '2 PC', desc: 'Ao falhar em um teste de perícia social, gaste 2 PC para refazer o teste (uma vez por tentativa).' },
      { id: 'teatrinho', name: 'Teatrinho', cost: '2 PC', desc: 'Ao realizar um teste de Enganação, gaste 2 PC para reduzir em -1 passo o dado de Resiliência do alvo afetado.' },
      { id: 'mascara_social', name: 'Máscara Social', cost: '3 PC', desc: 'Gastando 3 PC, ignore penalidades temporárias de Estresse em testes sociais até o fim da cena.' },
      { id: 'cativar', name: 'Cativar', cost: '1 Vontade', desc: 'Gaste 1 Marcador de Vontade para aumentar sua relação com outro personagem em um estágio.' },
      { id: 'duble_emocoes', name: 'Dublê de Emoções', cost: 'Reação + 2 PC (1x/cena)', desc: 'Quando aliado falhar em um teste social, gaste 2 PC como reação para intervir na conversa e conceder +1 passo em nova tentativa imediata.' }
    ]
  },
  bombeiro: {
    id: 'bombeiro',
    name: 'Bombeiro',
    skills: { medicina: 'd8', resiliencia: 'd6' },
    abilities: [
      { id: 'arrombamento_proficiente', name: 'Arrombamento Proficiente', cost: 'Passiva', desc: 'Uma vez por tranca, sua primeira tentativa de arrombamento não tem custo/redução de 1 PV.' },
      { id: 'carregamento_feridos', name: 'Carregamento de Feridos', cost: 'Passiva', desc: 'Você não sofre redução de deslocamento por carregar outro sobrevivente.' },
      { id: 'treinamento_incendio', name: 'Treinamento de Incêndio', cost: '2 PC', desc: 'Gaste 2 PC para não sofrer redução de visibilidade na fumaça, além de aguentar +2 rodadas adicionais asfixiado.' },
      { id: 'apagar_foco', name: 'Apagar Foco', cost: '3 PC (1x/cena)', desc: 'Uma vez por cena, quando você ou um aliado receberiam um Marcador de Estresse, gaste 3 PC para anular o marcador.' },
      { id: 'entrada_forcada', name: 'Entrada Forçada', cost: 'Passiva', desc: 'Recebe +1 passo em testes para arrombar portas, janelas ou remover escombros sob pressão ou fumaça.' }
    ]
  },
  cacador: {
    id: 'cacador',
    name: 'Caçador',
    skills: { sobrevivencia: 'd8', armas_fogo: 'd6' },
    abilities: [
      { id: 'dia_cacador', name: 'Dia do Caçador', cost: '2 PC', desc: 'No início de um combate, gaste 2 PC e escolha um alvo visível como presa. Seus ataques contra ela causam +1 de dano até ser eliminada.' },
      { id: 'dia_caca', name: 'Dia da Caça', cost: '1 PC', desc: 'Gaste 1 PC para rolar um dado adicional de Furtividade na primeira rodada de cenas de furtividade.' },
      { id: 'armadilha_urso', name: 'Armadilha de Urso', cost: '3 PC', desc: 'Prepara armadilha improvisada (1 quadrado). Criatura que pisar faz CORPO + Atletismo DT 8 ou sofre 1d6 de dano e deslocamento 0 (Crime para destrancar).' },
      { id: 'cacador_eficiente', name: 'Caçador Eficiente', cost: '1 Estresse', desc: 'Após acertar um ataque à distância, conceda-se 1 Marcador de Estresse para rolar novamente sua RB (Rolagem Baixa).' },
      { id: 'tiro_limpo', name: 'Tiro Limpo', cost: '1 Ação', desc: 'Ao gastar 1 ação inteira mirando de posição oculta, soma +2 ao dano do seu primeiro disparo.' }
    ]
  },
  charlatao: {
    id: 'charlatao',
    name: 'Charlatão',
    skills: { empatia: 'd8', persuasao: 'd6' },
    abilities: [
      { id: 'leitura_mental', name: 'Leitura Mental', cost: '1 PC', desc: 'Gaste 1 PC em um teste de Empatia; se passar, descobre a maior necessidade, medo ou mentira do alvo e ganha +1 passo no próximo teste social contra ele.' },
      { id: 'falsas_esperancas', name: 'Falsas Esperanças', cost: '6 PC', desc: 'Gaste 6 PC para conceder-se 1 Marcador de Vontade. Ao utilizar esse marcador, você recebe 1 Marcador de Estresse.' },
      { id: 'blefe_desesperado', name: 'Blefe Desesperado', cost: '3 PC', desc: 'Gaste 3 PC e role Persuasão vs. Resiliência de um inimigo humano; se vencer, ele hesita e perde sua próxima ação (1x por alvo/cena).' },
      { id: 'videncia', name: 'Vidência', cost: '3 PC', desc: 'Gaste 3 PC e realize um palpite sobre algo que acontecerá na cena. Se estiver correto, recebe 1 Marcador de Vontade.' },
      { id: 'acordo_envenenado', name: 'Acordo Envenenado', cost: '3 PC', desc: 'Ao fechar troca ou promessa com um NPC, gaste 3 PC para fazê-lo aceitar termos desfavoráveis sem perceber até o fim da cena.' }
    ]
  },
  cientista: {
    id: 'cientista',
    name: 'Cientista',
    skills: { quimica: 'd8', biologia: 'd6' },
    abilities: [
      { id: 'sintese_improvisada', name: 'Síntese Improvisada', cost: '3 PC (Desc. Seguro)', desc: 'Durante um Descanso Seguro (com materiais), fabrica molotov, bomba de fumaça, ácido, antídoto básico ou injeção de adrenalina sem testes.' },
      { id: 'analise_propriedades', name: 'Análise de Propriedades', cost: '2 PC', desc: 'Gastando 2 PC, analisa um material e descobre uma propriedade específica (como efeito curativo de ervas).' },
      { id: 'soro_experimental', name: 'Soro Experimental', cost: '4 PC (Desc. Seguro)', desc: 'Fabrica um soro que concede +1 passo em um atributo definido até o fim da próxima cena, mas causa 2 Marcadores de Estresse ao final.' },
      { id: 'catalisador', name: 'Catalisador', cost: '2 PC', desc: 'Quando você ou aliado adjacente usar consumível medicinal ou químico, gaste 2 PC para adicionar +1d4 ao efeito de cura ou dano.' },
      { id: 'estudo_campo', name: 'Estudo de Campo', cost: '2 PC', desc: 'Gaste 2 PC ao analisar uma criatura com Biologia ou Química para conceder +1 de dano aos ataques de todos os aliados contra esse tipo de ameaça até o fim da cena.' }
    ]
  },
  criminoso: {
    id: 'criminoso',
    name: 'Criminoso',
    skills: { crime: 'd8', furtividade: 'd6' },
    abilities: [
      { id: 'mestre_chaveiro', name: 'Mestre Chaveiro', cost: '4 PC (1x/Dia)', desc: 'Uma vez por dia, gaste 4 PC e desbloqueie um dos dados de uma fechadura qualquer sem gastar tentativas.' },
      { id: 'golpe_sujo', name: 'Golpe Sujo', cost: 'Passiva', desc: 'Ao acertar um ataque contra alvo que ainda não agiu na 1ª rodada ou que não possa vê-lo, use a RA (Rolagem Alta) para calcular o dano.' },
      { id: 'ouvido_absoluto', name: 'Ouvido Absoluto', cost: 'Passiva', desc: 'Ao destrancar fechaduras, além de Certo/Baixo/Alto, recebe a dica "Certo na posição errada".' },
      { id: 'mao_leve', name: 'Mão Leve', cost: '1 Vontade / Passiva', desc: 'Gaste 1 Vontade para rolar Furtividade e furtar/plantar item em alvo adjacente. Permite desarmar bombas usando Crime ao invés de Explosivos.' },
      { id: 'fuga_limpa', name: 'Fuga Limpa', cost: '2 PC', desc: 'Ao se afastar de um inimigo em combate corpo a corpo, gaste 2 PC para não sofrer ataques de oportunidade nesta rodada.' }
    ]
  },
  demolidor: {
    id: 'demolidor',
    name: 'Demolidor',
    skills: { explosivos: 'd8', engenharia: 'd6' },
    abilities: [
      { id: 'pavio_curto', name: 'Pavio Curto', cost: '1x / Cena', desc: 'Uma vez por cena, ao arremessar ou detonar um explosivo, adiciona +1d4 ao dano.' },
      { id: 'desarme_frio', name: 'Desarme Frio', cost: '2 PC', desc: 'Ao falhar na última tentativa de desarmar um explosivo, gaste 2 PC para evitar a detonação imediata.' },
      { id: 'carga_direcionada', name: 'Carga Direcionada', cost: 'Passiva', desc: 'Quando usa explosivos contra estruturas, portas ou barricadas, o dano é dobrado contra objetos.' },
      { id: 'olho_polvora', name: 'Olho de Pólvora', cost: 'Passiva', desc: 'Identifica automaticamente o tipo e o raio de alcance de qualquer explosivo visível sem precisar rolar dados.' },
      { id: 'onda_choque', name: 'Onda de Choque', cost: 'Passiva', desc: 'Quando um explosivo seu detona em combate, alvos que falharem em CORPO + Atletismo (DT 10) ficam Caídos ou Desprevenidos por 1 rodada.' }
    ]
  },
  engenheiro: {
    id: 'engenheiro',
    name: 'Engenheiro',
    skills: { engenharia: 'd8', mecanica: 'd6' },
    abilities: [
      { id: 'estrutura_solida', name: 'Estrutura Sólida', cost: 'Passiva', desc: 'Ao liderar a construção de uma Melhoria no Assentamento, reduz o custo em 1 Material (mínimo 1).' },
      { id: 'ponto_ruptura', name: 'Ponto de Ruptura', cost: '1 PC', desc: 'Gaste 1 PC para identificar falha estrutural de ponte, porta reforçada ou veículo, dando +1 passo ao próximo ataque ou teste para derrubá-lo.' },
      { id: 'gambiarra_campo', name: 'Gambiarra de Campo', cost: '1x / Sessão', desc: 'Improvisa uma ferramenta, trava de porta ou suporte funcional usando sucata básica sem precisar de oficina.' },
      { id: 'reforco_emergencial', name: 'Reforço Emergencial', cost: '1 Ação Principal', desc: 'Com 1 ação principal e sucata à mão, cria uma cobertura que concede +2 na Guarda a um aliado até o fim da cena.' },
      { id: 'projeto_modular', name: 'Projeto Modular', cost: 'Desc. Seguro', desc: 'Ao liderar construção ou reparo de Melhoria no Assentamento, pode usar Engenharia no lugar de qualquer outra perícia exigida pela obra.' }
    ]
  },
  fanatico: {
    id: 'fanatico',
    name: 'Fanático',
    skills: { resiliencia: 'd8', sobrevivencia: 'd6' },
    abilities: [
      { id: 'eu_ja_sabia', name: 'Eu já Sabia!', cost: 'Passiva', desc: 'Ao rolar testes junto de um Dado de Medo, você vence o Medo com resultados 1 ou 2 (ao invés de apenas 1).' },
      { id: 'paranoia', name: 'Paranoia', cost: '1 Estresse', desc: 'Após falhar em um teste de Resiliência, conceda-se 1 Marcador de Estresse e adicione +1d6 ao resultado final.' },
      { id: 'alimentado_caos', name: 'Alimentado Pelo Caos', cost: 'Passiva', desc: 'Sempre que receber um Marcador de Estresse, recupere 2 PC.' },
      { id: 'sacrificio_necessario', name: 'Sacrifício Necessário', cost: '1d4 Dano em si', desc: 'Em um ataque ou teste de CORPO decisivo, sofra 1d4 de dano (ignora reduções) para receber +1 passo no dado da perícia utilizada.' },
      { id: 'ultimo_suspiro_fe', name: 'Último Suspiro de Fé', cost: '1x / Desc. Seguro', desc: 'Quando cair a 0 PV, realiza imediatamente 1 ataque ou ação principal antes de ficar Inconsciente.' }
    ]
  },
  faz_tudo: {
    id: 'faz_tudo',
    name: 'Faz-Tudo',
    skills: { mecanica: 'd8', engenharia: 'd6' },
    abilities: [
      { id: 'gambiarra', name: 'Gambiarra', cost: '2 PC', desc: 'Gaste 2 PC para ignorar a condição Quebrado ou defeitos de arma, ferramenta ou veículo até o fim da cena (quebra definitivamente depois).' },
      { id: 'graveto_toda_obra', name: 'Graveto Pra Toda Obra', cost: '2 PC', desc: 'Ao realizar um teste de perícia não treinada (d4), gaste 2 PC para rolá-la como se tivesse treinamento em d6.' },
      { id: 'manutencao_preventiva', name: 'Manutenção Preventiva', cost: '1 Vontade (Desc. Seguro)', desc: 'Revisa até 3 armas ou equipamentos do grupo durante Descanso Seguro; ignoram a primeira falha crítica ou travamento.' },
      { id: 'kit_qualquer_coisa', name: 'Kit de... Qualquer coisa', cost: '1 Estresse (1x/Dia)', desc: 'Uma vez por dia, concedendo-se 1 Marcador de Estresse, aumenta em +1 passo uma perícia treinada até o próximo Descanso Seguro.' },
      { id: 'peca_sobressalente', name: 'Peça Sobressalente', cost: '1x / Sessão', desc: 'Uma vez por sessão, evita que uma arma, ferramenta ou peça de veículo quebre após uma falha crítica.' }
    ]
  },
  guarda_costas: {
    id: 'guarda_costas',
    name: 'Guarda-Costas',
    skills: { armas_brancas: 'd8', intimidacao: 'd6' },
    abilities: [
      { id: 'interpor_se', name: 'Interpor-se', cost: 'Reação + 1 PC', desc: 'Quando um aliado adjacente sofre um ataque, gaste 1 PC como reação para receber o golpe no lugar dele.' },
      { id: 'presenca_intimidadora', name: 'Presença Intimidadora', cost: 'Passiva', desc: 'Ao ficar visivelmente armado protegendo alguém, alvos hostis sofrem -1 passo em testes sociais ou de intimidação contra o protegido.' },
      { id: 'contra_golpe_curto', name: 'Contra-Golpe Curto', cost: '1 Estresse', desc: 'Se um inimigo errar um ataque corpo a corpo contra você, receba 1 Marcador de Estresse para fazer 1 ataque imediato com arma branca (RB).' },
      { id: 'varredura_saida', name: 'Varredura de Saída', cost: 'Passiva', desc: 'Em ambientes fechados, identifica rotas de fuga, pontos cegos e ameaças armadas (+1 passo em Percepção em escoltas).' },
      { id: 'muralha_viva', name: 'Muralha Viva', cost: 'Passiva', desc: 'Enquanto estiver adjacente a um aliado escolhido no início da cena, ele recebe +1 na Guarda.' }
    ]
  },
  paramedico: {
    id: 'paramedico',
    name: 'Paramédico',
    skills: { medicina: 'd8', reflexos: 'd6' },
    abilities: [
      { id: 'dissecacao_tecnica', name: 'Dissecação Técnica', cost: '3 PC', desc: 'Gaste 3 PC para substituir a perícia de um ataque por Biologia ou Medicina; se acertar, usa a RA para calcular o dano.' },
      { id: 'injecao_adrenalina_arq', name: 'Injeção de Adrenalina', cost: '1x / Dia', desc: 'Sempre carrega uma adrenalina. 1x/dia aplica em um personagem (não com 0 PV), curando 4 PV e removendo Exausto, Inconsciente ou Paralisado.' },
      { id: 'kit_medico_eficiente', name: 'Kit Médico Eficiente', cost: 'Passiva', desc: 'A primeira vez que utilizar um Kit de Primeiros Socorros não consome um dos usos.' },
      { id: 'primeiros_socorros_aprimorados', name: 'Primeiros Socorros Aprimorados', cost: 'Passiva', desc: 'Ao aplicar primeiros socorros em alguém e ser bem-sucedido, recupera +2 PV adicionais do alvo.' },
      { id: 'triagem_sob_fogo', name: 'Triagem sob Fogo', cost: 'Passiva', desc: 'Ao usar Medicina em combate para estabilizar alguém, você e o paciente recebem +2 na Guarda até o início do seu próximo turno.' }
    ]
  },
  perseverante: {
    id: 'perseverante',
    name: 'Perseverante',
    skills: { resiliencia: 'd8', armas_brancas: 'd6' },
    abilities: [
      { id: 'duro_de_matar', name: 'Duro de Matar', cost: '5 PC + 2 Estresse', desc: 'Quando algo reduzir seus PV a 0, gaste 5 PC e receba 2 Marcadores de Estresse para permanecer com 1 PV (cai inconsciente).' },
      { id: 'segurar_pontas', name: 'Segurar as Pontas', cost: '2 PC', desc: 'Gaste 2 PC para absorver 1 Marcador de Estresse que um aliado adjacente receberia, transferindo-o para si mesmo.' },
      { id: 'folego_extra', name: 'Fôlego Extra', cost: '1 Vontade', desc: 'Gaste 1 Marcador de Vontade para ignorar as penalidades de Exaustão durante uma cena.' },
      { id: 'forca_vontade', name: 'Força de Vontade', cost: 'Passiva / 3 PC', desc: 'Seus PV e PC máximos aumentam em +2 nesse nível e +2 no nível seguinte. Também pode gastar 3 PC para ganhar 4 PP contra dano físico até o fim da cena.' },
      { id: 'teimosia_bruta', name: 'Teimosia Bruta', cost: 'Passiva', desc: 'Quando estiver com metade ou menos dos seus PV máximos, recebe +1 em todos os testes de ataque.' }
    ]
  },
  piloto: {
    id: 'piloto',
    name: 'Piloto',
    skills: { pilotagem: 'd8', mecanica: 'd6' },
    abilities: [
      { id: 'rota_otimizada', name: 'Rota Otimizada', cost: '1 Estresse (1x/cena)', desc: 'Conceda-se 1 Marcador de Estresse para andar até metade do deslocamento de um veículo mesmo sem combustível suficiente.' },
      { id: 'piloto_fuga', name: 'Piloto de Fuga', cost: '1 Vontade', desc: 'Ao iniciar retirada ou perseguição, gaste 1 Vontade para que você e aliados adjacentes/no veículo saiam sem sofrer ataques de oportunidade.' },
      { id: 'aterrissagem_forcada', name: 'Aterrissagem Forçada', cost: '5 PC', desc: 'Quando veículo conduzido por você colidir ou capotar, gaste 5 PC para reduzir pela metade o dano sofrido por você e todos os passageiros.' },
      { id: 'reflexos_corrida', name: 'Reflexos de Corrida', cost: '3 PC', desc: 'Ao realizar a reação Esquiva, pode gastar 3 PC para receber +1d6 no teste.' },
      { id: 'manobra_evasiva', name: 'Manobra Evasiva', cost: 'Reação + 2 PC', desc: 'Conduzindo um veículo, gaste 2 PC como reação para rolar Pilotagem no lugar da Defesa ou Blindagem contra um ataque ou obstáculo.' }
    ]
  },
  policial: {
    id: 'policial',
    name: 'Policial',
    skills: { armas_fogo: 'd8', intimidacao: 'd6' },
    abilities: [
      { id: 'voz_comando', name: 'Voz de Comando', cost: '2 PC', desc: 'Gaste 2 PC e faça teste de Intimidação vs. Resiliência de alvo humano; se vencer, ele hesita, solta o que segura ou recua metade do deslocamento.' },
      { id: 'protocolo_contencao', name: 'Protocolo de Contenção', cost: '3 PC', desc: 'Ao acertar ataque corpo a corpo (arma branca/desarmado) ou agarrão, gaste 3 PC para deixar o alvo Agarrado ou Caído automaticamente.' },
      { id: 'tiro_supressao', name: 'Tiro de Supressão', cost: '2 PC', desc: 'Ao disparar arma de fogo, gaste 2 PC para forçar o alvo (e adjacentes) a buscar cobertura, impondo -1 passo no próximo ataque deles.' },
      { id: 'olho_treinado', name: 'Olho Treinado', cost: '1 Estresse', desc: 'Conceda-se 1 Marcador de Estresse para receber +1 passo em Investigação e Percepção até o próximo Descanso Alerta.' },
      { id: 'controle_perimetro', name: 'Controle de Perímetro', cost: '2 PC', desc: 'Em confrontos urbanos ou de grupo, gaste 2 PC para impedir que um alvo adjacente recue ou fuja sem sofrer um ataque de oportunidade.' }
    ]
  },
  politico: {
    id: 'politico',
    name: 'Político',
    skills: { enganacao: 'd8', persuasao: 'd6' },
    abilities: [
      { id: 'promessas_falsas', name: 'Promessas Falsas', cost: '5 PC (1x/cena)', desc: 'Uma vez por cena, gaste 5 PC para remover 1 Marcador de Estresse de um aliado.' },
      { id: 'plano_desenvolvimento', name: 'Plano de Desenvolvimento', cost: '1 Vontade', desc: 'Gaste 1 Marcador de Vontade para reduzir os custos de uma melhoria de assentamento pela metade.' },
      { id: 'aplauso_plateia', name: 'Aplauso da Plateia', cost: 'Passiva (1x/cena)', desc: 'Ao passar em teste de Persuasão ou Performance diante de 3+ pessoas, recupera 2 PC.' },
      { id: 'pao_e_circo', name: 'Pão e Circo', cost: '2 PC', desc: 'Após ajudar uma comunidade ou sobrevivente, gaste 2 PC para negociar recompensa extra, suprimentos ou abrigo sem testes.' },
      { id: 'rede_contatos', name: 'Rede de Contatos', cost: '3 PC (1x/Arco)', desc: 'Em um assentamento ou região visitada, gaste 3 PC para conhecer alguém influente ou obter informação privilegiada sobre a facção local sem testes.' }
    ]
  },
  professor: {
    id: 'professor',
    name: 'Professor',
    skills: { investigacao: 'd8', empatia: 'd6' },
    abilities: [
      { id: 'aula_pratica', name: 'Aula Prática', cost: '3 PC (Desc. Seguro)', desc: 'Instrui um aliado em uma perícia treinada por você; até o próximo descanso, ele rola em d6 ou recebe +1 se já treinada.' },
      { id: 'conhecimento_enciclopedico', name: 'Conhecimento Enciclopédico', cost: '2 PC (1x/cena)', desc: 'Gaste 2 PC diante de objeto antigo, símbolo, doença, estrutura ou enigma para fazer 1 pergunta direta ao mestre sem rolar dados.' },
      { id: 'raciocinio_dedutivo', name: 'Raciocínio Dedutivo', cost: '1 Vontade', desc: 'Gaste 1 Marcador de Vontade para substituir qualquer teste de Percepção, Sobrevivência ou Persuasão por Investigação.' },
      { id: 'pausa_cafe', name: 'Pausa pro Café', cost: '1x / Dia', desc: 'Recebe +1 passo em CORPO até o fim da cena. Ao fim da cena, role 1d10 na tabela de Efeito de Estresse Temporário.' },
      { id: 'plano_contingencia', name: 'Plano de Contingência', cost: '3 PC', desc: 'No início de expedição ou combate, define palavra-chave tática; 1x na cena, um aliado pode usá-la para ignorar 1 penalidade de Estresse Temporário na rolagem.' }
    ]
  },
  religioso: {
    id: 'religioso',
    name: 'Religioso',
    skills: { empatia: 'd8', resiliencia: 'd6' },
    abilities: [
      { id: 'palavras_conforto', name: 'Palavras de Conforto', cost: '3 PC (Desc. Alerta)', desc: 'Durante Descanso Alerta, gaste 3 PC para orar/conversar com até 2 aliados, removendo 1 Marcador de Estresse de cada.' },
      { id: 'nao_perder_fe', name: 'Não Perder a Fé', cost: 'Reação + 2 Estresse', desc: 'Quando aliado adjacente cair a 0 PV ou sofrer ferimento crítico, receba 2 Estresse para estabilizá-lo e impedir ganho de Estresse pela queda (1x por Desc. Seguro).' },
      { id: 'confissao', name: 'Confissão', cost: 'Descanso Alerta', desc: 'Um aliado transfere 1 Marcador de Estresse dele para você; ambos recebem 1 Marcador de Vontade temporário até o próximo descanso.' },
      { id: 'palavra_esperanca', name: 'Palavra de Esperança', cost: '4 PC', desc: 'Gaste 4 PC para aumentar em +1 passo a Resiliência no próximo teste de até 3 aliados que possam ouvi-lo.' },
      { id: 'vigilia_silenciosa', name: 'Vigília Silenciosa', cost: 'Desc. Alerta', desc: 'Enquanto estiver acordado em oração ou vigília durante Descanso Alerta, aliados descansando não sofrem penalidade em Resiliência contra eventos psicológicos.' }
    ]
  },
  soldado: {
    id: 'soldado',
    name: 'Soldado',
    skills: { armas_fogo: 'd8', atletismo: 'd6' },
    abilities: [
      { id: 'si_vis_pacem', name: 'Si vis pacem...', cost: '2 PC', desc: 'Ao atacar com arma de fogo, gaste 2 PC para conceder +2 na Guarda contra ataques à distância a até 2 aliados visíveis até seu próximo turno.' },
      { id: 'para_bellum', name: '...para bellum', cost: 'Passiva', desc: 'Recebe +1 de dano com armas de fogo que utilizem Munição Pesada (fuzis, rifles de precisão, espingardas).' },
      { id: 'atirador_trincheira', name: 'Atirador de Trincheira', cost: '2 PC', desc: 'Sob cobertura parcial, gaste 2 PC para aumentar sua Guarda em +3 (ao invés de +2) até o início do seu próximo turno.' },
      { id: 'ptsd', name: 'PTSD', cost: '2 Estresse (1x/cena)', desc: 'Conceda-se 2 Marcadores de Estresse e realize dois ataques à distância adicionais utilizando armas de fogo leves.' },
      { id: 'fogo_supressao', name: 'Fogo de Supressão', cost: '1 PC + 2 Mun.', desc: 'Gaste 2 munições extras e 1 PC para impor -1 passo no próximo ataque de até 2 inimigos visíveis.' }
    ]
  },
  tecnico_informatica: {
    id: 'tecnico_informatica',
    name: 'Técnico em Informática',
    skills: { tecnologia: 'd8', investigacao: 'd6' },
    abilities: [
      { id: 'firewall_ignorado', name: 'Firewall Ignorado', cost: '1 Estresse', desc: 'Durante hacking, conceda-se 1 Marcador de Estresse para descobrir o número sorteado pelo Antihacking da senha atual.' },
      { id: 'otimizacao_senha', name: 'Otimização de Senha', cost: '4 PC (1x/Dia)', desc: 'Uma vez por dia, gaste 4 PC para desbloquear automaticamente um dos dados de uma senha de hacking sem gastar tentativas.' },
      { id: 'curto_circuito', name: 'Curto-Circuito', cost: '2 PC', desc: 'Gaste 2 PC e role Tecnologia para desativar um eletrônico ou causar descarga de 1d8 de dano em alvo a até 3m (quebra o aparelho).' },
      { id: 'hacking_eficiente', name: 'Hacking Eficiente', cost: '1 Vontade ou 1 Estresse', desc: '1x/dia, se um sistema travar por tentativas esgotadas, tente novamente reduzindo -1 passo em Tecnologia nessa tentativa.' },
      { id: 'invasao_camadas', name: 'Invasão em Camadas', cost: 'Passiva', desc: 'Ao lidar com sistemas protegidos por antihacking, ignora a primeira penalidade ou contra-medida de falha em Tecnologia.' }
    ]
  },
  trabalhador_rural: {
    id: 'trabalhador_rural',
    name: 'Trabalhador Rural',
    skills: { agricultura: 'd8', lidar_animais: 'd6' },
    abilities: [
      { id: 'instinto_campo', name: 'Instinto de Campo', cost: '3 PC', desc: 'Gaste 3 PC para prever clima próximo, achar água potável ou acalmar/conduzir animais domesticados sem rolar dados.' },
      { id: 'cultivo_colheita', name: 'Cultivo e Colheita', cost: '3 PC (Desc. Seguro)', desc: 'Organiza plantio/coleta local durante Descanso Seguro em acampamento, gerando 1d6 rações de comida adicionais.' },
      { id: 'ferramenta_trabalho', name: 'Ferramenta de Trabalho', cost: 'Passiva', desc: 'Recebe +1 em testes de acerto e dano ao utilizar armas brancas improvisadas ou ferramentas agrícolas pesadas.' },
      { id: 'cansaco_laboral', name: 'Cansaço Laboral', cost: '2 Estresse', desc: 'Receba 2 Marcadores de Estresse para ganhar +1 passo em qualquer atributo ou perícia (máx d12) até o fim da cena.' },
      { id: 'rastreador_solo', name: 'Rastreador de Solo', cost: 'Passiva', desc: 'Em áreas rurais ou de mata, recebe +1 passo em testes de Sobrevivência.' }
    ]
  },
  veterinario: {
    id: 'veterinario',
    name: 'Veterinário',
    skills: { lidar_animais: 'd8', medicina: 'd6' },
    abilities: [
      { id: 'anatomia_bruta', name: 'Anatomia Bruta', cost: 'Passiva', desc: 'Pode usar Lidar com Animais no lugar de Medicina para estabilizar ou tratar ferimentos (em humanos improvisados, com -1 passo).' },
      { id: 'faro_ameaca', name: 'Faro de Ameaça', cost: 'Passiva', desc: 'Percebe quando animais ou criaturas estão agitados ou prestes a atacar (+1 passo em Percepção envolvendo fauna e criaturas).' },
      { id: 'laco_campo', name: 'Laço de Campo', cost: 'Passiva (1x/cena)', desc: 'Se tiver um animal acompanhante, pode comandá-lo 1x por cena para distrair um inimigo próximo, impondo -1 passo no próximo ataque dele.' },
      { id: 'sedacao_rapida', name: 'Sedação Rápida', cost: 'Passiva', desc: 'Ao usar tranquilizantes ou venenos contra animais ou criaturas, aumenta a DT de resistência do alvo em +2.' },
      { id: 'manejo_emergencia', name: 'Manejo de Emergência', cost: '2 PC (1x/cena)', desc: 'Contra animal ou criatura hostil ferida (abaixo de 50% PV), gaste 2 PC para testar Lidar com Animais vs. Resiliência e forçá-la a recuar por 1 rodada.' }
    ]
  },
  vigia: {
    id: 'vigia',
    name: 'Vigia',
    skills: { percepcao: 'd8', sobrevivencia: 'd6' },
    abilities: [
      { id: 'turno_alerta', name: 'Turno Alerta', cost: 'Passiva', desc: 'Nunca fica Desprevenido no primeiro turno de combate; pode agir normalmente ou alertar 1 aliado próximo.' },
      { id: 'leitura_rastro', name: 'Leitura de Rastro', cost: 'Passiva', desc: 'Ao investigar pegadas, marcas de pneus ou restos de acampamento, descobre automaticamente quantas pessoas passaram e há quanto tempo (máx. 24h).' },
      { id: 'olho_horizonte', name: 'Olho na Linha do Horizonte', cost: 'Passiva', desc: 'Em posições elevadas ou de guarda, dobra o alcance efetivo de testes de Percepção para notar emboscadas e movimentação.' },
      { id: 'sinal_silencioso', name: 'Sinal Silencioso', cost: '1 PC (1x/cena)', desc: 'Gaste 1 PC para reposicionar até 2 aliados em 3m antes de a iniciativa começar, caso você tenha avistado a ameaça primeiro.' },
      { id: 'alarme_imediato', name: 'Alarme Imediato', cost: 'Passiva', desc: 'Sempre que vencer um teste de Percepção para notar emboscada ou aproximação furtiva, aliados a até 9m recebem +1 passo na primeira ação ou reação da cena.' }
    ]
  },
  ex_cultista: {
    id: 'ex_cultista',
    name: 'Ex-Cultista',
    paranormal: true,
    skills: { ocultismo: 'd8', enganacao: 'd6' },
    abilities: [
      { id: 'pacto_menor', name: 'Pacto Menor', cost: 'Passiva', desc: 'Começa o jogo já conhecendo 1 Ritual de Grau I à sua escolha.' },
      { id: 'sangue_simbolo', name: 'Sangue no Símbolo', cost: '1d4 Dano em si', desc: 'Ao conjurar um ritual, pode sofrer 1d4 de dano em si mesmo para pagar todo o custo em PC do ritual.' },
      { id: 'olhar_seita', name: 'Olhar de Seita', cost: 'Passiva', desc: 'Reconhece automaticamente símbolos, hierarquias e intenções de cultos humanos sem precisar rolar dados.' },
      { id: 'mente_calejada', name: 'Mente Calejada', cost: 'Passiva', desc: 'Recebe +1 passo em testes de Resiliência contra o traço Presença Aterradora.' },
      { id: 'sacrificio_calculado', name: 'Sacrifício Calculado', cost: 'Passiva (1x/cena)', desc: 'Uma vez por cena, ao receber um Marcador de Estresse por falha ritualística, recupera 3 PC.' }
    ]
  },
  exorcista: {
    id: 'exorcista',
    name: 'Exorcista',
    paranormal: true,
    skills: { ocultismo: 'd8', armas_brancas: 'd6' },
    abilities: [
      { id: 'lamina_consagrada', name: 'Lâmina Consagrada', cost: 'Desc. Seguro', desc: 'Durante um Descanso Seguro, prepara uma arma branca para causar +2 de dano contra criaturas paranormais até o próximo descanso.' },
      { id: 'circulo_protecao', name: 'Círculo de Proteção', cost: '3 PC + 1 Ação', desc: 'Gaste 3 PC e 1 ação principal para traçar um círculo no chão (3m) que concede +2 na Guarda contra criaturas paranormais.' },
      { id: 'expulsar_presenca', name: 'Expulsar Presença', cost: '2 PC', desc: 'Gaste 2 PC para forçar uma criatura paranormal em alcance curto a recuar 3m se falhar em teste oposto de ALMA + Ocultismo.' },
      { id: 'escudo_fe', name: 'Escudo de Fé', cost: '1 Vontade (1x/cena)', desc: 'Uma vez por cena, gaste 1 Marcador de Vontade para anular um efeito de possessão ou controle mental em você ou aliado adjacente.' },
      { id: 'golpe_purificador', name: 'Golpe Purificador', cost: '2 PC', desc: 'Ao acertar uma criatura paranormal com arma branca, gaste 2 PC para ignorar a redução de dano do traço Intangível / Etéreo.' }
    ]
  },
  ocultista: {
    id: 'ocultista',
    name: 'Ocultista',
    paranormal: true,
    skills: { ocultismo: 'd8', resiliencia: 'd6' },
    abilities: [
      { id: 'grimorio_inicial', name: 'Grimório Inicial', cost: 'Passiva', desc: 'Começa o jogo já conhecendo 2 Rituais de Grau I à sua escolha.' },
      { id: 'sigilo_rapido', name: 'Sigilo Rápido', cost: '+2 PC', desc: 'Gaste 2 PC extras para conjurar um ritual de Grau I durante a Fase de Ataques (no lugar de atacar).' },
      { id: 'economia_eterea', name: 'Economia Etérea', cost: 'Passiva', desc: 'Reduz em 1 o custo em PC de qualquer ritual que conjurar (mínimo de 1 PC).' },
      { id: 'contra_ritual', name: 'Contra-Ritual', cost: 'Reação + 3 PC', desc: 'Gaste 3 PC e sua reação para tentar anular o ritual de outro conjurador em um teste oposto de Ocultismo.' },
      { id: 'mente_preparada', name: 'Mente Preparada', cost: 'Passiva', desc: 'Recebe +1 passo em testes de Resiliência provocados por falhas ou efeitos paranormais.' }
    ]
  },
  parapsicologo: {
    id: 'parapsicologo',
    name: 'Parapsicólogo',
    paranormal: true,
    skills: { investigacao: 'd8', ocultismo: 'd6' },
    abilities: [
      { id: 'catalogar_anomalia', name: 'Catalogar Anomalia', cost: '2 PC', desc: 'Gaste 2 PC ao observar uma criatura paranormal para descobrir automaticamente o seu Enigma ou fraqueza específica.' },
      { id: 'registro_audio', name: 'Registro em Áudio', cost: '1 PC', desc: 'Quando falha em um teste de Ocultismo para identificar um fenômeno, gaste 1 PC para refazer o teste.' },
      { id: 'equipamento_calibrado', name: 'Equipamento Calibrado', cost: 'Passiva', desc: 'Recebe +1 passo em testes de Percepção para detectar criaturas camufladas ou etéreas usando sensores ou lanternas.' },
      { id: 'desmistificar', name: 'Desmistificar', cost: '2 PC (1x/cena)', desc: 'Uma vez por cena, gaste 2 PC para remover o Dado de Medo ativo de um aliado adjacente.' },
      { id: 'hipotese_rapida', name: 'Hipótese Rápida', cost: 'Passiva', desc: 'Pode usar Investigação no lugar de Ocultismo ao tentar decifrar ou aprender um novo ritual em campo.' }
    ]
  }
};

export const GENERAL_ABILITIES = [
  { id: 'aumento_pericia', name: 'Aumento de Passo em Perícia', repeatable: true, prereqText: 'Repetível', desc: 'Aumente o passo de dados de até duas perícias em +1, ou uma perícia em +2 passos (até o máximo de d12).' },
  { id: 'aumento_atributo', name: 'Aumento de Passo em Atributo', maxCount: 2, prereqText: 'Máx. 2 vezes', desc: 'Aumente o passo de dado de um atributo em +1 passo (até o máximo de d12).' },
  { id: 'pes_leves', name: 'Pés Leves', prereqSkill: { id: 'furtividade', min: 'd6' }, prereqText: 'Furtividade d6+', desc: 'Durante cena de furtividade, gaste 1 PC para rolar +1d4 adicional no teste.' },
  { id: 'mente_blindada', name: 'Mente Blindada', prereqSkill: { id: 'resiliencia', min: 'd6' }, prereqText: 'Resiliência d6+', desc: 'Uma vez por cena, ao falhar em teste de Resiliência contra medo ou intimidação, gaste 2 PC para refazer o teste.' },
  { id: 'mochileiro', name: 'Mochileiro', prereqText: 'Nenhum', desc: 'Sua capacidade máxima de carga aumenta em +4 slots fixos (totalizando 24 slots base).' },
  { id: 'recuperacao_rapida', name: 'Recuperação Rápida', prereqText: 'Nenhum', desc: 'Durante qualquer Descanso Alerta ou Descanso Seguro, você recupera +2 PV e +2 PC adicionais.' },
  { id: 'metabolismo_bruto', name: 'Metabolismo Bruto', prereqText: 'Nenhum', desc: 'Por 5 PC, ignora penalidades de uma situação extrema (Fome, Sede, Frio ou Calor extremo) até o fim da condição.' },
  { id: 'saque_veloz', name: 'Saque Veloz', prereqText: 'Nenhum', desc: 'Pode sacar, guardar ou trocar uma arma ou item do inventário gastando 2 PC mesmo após concluir a Fase de Preparação.' },
  { id: 'mira_firme', name: 'Mira Firme', prereqSkill: { id: 'armas_fogo', min: 'd8' }, prereqText: 'Armas de Fogo d8+', desc: 'Ignora penalidades de curta distância em armas de alcance médio/longo e gasta 2 PC para ignorar cobertura parcial.' },
  { id: 'golpe_pesado', name: 'Golpe Pesado', prereqText: 'Nenhum', desc: 'Ao realizar ataque corpo a corpo com arma branca ou desarmado, gaste 2 PC para adicionar +1d4 ao dano.' },
  { id: 'combate_duas_maos', name: 'Combate com Duas Mãos', prereqAnySkill: [{ id: 'armas_brancas', min: 'd6' }, { id: 'briga', min: 'd6' }], prereqText: 'Armas Brancas ou Briga d6+', desc: 'Empunhando duas armas leves ou desarmado, gaste 3 PC para ataque adicional com a outra mão (causa metade do dano, mín. 1).' },
  { id: 'casca_grossa', name: 'Casca-Grossa', prereqLevel: 5, prereqText: 'Nível 5+', desc: 'Seus PV máximos aumentam em +3 permanentemente e você recebe +1 em testes de CORPO contra empurrões, quedas e agarrões.' },
  { id: 'sangue_frio', name: 'Sangue-Frio', prereqText: 'Nenhum', desc: 'Uma vez por cena, ao sofrer um efeito que causaria Estresse ou pânico, reduza o ganho de Marcadores de Estresse em 1 (mínimo 0).' },
  { id: 'mao_firme_crise', name: 'Mão Firme em Crise', prereqText: 'Nenhum', desc: 'Você não sofre penalidade de passos por estar com menos da metade dos PV em testes de Medicina, Explosivos ou Tecnologia.' },
  { id: 'olhar_sucateiro', name: 'Olhar de Sucateiro', prereqText: 'Nenhum', desc: 'Ao vasculhar ruínas, veículos ou depósitos, encontra 1 item utilitário comum ou munição extra (definido pelo mestre) 1x por cena de busca.' },
  { id: 'tatica_flanco', name: 'Tática de Flanco', prereqText: 'Nenhum', desc: 'Quando ataca um inimigo engajado em combate corpo a corpo com um aliado, soma +1d4 ao resultado do ataque.' },
  { id: 'lideranca_campo', name: 'Liderança de Campo', prereqText: 'Nenhum', desc: 'Uma vez por cena, gaste 1 PC como ação pequena para conceder +1 passo no próximo teste de um aliado que possa ouvi-lo.' },
  { id: 'passo_silencioso_grupo', name: 'Passo Silencioso em Grupo', prereqSkill: { id: 'furtividade', min: 'd6' }, prereqText: 'Furtividade d6+', desc: 'Ao guiar aliados em cena de furtividade, até 2 aliados próximos podem usar o seu resultado de Furtividade (com -1 passo) em vez de rolar o próprio.' }
];

export const SKILLS_DATA = [
  { id: 'agricultura', name: 'Agricultura', cat: 'TÉCNICAS', defaultAttr: 'intelecto' },
  { id: 'biologia', name: 'Biologia', cat: 'TÉCNICAS', defaultAttr: 'intelecto' },
  { id: 'crime', name: 'Crime', cat: 'TÉCNICAS', defaultAttr: 'intelecto', subsystem: 'lockpick' },
  { id: 'engenharia', name: 'Engenharia', cat: 'TÉCNICAS', defaultAttr: 'intelecto' },
  { id: 'mecanica', name: 'Mecânica', cat: 'TÉCNICAS', defaultAttr: 'intelecto' },
  { id: 'medicina', name: 'Medicina', cat: 'TÉCNICAS', defaultAttr: 'intelecto' },
  { id: 'quimica', name: 'Química', cat: 'TÉCNICAS', defaultAttr: 'intelecto' },
  { id: 'tecnologia', name: 'Tecnologia', cat: 'TÉCNICAS', defaultAttr: 'intelecto', subsystem: 'hacking' },
  { id: 'ocultismo', name: 'Ocultismo', cat: 'TÉCNICAS', defaultAttr: 'intelecto', paranormal: true },
  { id: 'empatia', name: 'Empatia', cat: 'SOCIAIS', defaultAttr: 'alma' },
  { id: 'enganacao', name: 'Enganação', cat: 'SOCIAIS', defaultAttr: 'alma' },
  { id: 'intimidacao', name: 'Intimidação', cat: 'SOCIAIS', defaultAttr: 'alma' },
  { id: 'lidar_animais', name: 'Lidar com Animais', cat: 'SOCIAIS', defaultAttr: 'alma' },
  { id: 'performance', name: 'Performance', cat: 'SOCIAIS', defaultAttr: 'alma' },
  { id: 'persuasao', name: 'Persuasão', cat: 'SOCIAIS', defaultAttr: 'alma' },
  { id: 'resiliencia', name: 'Resiliência', cat: 'SOCIAIS', defaultAttr: 'alma' },
  { id: 'armas_brancas', name: 'Armas Brancas', cat: 'COMBATE', defaultAttr: 'corpo' },
  { id: 'armas_fogo', name: 'Armas de Fogo (Disparo)', cat: 'COMBATE', defaultAttr: 'corpo' },
  { id: 'briga', name: 'Briga', cat: 'COMBATE', defaultAttr: 'corpo' },
  { id: 'explosivos', name: 'Explosivos', cat: 'COMBATE', defaultAttr: 'corpo', subsystem: 'explosives' },
  { id: 'furtividade', name: 'Furtividade', cat: 'COMBATE', defaultAttr: 'corpo', subsystem: 'stealth' },
  { id: 'reflexos', name: 'Reflexos', cat: 'COMBATE', defaultAttr: 'corpo' },
  { id: 'atletismo', name: 'Atletismo', cat: 'GERAIS', defaultAttr: 'corpo', subsystem: 'balance' },
  { id: 'investigacao', name: 'Investigação', cat: 'GERAIS', defaultAttr: 'intelecto' },
  { id: 'percepcao', name: 'Percepção', cat: 'GERAIS', defaultAttr: 'intelecto' },
  { id: 'pilotagem', name: 'Pilotagem', cat: 'GERAIS', defaultAttr: 'corpo' },
  { id: 'sobrevivencia', name: 'Sobrevivência', cat: 'GERAIS', defaultAttr: 'intelecto' }
];

export const CONDITIONS_DATA = [
  { id: 'agarrado', name: 'Agarrado', speedZero: true, effect: 'Deslocamento = 0. Escape com teste oposto de Briga ou Atletismo.' },
  { id: 'asfixiado', name: 'Asfixiado', effect: 'Prende o ar por Max(CORPO)/2 rodadas (+2 com Treinamento de Incêndio); depois perde 1d6 PV/rodada.' },
  { id: 'caido', name: 'Caído', effect: 'Ataques corpo a corpo contra você recebem +2; à distância sofrem -2. Levantar custa metade do deslocamento.' },
  { id: 'desprevenido', name: 'Desprevenido', guardaMod: -2, effect: 'Guarda -2 contra quem surpreendeu e não pode usar Reações até agir.' },
  { id: 'exausto', name: 'Exausto', halfSpeed: true, effect: '-1 passo em todos os testes físicos e deslocamento pela metade até Descanso Seguro.' },
  { id: 'hipotermia', name: 'Hipotermia / Hipertermia', guardaMod: -1, halfSpeed: true, effect: 'Deslocamento pela metade, Guarda -1 e sofre +1 de dano extra de qualquer ataque.' },
  { id: 'inconsciente', name: 'Inconsciente', speedZero: true, effect: 'Desacordado, Caído, sem ações/reações. Ataques corpo a corpo acertam automaticamente.' },
  { id: 'morrendo', name: 'Morrendo (0 PV)', speedZero: true, effect: 'Sobrevive por apenas 3 rodadas se não for estabilizado (Medicina DT 12 + Dano Excedente).' },
  { id: 'paralisado', name: 'Paralisado', guardaMod: -2, speedZero: true, effect: 'Incapaz de mover ou falar, sem ações/reações e sofre -2 na Guarda.' },
  { id: 'fome', name: 'Fome (24h+)', halfSpeed: true, effect: 'Impõe Exausto, -1 passo em CORPO, deslocamento metade e -1 fixo em testes físicos.' },
  { id: 'sede', name: 'Sede (24h+)', halfSpeed: true, effect: '-1 passo em INTELECTO, deslocamento metade e -1 fixo em testes de INTELECTO e perícias mentais.' }
];

export const TEMP_STRESS_TABLE = [
  { roll: 1, title: 'Redução de Passo em Perícias Mentais', desc: 'Sofre -1 passo em perícias mentais (Investigação, Medicina, Engenharia, Tecnologia, Química) até o fim da cena.' },
  { roll: 2, title: 'Redução de Passo em um Atributo', desc: 'Escolha (ou role) um atributo (CORPO, INTELECTO ou ALMA) para sofrer -1 passo até o fim da cena.' },
  { roll: 3, title: 'Redução de Passo em Perícias Físicas', desc: 'Sofre -1 passo em perícias físicas e de combate (Atletismo, Armas Brancas, Armas de Fogo, Briga, Furtividade, Reflexos) até o fim da cena.' },
  { roll: 4, title: 'Redução de Passo em Perícias Emocionais', desc: 'Sofre -1 passo em perícias sociais (Empatia, Enganação, Intimidação, Persuasão, Performance, Resiliência) até o fim da cena.' },
  { roll: 5, title: 'Dado de Medo', desc: 'Passa a rolar um Dado de Medo (d6 a d10, definido pelo mestre) em todos os testes até vencer o pavor ou gastar 1 Vontade.', activatesFear: true },
  { roll: 6, title: 'Perda de PV (1d4)', desc: 'Colapso físico ou hemorragia súbita. Perde 1d4 PV imediatamente.', immediateEffect: 'pv' },
  { roll: 7, title: 'Perda de PC (1d4)', desc: 'Concentração estilhaçada sob pressão. Perde 1d4 PC imediatamente.', immediateEffect: 'pc' },
  { roll: 8, title: 'Perda de Vontade', desc: 'Perde 1 Marcador de Vontade atual (se possuir algum).', immediateEffect: 'will' },
  { roll: 9, title: 'Perda da Próxima Rodada', desc: 'Choque paralisa seu corpo. Perde todas as ações na próxima rodada de combate (ou próxima ação significativa).' },
  { roll: 10, title: 'Nada', desc: 'Por teimosia ou instinto, você respira fundo e segue em frente sem sofrer efeito temporário.' }
];

export const PERM_STRESS_TABLE = [
  { roll: 1, label: '1. Redução de PV Permanente (-2 PV Máx.)', desc: 'Seus PV máximos diminuem em -2 permanentemente.' },
  { roll: 2, label: '2. Redução de PC Permanente (-2 PC Máx.)', desc: 'Seus PC máximos diminuem em -2 permanentemente.' },
  { roll: 3, label: '3. Redução de Vontade Permanente (-1 Espaço)', desc: 'Seu limite máximo de Marcadores de Vontade diminui em 1 permanentemente.' },
  { roll: 4, label: '4. Redução de Passo em Atributo (-1 Passo)', desc: 'Reduza em -1 passo um atributo à escolha do mestre (mín. d4).', needsTarget: 'attr' },
  { roll: 5, label: '5. Redução de Passo em Perícia (-1 Passo)', desc: 'Reduza em -1 passo uma perícia treinada (mín. d4).', needsTarget: 'skill' },
  { roll: 6, label: '6. Paranoia Severa (Ajudar custa 1 PC)', desc: 'Não pode receber benefícios da ação Ajudar sem gastar 1 PC.' },
  { roll: 7, label: '7. Mente Instável (-1 fixo em INTELECTO)', desc: 'Sofre -1 fixo em todos os testes de INTELECTO.' },
  { roll: 8, label: '8. Mão Trêmula (-1 fixo em CORPO)', desc: 'Sofre -1 fixo em todos os testes de CORPO.' },
  { roll: 9, label: '9. Alma Cansada (-1 fixo em ALMA)', desc: 'Sofre -1 fixo em todos os testes de ALMA.' },
  { roll: 10, label: '10. Nada (Sem Sequela desta vez)', desc: 'Sua mente suportou o limite máximo sem carregar sequela permanente.' }
];

export const LOCK_DURABILITIES = [
  { id: 'precaria', name: 'Precária', min: 1, max: 2, defaultMax: 2 },
  { id: 'pessima', name: 'Péssimo estado', min: 3, max: 6, defaultMax: 5 },
  { id: 'boa', name: 'Bom estado', min: 7, max: 12, defaultMax: 10 },
  { id: 'otima', name: 'Ótimas condições', min: 15, max: 15, defaultMax: 15 }
];

export const HACKING_LEVELS = {
  1: { keys: 2, diceRange: [4, 6, 8], maxTop: 1, topDie: 8, diceCount: [3, 3], antiFrom: 99, antiCount: 0, label: 'Nível 1 (1–2 Chaves, d4–d8, sem Antihacking)' },
  2: { keys: 2, diceRange: [6, 8, 10], maxTop: 1, topDie: 10, diceCount: [3, 3], antiFrom: 99, antiCount: 0, label: 'Nível 2 (2 Chaves, d6–d10, sem Antihacking)' },
  3: { keys: 3, diceRange: [4, 6, 8, 10], maxTop: 4, topDie: 10, diceCount: [3, 4], antiFrom: 3, antiCount: 1, label: 'Nível 3 (3 Chaves, até 4 dados d4–d10, 1 Antihacking na 3ª)' },
  4: { keys: 4, diceRange: [4, 6, 8, 10, 12], maxTop: 4, topDie: 12, diceCount: [3, 4], antiFrom: 3, antiCount: 1, label: 'Nível 4 (4 Chaves, até 4 dados d4–d12, 1 Antihacking na 3ª e 4ª)' },
  5: { keys: 5, diceRange: [4, 6, 8, 10, 12, 20], maxTop: 2, topDie: 20, diceCount: [3, 4], antiFrom: 3, antiCount: 2, label: 'Nível 5 (5 Chaves, d4–d20, 2 Antihacking a partir da 3ª)' }
};

export const CATALOG_ITEMS = [
  // ARMAS BRANCAS
  { id: 'soco_ingles', cat: 'melee', name: 'Soco Inglês', damage: 'RB + 1', slots: 1, range: 'Corpo a Corpo', weightClass: 'light', props: ['Leve', 'Contundente', 'Usa Briga'], desc: 'Utiliza a perícia Briga ao invés de Armas Brancas. Pode ser empunhado com outra arma leve.' },
  { id: 'faca', cat: 'melee', name: 'Faca', damage: 'RB + 2', slots: 1, range: 'Corpo a Corpo', weightClass: 'light', props: ['Leve', 'Cortante/Perfurante', 'Arremesso (Curto)'], desc: 'Lâmina tática ou de caça. Fácil de ocultar e arremessável a alcance curto.' },
  { id: 'martelo', cat: 'melee', name: 'Martelo', damage: 'RB + 2', slots: 1, range: 'Corpo a Corpo', weightClass: 'light', props: ['Leve', 'Contundente', 'Ferramenta'], desc: 'Útil para reparos e barricadas; impacto concentrado quebra ossos e fechaduras frágeis.' },
  { id: 'machadinha', cat: 'melee', name: 'Machadinha', damage: 'RB + 2', slots: 1, range: 'Corpo a Corpo', weightClass: 'light', props: ['Leve', 'Cortante', 'Arremesso (Curto)', 'Ferramenta'], desc: 'Compacta e versátil para cortar lenha, combate próximo ou arremesso.' },
  { id: 'bastao', cat: 'melee', name: 'Bastão', damage: 'RB + 2', slots: 1, range: 'Corpo a Corpo', weightClass: 'normal', props: ['Contundente'], desc: 'Cassetete policial, taco de beisebol ou cano de ferro reforçado.' },
  { id: 'facao', cat: 'melee', name: 'Facão', damage: 'RB + 3', slots: 1, range: 'Corpo a Corpo', weightClass: 'normal', props: ['Cortante', 'Ferramenta'], desc: 'Lâmina longa e resistente muito confiável contra infectados.' },
  { id: 'foice', cat: 'melee', name: 'Foice', damage: 'RB + 3', slots: 1, range: 'Corpo a Corpo', weightClass: 'normal', props: ['Cortante', 'Ferramenta'], desc: 'Ferramenta agrícola de lâmina curva capaz de enganchar e dilacerar alvos.' },
  { id: 'lanca', cat: 'melee', name: 'Lança', damage: 'RB + 3', slots: 2, range: 'Estendido (3m / 2 quad.)', weightClass: 'normal', props: ['Perfurante', 'Alcance Estendido', 'Arremesso (Curto)'], desc: 'Permite atacar a 2 quadrados de distância mantendo ameaças afastadas.' },
  { id: 'enxada', cat: 'melee', name: 'Enxada', damage: 'RB + 3', slots: 2, range: 'Corpo a Corpo', weightClass: 'heavy', props: ['Pesada', 'Contundente/Cortante', 'Ferramenta'], desc: 'Exige duas mãos para manejo eficaz (-1 passo se usada com uma mão).' },
  { id: 'pa', cat: 'melee', name: 'Pá', damage: 'RB + 3', slots: 2, range: 'Corpo a Corpo', weightClass: 'heavy', props: ['Pesada', 'Contundente', 'Ferramenta'], desc: 'Pá militar dobrável ou pá de obra. Exige duas mãos.' },
  { id: 'espada', cat: 'melee', name: 'Espada', damage: 'RB + 4', slots: 2, range: 'Corpo a Corpo', weightClass: 'normal', props: ['Cortante', 'Aparar'], desc: 'Permite gastar sua Reação para aparar um golpe corpo a corpo, recebendo +1 na Guarda contra aquele ataque.' },
  { id: 'machado', cat: 'melee', name: 'Machado', damage: 'RB + 4', slots: 2, range: 'Corpo a Corpo', weightClass: 'heavy', props: ['Pesada', 'Cortante', 'Ferramenta'], desc: 'Exige duas mãos. Concede +1 em testes de Atletismo para arrombar portas e barricadas.' },
  { id: 'pe_de_cabra', cat: 'melee', name: 'Pé de Cabra', damage: 'RB + 2', slots: 1, range: 'Corpo a Corpo', weightClass: 'normal', props: ['Contundente', 'Ferramenta', '+1 Atletismo (Arrombar)'], desc: 'Concede +1 em testes de Atletismo para arrombar portas, caixas e fechaduras.' },
  { id: 'taco_pregos', cat: 'melee', name: 'Taco com Pregos', damage: 'RB + 3', slots: 2, range: 'Corpo a Corpo', weightClass: 'heavy', props: ['Pesada', 'Contundente/Perfurante', 'Improvisada'], desc: 'Taco de madeira cravejado com pregos ou parafusos. Exige duas mãos.' },
  { id: 'marreta', cat: 'melee', name: 'Marreta', damage: 'RB + 4', slots: 2, range: 'Corpo a Corpo', weightClass: 'heavy', props: ['Pesada', 'Contundente', 'Ferramenta', 'Ignora 1 PP rígido'], desc: 'Exige duas mãos. Concede +2 em Atletismo para destruir barricadas e ignora 1 PP de proteções rígidas.' },
  { id: 'serra_eletrica', cat: 'melee', name: 'Serra Elétrica', damage: 'RB + 6', slots: 3, range: 'Corpo a Corpo', weightClass: 'heavy', isChainsaw: true, props: ['Pesada', 'Cortante', 'Barulhenta', 'Combustível', 'Defeito'], desc: 'Consome 1 unidade de combustível por cena de combate. Rugido atrai ameaças num raio de centenas de metros.' },

  // ARMAS À DISTÂNCIA
  { id: 'estilingue', cat: 'ranged', name: 'Estilingue', damage: 'RB + 1', slots: 1, range: 'Curto (9m)', cap: 1, ammoType: 'pedras', weightClass: 'light', reliable: true, props: ['Leve', 'Silenciosa'], desc: 'Dispara pedras ou esferas metálicas sem fazer barulho.' },
  { id: 'besta_leve', cat: 'ranged', name: 'Besta Leve', damage: 'RB + 2', slots: 1, range: 'Curto (9m)', cap: 1, ammoType: 'flechas', weightClass: 'light', props: ['Leve', 'Silenciosa', 'Recarga (Ação Pequena)', 'Defeito'], desc: 'Operada com uma mão; recarregada na Fase de Preparação com Ação Pequena.' },
  { id: 'arco', cat: 'ranged', name: 'Arco', damage: 'RB + 3', slots: 2, range: 'Médio (24m)', cap: 1, ammoType: 'flechas', weightClass: 'heavy', props: ['Pesada', 'Silenciosa', 'Recupera Flechas'], desc: 'Exige duas mãos. Permite recuperar metade das flechas disparadas após o combate.' },
  { id: 'pistola', cat: 'ranged', name: 'Pistola', damage: 'RB + 3', slots: 1, range: 'Curto (9m)', cap: 12, ammoType: 'municao_leve', weightClass: 'light', props: ['Leve', 'Semiautomática', 'Defeito'], desc: 'Pistola semiautomática comum (9mm ou .40). Fácil de sacar.' },
  { id: 'revolver', cat: 'ranged', name: 'Revólver', damage: 'RB + 4', slots: 1, range: 'Curto (9m)', cap: 6, ammoType: 'municao_leve', weightClass: 'light', reliable: true, props: ['Leve', 'Confiável (Nunca trava)'], desc: 'Arma de tambor (.38). Nunca trava em caso de Falha Crítica.' },
  { id: 'arco_composto', cat: 'ranged', name: 'Arco Composto', damage: 'RB + 4', slots: 2, range: 'Médio (24m)', cap: 1, ammoType: 'flechas', weightClass: 'heavy', reqCorpo: 'd8', props: ['Pesada', 'Silenciosa', 'Exige CORPO d8+', 'Recupera Flechas'], desc: 'Alta tensão; exige CORPO d8 ou superior para ser puxado corretamente.' },
  { id: 'besta_pesada', cat: 'ranged', name: 'Besta Pesada', damage: 'RB + 4', slots: 2, range: 'Médio (24m)', cap: 1, ammoType: 'flechas', weightClass: 'heavy', props: ['Pesada', 'Silenciosa', 'Recarga (Ação Principal)', 'Defeito'], desc: 'Perfura proteções leves em silêncio. Exige Ação Principal na Preparação para recarregar.' },
  { id: 'submetralhadora', cat: 'ranged', name: 'Submetralhadora', damage: 'RB + 4', slots: 2, range: 'Curto (9m)', cap: 20, ammoType: 'municao_leve', weightClass: 'normal', hasBurst: true, props: ['Rajada (4 munições -> RA)', 'Defeito'], desc: 'Ao disparar, pode optar por Rajada gastando 4 munições de uma vez para usar a RA no dano.' },
  { id: 'espingarda', cat: 'ranged', name: 'Espingarda', damage: 'RB + 5', slots: 2, range: 'Curto (9m)', cap: 6, ammoType: 'municao_pesada', weightClass: 'heavy', props: ['Pesada', 'Munição Pesada', 'Queima-Roupa (+1 dano <= 3m)', 'Defeito'], desc: 'Escopeta calibre 12. Causa +1 de dano adicional se o alvo estiver a até 3m (2 quadrados).' },
  { id: 'fuzil', cat: 'ranged', name: 'Fuzil', damage: 'RB + 5', slots: 3, range: 'Médio (24m)', cap: 20, ammoType: 'municao_pesada', weightClass: 'heavy', props: ['Pesada', 'Munição Pesada', 'Defeito'], desc: 'Rifle militar de assalto de alto calibre.' },
  { id: 'rifle_precisao', cat: 'ranged', name: 'Rifle de Precisão', damage: 'RB + 6', slots: 3, range: 'Longo (60m)', cap: 5, ammoType: 'municao_pesada', weightClass: 'heavy', props: ['Pesada', 'Munição Pesada', 'Mira Telescópica', 'Defeito'], desc: 'Armado com luneta óptica para abates a longa distância.' },
  { id: 'sinalizador', cat: 'ranged', name: 'Sinalizador', damage: 'RB + 2 (Fogo)', slots: 1, range: 'Médio (24m)', cap: 1, ammoType: 'sinalizador', weightClass: 'light', props: ['Leve', 'Incendiária', 'Barulhenta'], desc: 'Ilumina áreas escuras, pode incendiar combustível/objetos inflamáveis, mas atrai ameaças.' },
  { id: 'escopeta_serrada', cat: 'ranged', name: 'Escopeta Serrada', damage: 'RB + 5', slots: 1, range: 'Curto (9m)', cap: 2, ammoType: 'municao_pesada', weightClass: 'light', props: ['Leve', 'Munição Pesada', 'Queima-Roupa (+2 dano <= 3m)', 'Defeito'], desc: 'Versão compacta (1 slot). Causa +2 de dano a até 3m (2 quad.), mas comporta apenas 2 cartuchos.' },
  { id: 'carabina_caca', cat: 'ranged', name: 'Carabina de Caça', damage: 'RB + 4', slots: 2, range: 'Médio (24m)', cap: 6, ammoType: 'municao_pesada', weightClass: 'heavy', props: ['Pesada', 'Munição Pesada', 'Defeito'], desc: 'Rifle leve civil comum em zonas rurais; bom equilíbrio entre alcance, precisão e peso.' },

  // EXPLOSIVOS
  { id: 'molotov', cat: 'explosives', name: 'Coquetel Molotov', damage: '1d6 fogo/rodada', slots: 1, range: 'Curto (9m)', stackable: false, isExplosive: true, props: ['Arremesso', 'Área (3m / 2 quad.)'], desc: 'Queima uma área de 3m por 3 rodadas, causando 1d6 de dano de fogo/rodada.' },
  { id: 'granada', cat: 'explosives', name: 'Granada de Fragmentação', damage: '2d6 + 4', slots: 1, range: 'Curto (9m)', stackable: false, isExplosive: true, props: ['Arremesso', 'Área (4,5m / 3 quad.)'], desc: 'Estilhaços em raio de 4,5m (CORPO + Reflexos DT 12 reduz dano pela metade).' },
  { id: 'mina_proximidade', cat: 'explosives', name: 'Mina de Proximidade', damage: '2d6 + 4', slots: 1, range: 'Instalação', stackable: false, isExplosive: true, props: ['Armadilha', 'Área (3m / 2 quad.)'], desc: 'Exige armar com Explosivos. Detona automaticamente quando alguém entra no espaço.' },
  { id: 'explosivo_remoto', cat: 'explosives', name: 'Explosivo Remoto', damage: '3d6 + 6', slots: 2, range: 'Instalação', stackable: false, isExplosive: true, props: ['Detonação Remota', 'Área (6m / 4 quad.)', 'Demolição'], desc: 'Carga plástica/dinamite com detonador. Derruba paredes, portões reforçados e veículos.' },
  { id: 'bomba_fumaca', cat: 'explosives', name: 'Bomba de Fumaça', damage: '0', slots: 1, range: 'Curto (9m)', stackable: false, isExplosive: true, props: ['Arremesso', 'Área (4,5m / 3 quad.)', 'Cobertura/Fumaça'], desc: 'Libera fumaça densa por 3 rodadas (-1 passo em disparos na nuvem; Bombeiros ignoram).' },
  { id: 'frasco_acido', cat: 'explosives', name: 'Frasco de Ácido', damage: '1d6 + 2', slots: 1, range: 'Curto (9m)', stackable: false, isExplosive: true, props: ['Arremesso', 'Corrosiva (-2 PP Temp)', '1d4 contínuo'], desc: 'Reduz em -2 PP temporários da proteção/escudo e causa 1d4 adicional no próximo turno se não lavado.' },

  // PROTEÇÕES
  { id: 'protecao_leve', cat: 'armor', name: 'Proteção Leve', slots: 1, guardaBonus: 2, ppPerm: 0, props: ['+2 Guarda', 'Leve', 'Flexível'], desc: 'Jaquetas de couro grosso ou roupas de motociclista. Não atrapalha movimentos.' },
  { id: 'protecao_pesada', cat: 'armor', name: 'Proteção Pesada', slots: 4, guardaBonus: 0, ppPerm: 2, armorPenalty: true, props: ['2 PP Permanentes', 'Pesada (-1 passo Furtividade/Atletismo)'], desc: 'Placas metálicas ou traje tático pesado. Reduz em 2 pontos cada golpe recebido continuamente.' },
  { id: 'colete_policial', cat: 'armor', name: 'Colete Policial', slots: 2, guardaBonus: 0, ppTempMax: 4, props: ['4 PP Temporários', 'Blindagem Absorvente'], desc: 'Absorve até 4 pontos de dano sofridos; após zerar, precisa ser reparado com Mecânica ou Engenharia.' },
  { id: 'capacete', cat: 'armor', name: 'Capacete', slots: 1, guardaBonus: 1, ppPerm: 1, props: ['+1 Guarda', '1 PP Permanente'], desc: 'Capacete tático, militar ou de motociclista reforçado.' },
  { id: 'escudo', cat: 'armor', name: 'Escudo', slots: 2, guardaBonus: 1, ppPerm: 0, props: ['+1 Guarda', 'Ocupa 1 Mão', 'Cobertura Móvel'], desc: 'Permite usar Reação para dar cobertura parcial (+2 Guarda à distância) a um aliado adjacente.' },
  { id: 'roupa_frio', cat: 'armor', name: 'Roupa de Frio', slots: 2, guardaBonus: 0, ppPerm: 0, props: ['Isolamento Térmico'], desc: 'Impede completamente penalidades por Frio Extremo e Hipotermia. Pode ser usado com Proteções Leves.' },
  { id: 'traje_anti_mordida', cat: 'armor', name: 'Traje Improvisado Anti-Mordida', slots: 1, guardaBonus: 1, ppTempMax: 1, props: ['+1 Guarda', '1 PP Temporário', 'Leve', 'Improvisada'], desc: 'Fita adesiva, revistas e placas plásticas nos antebraços e ombros. Absorve 1 ponto antes de rasgar.' },
  { id: 'mascara_gas', cat: 'armor', name: 'Máscara de Gás / Respirador', slots: 1, guardaBonus: 0, ppPerm: 0, props: ['Filtro Respiratório', 'Imune a Fumaça/Esporos'], desc: 'Protege vias aéreas contra fumaça densa, gases químicos e esporos tóxicos.' },
  { id: 'traje_quimico', cat: 'armor', name: 'Traje de Vedação Química', slots: 2, guardaBonus: 0, ppPerm: 0, armorPenalty: true, props: ['Vedação Completa', 'Imune a Radiação/Ácidos', '-1 passo Reflexos/Furtividade'], desc: 'Macacão selado contra radiação, ácidos e toxinas de contato; impõe -1 passo em Reflexos e Furtividade.' },

  // SUPRIMENTOS & ACESSÓRIOS
  { id: 'kit_primeiros_socorros', cat: 'supplies', name: 'Kit de Primeiros Socorros', slots: 2, maxUses: 3, isMedkit: true, props: ['3 Usos', 'Medicina DT 7 -> 1d4 PV'], desc: 'Gastando Ação Principal (Preparação) e Medicina DT 7, restaura 1d4 PV de um alvo.' },
  { id: 'injecao_adrenalina', cat: 'supplies', name: 'Injeção de Adrenalina', slots: 1, isAdrenaline: true, props: ['Uso Único', '+4 PV', 'Remove Condições'], desc: 'Restaura 4 PV imediatamente e remove Exausto, Inconsciente ou Paralisado (não funciona em 0 PV).' },
  { id: 'antidoto', cat: 'supplies', name: 'Antídoto / Antibiótico Básico', slots: 1, isConsumable: true, props: ['Uso Único', '+1 passo vs. Doenças/Toxinas'], desc: 'Concede +1 passo em testes de CORPO ou Resiliência para resistir a infecções, febres ou venenos.' },
  { id: 'coldre_tatico', cat: 'supplies', name: 'Coldre ou Bainha Tática', slots: 0, isHolster: true, props: ['0 Slots', 'Equipa 1 Arma Leve sem custo de slot'], desc: 'Permite equipar 1 arma Leve diretamente na cintura/ombro sem ocupar slots na mochila.' },
  { id: 'bandoleira_tatica', cat: 'supplies', name: 'Bandoleira Tática', slots: 0, isSling: true, props: ['0 Slots', '-1 Slot em 1 Arma Pesada'], desc: 'Alça reforçada que reduz em -1 slot o custo de carga de 1 arma Pesada presa ao corpo.' },
  { id: 'mochila_tatica', cat: 'supplies', name: 'Mochila Tática Reforçada', slots: 0, slotBonus: 2, props: ['0 Slots', '+2 Slots Máximos'], desc: 'Substitui mochila comum e aumenta sua capacidade máxima de carga em +2 slots fixos.' },
  { id: 'lanterna_tatica', cat: 'supplies', name: 'Lanterna Tática', slots: 1, hasToggle: true, toggleLabels: ['Apagada', 'Acesa (15m)'], props: ['1 Slot', 'Cone 15m / 12h'], desc: 'Ilumina cone de até 15m na escuridão por 12 horas com 1 pilha.' },
  { id: 'radio_comunicador', cat: 'supplies', name: 'Rádio Comunicador / Walkie-Talkie', slots: 1, hasToggle: true, toggleLabels: ['Desligado', 'Ligado (3km)'], props: ['1 Slot', 'Alcance 3km'], desc: 'Comunicação à distância de até 3 km em terreno aberto (consome pilhas).' },
  { id: 'gazua', cat: 'supplies', name: 'Ferramentas de Arrombamento / Gazua', slots: 1, props: ['1 Slot', 'Destrancar sem penalidade'], desc: 'Necessário para destrancar fechaduras com a perícia Crime sem sofrer penalidades.' },
  { id: 'caixa_ferramentas', cat: 'supplies', name: 'Caixa de Ferramentas Básica', slots: 2, isToolbox: true, props: ['2 Slots', 'Reparos Mecânica/Engenharia'], desc: 'Necessária para realizar reparos e consertar itens com a condição Quebrado.' },
  { id: 'supressor', cat: 'supplies', name: 'Supressor / Silenciador', slots: 1, maxUses: 6, props: ['1 Slot', 'Abafa Disparos (1d6 usos se improvisado)'], desc: 'Acoplado a pistola, submetralhadora ou fuzil para evitar rolagens de barulho em expedições.' },
  { id: 'galao_combustivel_cargas', cat: 'supplies', name: 'Galão de Combustível (2 Cargas)', slots: 2, maxUses: 2, props: ['2 Slots', '2 Cargas de Combustível'], desc: 'Contém 2 Cargas de Combustível para veículos ou para alimentar uma Serra Elétrica.' },
  { id: 'corda_gancho', cat: 'supplies', name: 'Corda com Gancho (15m)', slots: 1, props: ['1 Slot', '+1 Dado Equilíbrio / +2 Atletismo (Escalar)'], desc: '15m de corda resistente com gancho metálico. Concede +1 Dado de Equilíbrio ou +2 ao escalar.' },
  { id: 'kit_acampamento', cat: 'supplies', name: 'Kit de Acampamento', slots: 2, props: ['2 Slots', '+1 passo em Sobrevivência'], desc: 'Lona, pederneira e cantil filtrante. Concede +1 passo em Sobrevivência para abrigo, fogo e água.' },
  { id: 'binoculo', cat: 'supplies', name: 'Binóculo', slots: 1, props: ['1 Slot', '+2 Percepção/Investigação à distância'], desc: 'Permite observar áreas a longa distância sem se expor (+2 em Percepção e Investigação).' },
  { id: 'kit_reparo_protecoes', cat: 'supplies', name: 'Kit de Reparo de Proteções', slots: 1, props: ['1 Slot', 'Restaura PP Temp (DT 10)'], desc: 'Agulha reforçada, fita e placas. Restaura PP temporários de coletes durante descansos (Mecânica/Engenharia DT 10).' },
  { id: 'aljava', cat: 'supplies', name: 'Aljava', slots: 1, isQuiver: true, props: ['1 Slot', 'Comporta até 50 Flechas/Virotes'], desc: 'Estojo reforçado que comporta até 50 flechas ou virotes ocupando apenas 1 slot no total.' },
  { id: 'bolsa_pedras', cat: 'supplies', name: 'Bolsa de Pedras', slots: 1, isStonePouch: true, props: ['1 Slot', 'Comporta até 50 Pedras/Esferas'], desc: 'Pochete que comporta até 50 pedras ou esferas metálicas ocupando apenas 1 slot no total.' },
  { id: 'racao_comida', cat: 'supplies', name: 'Ração de Comida', slots: 1, stackable: true, stackSize: 10, isFood: true, props: ['1 Slot / 10 un.', '1 un. = 1 dia'], desc: 'Cada unidade supre 1 dia de alimentação de um sobrevivente.' },
  { id: 'agua_potavel', cat: 'supplies', name: 'Água Potável', slots: 1, stackable: true, stackSize: 10, isWater: true, props: ['1 Slot / 10 un.', '1 un. = 1 dia'], desc: 'Cada unidade supre 1 dia de hidratação de um sobrevivente.' },
  { id: 'municao_leve', cat: 'supplies', name: 'Munições Leves', slots: 1, stackable: true, stackSize: 10, ammoKey: 'municao_leve', props: ['1 Slot / 10 un.', 'Pistolas, Revólveres, Submetralhadoras'], desc: 'Cartuchos de calibres menores utilizados em pistolas, revólveres e submetralhadoras.' },
  { id: 'municao_pesada', cat: 'supplies', name: 'Munições Pesadas', slots: 1, stackable: true, stackSize: 10, ammoKey: 'municao_pesada', props: ['1 Slot / 10 un.', 'Fuzis, Rifles, Espingardas'], desc: 'Cartuchos de alto calibre utilizados em fuzis, rifles de precisão e espingardas.' },
  { id: 'flechas_virotes', cat: 'supplies', name: 'Flechas / Virotes', slots: 1, stackable: true, stackSize: 10, ammoKey: 'flechas', props: ['1 Slot / 10 un. (50 c/ Aljava)', 'Arcos e Bestas'], desc: 'Projéteis para arcos e bestas. Ocupa 1 slot a cada 10 un. (ou até 50 un. em 1 slot se possuir Aljava).' },
  { id: 'pedras_esferas', cat: 'supplies', name: 'Pedras / Esferas Metálicas', slots: 1, stackable: true, stackSize: 10, ammoKey: 'pedras', props: ['1 Slot / 10 un. (50 c/ Bolsa)', 'Estilingue'], desc: 'Projéteis para estilingue. Ocupa 1 slot a cada 10 un. (ou até 50 un. em 1 slot se possuir Bolsa de Pedras).' },
  { id: 'combustivel', cat: 'supplies', name: 'Galão de Combustível (Unidades)', slots: 1, stackable: true, stackSize: 10, ammoKey: 'combustivel', props: ['1 Slot / 10 un.', 'Serra Elétrica / Veículos'], desc: 'Combustível necessário para operar Serra Elétrica (1 un./cena) ou veículos.' },
  { id: 'giz_ritualistico', cat: 'supplies', name: 'Giz Ritualístico', slots: 0, paranormal: true, props: ['Paranormal', '3 usos'], desc: 'Necessário para traçar círculos de contenção; concede +1 em rituais defensivos.' },
  { id: 'amuleto_contencao', cat: 'supplies', name: 'Amuleto de Contenção', slots: 1, paranormal: true, props: ['Paranormal', 'Equipável'], desc: 'Concede +1 em testes de Resiliência contra efeitos paranormais enquanto equipado.' },
  { id: 'grimorio_fragmentado', cat: 'supplies', name: 'Grimório Fragmentado', slots: 1, paranormal: true, props: ['Paranormal', 'Estudo'], desc: 'Contém 1 a 2 rituais escritos que podem ser estudados durante um Descanso Seguro.' },
  { id: 'cinzas_prata', cat: 'supplies', name: 'Cinzas de Prata', slots: 1, paranormal: true, props: ['Paranormal', 'Uso Único'], desc: 'Aplicadas em lâmina ou munição, permitem causar dano integral em Intangíveis por 1 cena.' }
];


// =============================================================================
// BETA 1.0: ASSENTAMENTOS, VEÍCULOS, AMEAÇAS MODULARES, REGRAS OPCIONAIS & SAQUE
// =============================================================================

export const NPC_RELATION_STAGES = [
  { stage: 1, name: 'Hostil', desc: 'Testes sociais sofrem -1 passo; recusa ajuda e pode sabotar o grupo.' },
  { stage: 2, name: 'Desconfiado', desc: 'Padrão de estranhos. Exige provas; DT +2 para favores.' },
  { stage: 3, name: 'Neutro', desc: 'Pragmático; negocia se houver vantagem mútua (DT padrão).' },
  { stage: 4, name: 'Cooperativo', desc: 'Simpático; concede informações úteis, abrigo temporário ou +1 social.' },
  { stage: 5, name: 'Leal', desc: 'Pode realizar ação Ajudar, compartilhar recursos e resistir a intimidação.' }
];

export const SETTLEMENT_SIZES = {
  improvisado: { name: 'Abrigo Improvisado', maxPop: 10, maxImprovements: 3, examples: 'Casa grande, galpão, escola pequena' },
  consolidada: { name: 'Base Consolidada', maxPop: 25, maxImprovements: 6, examples: 'Fazenda, delegacia, condomínio fechado' },
  fortificada: { name: 'Comunidade Fortificada', maxPop: 60, maxImprovements: 10, examples: 'Hospital, prisão, quarteirão murado' }
};

export const SETTLEMENT_LOCATIONS = {
  rural: { name: 'Zona Rural / Fazenda', initSecurity: 2, supplyProd: 2, risk: 'Perímetro aberto; longe de hospitais e delegacias.' },
  urbano: { name: 'Prédio Urbano (Escola / Condomínio)', initSecurity: 4, supplyProd: 0, risk: 'Barulho e movimento atraem hordas facilmente.' },
  militar: { name: 'Delegacia / Base Militar / Prisão', initSecurity: 5, supplyProd: 0, risk: 'Alvo constante de facções rivais e saqueadores.' },
  movel: { name: 'Acampamento Móvel (Comboio)', initSecurity: 3, supplyProd: 0, risk: 'Consome 2 Cargas de Combustível ao mudar de região; máx. 2 melhorias portáteis.' }
};

export const SETTLEMENT_IMPROVEMENTS = [
  { id: 'horta', name: 'Horta / Estufa', cost: 4, skill: 'Agricultura', supplyBonus: 2, secBonus: 0, moralBonus: 0, effect: '+2 Suprimentos/ciclo (acumula com Cultivo e Colheita).' },
  { id: 'purificador', name: 'Purificador de Água', cost: 4, skill: 'Química / Eng.', supplyBonus: 2, secBonus: 0, moralBonus: 0, effect: '+2 Suprimentos/ciclo e previne doenças hídricas.' },
  { id: 'barricadas', name: 'Barricadas e Torres', cost: 6, skill: 'Engenharia', supplyBonus: 0, secBonus: 2, moralBonus: 0, effect: '+2 Segurança permanente e +1 passo em Percepção de vigia.' },
  { id: 'enfermaria', name: 'Enfermaria', cost: 6, skill: 'Medicina', supplyBonus: 0, secBonus: 0, moralBonus: 0, effect: '+1 passo em Medicina no Descanso Seguro; cura Ferimentos Graves.' },
  { id: 'oficina', name: 'Oficina / Forja', cost: 6, skill: 'Mecânica', supplyBonus: 0, secBonus: 0, moralBonus: 0, effect: 'Repara veículos/itens Quebrados e fabrica armas/munição simples.' },
  { id: 'gerador', name: 'Gerador / Painéis Solares', cost: 8, skill: 'Tecnologia / Eng.', supplyBonus: 0, secBonus: 1, moralBonus: 1, effect: 'Energia para rádios, luzes e cercas (+1 Segurança e +1 Moral).' },
  { id: 'area_comum', name: 'Área Comum / Capela', cost: 4, skill: 'Empatia / Perf.', supplyBonus: 0, secBonus: 0, moralBonus: 2, effect: '+2 Moral permanente; 1x/arco, +1 Vontade temporária ao sair.' },
  { id: 'armazem', name: 'Armazém Reforçado', cost: 6, skill: 'Engenharia', supplyBonus: 0, secBonus: 0, moralBonus: 0, effect: 'Protege estoques contra roubos, incêndios e perdas por eventos.' }
];

export const SETTLEMENT_EVENTS = [
  { roll: 1, title: 'Cerco de Horda', desc: 'Uma horda se aproxima dos muros (exige defesa ou evacuação).' },
  { roll: 2, title: 'Saqueadores ou Facção Rival', desc: 'Humanos armados exigem tributo, tentam invadir ou propõem acordo perigoso.' },
  { roll: 3, title: 'Surto de Doença', desc: 'Febre ou contaminação atinge o abrigo (exige Medicina ou Antídotos; sem tratamento, Moral -2).' },
  { roll: 4, title: 'Conflito Interno ou Furto', desc: 'Briga entre moradores ou sumiço de 1d4 Suprimentos (exige Investigação ou Empatia).' },
  { roll: 5, title: 'Clima Extremo ou Estrago', desc: 'Tempestade, calor extremo ou falha estrutural reduz Segurança em -1 até reparo.' },
  { roll: 6, title: 'Refugiados Pedindo Abrigo', desc: '1d4 sobreviventes feridos pedem entrada (aceitar aumenta população; recusar dá Moral -1).' },
  { roll: 7, title: 'Comerciante Itinerante', desc: 'Oportunidade de trocar Suprimentos, Materiais, munições ou informações.' },
  { roll: 8, title: 'Sinal de Rádio', desc: 'Transmissão captada revela depósito de suprimentos, pedido de socorro ou gancho de missão.' },
  { roll: 9, title: 'Colheita ou Achado Inesperado', desc: 'Os moradores encontram ou produzem +2 Suprimentos ou +2 Materiais extras.' },
  { roll: 10, title: 'Semana de Paz', desc: 'Nenhum incidente grave ocorre; a comunidade respira aliviada (+1 Moral).' }
];

export const VEHICLE_MODELS = {
  moto: { name: 'Motocicleta', pvMax: 12, pp: 0, speed: '24m (16q)', capacity: '2 pessoas (4 slots)', fuelMax: 4 },
  carro: { name: 'Carro Popular', pvMax: 25, pp: 2, speed: '21m (14q)', capacity: '5 pessoas (20 slots)', fuelMax: 6 },
  suv: { name: 'Caminhonete / SUV', pvMax: 35, pp: 3, speed: '18m (12q)', capacity: '5 pessoas (35 slots)', fuelMax: 6 },
  furgao: { name: 'Furgão / Caminhão', pvMax: 50, pp: 4, speed: '15m (10q)', capacity: '2–8 pessoas (60+ slots)', fuelMax: 8 }
};

export const THREAT_CHASSIS = {
  menor: { name: 'Menor (Nv 1–3)', pvDefault: 10, pvRange: '8–12', pp: 0, guard: 7, atkDice: ['d6', 'd6'], dmgBonus: 1, dmgFixo: 3, percDice: ['d6'], traitsMax: 1 },
  perigosa: { name: 'Perigosa (Nv 3–6)', pvDefault: 20, pvRange: '16–24', pp: 1, guard: 9, atkDice: ['d8', 'd8'], dmgBonus: 3, dmgFixo: 5, percDice: ['d6', 'd6'], traitsMax: 2 },
  brutal: { name: 'Brutal / Alfa (Nv 6–9)', pvDefault: 38, pvRange: '32–45', pp: 2, guard: 10, atkDice: ['d10', 'd8'], dmgBonus: 4, dmgFixo: 7, percDice: ['d8', 'd8'], traitsMax: 3 },
  colossal: { name: 'Colossal / Chefe (Nv 9–12)', pvDefault: 70, pvRange: '60–80', pp: 3, guard: 11, atkDice: ['d12', 'd10'], dmgBonus: 5, dmgFixo: 9, percDice: ['d10', 'd10'], traitsMax: 4 }
};

export const THREAT_PROFILES = {
  instintivo: { name: 'Instintivo (Prático)', desc: 'Age junto aos Práticos. Persegue o alvo mais próximo ou barulhento.' },
  oportunista: { name: 'Oportunista (Pragmático)', desc: 'Escolhe quando agir na rodada; ataca alvos isolados, caídos ou em recarga.' },
  calculista: { name: 'Calculista (Tático)', desc: 'Age junto aos Táticos; flanqueia, usa cobertura e coordena aliados.' }
};

export const THREAT_TRAITS = [
  // Físicos e Predatórios
  { id: 'recusa_cair', family: 'Físicos', name: 'Recusa em Cair', desc: 'Em 0 PV, continua vivo. A cada novo ataque, rola 1d6 -> até 6d6; cai se sair 6 em qualquer dado.' },
  { id: 'agarrao_mortal', family: 'Físicos', name: 'Agarrão Mortal', desc: 'Ao acertar corpo a corpo, o alvo também fica Agarrado.' },
  { id: 'carapaca', family: 'Físicos', name: 'Carapaça / Blindagem', desc: '+2 PP Permanentes e ignora o 1º ponto de dano de armas improvisadas/leves.' },
  { id: 'veloz', family: 'Físicos', name: 'Veloz', desc: 'Deslocamento sobe para 12m (8q) e ignora ataques de oportunidade ao passar correndo.' },
  { id: 'investida_brutal', family: 'Físicos', name: 'Investida Brutal', desc: 'Mover 4,5m em linha reta soma +1d4 ao dano e derruba o alvo (Caído).' },
  { id: 'emboscador', family: 'Físicos', name: 'Emboscador', desc: 'Começa oculto; 1º ataque contra alvo Desprevenido usa RA no dano.' },
  { id: 'regeneracao', family: 'Físicos', name: 'Regeneração', desc: 'Recupera 2 PV no início da rodada (anulada por fogo ou explosivo).' },
  // Biológicos
  { id: 'mordida_infecciosa', family: 'Biológicos', name: 'Mordida Infecciosa', desc: 'Dano real aos PV exige CORPO + Resiliência DT 10 ou contrai infecção (+1 Estresse e Exausto).' },
  { id: 'cuspe_corrosivo', family: 'Biológicos', name: 'Cuspe Corrosivo', desc: 'Ataque Curto que reduz -1 PP temporário ou integridade de escudo.' },
  { id: 'instavel_inchado', family: 'Biológicos', name: 'Instável / Inchado', desc: 'Ao chegar a 0 PV, explode em 3m (2d6 dano; Reflexos DT 10 metade) + 1 Estresse.' },
  { id: 'grito_atrator', family: 'Biológicos', name: 'Grito Atrator', desc: 'Impõe 1 Estresse em 9m (Resiliência DT 10) e atrai 1d4 ameaças Menores.' },
  { id: 'esporos', family: 'Biológicos', name: 'Esporos / Nuvem Tóxica', desc: 'Adjacentes fazem CORPO + Resiliência DT 10 ou ficam Asfixiados.' },
  // Animais e Feras
  { id: 'peconha', family: 'Animais', name: 'Peçonha / Veneno', desc: 'Dano real exige CORPO + Resiliência DT 10 ou sofre 1d4/turno até Antídoto ou Medicina DT 10.' },
  { id: 'matilha', family: 'Animais', name: 'Instinto de Matilha', desc: '+1 em acerto e dano por cada outro animal aliado adjacente ao mesmo alvo (máx. +3).' },
  { id: 'faro_agucado', family: 'Animais', name: 'Faro Aguçado', desc: 'Ignora escuridão; rola +1 dado de Percepção do Chassi em Cenas de Furtividade.' },
  { id: 'bote_feral', family: 'Animais', name: 'Bote Feral', desc: 'Mover 3m+ antes de atacar derruba (Caído) e pode manter Agarrado.' },
  { id: 'fera_territorial', family: 'Animais', name: 'Fera Territorial', desc: 'Pode ser acalmada com Lidar com Animais ou fogo se ilesa; foge abaixo de 30% PV.' },
  // Elementais
  { id: 'em_chamas', family: 'Elementais', name: 'Em Chamas / Incendiário', desc: 'Imune a fogo; golpe corpo a corpo incendeia o alvo (1d4/turno até gastar Ação Principal).' },
  { id: 'eletrificado', family: 'Elementais', name: 'Corpo Eletrificado', desc: 'Atacar com metal/desarmado causa 1d4 elétrico; 1x/cena arco 1d6 + Paralisado (DT 10).' },
  { id: 'aura_gelida', family: 'Elementais', name: 'Aura Gélida / Criogênico', desc: 'Adjacentes sofrem Hipotermia até se afastarem (-3m se usar Roupa de Frio).' },
  { id: 'radioativo', family: 'Elementais', name: 'Emissão Radioativa', desc: 'Em 4,5m sem Traje Químico: 1 dano/rodada (ignora PP) + 1 Estresse a cada 2 rodadas.' },
  // Humanos e Táticos
  { id: 'atirador_disciplinado', family: 'Humanos', name: 'Atirador Disciplinado', desc: 'Usa arma à distância e busca Cobertura Parcial (+2 Guarda).' },
  { id: 'saqueador_covarde', family: 'Humanos', name: 'Saqueador Covarde', desc: 'Abaixo de 50% PV tenta recuar/render; -1 passo em Resiliência vs. Intimidação.' },
  { id: 'lider_bando', family: 'Humanos', name: 'Líder de Bando', desc: '1x/rodada ordena até 2 aliados Menores a mover 3m ou ganhar +1 no próximo ataque.' },
  { id: 'armadilheiro', family: 'Humanos', name: 'Armadilheiro', desc: '1d3 armadilhas ocultas no terreno (Percepção DT 10; 1d6 dano + Agarrado/Caído).' },
  { id: 'fogo_cobertura', family: 'Humanos', name: 'Fogo de Cobertura', desc: 'Abdica de dano para impor -1 passo ou metade do deslocamento ao alvo e adjacentes.' },
  { id: 'medico_campo', family: 'Humanos', name: 'Médico de Campo', desc: '1x/cena estabiliza aliado caído ou restaura 1d4 + 2 PV.' },
  { id: 'escudo_humano', family: 'Humanos', name: 'Escudo Humano / Refém', desc: '+2 Guarda segurando refém; disparo que erre por 1–2 atinge o refém.' },
  { id: 'franco_atirador', family: 'Humanos', name: 'Franco-Atirador', desc: 'Sem se mover na Preparação, ignora Cobertura Parcial e usa RA no dano.' },
  { id: 'fanatico_implacavel', family: 'Humanos', name: 'Fanático / Implacável', desc: 'Nunca recua; abaixo de 50% PV ignora Intimidação e ganha +1 nos ataques.' },
  { id: 'flanqueamento', family: 'Humanos', name: 'Tática de Flanqueamento', desc: '2+ aliados com este traço adjacentes ao mesmo alvo ganham +2 no acerto.' },
  // Robôs
  { id: 'chassi_mecanico', family: 'Robôs', name: 'Chassi Mecânico', desc: 'Imune a Fome, Sede, Asfixiado, venenos e sociais; +1d4 de dano elétrico.' },
  { id: 'mira_assistida', family: 'Robôs', name: 'Mira Assistida', desc: 'Gasta Preparação para travar alvo: próximo disparo ignora Cobertura Parcial e usa RA.' },
  { id: 'pem', family: 'Robôs', name: 'Pulso Eletromagnético (PEM)', desc: '1x/cena desativa eletrônicos em 9m por 2 rodadas e causa 1d6 elétrico adjacente.' },
  { id: 'autodestruicao', family: 'Robôs', name: 'Protocolo de Autodestruição', desc: 'Em 0 PV, explode na próxima rodada em 4,5m (2d6+4; Reflexos DT 12 metade).' },
  // Alienígenas
  { id: 'sangue_acido', family: 'Alienígenas', name: 'Sangue Ácido', desc: 'Dano cortante/perfurante corpo a corpo espirra 1d4 ácido e reduz -1 PP da proteção.' },
  { id: 'escalada_predatoria', family: 'Alienígenas', name: 'Escalada Predatória', desc: 'Anda em paredes/tetos e salta até 6m ignorando terreno difícil.' },
  { id: 'vinculo_colmeia', family: 'Alienígenas', name: 'Vínculo de Colmeia', desc: 'Visão compartilhada; nenhuma fica Desprevenida e +1 em Percepção vs. Furtividade.' },
  { id: 'plasma', family: 'Alienígenas', name: 'Armamento de Plasma', desc: 'Disparos ignoram até 2 PP e deixam o alvo/quadrado em chamas por 1 rodada (1d4).' },
  // Sobrenaturais
  { id: 'intangivel', family: 'Sobrenaturais', name: 'Intangível / Etéreo', desc: 'Atravessa paredes; sofre metade do dano de armas físicas comuns.' },
  { id: 'sussurros_mente', family: 'Sobrenaturais', name: 'Sussurros na Mente', desc: 'Na Preparação, ALMA + Resiliência DT 10 ou +1 Estresse e rola Efeito Temporário.' },
  { id: 'dreno_vital', family: 'Sobrenaturais', name: 'Dreno Vital', desc: 'Cura metade do dano causado aos PV e impõe Exausto por 1 rodada.' },
  { id: 'passo_sombras', family: 'Sobrenaturais', name: 'Passo nas Sombras', desc: 'Na Preparação, teleporta até 9m entre sombras sem ataques de oportunidade.' },
  // Psicológicos e Gerais
  { id: 'presenca_aterradora', family: 'Psicológicos', name: 'Presença Aterradora', desc: 'Ao avistar, ALMA + Resiliência (DT 10/13) ou recebe Dado de Medo (d6/d8/d10).' },
  { id: 'imune_dor', family: 'Psicológicos', name: 'Imune à Dor', desc: 'Ignora penalidades de ferimentos, intimidação e efeitos mentais; só para em 0 PV.' },
  { id: 'camuflagem', family: 'Psicológicos', name: 'Camuflagem / Mimetismo', desc: 'Disparos sofrem -1 passo contra ela; Percepção exige DT 13.' }
];

export const BESTIARY_PRESETS = [
  { id: 'errante', name: 'Infectado Errante', category: 'Zumbi', chassis: 'menor', profile: 'instintivo', pv: 10, pp: 0, guard: 7, speed: '6m (4q)', traits: ['mordida_infecciosa', 'imune_dor'] },
  { id: 'corredor', name: 'Corredor', category: 'Zumbi', chassis: 'perigosa', profile: 'instintivo', pv: 18, pp: 0, guard: 9, speed: '12m (8q)', traits: ['veloz', 'agarrao_mortal'] },
  { id: 'inchado', name: 'Inchado', category: 'Zumbi', chassis: 'perigosa', profile: 'calculista', pv: 24, pp: 1, guard: 8, speed: '6m (4q)', traits: ['instavel_inchado', 'grito_atrator'] },
  { id: 'brutamontes', name: 'Brutamontes Mutante', category: 'Zumbi', chassis: 'brutal', profile: 'instintivo', pv: 42, pp: 4, guard: 10, speed: '9m (6q)', traits: ['carapaca', 'investida_brutal', 'recusa_cair', 'presenca_aterradora'] },
  { id: 'saqueador', name: 'Saqueador de Estrada', category: 'Humano', chassis: 'menor', profile: 'oportunista', pv: 12, pp: 0, guard: 9, speed: '9m (6q)', traits: ['atirador_disciplinado', 'saqueador_covarde'] },
  { id: 'automato', name: 'Autômato de Patrulha', category: 'Robô', chassis: 'perigosa', profile: 'calculista', pv: 22, pp: 3, guard: 9, speed: '9m (6q)', traits: ['chassi_mecanico', 'carapaca', 'mira_assistida', 'pem'] },
  { id: 'xenomorfo', name: 'Predador Xenomorfo', category: 'Alienígena', chassis: 'brutal', profile: 'oportunista', pv: 36, pp: 2, guard: 10, speed: '12m (8q)', traits: ['sangue_acido', 'escalada_predatoria', 'camuflagem'] },
  { id: 'vulto', name: 'Vulto do Colapso', category: 'Sobrenatural', chassis: 'perigosa', profile: 'oportunista', pv: 20, pp: 0, guard: 10, speed: '9m (6q)', traits: ['intangivel', 'sussurros_mente', 'passo_sombras', 'presenca_aterradora'] },
  { id: 'miliciano', name: 'Miliciano Veterano', category: 'Humano', chassis: 'perigosa', profile: 'calculista', pv: 20, pp: 4, guard: 9, speed: '9m (6q)', traits: ['lider_bando', 'fogo_cobertura', 'fanatico_implacavel'] },
  { id: 'cao_feral', name: 'Cão Feral / de Guarda', category: 'Animal', chassis: 'menor', profile: 'instintivo', pv: 10, pp: 0, guard: 8, speed: '12m (8q)', traits: ['matilha', 'faro_agucado', 'bote_feral'] },
  { id: 'serpente', name: 'Predador Peçonhento', category: 'Animal', chassis: 'perigosa', profile: 'oportunista', pv: 16, pp: 0, guard: 9, speed: '9m (6q)', traits: ['peconha', 'emboscador', 'fera_territorial'] }
];

export const LOOT_TABLE = {
  casa: {
    name: 'Casa / Mercado',
    common: ['1d4 Rações de Comida', '1d4 Águas Potáveis', 'Faca', 'Lanterna Tática', 'Pilhas e isqueiro'],
    rare: ['Rádio Comunicador', 'Mochila Tática Reforçada', 'Revólver com 1d6 Munições Leves', 'Kit de Acampamento']
  },
  farmacia: {
    name: 'Farmácia / Hospital',
    common: ['1d4 usos de ataduras', '1 Antídoto / Antibiótico Básico', 'Luvas e álcool antisséptico'],
    rare: ['Kit de Primeiros Socorros completo (3 usos)', 'Injeção de Adrenalina', 'Máscara de Gás / Respirador']
  },
  delegacia: {
    name: 'Delegacia / Quartel',
    common: ['1d6 Munições Leves', 'Bastão', 'Coldre Tático', 'Algemas / Lanterna'],
    rare: ['Colete Policial (4 PP)', 'Capacete', 'Espingarda ou Carabina de Caça', 'Granada de Fragmentação']
  },
  oficina: {
    name: 'Oficina / Ferro-Velho',
    common: ['1d4 Materiais (Assentamento)', 'Martelo ou Pé de Cabra', 'Facão', 'Sucata e arame'],
    rare: ['Caixa de Ferramentas Básica', 'Galão de Combustível (2 Cargas)', 'Kit de Reparo de Proteções', 'Traje Anti-Mordida']
  }
};

export const OPTIONAL_RULES_LIST = [
  { id: 'convencional', name: 'Testes Convencionais no Lugar de Minigames', desc: 'Substitui Destrancar, Hacking, Explosivos e Equilíbrio por testes padrão (Gazua evita -1 passo).' },
  { id: 'infeccao', name: 'Relógio de Infecção (Contágio Letal)', desc: 'Mordidas criam relógio de 4 estágios (Febre → Delírio → Colapso → Ponto Sem Volta).' },
  { id: 'ferimentos_graves', name: 'Ferimentos Graves (Modo Brutal)', desc: 'Críticos ou quedas a 0 PV geram sequela física em 1d6 até tratamento em Descanso Seguro.' },
  { id: 'dado_recurso', name: 'Dado de Recurso (Suprimentos Abstratos)', desc: 'Munição, comida, água e combustível usam dado d4–d12 que cai 1 passo em 1–2.' },
  { id: 'zonas', name: 'Combate por Zonas (Teatro da Mente)', desc: 'Usa Engajado, Próximo, Distante e Extremo no lugar de metros/quadrados.' },
  { id: 'sobrecarga_prog', name: 'Sobrecarga Progressiva', desc: 'Permite +4 slots extras com Exausto e metade do deslocamento antes de zerar em 0m.' },
  { id: 'sobrevivencia_pura', name: 'Modo Sobrevivência Pura (One-Shots)', desc: 'Criação aleatória via 1d3 Tipo, 1d3 Estilo e 1d20 Arquétipo.' }
];

export const SERIOUS_INJURIES_TABLE = [
  { roll: 1, title: 'Hemorragia', desc: 'Perde 1 PV/rodada até ser estancada (Ação Principal, Medicina DT 7).' },
  { roll: 2, title: 'Braço Ferido', desc: '-1 passo em ataques e tarefas manuais com uma mão (impede armas Pesadas).' },
  { roll: 3, title: 'Perna Fraturada', desc: 'Deslocamento reduzido pela metade e -1 passo em Atletismo e Reflexos.' },
  { roll: 4, title: 'Concussão', desc: '-1 passo em INTELECTO e Percepção até Descanso Seguro.' },
  { roll: 5, title: 'Costelas Quebradas', desc: 'Sempre que sofrer dano físico, recebe +1 ponto de dano adicional.' },
  { roll: 6, title: 'Corte Superficial', desc: 'Deixa cicatriz marcante e impõe +1 Marcador de Estresse.' }
];

export const INFECTION_STAGES = [
  { stage: 0, name: 'Saudável', desc: 'Sem sinais de contágio.' },
  { stage: 1, name: '1. Febre', desc: '+1 Estresse e -1 fixo em testes físicos.' },
  { stage: 2, name: '2. Delírio', desc: 'Condição Exausto + Dado de Medo (d6).' },
  { stage: 3, name: '3. Colapso', desc: '-1 passo em CORPO e INTELECTO; perde 2 PV/dia.' },
  { stage: 4, name: '4. Ponto Sem Volta', desc: 'O sobrevivente sucumbe à infecção.' }
];


export const PARANORMAL_RITUALS = [
  { id: 'visao_veu', name: 'Visão do Véu', degree: 1, dt: 10, pcCost: 2, stressCost: 0, desc: 'Enxerga rastros paranormais, seres invisíveis e objetos amaldiçoados a até 15m até o fim da cena.' },
  { id: 'toque_sombrio', name: 'Toque Sombrio', degree: 1, dt: 10, pcCost: 2, stressCost: 0, desc: 'Ataque corpo a corpo usando ALMA + Ocultismo que causa 1d6 + 2 de dano.' },
  { id: 'sussurro_protetor', name: 'Sussurro Protetor', degree: 1, dt: 10, pcCost: 2, stressCost: 0, desc: 'Concede +2 na Guarda contra o próximo ataque sofrido por você ou aliado adjacente.' },
  { id: 'amortecer_dor', name: 'Amortecer Dor', degree: 1, dt: 10, pcCost: 2, stressCost: 0, desc: 'Ignora penalidades de Exaustão ou ferimentos em um alvo até o fim da cena (recebe 1 Estresse ao final).' },
  { id: 'correntes_abismo', name: 'Correntes do Abismo', degree: 2, dt: 13, pcCost: 4, stressCost: 0, desc: 'Alvo em Alcance Curto fica Agarrado por sombras se falhar em CORPO + Atletismo (DT 13).' },
  { id: 'lamina_eterea', name: 'Lâmina Etérea', degree: 2, dt: 13, pcCost: 4, stressCost: 0, desc: 'Uma arma tocada causa dano integral em criaturas Intangíveis / Etéreas até o fim da cena.' },
  { id: 'salto_sombras', name: 'Salto nas Sombras', degree: 2, dt: 13, pcCost: 4, stressCost: 0, desc: 'Teleporta você de uma área de sombra para outra a até 9m sem sofrer ataques de oportunidade.' },
  { id: 'roubar_folego', name: 'Roubar Fôlego', degree: 2, dt: 13, pcCost: 4, stressCost: 0, desc: 'Alvo em Alcance Curto sofre 2d6 de dano (CORPO + Resiliência DT 13 metade) e você recupera metade em PV.' },
  { id: 'rasgar_realidade', name: 'Rasgar a Realidade', degree: 3, dt: 16, pcCost: 6, stressCost: 1, desc: 'Causa 3d6 + 4 de dano em raio de 4,5m ignorando PP comuns (Reflexos DT 16 metade).' },
  { id: 'pacto_ressurreicao', name: 'Pacto de Ressurreição', degree: 3, dt: 16, pcCost: 6, stressCost: 1, desc: 'Revive sobrevivente morto há no máx. 1 rodada com 1 PV (conjurador recebe 1 Efeito Permanente).' },
  { id: 'prisao_oculta', name: 'Prisão Oculta', degree: 3, dt: 16, pcCost: 6, stressCost: 1, desc: 'Barreira de 4,5m que impede criaturas paranormais de entrarem ou saírem por 3 rodadas.' },
  { id: 'olho_anomalia', name: 'Olho da Anomalia', degree: 3, dt: 16, pcCost: 6, stressCost: 1, desc: 'Revela instantaneamente o Enigma e todos os traços ocultos de uma criatura paranormal na cena.' }
];

export const PARANORMAL_POWERS = [
  { id: 'visao_abismo', name: 'Visão do Abismo', desc: 'Enxerga normalmente na escuridão total até 15m.' },
  { id: 'pele_cinzenta', name: 'Pele Cinzenta', desc: 'Recebe +1 PP Permanente contra danos físicos.' },
  { id: 'eco_mental', name: 'Eco Mental', desc: 'Comunica-se telepaticamente com aliados a até 15m que possa ver.' },
  { id: 'fome_essencia', name: 'Fome de Essência', desc: 'Sempre que derrotar ou ajudar a derrotar uma criatura paranormal, recupera 2 PC.' },
  { id: 'passos_etereos', name: 'Passos Etéreos', desc: 'Ignora terreno difícil natural ou obstáculos baixos durante seu deslocamento.' },
  { id: 'sangue_frio_anomalo', name: 'Sangue Frio Anômalo', desc: 'Torna-se imune às condições Hipotermia e Hipertermia.' }
];
