// =============================================================================
// DECLÍNIO: RPG (ALFA 0.1) — BANCO DE DADOS OFICIAL DO SISTEMA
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
      { id: 'derrubada', name: 'Derrubada', cost: 'Reação', desc: 'Alvo de ataque corpo a corpo: use sua reação para rolar Briga contra o atacante. Se vencer, ambos ficam Caídos e você não sofre o dano (alvos até tamanho Grande).' }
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
      { id: 'ataque_acrobatico', name: 'Ataque Acrobático', cost: '1 Vontade', desc: 'Gastando 1 Marcador de Vontade, realize um ataque desarmado usando Reflexos ou Atletismo no lugar de Briga e use o dado da perícia para o dano.' }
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
      { id: 'cativar', name: 'Cativar', cost: '1 Vontade', desc: 'Gaste 1 Marcador de Vontade para aumentar sua relação com outro personagem em um estágio.' }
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
      { id: 'apagar_foco', name: 'Apagar Foco', cost: '3 PC (1x/cena)', desc: 'Uma vez por cena, quando você ou um aliado receberiam um Marcador de Estresse, gaste 3 PC para anular o marcador.' }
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
      { id: 'cacador_eficiente', name: 'Caçador Eficiente', cost: '1 Estresse', desc: 'Após acertar um ataque à distância, conceda-se 1 Marcador de Estresse para rolar novamente sua RB (Rolagem Baixa).' }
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
      { id: 'videncia', name: 'Vidência', cost: '3 PC', desc: 'Gaste 3 PC e realize um palpite sobre algo que acontecerá na cena. Se estiver correto, recebe 1 Marcador de Vontade.' }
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
      { id: 'catalisador', name: 'Catalisador', cost: '2 PC', desc: 'Quando você ou aliado adjacente usar consumível medicinal ou químico, gaste 2 PC para adicionar +1d4 ao efeito de cura ou dano.' }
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
      { id: 'mao_leve', name: 'Mão Leve', cost: '1 Vontade / Passiva', desc: 'Gaste 1 Vontade para rolar Furtividade e furtar/plantar item em alvo adjacente. Permite desarmar bombas usando Crime ao invés de Explosivos.' }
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
      { id: 'sacrificio_necessario', name: 'Sacrifício Necessário', cost: '1d4 Dano em si', desc: 'Em um ataque ou teste de CORPO decisivo, sofra 1d4 de dano (ignora reduções) para receber +1 passo no dado da perícia utilizada.' }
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
      { id: 'kit_qualquer_coisa', name: 'Kit de... Qualquer coisa', cost: '1 Estresse (1x/Dia)', desc: 'Uma vez por dia, concedendo-se 1 Marcador de Estresse, aumenta em +1 passo uma perícia treinada até o próximo Descanso Seguro.' }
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
      { id: 'primeiros_socorros_aprimorados', name: 'Primeiros Socorros Aprimorados', cost: 'Passiva', desc: 'Ao aplicar primeiros socorros em alguém e ser bem-sucedido, recupera +2 PV adicionais do alvo.' }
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
      { id: 'forca_vontade', name: 'Força de Vontade', cost: 'Passiva / 3 PC', desc: 'Seus PV e PC máximos aumentam em +2 nesse nível e +2 no nível seguinte. Também pode gastar 3 PC para ganhar 4 PP contra dano físico até o fim da cena.' }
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
      { id: 'reflexos_corrida', name: 'Reflexos de Corrida', cost: '3 PC', desc: 'Ao realizar a reação Esquiva, pode gastar 3 PC para receber +1d6 no teste.' }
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
      { id: 'olho_treinado', name: 'Olho Treinado', cost: '1 Estresse', desc: 'Conceda-se 1 Marcador de Estresse para receber +1 passo em Investigação e Percepção até o próximo Descanso Alerta.' }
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
      { id: 'pao_e_circo', name: 'Pão e Circo', cost: '2 PC', desc: 'Após ajudar uma comunidade ou sobrevivente, gaste 2 PC para negociar recompensa extra, suprimentos ou abrigo sem testes.' }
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
      { id: 'pausa_cafe', name: 'Pausa pro Café', cost: '1x / Dia', desc: 'Recebe +1 passo em CORPO até o fim da cena. Ao fim da cena, role 1d10 na tabela de Efeito de Estresse Temporário.' }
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
      { id: 'palavra_esperanca', name: 'Palavra de Esperança', cost: '4 PC', desc: 'Gaste 4 PC para aumentar em +1 passo a Resiliência no próximo teste de até 3 aliados que possam ouvi-lo.' }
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
      { id: 'ptsd', name: 'PTSD', cost: '2 Estresse (1x/cena)', desc: 'Conceda-se 2 Marcadores de Estresse e realize dois ataques à distância adicionais utilizando armas de fogo leves.' }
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
      { id: 'hacking_eficiente', name: 'Hacking Eficiente', cost: '1 Vontade ou 1 Estresse', desc: '1x/dia, se um sistema travar por tentativas esgotadas, tente novamente reduzindo -1 passo em Tecnologia nessa tentativa.' }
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
      { id: 'cansaco_laboral', name: 'Cansaço Laboral', cost: '2 Estresse', desc: 'Receba 2 Marcadores de Estresse para ganhar +1 passo em qualquer atributo ou perícia (máx d12) até o fim da cena.' }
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
  { id: 'casca_grossa', name: 'Casca-Grossa', prereqLevel: 5, prereqText: 'Nível 5+', desc: 'Seus PV máximos aumentam em +3 permanentemente e você recebe +1 em testes de CORPO contra empurrões, quedas e agarrões.' }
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

  // EXPLOSIVOS
  { id: 'molotov', cat: 'explosives', name: 'Coquetel Molotov', damage: '1d6 fogo/rodada', slots: 1, range: 'Curto (9m)', stackable: false, isExplosive: true, props: ['Arremesso', 'Área (3m / 2 quad.)'], desc: 'Queima uma área de 3m por 3 rodadas, causando 1d6 de dano de fogo/rodada.' },
  { id: 'granada', cat: 'explosives', name: 'Granada de Fragmentação', damage: '2d6 + 4', slots: 1, range: 'Curto (9m)', stackable: false, isExplosive: true, props: ['Arremesso', 'Área (4,5m / 3 quad.)'], desc: 'Estilhaços em raio de 4,5m (CORPO + Reflexos DT 12 reduz dano pela metade).' },
  { id: 'mina_proximidade', cat: 'explosives', name: 'Mina de Proximidade', damage: '2d6 + 4', slots: 1, range: 'Instalação', stackable: false, isExplosive: true, props: ['Armadilha', 'Área (3m / 2 quad.)'], desc: 'Exige armar com Explosivos. Detona automaticamente quando alguém entra no espaço.' },
  { id: 'explosivo_remoto', cat: 'explosives', name: 'Explosivo Remoto', damage: '3d6 + 6', slots: 2, range: 'Instalação', stackable: false, isExplosive: true, props: ['Detonação Remota', 'Área (6m / 4 quad.)', 'Demolição'], desc: 'Carga plástica/dinamite com detonador. Derruba paredes, portões reforçados e veículos.' },

  // PROTEÇÕES
  { id: 'protecao_leve', cat: 'armor', name: 'Proteção Leve', slots: 1, guardaBonus: 2, ppPerm: 0, props: ['+2 Guarda', 'Leve', 'Flexível'], desc: 'Jaquetas de couro grosso ou roupas de motociclista. Não atrapalha movimentos.' },
  { id: 'protecao_pesada', cat: 'armor', name: 'Proteção Pesada', slots: 4, guardaBonus: 0, ppPerm: 2, armorPenalty: true, props: ['2 PP Permanentes', 'Pesada (-1 passo Furtividade/Atletismo)'], desc: 'Placas metálicas ou traje tático pesado. Reduz em 2 pontos cada golpe recebido continuamente.' },
  { id: 'colete_policial', cat: 'armor', name: 'Colete Policial', slots: 2, guardaBonus: 0, ppTempMax: 4, props: ['4 PP Temporários', 'Blindagem Absorvente'], desc: 'Absorve até 4 pontos de dano sofridos; após zerar, precisa ser reparado com Mecânica ou Engenharia.' },
  { id: 'capacete', cat: 'armor', name: 'Capacete', slots: 1, guardaBonus: 1, ppPerm: 1, props: ['+1 Guarda', '1 PP Permanente'], desc: 'Capacete tático, militar ou de motociclista reforçado.' },
  { id: 'escudo', cat: 'armor', name: 'Escudo', slots: 2, guardaBonus: 1, ppPerm: 0, props: ['+1 Guarda', 'Ocupa 1 Mão', 'Cobertura Móvel'], desc: 'Permite usar Reação para dar cobertura parcial (+2 Guarda à distância) a um aliado adjacente.' },
  { id: 'roupa_frio', cat: 'armor', name: 'Roupa de Frio', slots: 2, guardaBonus: 0, ppPerm: 0, props: ['Isolamento Térmico'], desc: 'Impede completamente penalidades por Frio Extremo e Hipotermia. Pode ser usado com Proteções Leves.' },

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
  { id: 'aljava', cat: 'supplies', name: 'Aljava', slots: 1, isQuiver: true, props: ['1 Slot', 'Comporta até 50 Flechas/Virotes'], desc: 'Estojo reforçado que comporta até 50 flechas ou virotes ocupando apenas 1 slot no total.' },
  { id: 'bolsa_pedras', cat: 'supplies', name: 'Bolsa de Pedras', slots: 1, isStonePouch: true, props: ['1 Slot', 'Comporta até 50 Pedras/Esferas'], desc: 'Pochete que comporta até 50 pedras ou esferas metálicas ocupando apenas 1 slot no total.' },
  { id: 'racao_comida', cat: 'supplies', name: 'Ração de Comida', slots: 1, stackable: true, stackSize: 10, isFood: true, props: ['1 Slot / 10 un.', '1 un. = 1 dia'], desc: 'Cada unidade supre 1 dia de alimentação de um sobrevivente.' },
  { id: 'agua_potavel', cat: 'supplies', name: 'Água Potável', slots: 1, stackable: true, stackSize: 10, isWater: true, props: ['1 Slot / 10 un.', '1 un. = 1 dia'], desc: 'Cada unidade supre 1 dia de hidratação de um sobrevivente.' },
  { id: 'municao_leve', cat: 'supplies', name: 'Munições Leves', slots: 1, stackable: true, stackSize: 10, ammoKey: 'municao_leve', props: ['1 Slot / 10 un.', 'Pistolas, Revólveres, Submetralhadoras'], desc: 'Cartuchos de calibres menores utilizados em pistolas, revólveres e submetralhadoras.' },
  { id: 'municao_pesada', cat: 'supplies', name: 'Munições Pesadas', slots: 1, stackable: true, stackSize: 10, ammoKey: 'municao_pesada', props: ['1 Slot / 10 un.', 'Fuzis, Rifles, Espingardas'], desc: 'Cartuchos de alto calibre utilizados em fuzis, rifles de precisão e espingardas.' },
  { id: 'flechas_virotes', cat: 'supplies', name: 'Flechas / Virotes', slots: 1, stackable: true, stackSize: 10, ammoKey: 'flechas', props: ['1 Slot / 10 un. (50 c/ Aljava)', 'Arcos e Bestas'], desc: 'Projéteis para arcos e bestas. Ocupa 1 slot a cada 10 un. (ou até 50 un. em 1 slot se possuir Aljava).' },
  { id: 'pedras_esferas', cat: 'supplies', name: 'Pedras / Esferas Metálicas', slots: 1, stackable: true, stackSize: 10, ammoKey: 'pedras', props: ['1 Slot / 10 un. (50 c/ Bolsa)', 'Estilingue'], desc: 'Projéteis para estilingue. Ocupa 1 slot a cada 10 un. (ou até 50 un. em 1 slot se possuir Bolsa de Pedras).' },
  { id: 'combustivel', cat: 'supplies', name: 'Galão de Combustível (Unidades)', slots: 1, stackable: true, stackSize: 10, ammoKey: 'combustivel', props: ['1 Slot / 10 un.', 'Serra Elétrica / Veículos'], desc: 'Combustível necessário para operar Serra Elétrica (1 un./cena) ou veículos.' }
];
