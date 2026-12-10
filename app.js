// =============================================================================
// DECLÍNIO: RPG (BETA 1.1+ PARANORMALSUP) — LÓGICA DA APLICAÇÃO, REGRAS, ROLADOR E SUBSISTEMAS
// =============================================================================
import {
  DICE_STEPS,
  TIPOS,
  ESTILOS,
  ARQUETIPOS,
  GENERAL_ABILITIES,
  SKILLS_DATA,
  CONDITIONS_DATA,
  TEMP_STRESS_TABLE,
  PERM_STRESS_TABLE,
  LOCK_DURABILITIES,
  HACKING_LEVELS,
  CATALOG_ITEMS,
  NPC_RELATION_STAGES,
  SETTLEMENT_SIZES,
  SETTLEMENT_LOCATIONS,
  SETTLEMENT_IMPROVEMENTS,
  SETTLEMENT_EVENTS,
  VEHICLE_MODELS,
  THREAT_CHASSIS,
  THREAT_PROFILES,
  THREAT_TRAITS,
  BESTIARY_PRESETS,
  LOOT_TABLE,
  OPTIONAL_RULES_LIST,
  SERIOUS_INJURIES_TABLE,
  INFECTION_STAGES,
  PARANORMAL_RITUALS,
  PARANORMAL_POWERS
} from './data.js';
import { initFirebaseAuth } from './firebase.js';

// =============================================================================
// 1. PERSISTENCE & APPLICATION STATE
// =============================================================================
const LIBRARY_KEY = 'declinio_rpg_library_v1';
const PREFS_KEY = 'declinio_rpg_prefs_v1';
const DELETED_KEY = 'declinio_rpg_deleted_v1';

let library = [];
let deletedIds = [];
let activeCharId = null;
let state = null;
let currentView = 'library';
let currentPage = 1;
let darkMode = false;
let playMode = false;
let currentCatalogCategory = 'all';
let deferredInstallPrompt = null;
let pendingDeleteId = null;
let currentPickerContext = null;

// Cloud state
let currentUser = null;
let cloudAPI = null;
let cloudSyncStatusText = 'Local';

// Ephemeral Roller & Scene Subsystem State
let rollHistory = [];
let lastRollResult = null;
let rollerWeaponContext = null;
let rollerFlags = {
  isDodge: false,
  isUnarmed: false,
  gravetoD6: false,
  sacrificioStep: false,
  cansacoStep: false,
  golpePesado: false,
  diaCacador: false,
  clarearIdeias: false,
  impulso: false,
  pesLeves: false,
  reflexosCorrida: false,
  ataqueAcrobatico: false,
  dissecacao: false
};
let damageReductionRoll = 0;

let balanceState = { d1: null, d2: null, poolLeft: null, history: [] };
let lockState = null;
let hackState = null;
let soloHackConfig = {
  mode: '3',
  dice: [],
  antiCount: 'auto',
  antiDie: 'auto',
  rollAntiEveryTry: false,
  attemptsOverride: ''
};
let skillTrainedOnly = false;
let wizardState = { open: false, isNew: true, step: 1, archSearch: '', draft: null };

// Campaign & Table State (BETA 1.0)
const CAMPAIGNS_KEY = 'declinio_rpg_campaigns_v1';
const ACTIVE_CAMPAIGN_KEY = 'declinio_rpg_active_campaign_v1';
let savedCampaignMeta = []; // [{ code, name, role, joinedAt }]
let activeCampaign = null;
let activeCampaignSubtab = 'scene'; // 'scene' | 'settlement' | 'vehicle' | 'rules' | 'gm'
let localGmOverride = false;
let pendingJoinCode = null;
let lastThreatRollResult = null;
let lastLootResult = null;
let lastCollisionResult = null;
let soloLockPins = [6, 6, 6];
let gmLockPins = [6, 6, 6];
let gmHackDice = []; // empty = auto by level

// =============================================================================
// 2. SURVIVOR FACTORY & EXAMPLE (RICARDO GOMES)
// =============================================================================
function createBlankSurvivor(customName = '') {
  const now = Date.now();
  return {
    id: 'surv_' + now + '_' + Math.random().toString(36).slice(2, 7),
    updatedAt: new Date(now).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }),
    updatedTimestamp: now,
    name: customName,
    concept: '',
    level: 1,
    tipo: '',
    estilo: '',
    arquetipo: '',
    freeMode: false,
    paranormalMode: false,
    tocadoAttrChoice: 'alma',
    knownRituals: [],
    paranormalPowers: [],
    baseAttributes: { corpo: 'd8', intelecto: 'd6', alma: 'd8' },
    attrDeltas: { corpo: 0, intelecto: 0, alma: 0 },
    pvCurrent: 12,
    pcCurrent: 10,
    stress: 0,
    willpower: 0,
    fearDie: '',
    tempStressEffects: [],
    cover: 'none',
    reactionUsed: false,
    dyingRounds: 0,
    dyingExcess: 0,
    stealthCoords: [],
    tipoSkillChoices: { d6: [], d8: [], d10: [] },
    skillDeltas: {},
    archAbilities: { lv1: '', lv3: '', lv7: '', lv11: '' },
    genAbilities: { lv2: '', lv4: '', lv5: '', lv8: '', lv9: '', lv12: '' },
    conditions: [],
    permanentStress: ['', '', '', ''],
    permanentStressTargets: ['', '', '', ''],
    infectionStage: 0,
    seriousInjuries: [],
    inventory: []
  };
}

function hydrateSurvivor(raw) {
  const blank = createBlankSurvivor();
  const merged = { ...blank, ...raw };
  merged.baseAttributes = { ...blank.baseAttributes, ...(raw.baseAttributes || {}) };
  merged.attrDeltas = { ...blank.attrDeltas, ...(raw.attrDeltas || {}) };
  merged.tipoSkillChoices = {
    d6: [...(raw.tipoSkillChoices?.d6 || [])],
    d8: [...(raw.tipoSkillChoices?.d8 || [])],
    d10: [...(raw.tipoSkillChoices?.d10 || [])]
  };
  merged.archAbilities = { ...blank.archAbilities, ...(raw.archAbilities || {}) };
  merged.genAbilities = { ...blank.genAbilities, ...(raw.genAbilities || {}) };
  merged.skillDeltas = { ...(raw.skillDeltas || {}) };
  merged.conditions = Array.isArray(raw.conditions) ? [...raw.conditions] : [];
  merged.permanentStress = Array.isArray(raw.permanentStress) ? [...raw.permanentStress, '', '', '', ''].slice(0, 4) : ['', '', '', ''];
  merged.permanentStressTargets = Array.isArray(raw.permanentStressTargets) ? [...raw.permanentStressTargets, '', '', '', ''].slice(0, 4) : ['', '', '', ''];
  merged.inventory = Array.isArray(raw.inventory) ? raw.inventory : [];
  merged.stealthCoords = Array.isArray(raw.stealthCoords) ? raw.stealthCoords : [];
  merged.infectionStage = Number.isFinite(raw.infectionStage) ? raw.infectionStage : 0;
  merged.seriousInjuries = Array.isArray(raw.seriousInjuries) ? raw.seriousInjuries : [];
  merged.paranormalMode = !!raw.paranormalMode;
  merged.tocadoAttrChoice = raw.tocadoAttrChoice === 'corpo' ? 'corpo' : 'alma';
  merged.knownRituals = Array.isArray(raw.knownRituals) ? raw.knownRituals : [];
  merged.paranormalPowers = Array.isArray(raw.paranormalPowers) ? raw.paranormalPowers : [];
  if (Array.isArray(raw.tempStressEffects)) {
    merged.tempStressEffects = raw.tempStressEffects.map(e =>
      typeof e === 'string'
        ? { id: 'ts_' + Math.random().toString(36).slice(2, 7), roll: 0, title: e, desc: '' }
        : e
    );
  } else if (typeof raw.tempStressEffect === 'string' && raw.tempStressEffect.trim()) {
    merged.tempStressEffects = [{ id: 'ts_mig', roll: 0, title: raw.tempStressEffect.trim(), desc: '' }];
  } else {
    merged.tempStressEffects = [];
  }
  delete merged.tempStressEffect;
  return merged;
}

function buildRicardoCharacter() {
  const c = createBlankSurvivor('Ricardo Gomes');
  c.concept = 'Policial do interior de Minas Gerais, líder natural que sempre toma a iniciativa e protege o grupo sob pressão.';
  c.level = 1;
  c.tipo = 'inspirador';
  c.estilo = 'pratico';
  c.arquetipo = 'policial';
  c.baseAttributes = { corpo: 'd8', intelecto: 'd6', alma: 'd8' };
  c.pvCurrent = 14;
  c.pcCurrent = 15;
  c.willpower = 1;
  c.tipoSkillChoices = { d6: ['atletismo', 'investigacao'], d8: ['persuasao', 'percepcao'], d10: [] };
  c.archAbilities.lv1 = 'voz_comando';
  c.inventory = [
    {
      uid: 'ric_1', catalogId: 'revolver', cat: 'ranged', name: 'Revólver',
      damage: 'RB + 4', slots: 1, qty: 1, range: 'Curto (9m)', cap: 6, currentAmmo: 6,
      ammoType: 'municao_leve', weightClass: 'light', reliable: true, inHolster: true,
      props: ['Leve', 'Confiável (Nunca trava)'], desc: 'Arma de tambor (.38). Nunca trava em caso de Falha Crítica.'
    },
    {
      uid: 'ric_2', catalogId: 'coldre_tatico', cat: 'supplies', name: 'Coldre ou Bainha Tática',
      slots: 0, qty: 1, isHolster: true, props: ['0 Slots', 'Equipa 1 Arma Leve sem custo de slot'],
      desc: 'Permite equipar 1 arma Leve diretamente na cintura/ombro.'
    },
    {
      uid: 'ric_3', catalogId: 'municao_leve', cat: 'supplies', name: 'Munições Leves',
      slots: 1, qty: 18, stackable: true, stackSize: 10, ammoKey: 'municao_leve',
      props: ['1 Slot / 10 un.'], desc: 'Cartuchos de calibres menores.'
    },
    {
      uid: 'ric_4', catalogId: 'colete_policial', cat: 'armor', name: 'Colete Policial',
      slots: 2, qty: 1, guardaBonus: 0, ppTempMax: 4, ppTempCurrent: 4, equipped: true,
      props: ['4 PP Temporários', 'Blindagem Absorvente'], desc: 'Absorve até 4 pontos de dano sofridos.'
    },
    {
      uid: 'ric_5', catalogId: 'lanterna_tatica', cat: 'supplies', name: 'Lanterna Tática',
      slots: 1, qty: 1, hasToggle: true, toggleOn: false, toggleLabels: ['Apagada', 'Acesa (15m)'],
      props: ['1 Slot', 'Cone 15m / 12h'], desc: 'Ilumina cone de até 15m.'
    },
    {
      uid: 'ric_6', catalogId: 'racao_comida', cat: 'supplies', name: 'Ração de Comida',
      slots: 1, qty: 3, stackable: true, stackSize: 10, isFood: true,
      props: ['1 Slot / 10 un.'], desc: 'Supre 1 dia de alimentação.'
    },
    {
      uid: 'ric_7', catalogId: 'agua_potavel', cat: 'supplies', name: 'Água Potável',
      slots: 1, qty: 3, stackable: true, stackSize: 10, isWater: true,
      props: ['1 Slot / 10 un.'], desc: 'Supre 1 dia de hidratação.'
    }
  ];
  return c;
}

function loadLibrary() {
  try {
    const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
    darkMode = !!prefs.darkMode;
    playMode = !!prefs.playMode;
    deletedIds = JSON.parse(localStorage.getItem(DELETED_KEY) || '[]');

    const rawLib = localStorage.getItem(LIBRARY_KEY);
    if (rawLib) {
      library = JSON.parse(rawLib).map(hydrateSurvivor);
    } else {
      const legacyRaw = localStorage.getItem('declinio_rpg_sheet_v1');
      if (legacyRaw) {
        const legacyChar = hydrateSurvivor(JSON.parse(legacyRaw));
        library = [legacyChar];
      } else {
        library = [buildRicardoCharacter()];
      }
      saveLibrary();
    }
  } catch (e) {
    console.error('Erro ao carregar biblioteca:', e);
    library = [buildRicardoCharacter()];
  }
}

function saveLibrary() {
  try {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(library));
    localStorage.setItem(PREFS_KEY, JSON.stringify({ darkMode, playMode }));
    localStorage.setItem(DELETED_KEY, JSON.stringify(deletedIds));
  } catch (e) {
    console.error('Erro ao salvar biblioteca:', e);
  }
}

function syncActiveCharacterToLibrary() {
  if (!state || !activeCharId) return;
  state.updatedAt = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
  state.updatedTimestamp = Date.now();
  const idx = library.findIndex(c => c.id === activeCharId);
  if (idx !== -1) {
    library[idx] = state;
  } else {
    library.unshift(state);
  }
  saveLibrary();

  if (currentUser && cloudAPI) {
    cloudAPI.saveSurvivor(currentUser.uid, state);
  }
}

// =============================================================================
// 3. RULES ENGINE & DERIVED STATS (CORRIGIDO CONFORME LIVRO ALFA 0.1)
// =============================================================================
function stepUp(die, steps = 1) {
  let idx = DICE_STEPS.indexOf(die);
  if (idx === -1) idx = 0;
  idx = Math.max(0, Math.min(DICE_STEPS.length - 1, idx + steps));
  return DICE_STEPS[idx];
}

function dieMax(die) {
  return parseInt(String(die).replace('d', ''), 10) || 4;
}

function countTraumaPrefix(prefix, charObj = state) {
  return (charObj.permanentStress || []).filter(s => s && s.trim().startsWith(prefix)).length;
}

function hasArchAbility(id, charObj = state) {
  return getSelectedArchAbilities(charObj).some(a => a.id === id);
}

function hasGenAbility(id, charObj = state) {
  return getSelectedGenAbilities(charObj).some(g => g.id === id);
}

function getArchAbilityAcquisitionLevel(abilityId, charObj = state) {
  const milestoneLevels = { lv1: 1, lv3: 3, lv7: 7, lv11: 11 };
  for (const [key, reqLv] of Object.entries(milestoneLevels)) {
    if (charObj.level >= reqLv && charObj.archAbilities && charObj.archAbilities[key] === abilityId) {
      return reqLv;
    }
  }
  return null;
}

function getSelectedArchAbilities(charObj = state) {
  const arch = ARQUETIPOS[charObj.arquetipo];
  if (!arch) return [];
  const unlockedMilestones = ['lv1'];
  if (charObj.level >= 3) unlockedMilestones.push('lv3');
  if (charObj.level >= 7) unlockedMilestones.push('lv7');
  if (charObj.level >= 11) unlockedMilestones.push('lv11');

  return unlockedMilestones
    .map(m => charObj.archAbilities[m])
    .filter(Boolean)
    .map(id => arch.abilities.find(a => a.id === id))
    .filter(Boolean);
}

function isParanormalPowerId(id) {
  return PARANORMAL_POWERS.some(p => p.id === id);
}

function getGenOrParanormalAbilityById(id) {
  if (!id) return null;
  return GENERAL_ABILITIES.find(g => g.id === id)
    || PARANORMAL_POWERS.find(p => p.id === id)
    || null;
}

function getActiveParanormalPowerIds(charObj = state) {
  if (!charObj || !charObj.paranormalMode) return [];
  const set = new Set(charObj.paranormalPowers || []);
  const milestones = ['lv2', 'lv4', 'lv5', 'lv8', 'lv9', 'lv12'];
  const reqLevels = { lv2: 2, lv4: 4, lv5: 5, lv8: 8, lv9: 9, lv12: 12 };
  milestones.forEach(m => {
    if ((charObj.level || 1) >= reqLevels[m]) {
      const id = charObj.genAbilities && charObj.genAbilities[m];
      if (id && isParanormalPowerId(id)) set.add(id);
    }
  });
  return Array.from(set);
}

function getSelectedGenAbilities(charObj = state) {
  const milestones = ['lv2', 'lv4', 'lv5', 'lv8', 'lv9', 'lv12'];
  const reqLevels = { lv2: 2, lv4: 4, lv5: 5, lv8: 8, lv9: 9, lv12: 12 };
  return milestones
    .filter(m => charObj.level >= reqLevels[m] && charObj.genAbilities[m])
    .map(m => getGenOrParanormalAbilityById(charObj.genAbilities[m]))
    .filter(Boolean);
}

function getFinalAttributes(charObj = state) {
  const attrs = { ...charObj.baseAttributes };
  const tipoObj = TIPOS[charObj.tipo];
  if (!charObj.freeMode && tipoObj && tipoObj.attrBonus) {
    const bonusAttr = (tipoObj.id === 'tocado' && charObj.tocadoAttrChoice) ? charObj.tocadoAttrChoice : tipoObj.attrBonus;
    attrs[bonusAttr] = stepUp(attrs[bonusAttr], 1);
  }
  ['corpo', 'intelecto', 'alma'].forEach(k => {
    if (charObj.attrDeltas && charObj.attrDeltas[k]) {
      attrs[k] = stepUp(attrs[k], charObj.attrDeltas[k]);
    }
  });

  // Sequela Permanente #4 (-1 passo em atributo escolhido)
  const perms = charObj.permanentStress || [];
  const targets = charObj.permanentStressTargets || [];
  perms.forEach((pText, idx) => {
    if (pText && pText.trim().startsWith('4.') && targets[idx] && attrs[targets[idx]]) {
      attrs[targets[idx]] = stepUp(attrs[targets[idx]], -1);
    }
  });

  // Fome (-1 passo CORPO) & Sede (-1 passo INTELECTO) conforme p. 39
  const conds = charObj.conditions || [];
  if (conds.includes('fome')) {
    attrs.corpo = stepUp(attrs.corpo, -1);
  }
  if (conds.includes('sede')) {
    attrs.intelecto = stepUp(attrs.intelecto, -1);
  }

  return attrs;
}

function getSkillDie(skillId, charObj = state) {
  let baseStep = 0; // d4
  const arch = ARQUETIPOS[charObj.arquetipo];
  if (arch && arch.skills[skillId]) {
    baseStep = DICE_STEPS.indexOf(arch.skills[skillId]);
  }
  const tipoObj = TIPOS[charObj.tipo];
  if (tipoObj && tipoObj.fixedSkills && tipoObj.fixedSkills[skillId]) {
    baseStep = Math.max(baseStep, DICE_STEPS.indexOf(tipoObj.fixedSkills[skillId]));
  }

  if (charObj.tipoSkillChoices.d6.includes(skillId)) baseStep = Math.max(baseStep, 1);
  if (charObj.tipoSkillChoices.d8.includes(skillId)) baseStep = Math.max(baseStep, 2);
  if (charObj.tipoSkillChoices.d10.includes(skillId)) baseStep = Math.max(baseStep, 3);

  const delta = charObj.skillDeltas[skillId] || 0;
  let finalIdx = Math.max(0, Math.min(DICE_STEPS.length - 1, baseStep + delta));

  // Sequela Permanente #5 (-1 passo em perícia treinada)
  const perms = charObj.permanentStress || [];
  const targets = charObj.permanentStressTargets || [];
  perms.forEach((pText, idx) => {
    if (pText && pText.trim().startsWith('5.') && targets[idx] === skillId) {
      finalIdx = Math.max(0, finalIdx - 1);
    }
  });

  // Proteção Pesada (-1 passo Furtividade e Atletismo)
  const heavyArmorEquipped = (charObj.inventory || []).some(i => i.catalogId === 'protecao_pesada' && i.equipped);
  if (heavyArmorEquipped && (skillId === 'furtividade' || skillId === 'atletismo')) {
    finalIdx = Math.max(0, finalIdx - 1);
  }

  return DICE_STEPS[finalIdx];
}

// Fórmulas corrigidas conforme pp. 31–34 do livro ALFA 0.1
function getLockpickAttempts(crimeDie) {
  // d4=1, d6=2, d8=3, d10=4, d12=5
  return DICE_STEPS.indexOf(crimeDie) + 1;
}

function getHackingAttempts(techDie) {
  // d4=2, d6=4, d8=6, d10=8, d12=10
  return Math.max(2, dieMax(techDie) - 2);
}

function getExplosivesAttempts(explDie) {
  // Equivale a Tecnologia - 1 tentativa por chave (mín. 1): d4=1, d6=3, d8=5, d10=7, d12=9
  return Math.max(1, getHackingAttempts(explDie) - 1);
}

function getBalanceDiceCount(athDie) {
  // Metade do valor máximo de Atletismo: d4=2, d6=3, d8=4, d10=5, d12=6
  return Math.floor(dieMax(athDie) / 2);
}

function getDerivedStats(charObj = state) {
  const attrs = getFinalAttributes(charObj);
  const tipoObj = TIPOS[charObj.tipo];
  const maxCorpo = dieMax(attrs.corpo);
  const maxAlma = dieMax(attrs.alma);

  // PV Max (conta múltiplas sequelas #1)
  let pvMax = maxCorpo + (tipoObj ? tipoObj.pvBase : 4);
  if (tipoObj) {
    if (charObj.level >= 4) pvMax += tipoObj.pvStep;
    if (charObj.level >= 8) pvMax += tipoObj.pvStep;
    if (charObj.level >= 12) pvMax += tipoObj.pvStep;
    if (charObj.level >= 10 && tipoObj.id === 'robusto') pvMax += 1;
  }

  const fwMilestoneLevel = getArchAbilityAcquisitionLevel('forca_vontade', charObj);
  if (fwMilestoneLevel !== null) {
    pvMax += charObj.level >= fwMilestoneLevel + 1 ? 4 : 2;
  }

  if (hasGenAbility('casca_grossa', charObj)) pvMax += 3;
  pvMax -= countTraumaPrefix('1.', charObj) * 2;
  pvMax = Math.max(1, pvMax);

  // PC Max (conta múltiplas sequelas #2)
  let pcMax = maxAlma + (tipoObj ? tipoObj.pcBase : 3);
  if (tipoObj) {
    if (charObj.level >= 4) pcMax += tipoObj.pcStep;
    if (charObj.level >= 8) pcMax += tipoObj.pcStep;
    if (charObj.level >= 12) pcMax += tipoObj.pcStep;
  }

  if (fwMilestoneLevel !== null) {
    pcMax += charObj.level >= fwMilestoneLevel + 1 ? 4 : 2;
  }

  pcMax -= countTraumaPrefix('2.', charObj) * 2;
  pcMax = Math.max(1, pcMax);

  // Guarda & PP
  let guarda = 7;
  let guardaNotes = ['Base 7'];
  let ppPerm = 0;
  let ppTemp = 0;

  const inv = charObj.inventory || [];
  const hasColdGear = inv.some(i => i.catalogId === 'roupa_frio' && i.equipped);
  const activeParaPowers = getActiveParanormalPowerIds(charObj);
  if (activeParaPowers.includes('pele_cinzenta')) {
    ppPerm += 1;
  }

  inv.forEach(item => {
    if (item.equipped) {
      if (item.guardaBonus) {
        guarda += item.guardaBonus;
        guardaNotes.push(`+${item.guardaBonus} ${item.name}`);
      }
      if (item.ppPerm) ppPerm += item.ppPerm;
      if (item.ppTempCurrent) ppTemp += item.ppTempCurrent;
    }
  });

  // Cobertura Parcial (+2, ou +3 se Soldado com Atirador de Trincheira)
  if (charObj.cover === 'partial') {
    const coverBonus = hasArchAbility('atirador_trincheira', charObj) ? 3 : 2;
    guarda += coverBonus;
    guardaNotes.push(`+${coverBonus} Cob. Parcial`);
  }

  (charObj.conditions || []).forEach(cId => {
    if (cId === 'hipotermia' && hasColdGear) return; // Roupa de Frio neutraliza Frio/Hipotermia
    const cObj = CONDITIONS_DATA.find(c => c.id === cId);
    if (cObj && cObj.guardaMod) {
      guarda += cObj.guardaMod;
      guardaNotes.push(`${cObj.guardaMod} ${cObj.name}`);
    }
  });

  const slotsInfo = calculateSlots(charObj);

  let speed = hasArchAbility('passos_largos', charObj) ? 12 : 9;
  const isHardOverloaded = slotsInfo.isHardOverload;
  const isProgOverloaded = slotsInfo.isProgOverload;
  const hasZeroSpeedCond = (charObj.conditions || []).some(cId => {
    const cObj = CONDITIONS_DATA.find(c => c.id === cId);
    return cObj && cObj.speedZero;
  });
  const hasHalfSpeedCond = (charObj.conditions || []).some(cId => {
    if (cId === 'hipotermia' && hasColdGear) return false;
    const cObj = CONDITIONS_DATA.find(c => c.id === cId);
    return cObj && cObj.halfSpeed;
  });

  if (isHardOverloaded || hasZeroSpeedCond) {
    speed = 0;
  } else if (hasHalfSpeedCond || isProgOverloaded) {
    speed = Math.floor(speed / 2);
  }

  // Limite máximo de Vontade (conta múltiplas sequelas #3)
  const maxWill = Math.max(0, 3 - countTraumaPrefix('3.', charObj));
  const powerPenalty = activeParaPowers.length;
  const maxStress = Math.max(3, 6 - powerPenalty);
  const maxPermStress = (charObj.tipo === 'tocado' && charObj.level >= 10) ? 5 : 4;

  return {
    attrs,
    pvMax,
    pcMax,
    guarda,
    guardaNotes: guardaNotes.join(' | '),
    ppPerm,
    ppTemp,
    speed,
    slotsInfo,
    maxWill,
    maxStress,
    maxPermStress,
    hasColdGear
  };
}

// Aljava & Bolsa de Pedras corrigidas: 50 projéteis cabem DENTRO do 1 slot do estojo!
function calculateSlots(charObj = state) {
  let max = 20;
  if (hasGenAbility('mochileiro', charObj)) max += 4;
  const inv = charObj.inventory || [];
  if (inv.some(i => i.catalogId === 'mochila_tatica')) max += 2;

  const hasQuiver = inv.some(i => i.catalogId === 'aljava');
  const hasStonePouch = inv.some(i => i.catalogId === 'bolsa_pedras');
  let quiverFreeRemaining = hasQuiver ? 50 : 0;
  let pouchFreeRemaining = hasStonePouch ? 50 : 0;

  let used = 0;
  inv.forEach(item => {
    if (item.inHolster) return;
    if (item.stackable) {
      let qty = item.qty || 1;
      const stackSize = item.stackSize || 10;
      if (item.ammoKey === 'flechas' && quiverFreeRemaining > 0) {
        const stored = Math.min(qty, quiverFreeRemaining);
        qty -= stored;
        quiverFreeRemaining -= stored;
      }
      if (item.ammoKey === 'pedras' && pouchFreeRemaining > 0) {
        const stored = Math.min(qty, pouchFreeRemaining);
        qty -= stored;
        pouchFreeRemaining -= stored;
      }
      if (qty > 0) {
        used += Math.ceil(qty / stackSize);
      }
    } else {
      let itemSlots = (item.slots || 0) * (item.qty || 1);
      if (item.inSling && itemSlots > 0) itemSlots = Math.max(0, itemSlots - 1);
      used += itemSlots;
    }
  });

  const progExtra = activeCampaign?.optionalRules?.sobrecarga_prog ? 4 : 0;
  const progMax = max + progExtra;
  const isProgOverload = progExtra > 0 && used > max && used <= progMax;
  const isHardOverload = used > progMax;
  return { used, max, progExtra, progMax, isProgOverload, isHardOverload };
}

// =============================================================================
// 4. INITIALIZATION, CLOUD & PWA
// =============================================================================
function init() {
  loadLibrary();
  loadSavedCampaignsLocal();
  const urlJoin = new URLSearchParams(window.location.search).get('join');
  if (urlJoin) pendingJoinCode = urlJoin.trim().toUpperCase();
  applyTheme();
  applyPlayMode();
  populateArquetiposSelect();
  populateRollerSkillsSelect();
  populateTempStressSelect();
  setupModalShortcuts();
  renderView();
  registerPWA();

  cloudAPI = initFirebaseAuth({
    onUserChange: async (user, api) => {
      currentUser = user || null;
      updateCloudAuthUI(user);
      if (user) {
        library = await api.pullAll(user.uid, library, deletedIds, true);
        library = library.map(hydrateSurvivor);
        saveLibrary();
        await syncUserCampaignsFromCloud(user.uid);
        if (pendingJoinCode) {
          const codeToJoin = pendingJoinCode;
          pendingJoinCode = null;
          await joinCampaignByCode(codeToJoin, true);
        } else if (activeCampaign?.code) {
          subscribeToActiveCampaign(activeCampaign.code);
        }
        refreshCurrentView();
        api.startRealtimeSync(user.uid);
      } else {
        api.stopRealtimeSync();
        if (pendingJoinCode) {
          const codeToJoin = pendingJoinCode;
          pendingJoinCode = null;
          await joinCampaignByCode(codeToJoin, true);
        }
      }
    },
    onStatusChange: (text) => {
      cloudSyncStatusText = text;
      const badge = document.getElementById('cloud-sync-badge');
      const indicator = document.getElementById('sheet-cloud-indicator');
      if (badge) badge.textContent = text;
      if (indicator) indicator.textContent = text;
    },
    onCloudSnapshot: (cloudDocs, hasPendingWrites) => {
      if (hasPendingWrites) return;
      const deletedSet = new Set(deletedIds);
      const localMap = new Map(library.map(c => [c.id, c]));
      let changed = false;

      cloudDocs.forEach(docData => {
        if (docData._deleted) {
          if (!deletedSet.has(docData.id)) {
            deletedSet.add(docData.id);
            deletedIds.push(docData.id);
            changed = true;
          }
          if (localMap.delete(docData.id)) {
            changed = true;
          }
          if (activeCharId === docData.id) {
            activeCharId = null;
            state = null;
            currentView = 'library';
          }
          return;
        }
        if (deletedSet.has(docData.id)) return;
        const local = localMap.get(docData.id);
        if (!local || (docData.updatedTimestamp || 0) > (local.updatedTimestamp || 0)) {
          localMap.set(docData.id, hydrateSurvivor(docData));
          changed = true;
        }
      });

      if (changed) {
        library = Array.from(localMap.values()).sort((a, b) => (b.updatedTimestamp || 0) - (a.updatedTimestamp || 0));
        saveLibrary();
        if (activeCharId && localMap.has(activeCharId)) {
          state = localMap.get(activeCharId);
        }
        refreshCurrentView();
      }
    },
    onToast: showToast
  });
}

function registerPWA() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(err => console.warn('SW register:', err));
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = document.getElementById('pwa-install-btn');
    if (btn) btn.classList.remove('hidden');
  });
}

async function triggerPWAInstall() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  const btn = document.getElementById('pwa-install-btn');
  if (btn) btn.classList.add('hidden');
}

function populateTiposSelect() {
  const select = document.getElementById('select-tipo');
  if (!select) return;
  const isPara = !!(state && state.paranormalMode);
  const cur = state ? state.tipo : select.value;
  select.innerHTML = '<option value="">-- Selecione --</option>';
  Object.values(TIPOS)
    .filter(t => isPara || !t.paranormal)
    .forEach(t => {
      const opt = document.createElement('option');
      opt.value = t.id;
      const bonusTxt = t.id === 'tocado' ? '+CORPO/ALMA' : `+${t.attrBonus.toUpperCase()}`;
      opt.textContent = `${t.paranormal ? '🕯 ' : ''}${t.name} (${bonusTxt})`;
      select.appendChild(opt);
    });
  if (cur && TIPOS[cur]) select.value = cur;
}

function populateArquetiposSelect() {
  const select = document.getElementById('select-arquetipo');
  if (!select) return;
  const isPara = !!(state && state.paranormalMode);
  const cur = state ? state.arquetipo : select.value;
  select.innerHTML = '<option value="">-- Selecione --</option>';
  const list = Object.values(ARQUETIPOS)
    .filter(a => isPara || !a.paranormal)
    .sort((a, b) => a.name.localeCompare(b.name));
  list.forEach(a => {
    const opt = document.createElement('option');
    opt.value = a.id;
    opt.textContent = (a.paranormal ? '🕯 ' : '') + a.name;
    select.appendChild(opt);
  });
  if (cur && ARQUETIPOS[cur]) select.value = cur;
  const countEl = document.getElementById('arquetipo-count-label');
  if (countEl) countEl.textContent = list.length;
}

function populateRollerSkillsSelect() {
  const select = document.getElementById('roller-skill');
  if (!select) return;
  select.innerHTML = '<option value="">-- Sem Perícia (só Atributo) --</option>';
  const isPara = !!(state && state.paranormalMode);
  SKILLS_DATA.filter(s => isPara || !s.paranormal).forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.name} (${s.cat})`;
    select.appendChild(opt);
  });
}

function applyTheme() {
  document.body.classList.toggle('dark-mode', darkMode);
  document.documentElement.classList.toggle('dark', darkMode);
  const label = darkMode ? '☀ Claro' : '🌙 Escuro';
  const libBtn = document.getElementById('theme-btn-lib');
  const sheetBtn = document.getElementById('theme-btn-sheet');
  if (libBtn) libBtn.textContent = label;
  if (sheetBtn) sheetBtn.textContent = darkMode ? '☀' : '🌙';
}

function toggleTheme() {
  darkMode = !darkMode;
  applyTheme();
  saveLibrary();
}

function applyPlayMode() {
  document.body.classList.toggle('play-mode', playMode);
  const btn = document.getElementById('play-mode-btn');
  if (btn) {
    btn.textContent = playMode ? '🎮 Modo Jogo' : '✏ Modo Edição';
    btn.className = playMode
      ? 'btn-tactical-solid px-3 py-1.5 text-xs rounded-sm'
      : 'btn-tactical px-3 py-1.5 text-xs rounded-sm';
  }
  const playBanner = document.getElementById('play-identity-banner');
  if (playBanner) playBanner.classList.toggle('hidden', !playMode);
}

function togglePlayMode() {
  playMode = !playMode;
  applyPlayMode();
  saveLibrary();
  if (currentView === 'sheet') renderSheet();
  showToast(playMode ? 'Modo Jogo ativado: campos estruturais travados.' : 'Modo Edição ativado.');
}

function refreshCurrentView() {
  if (currentView === 'library') renderLibrary();
  else renderSheet();
}

// =============================================================================
// 5. LIBRARY VIEW
// =============================================================================
function renderView() {
  const libEl = document.getElementById('library-view');
  const sheetEl = document.getElementById('sheet-view');
  if (currentView === 'library') {
    libEl.classList.remove('hidden');
    sheetEl.classList.add('hidden');
    renderLibrary();
  } else {
    libEl.classList.add('hidden');
    sheetEl.classList.remove('hidden');
    renderSheet();
  }
}

function renderLibrary() {
  const grid = document.getElementById('library-grid');
  const emptyEl = document.getElementById('library-empty');
  const countText = document.getElementById('library-count-text');
  const query = (document.getElementById('library-search')?.value || '').trim().toLowerCase();

  countText.textContent = `${library.length} sobrevivente${library.length === 1 ? '' : 's'} salvo${library.length === 1 ? '' : 's'}`;

  const filtered = library.filter(c => {
    if (!query) return true;
    const tipoName = TIPOS[c.tipo]?.name || '';
    const estiloName = ESTILOS[c.estilo]?.name || '';
    const archName = ARQUETIPOS[c.arquetipo]?.name || '';
    const haystack = `${c.name} ${c.concept} ${tipoName} ${estiloName} ${archName}`.toLowerCase();
    return haystack.includes(query);
  });

  if (filtered.length === 0) {
    grid.innerHTML = '';
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');
  grid.innerHTML = filtered.map(c => {
    const stats = getDerivedStats(c);
    const tipoName = TIPOS[c.tipo]?.name || 'Sem Tipo';
    const estiloName = ESTILOS[c.estilo]?.name || 'Sem Estilo';
    const archName = ARQUETIPOS[c.arquetipo]?.name || 'Sem Arquétipo';
    const traumaCount = (c.permanentStress || []).filter(s => s && s.trim() !== '').length;

    return `
      <div class="dossier-card p-4 rounded-sm flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-start justify-between gap-2 mb-1.5">
            <div class="min-w-0">
              <h3 class="font-mono text-base font-black uppercase truncate">${escapeHTML(c.name || 'SOBREVIVENTE SEM NOME')}</h3>
              <p class="font-mono text-[11px] font-bold opacity-80">${tipoName} • ${estiloName} • ${archName}${c.paranormalMode ? ' <span class="px-1 py-0.5 text-[9px] bg-purple-700 text-white rounded-sm">🕯 Paranormal</span>' : ''}</p>
            </div>
            <span class="font-mono text-xs font-black px-2 py-0.5 bg-black text-white dark:bg-white dark:text-black shrink-0">NV. ${c.level}</span>
          </div>
          ${c.concept ? `<p class="text-xs opacity-75 line-clamp-2 italic mb-2">"${escapeHTML(c.concept)}"</p>` : ''}

          <div class="grid grid-cols-4 gap-1.5 text-center font-mono text-[11px]">
            <div class="dossier-box p-1.5 rounded-sm">
              <span class="block text-[9px] opacity-70">PV</span>
              <span class="font-black text-red-700 dark:text-red-400">${c.pvCurrent}/${stats.pvMax}</span>
            </div>
            <div class="dossier-box p-1.5 rounded-sm">
              <span class="block text-[9px] opacity-70">PC</span>
              <span class="font-black text-amber-700 dark:text-amber-400">${c.pcCurrent}/${stats.pcMax}</span>
            </div>
            <div class="dossier-box p-1.5 rounded-sm">
              <span class="block text-[9px] opacity-70">ESTRESSE</span>
              <span class="font-black">${c.stress}/6</span>
            </div>
            <div class="dossier-box p-1.5 rounded-sm">
              <span class="block text-[9px] opacity-70">GUARDA</span>
              <span class="font-black">${stats.guarda}</span>
            </div>
          </div>

          <div class="mt-2 flex items-center justify-between text-[10px] font-mono opacity-70">
            <span>Slots: ${stats.slotsInfo.used}/${stats.slotsInfo.max} | Traumas: ${traumaCount}/4</span>
            <span>Atualizado: ${c.updatedAt || '--'}</span>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-1.5 pt-2.5 border-t border-current">
          <button onclick="openCharacterFromLibrary('${c.id}')" class="btn-tactical-solid px-3.5 py-1.5 text-xs rounded-sm flex-1">
            Abrir Ficha
          </button>
          <button onclick="duplicateCharacterInLibrary('${c.id}')" class="btn-tactical px-2.5 py-1.5 text-[11px] rounded-sm" title="Duplicar">❐</button>
          <button onclick="exportSingleFromLibrary('${c.id}')" class="btn-tactical px-2.5 py-1.5 text-[11px] rounded-sm" title="Exportar JSON">💾</button>
          <button onclick="askDeleteCharacter('${c.id}')" class="btn-tactical px-2.5 py-1.5 text-[11px] rounded-sm text-red-700 dark:text-red-400" title="Excluir">🗑</button>
        </div>
      </div>
    `;
  }).join('');
}

function createNewCharacterInLibrary() {
  const fresh = createBlankSurvivor('');
  library.unshift(fresh);
  saveLibrary();
  if (currentUser && cloudAPI) cloudAPI.saveSurvivorImmediate(currentUser.uid, fresh);
  openCharacterFromLibrary(fresh.id);
  showToast('Novo sobrevivente criado!');
}

function createRicardoInLibrary() {
  const ric = buildRicardoCharacter();
  library.unshift(ric);
  saveLibrary();
  if (currentUser && cloudAPI) cloudAPI.saveSurvivorImmediate(currentUser.uid, ric);
  renderLibrary();
  showToast('Ricardo Gomes (exemplo do livro) adicionado à biblioteca!');
}

function openCharacterFromLibrary(charId) {
  const found = library.find(c => c.id === charId);
  if (!found) return;
  activeCharId = found.id;
  state = hydrateSurvivor(found);
  balanceState = { d1: null, d2: null, poolLeft: null, history: [] };
  lockState = null;
  hackState = null;
  currentView = 'sheet';
  switchPage(1);
  renderView();
}

function returnToLibrary() {
  syncActiveCharacterToLibrary();
  currentView = 'library';
  activeCharId = null;
  renderView();
}

function duplicateCharacterInLibrary(charId) {
  const orig = library.find(c => c.id === charId);
  if (!orig) return;
  const copy = hydrateSurvivor(JSON.parse(JSON.stringify(orig)));
  copy.id = 'surv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
  copy.name = (orig.name || 'Sobrevivente') + ' (Cópia)';
  copy.updatedTimestamp = Date.now();
  library.unshift(copy);
  saveLibrary();
  if (currentUser && cloudAPI) cloudAPI.saveSurvivorImmediate(currentUser.uid, copy);
  renderLibrary();
  showToast('Ficha duplicada com sucesso!');
}

function askDeleteCharacter(charId) {
  const found = library.find(c => c.id === charId);
  if (!found) return;
  pendingDeleteId = charId;
  document.getElementById('delete-target-name').textContent = found.name || 'Sobrevivente sem nome';
  const modal = document.getElementById('confirm-delete-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeConfirmDelete() {
  pendingDeleteId = null;
  const modal = document.getElementById('confirm-delete-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function confirmDeleteCharacter() {
  if (!pendingDeleteId) return;
  const targetId = pendingDeleteId;
  library = library.filter(c => c.id !== targetId);
  if (!deletedIds.includes(targetId)) deletedIds.push(targetId);
  saveLibrary();
  if (currentUser && cloudAPI) cloudAPI.deleteSurvivor(currentUser.uid, targetId);
  closeConfirmDelete();
  renderLibrary();
  showToast('Sobrevivente excluído.');
}

function exportAllLibrary() {
  downloadJSON({ app: 'DECLINIO_RPG_ALFA01', exportedAt: new Date().toISOString(), survivors: library }, 'declinio-biblioteca-completa.json');
  showToast('Backup geral exportado!');
}

function exportSingleFromLibrary(charId) {
  const found = library.find(c => c.id === charId);
  if (!found) return;
  const slug = (found.name || 'sobrevivente').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  downloadJSON(found, `declinio-${slug}.json`);
  showToast('Ficha exportada!');
}

function exportCurrentCharacter() {
  if (!state) return;
  const slug = (state.name || 'sobrevivente').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  downloadJSON(state, `declinio-${slug}.json`);
  showToast('Ficha exportada!');
}

function downloadJSON(dataObj, fileName) {
  const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function importToLibrary(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      let importedCount = 0;
      if (parsed && Array.isArray(parsed.survivors)) {
        parsed.survivors.forEach(item => {
          const c = hydrateSurvivor(item);
          c.id = 'surv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
          library.unshift(c);
          if (currentUser && cloudAPI) cloudAPI.saveSurvivorImmediate(currentUser.uid, c);
          importedCount++;
        });
      } else if (parsed && typeof parsed === 'object') {
        const c = hydrateSurvivor(parsed);
        c.id = 'surv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
        library.unshift(c);
        if (currentUser && cloudAPI) cloudAPI.saveSurvivorImmediate(currentUser.uid, c);
        importedCount = 1;
      }
      saveLibrary();
      renderLibrary();
      showToast(`${importedCount} ficha(s) importada(s) com sucesso!`);
    } catch (err) {
      showToast('Arquivo JSON inválido.');
    }
    event.target.value = '';
  };
  reader.readAsText(file);
}

// =============================================================================
// 6. SHEET RENDERING (PÁG. 01, PÁG. 02 E PÁG. 03)
// =============================================================================
function switchPage(pageNum) {
  currentPage = pageNum;
  [1, 2, 3, 4].forEach(n => {
    const sec = document.getElementById(`page-${n}`);
    const tab = document.getElementById(`tab-p${n}`);
    if (sec) sec.classList.toggle('hidden', n !== pageNum);
    if (tab) tab.classList.toggle('active', n === pageNum);
  });
  if (pageNum === 3 && state) renderSceneTools();
  if (pageNum === 4) renderCampaignPage();
}

function renderSheet() {
  if (!state) return;
  const stats = getDerivedStats();

  // Header & Identity
  document.getElementById('level-display').textContent = state.level;
  document.getElementById('input-name').value = state.name || '';
  document.getElementById('input-concept').value = state.concept || '';
  document.getElementById('p2-char-name').textContent = (state.name || 'SEM NOME').toUpperCase();
  populateTiposSelect();
  populateArquetiposSelect();
  populateRollerSkillsSelect();
  const paraBtn = document.getElementById('paranormal-mode-btn');
  if (paraBtn) {
    const on = !!state.paranormalMode;
    paraBtn.textContent = on ? '🕯 Paranormal: On' : '🕯 Paranormal: Off';
    paraBtn.className = on
      ? 'px-2.5 py-1.5 text-xs rounded-sm font-mono font-bold border border-purple-700 bg-purple-700 text-white'
      : 'btn-tactical px-2.5 py-1.5 text-xs rounded-sm';
  }
  const tocadoWrap = document.getElementById('tocado-attr-wrap');
  if (tocadoWrap) {
    tocadoWrap.classList.toggle('hidden', state.tipo !== 'tocado');
    const selT = document.getElementById('select-tocado-attr');
    if (selT) selT.value = state.tocadoAttrChoice || 'alma';
  }
  document.getElementById('select-tipo').value = state.tipo || '';
  document.getElementById('select-estilo').value = state.estilo || '';
  document.getElementById('select-arquetipo').value = state.arquetipo || '';
  document.getElementById('toggle-free-mode').checked = !!state.freeMode;

  const tipoObj = TIPOS[state.tipo];
  const estiloObj = ESTILOS[state.estilo];
  const archObj = ARQUETIPOS[state.arquetipo];

  document.getElementById('tipo-summary').textContent = tipoObj
    ? `+1 passo em ${(tipoObj.id === 'tocado' ? (state.tocadoAttrChoice || 'alma') : tipoObj.attrBonus).toUpperCase()} | Perícias: ${tipoObj.fixedSkills?.ocultismo ? 'Ocultismo (d6), ' : ''}${formatSkillGrantText(tipoObj.skillGrants)}`
    : 'Escolha o Tipo para definir PV, PC e perícias iniciais.';
  document.getElementById('estilo-summary').textContent = estiloObj
    ? estiloObj.initiative
    : 'Define iniciativa e habilidades de Nv 1 e Nv 6.';
  document.getElementById('arquetipo-summary').textContent = archObj
    ? `Perícias: ${Object.entries(archObj.skills).map(([k, d]) => `${SKILLS_DATA.find(s => s.id === k)?.name || k} (${d})`).join(', ')}`
    : 'Concede 2 perícias treinadas (d8 e d6) e habilidades.';

  // Play Mode Identity Banner
  document.getElementById('play-name').textContent = state.name || 'SOBREVIVENTE SEM NOME';
  document.getElementById('play-concept').textContent = state.concept || '';
  document.getElementById('play-build-badges').innerHTML = [
    `<span class="font-mono text-[10px] font-black px-2 py-0.5 bg-black text-white dark:bg-white dark:text-black">NV. ${state.level}</span>`,
    tipoObj ? `<span class="font-mono text-[10px] font-bold px-2 py-0.5 border border-current">${tipoObj.name}</span>` : '',
    estiloObj ? `<span class="font-mono text-[10px] font-bold px-2 py-0.5 border border-current">${estiloObj.name}</span>` : '',
    archObj ? `<span class="font-mono text-[10px] font-bold px-2 py-0.5 border border-current">${archObj.name}</span>` : ''
  ].join('');

  // Dying Tracker Panel
  const dyingPanel = document.getElementById('dying-panel');
  const isDying = state.pvCurrent <= 0 || state.conditions.includes('morrendo');
  dyingPanel.classList.toggle('hidden', !isDying);
  if (isDying) {
    document.getElementById('dying-excess-input').value = state.dyingExcess || 0;
    document.getElementById('dying-dt-badge').textContent = `DT ${12 + (parseInt(state.dyingExcess, 10) || 0)}`;
    document.getElementById('dying-rounds-pips').innerHTML = [1, 2, 3].map(r => `
      <button onclick="toggleDyingRound(${r})" class="pip-box pip-dying rounded-sm ${state.dyingRounds >= r ? 'active' : ''}" title="Rodada ${r} de 3">${r}</button>
    `).join('');
    const duroBtn = document.getElementById('btn-duro-matar');
    if (duroBtn) duroBtn.classList.toggle('hidden', !hasArchAbility('duro_de_matar'));
  }

  // Vitals & Bars
  document.getElementById('pv-max-display').textContent = stats.pvMax;
  document.getElementById('pv-current-input').value = state.pvCurrent;
  const pvPct = Math.max(0, Math.min(100, Math.round((state.pvCurrent / stats.pvMax) * 100)));
  document.getElementById('pv-bar').style.width = `${pvPct}%`;

  document.getElementById('pc-max-display').textContent = stats.pcMax;
  document.getElementById('pc-current-input').value = state.pcCurrent;
  const pcPct = Math.max(0, Math.min(100, Math.round((state.pcCurrent / stats.pcMax) * 100)));
  document.getElementById('pc-bar').style.width = `${pcPct}%`;

  document.getElementById('guarda-display').textContent = stats.guarda;
  const gBreak = document.getElementById('guarda-breakdown');
  gBreak.textContent = stats.guardaNotes;
  gBreak.title = stats.guardaNotes;

  document.getElementById('pp-display').textContent = stats.ppPerm + stats.ppTemp;
  document.getElementById('pp-breakdown').textContent = `${stats.ppPerm}P / ${stats.ppTemp}T`;

  document.getElementById('speed-display').textContent = `${stats.speed}m`;
  document.getElementById('speed-squares').textContent = `${Math.floor(stats.speed / 1.5)} quad.`;

  // Quick Status Pill in Nav
  const pill = document.getElementById('quick-status-pill');
  if (pill) {
    pill.textContent = `PV: ${state.pvCurrent}/${stats.pvMax} | PC: ${state.pcCurrent}/${stats.pcMax} | GUARDA: ${stats.guarda}${state.fearDie ? ` | MEDO: ${state.fearDie}` : ''}`;
  }

  // Cover & Reaction toggles
  const coverBtn = document.getElementById('btn-cover-partial');
  if (coverBtn) {
    const active = state.cover === 'partial';
    const cBonus = hasArchAbility('atirador_trincheira') ? '+3' : '+2';
    coverBtn.textContent = active ? `🛡 Cob. Parcial (${cBonus})` : `🛡 Cob. Parcial`;
    coverBtn.className = active
      ? 'btn-tactical-solid px-2 py-1 text-[10px] rounded-sm'
      : 'btn-tactical px-2 py-1 text-[10px] rounded-sm';
  }
  const reactBtn = document.getElementById('btn-reaction');
  if (reactBtn) {
    reactBtn.textContent = state.reactionUsed ? '⚡ Reação: USADA' : '⚡ Reação: OK';
    reactBtn.className = state.reactionUsed
      ? 'btn-danger px-2 py-1 text-[10px] rounded-sm'
      : 'btn-tactical px-2 py-1 text-[10px] rounded-sm';
  }

  // Fear Die & Temp Stress
  ['', 'd6', 'd8', 'd10'].forEach(fd => {
    const id = fd === '' ? 'fear-btn-none' : `fear-btn-${fd}`;
    const el = document.getElementById(id);
    if (!el) return;
    const isAct = (state.fearDie || '') === fd;
    el.className = isAct
      ? 'btn-tactical-solid px-1.5 py-0.5 text-[10px] rounded-sm'
      : 'btn-tactical px-1.5 py-0.5 text-[10px] rounded-sm';
  });

  const tempList = state.tempStressEffects || [];
  const tempCountEl = document.getElementById('temp-stress-count');
  if (tempCountEl) tempCountEl.textContent = String(tempList.length);
  const tempEl = document.getElementById('active-temp-stress');
  if (tempList.length > 0) {
    tempEl.innerHTML = tempList.map((eff, idx) => `
      <div class="temp-stress-tag flex items-start justify-between gap-1.5 p-1.5 rounded-sm">
        <div class="min-w-0">
          <span class="font-bold">${eff.roll ? `${eff.roll}. ` : ''}${escapeHTML(eff.title)}</span>
          ${eff.desc ? `<span class="block opacity-80">${escapeHTML(eff.desc)}</span>` : ''}
        </div>
        <button onclick="removeTempStressEffect(${idx})" class="font-mono font-black text-red-600 dark:text-red-400 px-1 shrink-0 no-print" title="Remover este efeito">✕</button>
      </div>
    `).join('');
  } else {
    tempEl.innerHTML = `<span class="opacity-70">Nenhum efeito temporário ativo.</span>`;
  }

  renderAttributes(stats.attrs);
  renderStressAndWill(stats.maxWill, stats.maxStress);
  renderParanormalPanel(stats);
  renderConditions();
  renderSkills();
  renderAbilitiesPage();
  renderPermanentStress();
  renderOptionalTrackers();
  renderInventory(stats.slotsInfo);
  if (currentPage === 3) renderSceneTools();
  if (currentPage === 4) renderCampaignPage();
}

function formatSkillGrantText(grants) {
  const p = [];
  if (grants.d6) p.push(`${grants.d6}×d6`);
  if (grants.d8) p.push(`${grants.d8}×d8`);
  if (grants.d10) p.push(`${grants.d10}×d10`);
  return p.join(', ');
}

function renderAttributes(finalAttrs) {
  const container = document.getElementById('attributes-container');
  const attrDefs = [
    { key: 'corpo', label: 'CORPO', desc: 'Força, resistência física e combate', traumaFix: '8.' },
    { key: 'intelecto', label: 'INTELECTO', desc: 'Raciocínio, técnica e percepção', traumaFix: '7.' },
    { key: 'alma', label: 'ALMA', desc: 'Carisma, presença e estabilidade mental', traumaFix: '9.' }
  ];

  const tipoObj = TIPOS[state.tipo];
  container.innerHTML = attrDefs.map(a => {
    const isTipoBonus = !state.freeMode && tipoObj && tipoObj.attrBonus === a.key;
    const traumaFixedCount = countTraumaPrefix(a.traumaFix);
    const hasFome = a.key === 'corpo' && state.conditions.includes('fome');
    const hasSede = a.key === 'intelecto' && state.conditions.includes('sede');

    return `
      <div class="dossier-card p-2.5 rounded-sm flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="flex items-center gap-1 flex-wrap">
            <span class="font-mono text-xs font-black uppercase">${a.label}</span>
            ${isTipoBonus ? `<span class="font-mono text-[9px] px-1 border border-current font-bold">+TIPO</span>` : ''}
            ${hasFome ? `<span class="font-mono text-[9px] px-1 bg-red-800 text-white font-bold">FOME -1P</span>` : ''}
            ${hasSede ? `<span class="font-mono text-[9px] px-1 bg-amber-700 text-white font-bold">SEDE -1P</span>` : ''}
            ${traumaFixedCount > 0 ? `<span class="font-mono text-[9px] px-1 bg-red-800 text-white font-bold">-${traumaFixedCount} SEQ</span>` : ''}
          </div>
          <p class="text-[10px] opacity-70 truncate">${a.desc}</p>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <select onchange="setBaseAttribute('${a.key}', this.value)" class="dossier-input px-1 py-0.5 font-mono text-[10px] rounded-sm no-print edit-only" title="Dado base">
            ${DICE_STEPS.map(d => `<option value="${d}" ${state.baseAttributes[a.key] === d ? 'selected' : ''}>${d}</option>`).join('')}
          </select>
          <button onclick="adjustAttrDelta('${a.key}', -1)" class="btn-tactical w-5 h-6 text-[10px] rounded-sm no-print edit-only">-</button>
          <button onclick="openRollerModal({ attr: '${a.key}' })" class="w-10 h-8 font-mono text-sm font-black border-2 border-current rounded-sm hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition" title="Rolar teste de ${a.label}">
            ${finalAttrs[a.key]}
          </button>
          <button onclick="adjustAttrDelta('${a.key}', 1)" class="btn-tactical w-5 h-6 text-[10px] rounded-sm no-print edit-only">+</button>
        </div>
      </div>
    `;
  }).join('');

  // Array warning (d8, d8, d6)
  const warn = document.getElementById('attr-array-warning');
  if (!state.freeMode) {
    const vals = Object.values(state.baseAttributes).sort().join(',');
    const valid = vals === 'd6,d8,d8';
    warn.classList.toggle('hidden', valid);
    if (!valid) {
      warn.textContent = '⚠ Distribuição padrão inicial: d8, d8 e d6 (ou ative "Livre").';
    }
  } else {
    warn.classList.add('hidden');
  }
}

function renderStressAndWill(maxWill, maxStress = 6) {
  document.getElementById('will-max-label').textContent = maxWill;
  document.getElementById('stress-count-text').textContent = `${state.stress} / ${maxStress}`;
  document.getElementById('will-count-text').textContent = `${Math.min(state.willpower, maxWill)} / ${maxWill}`;

  document.getElementById('stress-pips').innerHTML = [1, 2, 3, 4, 5, 6].map(i => {
    const blocked = i > maxStress;
    if (blocked) {
      return `<button disabled class="pip-box rounded-sm opacity-25 cursor-not-allowed line-through" title="Espaço bloqueado por Poder Paranormal">✕</button>`;
    }
    return `<button onclick="toggleStressPip(${i})" class="pip-box pip-stress rounded-sm ${state.stress >= i ? 'active' : ''}" title="Marcador de Estresse ${i}">${state.stress >= i ? '✕' : i}</button>`;
  }).join('');

  const willHTML = [];
  for (let i = 1; i <= maxWill; i++) {
    willHTML.push(`
      <button onclick="toggleWillPip(${i})" class="pip-box pip-will rounded-sm ${state.willpower >= i ? 'active' : ''}" title="Marcador de Vontade ${i}">${state.willpower >= i ? '★' : i}</button>
    `);
  }
  if (maxWill === 0) {
    willHTML.push(`<span class="font-mono text-[10px] text-red-700 dark:text-red-400">Sem espaços de Vontade disponíveis.</span>`);
  }
  document.getElementById('will-pips').innerHTML = willHTML.join('');
}

function renderConditions() {
  const container = document.getElementById('conditions-container');
  const effectsBox = document.getElementById('conditions-effects-box');
  const countEl = document.getElementById('conditions-active-count');
  const active = state.conditions || [];

  countEl.textContent = active.length ? `${active.length} condição(ões) ativa(s)` : 'Nenhuma condição ativa';

  container.innerHTML = CONDITIONS_DATA.map(c => {
    const isOn = active.includes(c.id);
    return `
      <button onclick="toggleCondition('${c.id}')" class="px-2 py-1 font-mono text-[10px] font-bold rounded-sm border border-current transition ${isOn ? 'bg-red-800 text-white border-red-800' : 'opacity-65 hover:opacity-100'}">
        ${isOn ? '● ' : ''}${c.name}
      </button>
    `;
  }).join('');

  if (active.length > 0) {
    effectsBox.classList.remove('hidden');
    effectsBox.innerHTML = active.map(id => {
      const c = CONDITIONS_DATA.find(x => x.id === id);
      if (!c) return '';
      return `<p><b>${c.name}:</b> ${c.effect}</p>`;
    }).join('');
  } else {
    effectsBox.classList.add('hidden');
    effectsBox.innerHTML = '';
  }
}

function renderSkills() {
  const grid = document.getElementById('skills-grid');
  const categories = ['TÉCNICAS', 'SOCIAIS', 'COMBATE', 'GERAIS'];
  const arch = ARQUETIPOS[state.arquetipo];
  const tipoObj = TIPOS[state.tipo];
  const hasMaoLeve = hasArchAbility('mao_leve');

  const tracker = document.getElementById('skill-budget-tracker');
  if (tipoObj) {
    const g = tipoObj.skillGrants;
    const c = state.tipoSkillChoices;
    const parts = [];
    if (g.d10 > 0) parts.push(`d10: ${c.d10.length}/${g.d10}`);
    if (g.d8 > 0) parts.push(`d8: ${c.d8.length}/${g.d8}`);
    if (g.d6 > 0) parts.push(`d6: ${c.d6.length}/${g.d6}`);
    tracker.innerHTML = `Escolhas do Tipo (${tipoObj.name}): <b>${parts.join(' | ')}</b>`;
  } else {
    tracker.innerHTML = `Selecione um <b>Tipo</b> e um <b>Arquétipo</b> para distribuir suas perícias.`;
  }

  const skillQuery = (document.getElementById('skill-search-input')?.value || '').trim().toLowerCase();
  const skCountEl = document.getElementById('skills-count-label');
  if (skCountEl) skCountEl.textContent = state.paranormalMode ? '27' : '26';
  const trainedBtn = document.getElementById('btn-trained-only');
  if (trainedBtn) {
    trainedBtn.className = skillTrainedOnly
      ? 'btn-tactical-solid px-2 py-1 text-[10px] rounded-sm'
      : 'btn-tactical px-2 py-1 text-[10px] rounded-sm';
  }

  grid.innerHTML = categories.map(cat => {
    const catSkills = SKILLS_DATA.filter(s => {
      if (s.paranormal && !state.paranormalMode) return false;
      if (s.cat !== cat) return false;
      if (skillTrainedOnly && getSkillDie(s.id) === 'd4') return false;
      if (skillQuery && !s.name.toLowerCase().includes(skillQuery)) return false;
      return true;
    });
    if (catSkills.length === 0) return '';
    return `
      <div class="dossier-box p-2.5 rounded-sm">
        <div class="flex items-center justify-between border-b border-current pb-1 mb-2">
          <h4 class="font-mono text-xs font-black uppercase tracking-wider">${cat}</h4>
          <span class="font-mono text-[10px] opacity-70">${catSkills.length} perícias</span>
        </div>
        <div class="space-y-1.5">
          ${catSkills.map(skill => {
            const die = getSkillDie(skill.id);
            const isTrained = die !== 'd4';
            const archDie = arch && arch.skills[skill.id];
            const isTipoD6 = state.tipoSkillChoices.d6.includes(skill.id);
            const isTipoD8 = state.tipoSkillChoices.d8.includes(skill.id);
            const isTipoD10 = state.tipoSkillChoices.d10.includes(skill.id);
            const hasTraumaSkillPenalty = (state.permanentStress || []).some((pText, idx) => pText && pText.trim().startsWith('5.') && (state.permanentStressTargets || [])[idx] === skill.id);

            // SUBSISTEMAS CORRIGIDOS CONFORME ALFA 0.1
            let subInfo = '';
            if (skill.subsystem === 'lockpick') {
              const lockAtt = getLockpickAttempts(die);
              subInfo = `${lockAtt} tent./rodada${hasMaoLeve ? ` • Desarmar: ${getExplosivesAttempts(die)}/chave` : ''}`;
            } else if (skill.subsystem === 'hacking') {
              subInfo = `${getHackingAttempts(die)} tent./chave`;
            } else if (skill.subsystem === 'explosives') {
              subInfo = `Desarmar: ${getExplosivesAttempts(die)} tent./chave`;
            } else if (skill.subsystem === 'balance') {
              subInfo = `${getBalanceDiceCount(die)} Dados Equil. (d4)`;
            } else if (skill.subsystem === 'stealth') {
              subInfo = state.stealthCoords.length ? `Coord. ativas: ${state.stealthCoords.join(', ')}` : 'Cena de Furtividade';
            }

            return `
              <div class="dossier-card px-2 py-1.5 rounded-sm flex items-center justify-between gap-1.5 ${isTrained ? 'border-l-4 border-l-current' : 'opacity-85'}">
                <button onclick="openRollerModal({ attr: '${skill.defaultAttr}', skillId: '${skill.id}' })" class="skill-roll-btn min-w-0 flex-1 text-left rounded-sm px-1 py-0.5" title="Rolar ${skill.name}">
                  <div class="flex items-center gap-1 flex-wrap">
                    <span class="text-xs font-bold truncate">${skill.name}</span>
                    ${archDie ? `<span class="font-mono text-[9px] px-1 border border-current font-bold">ARQ</span>` : ''}
                    ${(isTipoD6 || isTipoD8 || isTipoD10) ? `<span class="font-mono text-[9px] px-1 border border-current font-bold">TIPO</span>` : ''}
                    ${hasTraumaSkillPenalty ? `<span class="font-mono text-[9px] px-1 bg-red-800 text-white font-bold">-1 SEQ</span>` : ''}
                  </div>
                  ${subInfo ? `<span class="block font-mono text-[9px] opacity-75">${subInfo}</span>` : ''}
                </button>

                <div class="flex items-center gap-1 shrink-0">
                  ${tipoObj && !archDie ? renderTipoSkillPills(skill.id, tipoObj.skillGrants) : ''}
                  <button onclick="adjustSkillDelta('${skill.id}', -1)" class="btn-tactical w-5 h-6 text-[10px] rounded-sm no-print edit-only" title="Reduzir 1 passo">-</button>
                  <button onclick="openRollerModal({ attr: '${skill.defaultAttr}', skillId: '${skill.id}' })" class="w-9 h-6 text-center font-mono text-xs font-black border border-current rounded-sm hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black ${isTrained ? 'underline' : ''}" title="Rolar ${skill.name} (${die})">${die}</button>
                  <button onclick="adjustSkillDelta('${skill.id}', 1)" class="btn-tactical w-5 h-6 text-[10px] rounded-sm no-print edit-only" title="Aumentar 1 passo">+</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');
}

function renderTipoSkillPills(skillId, grants) {
  const tiers = ['d6', 'd8', 'd10'].filter(t => grants[t] > 0);
  return tiers.map(t => {
    const active = state.tipoSkillChoices[t].includes(skillId);
    return `
      <button onclick="toggleTipoSkillChoice('${skillId}', '${t}')" class="px-1 h-5 font-mono text-[9px] border border-current rounded-sm no-print edit-only ${active ? 'bg-black text-white dark:bg-white dark:text-black font-black' : 'opacity-40 hover:opacity-100'}" title="Alocar perícia inicial ${t} do Tipo">
        ${t}
      </button>
    `;
  }).join('');
}

// =============================================================================
// 7. ABILITIES & PERMANENT STRESS (PÁG. 02)
// =============================================================================
function renderAbilitiesPage() {
  const container = document.getElementById('abilities-list-container');
  const pendingBadge = document.getElementById('abilities-pending-badge');
  const tipoObj = TIPOS[state.tipo];
  const estiloObj = ESTILOS[state.estilo];
  const archObj = ARQUETIPOS[state.arquetipo];

  const blocks = [];
  let pendingCount = 0;

  if (tipoObj) {
    blocks.push(`
      <div class="dossier-card p-3 rounded-sm">
        <div class="flex items-center justify-between gap-2 mb-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-mono text-[9px] font-black px-1.5 py-0.5 bg-black text-white dark:bg-white dark:text-black uppercase">TIPO • ${tipoObj.name}</span>
            <h4 class="font-mono text-xs font-black uppercase">${tipoObj.abilityName}</h4>
          </div>
          <span class="font-mono text-[10px] font-bold opacity-80">${tipoObj.abilityCost}</span>
        </div>
        <p class="text-xs opacity-90 leading-snug">${tipoObj.abilityDesc}</p>
        ${state.level >= 10 ? `<p class="text-xs mt-1.5 p-1.5 dossier-box rounded-sm font-semibold">${tipoObj.abilityNv10Desc}</p>` : ''}
      </div>
    `);
  }

  if (estiloObj) {
    blocks.push(`
      <div class="dossier-card p-3 rounded-sm">
        <div class="flex items-center justify-between gap-2 mb-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-mono text-[9px] font-black px-1.5 py-0.5 border border-current uppercase">ESTILO NV. 1 • ${estiloObj.name}</span>
            <h4 class="font-mono text-xs font-black uppercase">${estiloObj.lv1.name}</h4>
          </div>
          ${renderQuickCostButton(estiloObj.lv1)}
        </div>
        <p class="text-xs opacity-90 leading-snug">${estiloObj.lv1.desc}</p>
      </div>
    `);
    if (state.level >= 6) {
      blocks.push(`
        <div class="dossier-card p-3 rounded-sm">
          <div class="flex items-center justify-between gap-2 mb-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-mono text-[9px] font-black px-1.5 py-0.5 border border-current uppercase">ESTILO NV. 6 • ${estiloObj.name}</span>
              <h4 class="font-mono text-xs font-black uppercase">${estiloObj.lv6.name}</h4>
            </div>
            ${renderQuickCostButton(estiloObj.lv6)}
          </div>
          <p class="text-xs opacity-90 leading-snug">${estiloObj.lv6.desc}</p>
        </div>
      `);
    }
  }

  // Archetype milestones: lv1, lv3, lv7, lv11
  const archMilestones = [
    { key: 'lv1', lv: 1 },
    { key: 'lv3', lv: 3 },
    { key: 'lv7', lv: 7 },
    { key: 'lv11', lv: 11 }
  ].filter(m => state.level >= m.lv);

  if (archObj) {
    archMilestones.forEach(m => {
      const chosenId = state.archAbilities[m.key];
      const chosen = archObj.abilities.find(a => a.id === chosenId);
      if (chosen) {
        blocks.push(`
          <div class="dossier-card p-3 rounded-sm">
            <div class="flex items-center justify-between gap-2 mb-1">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="font-mono text-[9px] font-black px-1.5 py-0.5 border border-current uppercase">ARQ. NV. ${m.lv}</span>
                <h4 class="font-mono text-xs font-black uppercase">${chosen.name}</h4>
              </div>
              <div class="flex items-center gap-1.5">
                ${renderQuickCostButton(chosen)}
                <button onclick="openAbilityPickerModal('arch', '${m.key}')" class="btn-tactical px-2 py-0.5 text-[10px] rounded-sm no-print edit-only">Trocar</button>
              </div>
            </div>
            <p class="text-xs opacity-90 leading-snug">${chosen.desc}</p>
          </div>
        `);
      } else {
        pendingCount++;
        blocks.push(`
          <button onclick="openAbilityPickerModal('arch', '${m.key}')" class="w-full p-3 border-2 border-dashed border-red-700 text-left rounded-sm hover:bg-red-500/10 transition no-print">
            <span class="font-mono text-xs font-black uppercase text-red-700 dark:text-red-400">+ Escolher Habilidade de Arquétipo (Nível ${m.lv})</span>
          </button>
        `);
      }
    });
  }

  // General milestones: lv2, lv4, lv5, lv8, lv9, lv12
  const genMilestones = [
    { key: 'lv2', lv: 2 },
    { key: 'lv4', lv: 4 },
    { key: 'lv5', lv: 5 },
    { key: 'lv8', lv: 8 },
    { key: 'lv9', lv: 9 },
    { key: 'lv12', lv: 12 }
  ].filter(m => state.level >= m.lv);

  genMilestones.forEach(m => {
    const chosenId = state.genAbilities[m.key];
    const chosen = getGenOrParanormalAbilityById(chosenId);
    if (chosen) {
      const isParaPower = isParanormalPowerId(chosenId);
      blocks.push(`
        <div class="dossier-card p-3 rounded-sm ${isParaPower ? 'border-purple-700/70' : ''}">
          <div class="flex items-center justify-between gap-2 mb-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-mono text-[9px] font-black px-1.5 py-0.5 ${isParaPower ? 'bg-purple-700 text-white' : 'bg-zinc-800 text-white dark:bg-zinc-200 dark:text-black'} uppercase">${isParaPower ? `🕯 PODER PARANORMAL • NV. ${m.lv}` : `GERAL NV. ${m.lv}`}</span>
              <h4 class="font-mono text-xs font-black uppercase">${chosen.name}</h4>
              ${isParaPower ? '<span class="font-mono text-[9px] font-bold text-purple-700 dark:text-purple-400">(-1 Estresse Máx.)</span>' : ''}
            </div>
            <button onclick="openAbilityPickerModal('gen', '${m.key}')" class="btn-tactical px-2 py-0.5 text-[10px] rounded-sm no-print edit-only">Trocar</button>
          </div>
          <p class="text-xs opacity-90 leading-snug">${chosen.desc}</p>
        </div>
      `);
    } else {
      pendingCount++;
      blocks.push(`
        <button onclick="openAbilityPickerModal('gen', '${m.key}')" class="w-full p-3 border-2 border-dashed border-amber-700 text-left rounded-sm hover:bg-amber-500/10 transition no-print">
          <span class="font-mono text-xs font-black uppercase text-amber-700 dark:text-amber-400">+ Escolher Habilidade Geral (Nível ${m.lv})</span>
        </button>
      `);
    }
  });

  if (blocks.length === 0) {
    container.innerHTML = `<p class="text-xs opacity-70 italic p-4 text-center">Selecione Tipo, Estilo e Arquétipo na Página 01 para visualizar suas habilidades.</p>`;
  } else {
    container.innerHTML = blocks.join('');
  }

  pendingBadge.classList.toggle('hidden', pendingCount === 0);
  pendingBadge.textContent = `${pendingCount} ESCOLHA(S) PENDENTE(S)`;
}

function renderQuickCostButton(ab) {
  const cost = ab.cost || '';
  const pcMatch = cost.match(/(\d+)\s*PC/i);
  const stressMatch = cost.match(/(\d+)\s*Estresse/i);
  const btns = [];
  if (pcMatch) {
    const amt = parseInt(pcMatch[1], 10);
    btns.push(`<button onclick="spendPC(${amt}, '${escapeAttr(ab.name)}')" class="btn-accent-pc px-2 py-0.5 text-[10px] rounded-sm no-print">-${amt} PC</button>`);
  }
  if (stressMatch) {
    const amt = parseInt(stressMatch[1], 10);
    btns.push(`<button onclick="addStress(${amt}, '${escapeAttr(ab.name)}')" class="btn-accent-pv px-2 py-0.5 text-[10px] rounded-sm no-print">+${amt} Estresse</button>`);
  }
  if (btns.length === 0 && cost) {
    return `<span class="font-mono text-[10px] font-bold opacity-75">${cost}</span>`;
  }
  return btns.join(' ');
}

function openAbilityPickerModal(kind, milestoneKey) {
  currentPickerContext = { kind, milestoneKey };
  const modal = document.getElementById('ability-picker-modal');
  const title = document.getElementById('picker-modal-title');
  const sub = document.getElementById('picker-modal-subtitle');
  const list = document.getElementById('picker-modal-list');

  if (kind === 'arch') {
    const arch = ARQUETIPOS[state.arquetipo];
    if (!arch) return;
    title.textContent = `ARQUÉTIPO: ${arch.name.toUpperCase()}`;
    sub.textContent = `Escolha a habilidade para o marco ${milestoneKey.toUpperCase()}.`;
    const alreadyPicked = Object.entries(state.archAbilities)
      .filter(([k, v]) => k !== milestoneKey && v)
      .map(([, v]) => v);

    list.innerHTML = arch.abilities.map(ab => {
      const taken = alreadyPicked.includes(ab.id);
      const selected = state.archAbilities[milestoneKey] === ab.id;
      return `
        <div class="dossier-card p-3 rounded-sm flex items-start justify-between gap-3 ${taken ? 'opacity-45' : ''}">
          <div>
            <div class="flex items-center gap-2">
              <h4 class="font-mono text-xs font-black uppercase">${ab.name}</h4>
              <span class="font-mono text-[10px] opacity-75">${ab.cost || ''}</span>
            </div>
            <p class="text-xs opacity-85 mt-1">${ab.desc}</p>
          </div>
          <button onclick="confirmPickAbility('${ab.id}')" ${taken ? 'disabled' : ''} class="${selected ? 'btn-tactical-solid' : 'btn-tactical'} px-3 py-1.5 text-[11px] rounded-sm shrink-0">
            ${taken ? 'Já possui' : selected ? 'Selecionada' : 'Escolher'}
          </button>
        </div>
      `;
    }).join('');
  } else {
    title.textContent = `HABILIDADES GERAIS (${milestoneKey.toUpperCase()})`;
    sub.textContent = state.paranormalMode
      ? 'Selecione uma Habilidade Geral ou um Poder Paranormal (custa -1 Estresse Máx.).'
      : 'Selecione uma Habilidade Geral cujos pré-requisitos você cumpre.';
    const pickedList = Object.entries(state.genAbilities)
      .filter(([k, v]) => k !== milestoneKey && v)
      .map(([, v]) => v);
    const activeParaSet = new Set(state.paranormalPowers || []);

    const genItemsHtml = GENERAL_ABILITIES.map(g => {
      const countPicked = pickedList.filter(x => x === g.id).length;
      const blockedByLimit = (!g.repeatable && !g.maxCount && countPicked >= 1) || (g.maxCount && countPicked >= g.maxCount);
      const prereqOk = checkGenPrereq(g);
      const disabled = blockedByLimit || !prereqOk;
      const selected = state.genAbilities[milestoneKey] === g.id;

      return `
        <div class="dossier-card p-3 rounded-sm flex items-start justify-between gap-3 ${disabled ? 'opacity-50' : ''}">
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h4 class="font-mono text-xs font-black uppercase">${g.name}</h4>
              <span class="font-mono text-[10px] px-1.5 py-0.5 border border-current ${prereqOk ? 'opacity-75' : 'text-red-700 border-red-700'}">Req: ${g.prereqText}</span>
            </div>
            <p class="text-xs opacity-85 mt-1">${g.desc}</p>
          </div>
          <button onclick="confirmPickAbility('${g.id}')" ${disabled ? 'disabled' : ''} class="${selected ? 'btn-tactical-solid' : 'btn-tactical'} px-3 py-1.5 text-[11px] rounded-sm shrink-0">
            ${!prereqOk ? 'Bloqueada' : blockedByLimit ? 'Limite' : selected ? 'Selecionada' : 'Escolher'}
          </button>
        </div>
      `;
    }).join('');

    const paraItemsHtml = state.paranormalMode ? `
      <div class="pt-2 mt-2 border-t border-purple-700/40">
        <span class="block font-mono text-[10px] font-black uppercase text-purple-700 dark:text-purple-400 mb-2">🕯 Poderes Paranormais (Opcionais como Habilidade Geral • -1 Estresse Máx.)</span>
        <div class="space-y-2">
          ${PARANORMAL_POWERS.map(p => {
            const selected = state.genAbilities[milestoneKey] === p.id;
            const alreadyTakenElsewhere = pickedList.includes(p.id) || (activeParaSet.has(p.id) && !selected);
            const disabled = alreadyTakenElsewhere;
            return `
              <div class="dossier-card p-3 rounded-sm border-purple-700/50 flex items-start justify-between gap-3 ${disabled ? 'opacity-50' : ''}">
                <div>
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-mono text-[9px] font-black px-1.5 py-0.5 bg-purple-700 text-white rounded-sm uppercase">🕯 Paranormal</span>
                    <h4 class="font-mono text-xs font-black uppercase">${p.name}</h4>
                    <span class="font-mono text-[10px] px-1.5 py-0.5 border border-purple-700/60 text-purple-700 dark:text-purple-400">-1 Estresse Máx.</span>
                  </div>
                  <p class="text-xs opacity-85 mt-1">${p.desc}</p>
                </div>
                <button onclick="confirmPickAbility('${p.id}')" ${disabled ? 'disabled' : ''} class="${selected ? 'btn-tactical-solid' : 'btn-tactical'} px-3 py-1.5 text-[11px] rounded-sm shrink-0">
                  ${alreadyTakenElsewhere ? 'Já possui' : selected ? 'Selecionada' : 'Escolher'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    list.innerHTML = genItemsHtml + paraItemsHtml;
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function checkGenPrereq(gen) {
  if (gen.prereqLevel && state.level < gen.prereqLevel) return false;
  if (gen.prereqSkill) {
    const cur = DICE_STEPS.indexOf(getSkillDie(gen.prereqSkill.id));
    const req = DICE_STEPS.indexOf(gen.prereqSkill.min);
    if (cur < req) return false;
  }
  if (gen.prereqAnySkill) {
    const ok = gen.prereqAnySkill.some(req => DICE_STEPS.indexOf(getSkillDie(req.id)) >= DICE_STEPS.indexOf(req.min));
    if (!ok) return false;
  }
  return true;
}

function closeAbilityPickerModal() {
  currentPickerContext = null;
  const modal = document.getElementById('ability-picker-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function confirmPickAbility(abilityId) {
  if (!currentPickerContext) return;
  if (currentPickerContext.kind === 'arch') {
    state.archAbilities[currentPickerContext.milestoneKey] = abilityId;
  } else {
    const key = currentPickerContext.milestoneKey;
    const oldId = state.genAbilities[key];
    state.genAbilities[key] = abilityId;

    const list = state.paranormalPowers || [];
    let updated = [...list];
    if (oldId && oldId !== abilityId && isParanormalPowerId(oldId)) {
      const stillInGen = Object.values(state.genAbilities).includes(oldId);
      if (!stillInGen) {
        updated = updated.filter(id => id !== oldId);
      }
    }
    if (isParanormalPowerId(abilityId) && !updated.includes(abilityId)) {
      updated.push(abilityId);
    }
    state.paranormalPowers = updated;

    const stats = getDerivedStats();
    if (state.stress > stats.maxStress) {
      state.stress = stats.maxStress;
    }
  }
  closeAbilityPickerModal();
  saveAndRender();
}

function renderPermanentStress() {
  const container = document.getElementById('permanent-stress-container');
  const perms = state.permanentStress || ['', '', '', ''];
  const targets = state.permanentStressTargets || ['', '', '', ''];
  let filled = 0;

  container.innerHTML = [0, 1, 2, 3].map(idx => {
    const val = perms[idx] || '';
    if (val.trim()) filled++;
    const needsAttr = val.trim().startsWith('4.');
    const needsSkill = val.trim().startsWith('5.');

    return `
      <div class="dossier-card p-2 rounded-sm space-y-1.5">
        <div class="flex items-center justify-between gap-1">
          <span class="font-mono text-[10px] font-black opacity-70">0${idx + 1}.</span>
          <select onchange="setPermanentStress(${idx}, this.value)" class="dossier-input flex-1 px-1.5 py-1 text-[11px] font-bold rounded-sm">
            <option value="">-- Vazio --</option>
            ${PERM_STRESS_TABLE.map(t => `<option value="${t.label}" ${val === t.label ? 'selected' : ''}>${t.label}</option>`).join('')}
          </select>
        </div>
        ${needsAttr ? `
          <select onchange="setPermanentStressTarget(${idx}, this.value)" class="dossier-input w-full px-1.5 py-1 text-[10px] font-mono rounded-sm">
            <option value="">Escolha o Atributo (-1 passo)</option>
            <option value="corpo" ${targets[idx] === 'corpo' ? 'selected' : ''}>CORPO</option>
            <option value="intelecto" ${targets[idx] === 'intelecto' ? 'selected' : ''}>INTELECTO</option>
            <option value="alma" ${targets[idx] === 'alma' ? 'selected' : ''}>ALMA</option>
          </select>
        ` : ''}
        ${needsSkill ? `
          <select onchange="setPermanentStressTarget(${idx}, this.value)" class="dossier-input w-full px-1.5 py-1 text-[10px] font-mono rounded-sm">
            <option value="">Escolha a Perícia (-1 passo)</option>
            ${SKILLS_DATA.map(s => `<option value="${s.id}" ${targets[idx] === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}
          </select>
        ` : ''}
      </div>
    `;
  }).join('');

  const maxPerm = getDerivedStats().maxPermStress || 4;
  document.getElementById('unplayable-warning').classList.toggle('hidden', filled < maxPerm);
}

// =============================================================================
// 8. INVENTORY & DIRECT WEAPON ATTACKS (PÁG. 02)
// =============================================================================
function renderInventory(slotsInfo) {
  const container = document.getElementById('inventory-container');
  const badge = document.getElementById('slots-counter-badge');
  const overload = document.getElementById('overload-warning');

  badge.textContent = slotsInfo.progExtra
    ? `SLOTS: ${slotsInfo.used} / ${slotsInfo.max} (+${slotsInfo.progExtra})`
    : `SLOTS: ${slotsInfo.used} / ${slotsInfo.max}`;
  const isOver = slotsInfo.isHardOverload || slotsInfo.isProgOverload;
  badge.classList.toggle('bg-red-800', slotsInfo.isHardOverload);
  badge.classList.toggle('bg-amber-700', slotsInfo.isProgOverload);
  badge.classList.toggle('text-white', isOver);
  overload.classList.toggle('hidden', !isOver);
  if (slotsInfo.isProgOverload) {
    overload.textContent = `⚠ SOBRECARGA PROGRESSIVA (${slotsInfo.used}/${slotsInfo.progMax}): Metade do deslocamento e Exausto!`;
  } else {
    overload.textContent = '⚠ SOBRECARGA! Capacidade de slots excedida — seu Deslocamento foi reduzido para 0m.';
  }

  const inv = state.inventory || [];
  if (inv.length === 0) {
    container.innerHTML = `<p class="text-xs opacity-70 italic p-4 text-center">Mochila vazia. Use "+ Catálogo Oficial" ou "+ Item Customizado" para adicionar equipamentos.</p>`;
    return;
  }

  const hasHolster = inv.some(i => i.isHolster || i.catalogId === 'coldre_tatico');
  const hasSling = inv.some(i => i.isSling || i.catalogId === 'bandoleira_tatica');

  container.innerHTML = inv.map((item, idx) => {
    const isWeapon = item.cat === 'melee' || item.cat === 'ranged' || item.cat === 'explosives';
    const isArmor = item.cat === 'armor';
    const slotText = item.inHolster
      ? '0 slots (Coldre)'
      : item.stackable
        ? `${item.qty} un.`
        : `${Math.max(0, (item.slots || 0) * (item.qty || 1) - (item.inSling ? 1 : 0))} slot(s)`;

    return `
      <div class="dossier-card p-2.5 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${item.broken ? 'border-red-700 opacity-75' : ''}">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-mono text-xs font-black uppercase ${item.broken ? 'line-through text-red-700 dark:text-red-400' : ''}">${escapeHTML(item.name)}</span>
            <span class="font-mono text-[10px] px-1.5 py-0.5 border border-current">${slotText}</span>
            ${item.damage ? `<span class="font-mono text-[10px] px-1.5 py-0.5 bg-red-800 text-white font-bold">${item.damage}</span>` : ''}
            ${item.range ? `<span class="font-mono text-[10px] opacity-75">${item.range}</span>` : ''}
            ${item.broken ? `<span class="font-mono text-[9px] px-1 bg-red-700 text-white font-black">QUEBRADO</span>` : ''}
            ${item.equipped ? `<span class="font-mono text-[9px] px-1 bg-emerald-700 text-white font-black">EQUIPADO</span>` : ''}
          </div>
          ${item.desc ? `<p class="text-[11px] opacity-75 mt-0.5">${escapeHTML(item.desc)}</p>` : ''}
        </div>

        <div class="flex flex-wrap items-center gap-1.5 shrink-0 no-print">
          ${isWeapon && !item.broken ? `<button onclick="attackWithWeapon(${idx})" class="btn-roll px-2.5 py-1 text-[10px] rounded-sm">⚔ Atacar</button>` : ''}
          ${item.cap ? `
            <div class="btn-cluster">
              <span class="font-mono text-[10px] font-bold px-1">${item.currentAmmo ?? item.cap}/${item.cap}</span>
              <button onclick="fireWeapon(${idx}, 1)" class="btn-step px-1.5 py-0.5 text-[10px]" title="Disparar 1">-1</button>
              ${item.hasBurst ? `<button onclick="fireWeapon(${idx}, 4)" class="btn-step px-1.5 py-0.5 text-[10px]" title="Rajada (4 munições -> RA)">Rajada</button>` : ''}
              <button onclick="reloadWeapon(${idx})" class="btn-tactical px-1.5 py-0.5 text-[10px]" title="Recarregar">↻</button>
            </div>
          ` : ''}
          ${item.isChainsaw ? `<button onclick="useChainsawFuel(${idx})" class="btn-tactical px-2 py-1 text-[10px] rounded-sm">⛽ -1 Comb.</button>` : ''}
          ${isArmor ? `<button onclick="toggleEquipArmor(${idx})" class="${item.equipped ? 'btn-toggle-on' : 'btn-tactical'} px-2 py-1 text-[10px] rounded-sm">${item.equipped ? 'Desequipar' : 'Equipar'}</button>` : ''}
          ${item.ppTempMax ? `
            <button onclick="adjustVestPP(${idx}, -1)" class="btn-tactical px-1.5 py-1 text-[10px] rounded-sm">PP -1</button>
            <span class="font-mono text-[10px] font-black">${item.ppTempCurrent ?? item.ppTempMax}/${item.ppTempMax}</span>
            <button onclick="adjustVestPP(${idx}, 1)" class="btn-tactical px-1.5 py-1 text-[10px] rounded-sm">+1</button>
          ` : ''}
          ${item.isMedkit ? `<button onclick="useMedkit(${idx})" class="btn-tactical px-2 py-1 text-[10px] rounded-sm">✚ Usar (${item.usesLeft ?? item.maxUses}/${item.maxUses})</button>` : ''}
          ${(!item.isMedkit && item.maxUses > 0) ? `
            <span class="font-mono text-[10px] font-bold px-1.5 py-0.5 border border-current">${item.usesLeft ?? item.maxUses}/${item.maxUses}</span>
            <button onclick="adjustItemUses(${idx}, -1)" class="btn-tactical px-1.5 py-1 text-[10px] rounded-sm" title="Gastar 1 uso/carga">-1 Uso</button>
            <button onclick="adjustItemUses(${idx}, 1)" class="btn-tactical px-1.5 py-1 text-[10px] rounded-sm" title="Recuperar 1 uso/carga">+1</button>
          ` : ''}
          ${item.isAdrenaline ? `<button onclick="useAdrenaline(${idx})" class="btn-tactical px-2 py-1 text-[10px] rounded-sm">⚡ Aplicar</button>` : ''}
          ${(item.isFood || item.isWater || item.isConsumable) ? `<button onclick="consumeItemUnit(${idx})" class="btn-tactical px-2 py-1 text-[10px] rounded-sm">Consumir</button>` : ''}
          ${item.hasToggle ? `<button onclick="toggleItemSwitch(${idx})" class="${item.toggleOn ? 'btn-toggle-on' : 'btn-tactical'} px-2 py-1 text-[10px] rounded-sm">${item.toggleOn ? item.toggleLabels[1] : item.toggleLabels[0]}</button>` : ''}
          ${hasHolster && item.weightClass === 'light' ? `<button onclick="toggleHolster(${idx})" class="${item.inHolster ? 'btn-toggle-on' : 'btn-tactical'} px-2 py-1 text-[10px] rounded-sm">Coldre</button>` : ''}
          ${hasSling && item.weightClass === 'heavy' ? `<button onclick="toggleSling(${idx})" class="${item.inSling ? 'btn-toggle-on' : 'btn-tactical'} px-2 py-1 text-[10px] rounded-sm">Bandoleira</button>` : ''}
          ${isWeapon ? `<button onclick="toggleBroken(${idx})" class="btn-tactical px-1.5 py-1 text-[10px] rounded-sm" title="Marcar Quebrado/Consertado">🔧</button>` : ''}
          <div class="btn-cluster">
            <button onclick="changeItemQty(${idx}, -1)" class="btn-step w-5 py-0.5 text-[10px]">-</button>
            <span class="font-mono text-[11px] font-bold w-5 text-center">${item.qty || 1}</span>
            <button onclick="changeItemQty(${idx}, 1)" class="btn-step w-5 py-0.5 text-[10px]">+</button>
          </div>
          <button onclick="removeItem(${idx})" class="btn-ghost-danger px-1.5 py-1 text-[10px]" title="Remover item">✕</button>
        </div>
      </div>
    `;
  }).join('');
}

// =============================================================================
// 9. OFFICIAL DECLÍNIO DICE ROLLER (RA, RB, CRÍTICO, MEDO & HABILIDADES)
// =============================================================================
function rollDie(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

function resetRollerFlags(opts = {}) {
  rollerFlags = {
    isDodge: !!opts.isDodge,
    isUnarmed: !!opts.isUnarmed,
    gravetoD6: false,
    sacrificioStep: false,
    cansacoStep: false,
    golpePesado: false,
    diaCacador: false,
    clarearIdeias: false,
    impulso: false,
    pesLeves: false,
    reflexosCorrida: false,
    ataqueAcrobatico: false,
    dissecacao: false
  };
}

function openRollerModal(opts = {}) {
  rollerWeaponContext = opts.weapon || null;
  resetRollerFlags(opts);

  const attrSel = document.getElementById('roller-attr');
  const skillSel = document.getElementById('roller-skill');
  const dtInput = document.getElementById('roller-dt');
  const weaponBar = document.getElementById('roller-weapon-bar');
  const useRaCheck = document.getElementById('roller-use-ra');

  if (opts.attr) attrSel.value = opts.attr;
  skillSel.value = opts.skillId || '';
  dtInput.value = opts.dt !== undefined ? opts.dt : 7;
  document.getElementById('roller-step-mod').value = '0';
  document.getElementById('roller-extra1').value = '';
  document.getElementById('roller-extra2').value = '';
  document.getElementById('roller-flat-mod').value = opts.flatMod || 0;
  useRaCheck.checked = !!opts.useRA;

  if (rollerWeaponContext) {
    weaponBar.classList.remove('hidden');
    document.getElementById('roller-weapon-name').textContent = `⚔ ${rollerWeaponContext.name}`;
    document.getElementById('roller-weapon-dmg-info').textContent = `Dano: ${rollerWeaponContext.damage}`;
  } else {
    weaponBar.classList.add('hidden');
  }

  document.getElementById('roller-context-subtitle').textContent =
    opts.title || 'Atributo + Perícia (máx. 4 dados válidos; soma os 3 maiores)';
  updateRollerPreview();
  renderRollHistory();

  const modal = document.getElementById('roller-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeRollerModal() {
  const modal = document.getElementById('roller-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function getRollerDicePool() {
  const attrs = getFinalAttributes();
  const attrKey = document.getElementById('roller-attr').value;
  const skillId = document.getElementById('roller-skill').value;
  const stepMod = parseInt(document.getElementById('roller-step-mod').value, 10) || 0;
  const extra1 = document.getElementById('roller-extra1').value;
  const extra2 = document.getElementById('roller-extra2').value;

  const pool = [];
  pool.push({ label: attrKey.toUpperCase(), die: attrs[attrKey] || 'd6', isSkill: false });

  if (skillId) {
    const sk = SKILLS_DATA.find(s => s.id === skillId);
    let baseSkDie = getSkillDie(skillId);
    if (rollerFlags.gravetoD6 && baseSkDie === 'd4') baseSkDie = 'd6';
    const modSkDie = stepUp(baseSkDie, stepMod);
    pool.push({ label: sk ? sk.name : skillId, die: modSkDie, isSkill: true, skillId });
  }
  if (extra1) pool.push({ label: 'Extra 1', die: extra1, isSkill: false });
  if (extra2) pool.push({ label: 'Extra 2', die: extra2, isSkill: false });

  return pool.slice(0, 4);
}

function renderRollerAbilities() {
  const bar = document.getElementById('roller-abilities-bar');
  const list = document.getElementById('roller-abilities-list');
  if (!bar || !list) return;

  const attrKey = document.getElementById('roller-attr').value;
  const skillId = document.getElementById('roller-skill').value;
  const skillObj = SKILLS_DATA.find(s => s.id === skillId);
  const skillDie = skillId ? getSkillDie(skillId) : 'd4';
  const isTrained = skillDie !== 'd4';
  const isMelee = rollerFlags.isUnarmed || (rollerWeaponContext && rollerWeaponContext.cat === 'melee');
  const isAttack = !!rollerWeaponContext || rollerFlags.isUnarmed;

  const btns = [];

  // Esperto: Clarear Ideias (1 PC -> +2 em perícia Geral/Técnica treinada, ou qualquer treinada no Nv 10+)
  if (state.tipo === 'esperto' && skillObj && isTrained) {
    const eligible = state.level >= 10 || skillObj.cat === 'GERAIS' || skillObj.cat === 'TÉCNICAS';
    if (eligible && !rollerFlags.clarearIdeias) {
      btns.push(`<button onclick="activatePreRollAbility('clarear')" class="btn-accent-pc px-2 py-1 text-[10px] rounded-sm">💡 Clarear Ideias (-1 PC: +2)</button>`);
    }
  }

  // Estilo Prático (Nv 1): Impulso (2 PC -> +1d4)
  if (state.estilo === 'pratico' && !rollerFlags.impulso) {
    btns.push(`<button onclick="activatePreRollAbility('impulso')" class="btn-accent-pc px-2 py-1 text-[10px] rounded-sm">⚡ Impulso (-2 PC: +1d4)</button>`);
  }

  // Geral: Pés Leves (1 PC -> +1d4 em Furtividade)
  if (hasGenAbility('pes_leves') && skillId === 'furtividade' && !rollerFlags.pesLeves) {
    btns.push(`<button onclick="activatePreRollAbility('pes_leves')" class="btn-accent-pc px-2 py-1 text-[10px] rounded-sm">🦶 Pés Leves (-1 PC: +1d4)</button>`);
  }

  // Faz-Tudo: Graveto Pra Toda Obra (2 PC -> rolar perícia d4 como d6)
  if (hasArchAbility('graveto_toda_obra') && skillId && skillDie === 'd4' && !rollerFlags.gravetoD6) {
    btns.push(`<button onclick="activatePreRollAbility('graveto')" class="btn-accent-pc px-2 py-1 text-[10px] rounded-sm">🔧 Graveto (-2 PC: usar d6)</button>`);
  }

  // Fanático: Sacrifício Necessário (1d4 dano em si -> +1 passo em ataque ou CORPO)
  if (hasArchAbility('sacrificio_necessario') && (isAttack || attrKey === 'corpo') && !rollerFlags.sacrificioStep) {
    btns.push(`<button onclick="activatePreRollAbility('sacrificio')" class="btn-accent-pv px-2 py-1 text-[10px] rounded-sm">🩸 Sacrifício Necessário (-1d4 PV: +1 passo)</button>`);
  }

  // Trabalhador Rural: Cansaço Laboral (+2 Estresse -> +1 passo até d12)
  if (hasArchAbility('cansaco_laboral') && !rollerFlags.cansacoStep) {
    btns.push(`<button onclick="activatePreRollAbility('cansaco')" class="btn-accent-pv px-2 py-1 text-[10px] rounded-sm">😓 Cansaço Laboral (+2 Estresse: +1 passo)</button>`);
  }

  // Geral: Golpe Pesado (2 PC -> +1d4 dano corpo a corpo / desarmado)
  if (hasGenAbility('golpe_pesado') && isMelee && !rollerFlags.golpePesado) {
    btns.push(`<button onclick="activatePreRollAbility('golpe_pesado')" class="btn-accent-pc px-2 py-1 text-[10px] rounded-sm">💪 Golpe Pesado (-2 PC: +1d4 dano)</button>`);
  }

  // Caçador: Dia do Caçador (+1 dano na Presa)
  if (hasArchAbility('dia_cacador') && isAttack) {
    btns.push(`<button onclick="togglePreRollFlag('diaCacador')" class="${rollerFlags.diaCacador ? 'btn-tactical-solid' : 'btn-tactical'} px-2 py-1 text-[10px] rounded-sm">🎯 Presa (+1 dano)</button>`);
  }

  // Paramédico: Dissecação Técnica (3 PC -> substitui por Medicina/Biologia e usa RA no dano)
  if (hasArchAbility('dissecacao_tecnica') && isAttack && !rollerFlags.dissecacao) {
    btns.push(`<button onclick="activatePreRollAbility('dissecacao')" class="btn-accent-pc px-2 py-1 text-[10px] rounded-sm">🩺 Dissecação Técnica (-3 PC: Medicina/RA)</button>`);
  }

  // Acrobata: Ataque Acrobático (1 Vontade -> usa Reflexos/Atletismo e dado da perícia no dano)
  if (hasArchAbility('ataque_acrobatico') && rollerFlags.isUnarmed && !rollerFlags.ataqueAcrobatico) {
    btns.push(`<button onclick="activatePreRollAbility('acrobatico')" class="btn-tactical px-2 py-1 text-[10px] rounded-sm">🤸 Ataque Acrobático (-1 Vontade)</button>`);
  }

  // Professor: Raciocínio Dedutivo (1 Vontade -> substitui Percepção/Sobrevivência/Persuasão por Investigação)
  if (hasArchAbility('raciocinio_dedutivo') && ['percepcao', 'sobrevivencia', 'persuasao'].includes(skillId)) {
    btns.push(`<button onclick="activatePreRollAbility('dedutivo')" class="btn-tactical px-2 py-1 text-[10px] rounded-sm">🔍 Raciocínio Dedutivo (-1 Vontade: Investigação)</button>`);
  }

  // Piloto: Reflexos de Corrida (3 PC -> +1d6 na Esquiva)
  if (hasArchAbility('reflexos_corrida') && rollerFlags.isDodge && !rollerFlags.reflexosCorrida) {
    btns.push(`<button onclick="activatePreRollAbility('reflexos_corrida')" class="btn-accent-pc px-2 py-1 text-[10px] rounded-sm">🏎 Reflexos de Corrida (-3 PC: +1d6)</button>`);
  }

  // Artista Marcial: Tática de Ringue (Passiva em desarmado)
  if (hasArchAbility('tatica_ringue') && rollerFlags.isUnarmed) {
    btns.push(`<span class="font-mono text-[10px] font-bold px-2 py-1 border border-emerald-700 text-emerald-700 dark:text-emerald-400 rounded-sm">🥊 Tática de Ringue (+1 acerto/+1 dano ativo)</span>`);
  }

  bar.classList.toggle('hidden', btns.length === 0);
  list.innerHTML = btns.join('');
}

function addExtraDieSlot(dieStr) {
  const e1 = document.getElementById('roller-extra1');
  const e2 = document.getElementById('roller-extra2');
  if (!e1.value) e1.value = dieStr;
  else if (!e2.value) e2.value = dieStr;
  else showToast('Limite de dados extras atingido neste painel.');
}

function adjustStepSelect(delta) {
  const sel = document.getElementById('roller-step-mod');
  const next = Math.max(-2, Math.min(2, (parseInt(sel.value, 10) || 0) + delta));
  sel.value = String(next);
}

function togglePreRollFlag(flagName) {
  rollerFlags[flagName] = !rollerFlags[flagName];
  updateRollerPreview();
}

function activatePreRollAbility(kind) {
  const flatEl = document.getElementById('roller-flat-mod');
  if (kind === 'clarear') {
    if (state.pcCurrent < 1) return showToast('PC insuficiente (precisa de 1 PC).');
    state.pcCurrent -= 1;
    rollerFlags.clarearIdeias = true;
    flatEl.value = String((parseInt(flatEl.value, 10) || 0) + 2);
    showToast('💡 Clarear Ideias (-1 PC): +2 aplicado ao teste.');
  } else if (kind === 'impulso') {
    if (state.pcCurrent < 2) return showToast('PC insuficiente (precisa de 2 PC).');
    state.pcCurrent -= 2;
    rollerFlags.impulso = true;
    addExtraDieSlot('d4');
    showToast('⚡ Impulso (-2 PC): +1d4 adicionado.');
  } else if (kind === 'pes_leves') {
    if (state.pcCurrent < 1) return showToast('PC insuficiente (precisa de 1 PC).');
    state.pcCurrent -= 1;
    rollerFlags.pesLeves = true;
    addExtraDieSlot('d4');
    showToast('🦶 Pés Leves (-1 PC): +1d4 em Furtividade.');
  } else if (kind === 'graveto') {
    if (state.pcCurrent < 2) return showToast('PC insuficiente (precisa de 2 PC).');
    state.pcCurrent -= 2;
    rollerFlags.gravetoD6 = true;
    showToast('🔧 Graveto Pra Toda Obra (-2 PC): perícia elevada para d6.');
  } else if (kind === 'sacrificio') {
    const loss = rollDie(4);
    rollerFlags.sacrificioStep = true;
    adjustStepSelect(1);
    adjustResource('pvCurrent', -loss);
    showToast(`🩸 Sacrifício Necessário: sofreu ${loss} de dano e recebeu +1 passo!`);
  } else if (kind === 'cansaco') {
    rollerFlags.cansacoStep = true;
    adjustStepSelect(1);
    addStress(2, 'Cansaço Laboral');
  } else if (kind === 'golpe_pesado') {
    if (state.pcCurrent < 2) return showToast('PC insuficiente (precisa de 2 PC).');
    state.pcCurrent -= 2;
    rollerFlags.golpePesado = true;
    showToast('💪 Golpe Pesado (-2 PC): +1d4 será somado ao dano.');
  } else if (kind === 'dissecacao') {
    if (state.pcCurrent < 3) return showToast('PC insuficiente (precisa de 3 PC).');
    state.pcCurrent -= 3;
    rollerFlags.dissecacao = true;
    const medDie = dieMax(getSkillDie('medicina'));
    const bioDie = dieMax(getSkillDie('biologia'));
    document.getElementById('roller-skill').value = medDie >= bioDie ? 'medicina' : 'biologia';
    document.getElementById('roller-use-ra').checked = true;
    showToast('🩺 Dissecação Técnica (-3 PC): perícia trocada e RA ativada para dano!');
  } else if (kind === 'acrobatico') {
    if (state.willpower < 1) return showToast('Sem Marcadores de Vontade!');
    state.willpower -= 1;
    rollerFlags.ataqueAcrobatico = true;
    const refDie = dieMax(getSkillDie('reflexos'));
    const athDie = dieMax(getSkillDie('atletismo'));
    document.getElementById('roller-skill').value = refDie >= athDie ? 'reflexos' : 'atletismo';
    showToast('🤸 Ataque Acrobático (-1 Vontade): usando Reflexos/Atletismo!');
  } else if (kind === 'dedutivo') {
    if (state.willpower < 1) return showToast('Sem Marcadores de Vontade!');
    state.willpower -= 1;
    document.getElementById('roller-skill').value = 'investigacao';
    showToast('🔍 Raciocínio Dedutivo (-1 Vontade): substituído por Investigação.');
  } else if (kind === 'reflexos_corrida') {
    if (state.pcCurrent < 3) return showToast('PC insuficiente (precisa de 3 PC).');
    state.pcCurrent -= 3;
    rollerFlags.reflexosCorrida = true;
    addExtraDieSlot('d6');
    showToast('🏎 Reflexos de Corrida (-3 PC): +1d6 adicionado à Esquiva!');
  }
  saveAndRender();
  updateRollerPreview();
}

function updateRollerPreview() {
  const pool = getRollerDicePool();
  const fear = state.fearDie || '';
  const parts = pool.map(p => `${p.label} (${p.die})`);
  let txt = `Dados: ${parts.join(' + ')}`;
  if (fear) txt += `  |  👁 Dado de Medo: ${fear}`;
  const tempCount = (state.tempStressEffects || []).length;
  if (tempCount > 0) txt += `  |  ⚠ ${tempCount} Estresse Temp. ativo(s)`;
  document.getElementById('roller-pool-preview').textContent = txt;
  renderRollerAbilities();
}

function executeDeclinioRoll() {
  const pool = getRollerDicePool();
  const dt = parseInt(document.getElementById('roller-dt').value, 10) || 0;
  const flatMod = parseInt(document.getElementById('roller-flat-mod').value, 10) || 0;
  const attrKey = document.getElementById('roller-attr').value;
  const skillId = document.getElementById('roller-skill').value;

  let traumaFlat = 0;
  if (attrKey === 'corpo') traumaFlat -= countTraumaPrefix('8.');
  if (attrKey === 'intelecto') traumaFlat -= countTraumaPrefix('7.');
  if (attrKey === 'alma') traumaFlat -= countTraumaPrefix('9.');
  if (attrKey === 'corpo' && state.conditions.includes('fome')) traumaFlat -= 1;
  if (attrKey === 'intelecto' && state.conditions.includes('sede')) traumaFlat -= 1;

  // Tática de Ringue (+1 acerto em ataques desarmados)
  const ringueHit = (hasArchAbility('tatica_ringue') && rollerFlags.isUnarmed) ? 1 : 0;

  const rolls = pool.map((p, idx) => ({
    idx,
    label: p.label,
    die: p.die,
    sides: dieMax(p.die),
    value: rollDie(dieMax(p.die)),
    discardedByFear: false,
    isSkill: !!p.isSkill
  }));

  let fearResult = null;
  let overcameFear = false;
  if (state.fearDie) {
    const fSides = dieMax(state.fearDie);
    const fVal = rollDie(fSides);
    const fanaticoWin = hasArchAbility('eu_ja_sabia') ? 2 : 1;
    overcameFear = fVal <= fanaticoWin;
    fearResult = { die: state.fearDie, value: fVal, surrendered: false };
    if (overcameFear) {
      state.fearDie = '';
      syncActiveCharacterToLibrary();
      renderSheet();
    } else {
      rolls.forEach(r => {
        if (r.value <= fVal) r.discardedByFear = true;
      });
    }
  }

  lastRollResult = {
    rolls,
    fearResult,
    overcameFear,
    dt,
    attrKey,
    skillId,
    flatMod: flatMod + traumaFlat + ringueHit,
    bonusDiceRoll: 0,
    bonusDiceLabel: '',
    weapon: rollerWeaponContext,
    isUnarmed: rollerFlags.isUnarmed,
    useRA: document.getElementById('roller-use-ra').checked,
    golpePesadoRoll: rollerFlags.golpePesado ? rollDie(4) : 0,
    diaCacador: rollerFlags.diaCacador,
    ataqueAcrobatico: rollerFlags.ataqueAcrobatico,
    rerolledRB: false,
    usedRoteiro: false,
    usedParanoia: false,
    leituraFria: false
  };

  computeAndRenderRollResult();
  pushRollToHistory();
}

function computeRollSummary(res) {
  const valid = res.rolls.filter(r => !r.discardedByFear);
  const sortedDesc = [...valid].sort((a, b) => b.value - a.value);
  const kept = sortedDesc.slice(0, 3);
  const keptSum = kept.reduce((acc, r) => acc + r.value, 0);
  const fearBonus = res.fearResult && res.fearResult.surrendered ? res.fearResult.value : 0;
  const total = keptSum + res.flatMod + fearBonus + (res.bonusDiceRoll || 0);

  const ra = valid.length ? Math.max(...valid.map(r => r.value)) : 0;
  const rb = valid.length ? Math.min(...valid.map(r => r.value)) : 0;
  const rbDieObj = valid.find(r => r.value === rb) || null;

  const counts = {};
  valid.forEach(r => { counts[r.value] = (counts[r.value] || 0) + 1; });
  const isCrit = !res.leituraFria && Object.entries(counts).some(([v, c]) => parseInt(v, 10) >= 6 && c >= 2);
  const isFumble = (counts[1] || 0) >= 2;
  const passed = isFumble ? false : (isCrit ? true : total >= res.dt);

  let damageText = '';
  if ((res.weapon || res.isUnarmed) && passed) {
    let baseRoll = res.useRA ? ra : rb;
    let baseTag = res.useRA ? 'RA' : 'RB';

    // Acrobata: Ataque Acrobático usa o dado da perícia como dano
    if (res.ataqueAcrobatico) {
      const skDie = res.rolls.find(r => r.isSkill && !r.discardedByFear);
      if (skDie) {
        baseRoll = skDie.value;
        baseTag = skDie.label;
      }
    }

    let bonus = 0;
    const bonusParts = [];
    if (res.weapon) {
      const dmgMatch = String(res.weapon.damage || '').match(/RB\s*\+\s*(\d+)/i);
      if (dmgMatch) {
        bonus += parseInt(dmgMatch[1], 10);
        bonusParts.push(`+${dmgMatch[1]} arma`);
      } else {
        damageText = `Dano da arma: ${res.weapon.damage}`;
      }
    }

    if (!damageText) {
      const isHeavyAmmo = res.weapon && (res.weapon.props || []).some(p => p.toLowerCase().includes('munição pesada'));
      const isTool = res.weapon && (res.weapon.props || []).some(p => p.toLowerCase().includes('ferramenta'));
      if (isHeavyAmmo && hasArchAbility('para_bellum')) { bonus += 1; bonusParts.push('+1 para bellum'); }
      if (isTool && hasArchAbility('ferramenta_trabalho')) { bonus += 1; bonusParts.push('+1 Ferramenta'); }
      if (res.isUnarmed && hasArchAbility('tatica_ringue')) { bonus += 1; bonusParts.push('+1 Ringue'); }
      if (res.diaCacador) { bonus += 1; bonusParts.push('+1 Presa'); }
      if (res.golpePesadoRoll > 0) { bonus += res.golpePesadoRoll; bonusParts.push(`+${res.golpePesadoRoll} Golpe Pesado`); }

      const totalDmg = isCrit ? (baseRoll * 2 + bonus) : (baseRoll + bonus);
      const rollExpr = isCrit ? `${baseRoll}+${baseRoll} CRÍTICO` : `${baseTag} ${baseRoll}`;
      damageText = `${totalDmg} de dano (${rollExpr}${bonusParts.length ? ' ' + bonusParts.join(' ') : ''})`;
    }
  }

  return { valid, total, ra, rb, rbDieObj, isCrit, isFumble, passed, damageText };
}

function computeAndRenderRollResult() {
  const box = document.getElementById('roller-result-box');
  if (!lastRollResult) {
    box.classList.add('hidden');
    return;
  }
  box.classList.remove('hidden');
  const s = computeRollSummary(lastRollResult);
  const r = lastRollResult;

  const canImproviso = state.estilo === 'pragmatico';
  const canLeituraFria = state.estilo === 'tatico' && state.level >= 6;
  const isRangedSuccess = r.weapon && r.weapon.cat === 'ranged' && s.passed && s.rbDieObj;
  const canCacadorEficiente = hasArchAbility('cacador_eficiente') && isRangedSuccess && !r.rerolledRB;
  const skObj = SKILLS_DATA.find(x => x.id === r.skillId);
  const isSocialFail = !s.passed && skObj && skObj.cat === 'SOCIAIS';
  const isResFail = !s.passed && r.skillId === 'resiliencia';

  const chips = r.rolls.map(d => {
    const cls = ['die-chip rounded-sm'];
    if (d.discardedByFear) cls.push('is-discarded');
    else {
      if (d.value === s.ra && s.valid.length > 0) cls.push('is-ra');
      if (d.value === s.rb && s.valid.length > 0 && s.rb !== s.ra) cls.push('is-rb');
      if (s.isCrit && d.value >= 6) cls.push('is-crit');
      if (s.isFumble && d.value === 1) cls.push('is-fumble');
    }
    const showImproviso = canImproviso && d.value !== 1;
    const showLeitura = canLeituraFria && !d.discardedByFear;
    return `
      <div class="${cls.join(' ')}">
        <span class="block text-[9px] opacity-70 truncate">${d.label} (${d.die})</span>
        <span class="text-xl font-black">${d.value}</span>
        ${!d.discardedByFear && d.value === s.ra ? `<span class="block text-[8px] font-black text-emerald-700 dark:text-emerald-400">RA</span>` : ''}
        ${!d.discardedByFear && d.value === s.rb && s.rb !== s.ra ? `<span class="block text-[8px] font-black text-blue-700 dark:text-blue-400">RB</span>` : ''}
        ${showImproviso ? `<button onclick="useImprovisoOnDie(${d.idx})" class="mt-1 block w-full text-[8px] font-black px-1 py-0.5 border border-current rounded-sm hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black" title="Improviso (-2 PC): rerrolar este dado">🎲 -2PC</button>` : ''}
        ${showLeitura ? `<button onclick="useLeituraFriaOnDie(${d.idx})" class="mt-1 block w-full text-[8px] font-black px-1 py-0.5 border border-amber-700 text-amber-700 dark:text-amber-400 rounded-sm" title="Leitura Fria (Nv 6): definir número válido">❄ Fria</button>` : ''}
      </div>
    `;
  }).join('');

  const fearChip = r.fearResult ? `
    <div class="die-chip is-fear rounded-sm">
      <span class="block text-[9px] font-bold">👁 MEDO (${r.fearResult.die})</span>
      <span class="text-xl font-black">${r.fearResult.value}</span>
      <span class="block text-[8px] font-black">${r.overcameFear ? 'VENCIDO!' : r.fearResult.surrendered ? 'SOMADO' : 'DESCARTA ≤'}</span>
    </div>
  ` : '';

  const verdictBadge = s.isFumble
    ? `<span class="font-mono text-xs font-black px-2 py-1 bg-red-800 text-white rounded-sm">💀 FALHA CRÍTICA${r.weapon && !r.weapon.reliable ? ' — ARMA TRAVOU/QUEBROU!' : ''}</span>`
    : s.isCrit
      ? `<span class="font-mono text-xs font-black px-2 py-1 bg-emerald-700 text-white rounded-sm">★ SUCESSO CRÍTICO!</span>`
      : s.passed
        ? `<span class="font-mono text-xs font-black px-2 py-1 bg-emerald-700 text-white rounded-sm">✓ SUCESSO (vs DT ${r.dt})</span>`
        : `<span class="font-mono text-xs font-black px-2 py-1 bg-red-800 text-white rounded-sm">✕ FALHA (vs DT ${r.dt})</span>`;

  box.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-baseline gap-2">
        <span class="font-mono text-3xl font-black">${s.total}</span>
        <span class="font-mono text-xs opacity-75">RA: <b>${s.ra}</b> | RB: <b>${s.rb}</b>${r.flatMod ? ` | Mod: ${r.flatMod > 0 ? '+' : ''}${r.flatMod}` : ''}${r.bonusDiceRoll ? ` | ${r.bonusDiceLabel}: +${r.bonusDiceRoll}` : ''}</span>
      </div>
      ${verdictBadge}
    </div>
    <div class="flex flex-wrap gap-2">${chips}${fearChip}</div>
    ${s.damageText ? `<div class="p-2 bg-red-800 text-white font-mono text-xs font-black rounded-sm">⚔ ${s.damageText}</div>` : ''}
    ${r.overcameFear ? `<div class="p-2 bg-emerald-700 text-white font-mono text-xs font-bold rounded-sm">👁 Você VENCEU O PAVOR! O Dado de Medo foi removido da ficha.</div>` : ''}
    <div class="flex flex-wrap gap-1.5 pt-2 border-t border-current/25">
      ${canCacadorEficiente ? `<button onclick="useCacadorEficiente()" class="btn-danger px-2.5 py-1 text-[10px] rounded-sm">🎯 Caçador Eficiente (+1 Estresse): Rerrolar RB</button>` : ''}
      ${isResFail && hasArchAbility('paranoia') && !r.usedParanoia ? `<button onclick="useParanoia()" class="btn-accent-pv px-2.5 py-1 text-[10px] rounded-sm">👁 Paranoia (+1 Estresse): +1d6</button>` : ''}
      ${isResFail && hasGenAbility('mente_blindada') ? `<button onclick="useMenteBlindada()" class="btn-accent-pc px-2.5 py-1 text-[10px] rounded-sm">🛡 Mente Blindada (-2 PC): Refazer</button>` : ''}
      ${isSocialFail && hasArchAbility('roteiro_improvisado') && !r.usedRoteiro ? `<button onclick="useRoteiroImprovisado()" class="btn-accent-pc px-2.5 py-1 text-[10px] rounded-sm">🎭 Roteiro Improvisado (-2 PC): Refazer</button>` : ''}
      ${r.fearResult && !r.overcameFear && !r.fearResult.surrendered ? `<button onclick="surrenderToFear()" class="btn-accent-fear px-2.5 py-1 text-[10px] rounded-sm">👁 Entregar-se ao Medo (-5 PC, +${r.fearResult.value})</button>` : ''}
      <button onclick="rerollWithWillpower()" class="btn-tactical px-2.5 py-1 text-[10px] rounded-sm">★ Refazer (1 Vontade)</button>
      ${state.estilo === 'tatico' ? `
        <button onclick="tacticalNudge(1)" class="btn-accent-pc px-2 py-1 text-[10px] rounded-sm">Tático +1 (-1 PC)</button>
        <button onclick="tacticalNudge(-1)" class="btn-accent-pc px-2 py-1 text-[10px] rounded-sm">Tático -1 (-1 PC)</button>
      ` : ''}
    </div>
  `;
}

// --- Post-Roll Ability Handlers ---
function useCacadorEficiente() {
  if (!lastRollResult || lastRollResult.rerolledRB) return;
  const s = computeRollSummary(lastRollResult);
  if (!s.rbDieObj) return;
  const oldVal = s.rbDieObj.value;
  const newVal = rollDie(s.rbDieObj.sides);
  s.rbDieObj.value = newVal;
  lastRollResult.rerolledRB = true;
  addStress(1, 'Caçador Eficiente');
  computeAndRenderRollResult();
  pushRollToHistory();
  showToast(`🎯 Caçador Eficiente (+1 Estresse): RB rerrolada de ${oldVal} para ${newVal}!`);
}

function useImprovisoOnDie(dieIdx) {
  if (!lastRollResult) return;
  const d = lastRollResult.rolls[dieIdx];
  if (!d || d.value === 1) return showToast('Improviso não pode ser usado em resultado 1.');
  if (state.pcCurrent < 2) return showToast('PC insuficiente para Improviso (2 PC).');
  state.pcCurrent -= 2;
  const oldVal = d.value;
  d.value = rollDie(d.sides);
  if (lastRollResult.fearResult && !lastRollResult.overcameFear) {
    d.discardedByFear = d.value <= lastRollResult.fearResult.value;
  }
  saveAndRender();
  computeAndRenderRollResult();
  showToast(`🎲 Improviso (-2 PC): ${d.label} rerrolado de ${oldVal} para ${d.value}!`);
}

function useLeituraFriaOnDie(dieIdx) {
  if (!lastRollResult) return;
  const d = lastRollResult.rolls[dieIdx];
  if (!d) return;
  const maxAllowed = d.sides - 1;
  const input = prompt(`Leitura Fria (Nv 6): Escolha um número entre 2 e ${maxAllowed} para ${d.label} (${d.die}).
(Não pode ser 1, ${d.sides} nem igualar outro dado >= 6 para gerar crítico.)`);
  if (input === null) return;
  const num = parseInt(input, 10);
  if (isNaN(num) || num <= 1 || num >= d.sides) {
    return showToast(`Número inválido: precisa estar entre 2 e ${maxAllowed}.`);
  }
  const wouldCrit = num >= 6 && lastRollResult.rolls.some((o, i) => i !== dieIdx && !o.discardedByFear && o.value === num);
  if (wouldCrit) {
    return showToast('Leitura Fria não pode gerar um Sucesso Crítico!');
  }
  if (state.pcCurrent >= 5 && confirm('Gastar 5 PC? (Clique Cancelar para receber +1 Estresse no lugar)')) {
    state.pcCurrent -= 5;
  } else {
    addStress(1, 'Leitura Fria');
  }
  d.value = num;
  lastRollResult.leituraFria = true;
  saveAndRender();
  computeAndRenderRollResult();
  showToast(`❄ Leitura Fria aplicada: ${d.label} ajustado para ${num}.`);
}

function useParanoia() {
  if (!lastRollResult || lastRollResult.usedParanoia) return;
  const add = rollDie(6);
  lastRollResult.usedParanoia = true;
  lastRollResult.bonusDiceRoll = add;
  lastRollResult.bonusDiceLabel = 'Paranoia (1d6)';
  addStress(1, 'Paranoia');
  computeAndRenderRollResult();
  showToast(`👁 Paranoia (+1 Estresse): +${add} (1d6) somado ao resultado!`);
}

function useMenteBlindada() {
  if (state.pcCurrent < 2) return showToast('PC insuficiente para Mente Blindada (2 PC).');
  state.pcCurrent -= 2;
  saveAndRender();
  executeDeclinioRoll();
  showToast('🛡 Mente Blindada (-2 PC): teste de Resiliência refeito!');
}

function useRoteiroImprovisado() {
  if (state.pcCurrent < 2) return showToast('PC insuficiente para Roteiro Improvisado (2 PC).');
  state.pcCurrent -= 2;
  saveAndRender();
  executeDeclinioRoll();
  if (lastRollResult) lastRollResult.usedRoteiro = true;
  computeAndRenderRollResult();
  showToast('🎭 Roteiro Improvisado (-2 PC): teste social refeito!');
}

function surrenderToFear() {
  if (!lastRollResult || !lastRollResult.fearResult) return;
  if (state.pcCurrent < 5) {
    showToast('PC insuficiente (precisa de 5 PC para Entregar-se ao Medo).');
    return;
  }
  state.pcCurrent -= 5;
  lastRollResult.fearResult.surrendered = true;
  lastRollResult.rolls.forEach(d => { d.discardedByFear = false; });
  saveAndRender();
  computeAndRenderRollResult();
  showToast('Entregou-se ao Medo (-5 PC): Dado de Medo somado ao total!');
}

function rerollWithWillpower() {
  if (state.willpower < 1) {
    showToast('Sem Marcadores de Vontade disponíveis!');
    return;
  }
  state.willpower -= 1;
  saveAndRender();
  executeDeclinioRoll();
  showToast('1 Marcador de Vontade gasto para refazer o teste!');
}

function tacticalNudge(delta) {
  if (!lastRollResult) return;
  if (state.pcCurrent < 1) {
    showToast('PC insuficiente para Analisar Probabilidades (1 PC).');
    return;
  }
  state.pcCurrent -= 1;
  lastRollResult.flatMod += delta;
  saveAndRender();
  computeAndRenderRollResult();
  showToast(`Analisar Probabilidades (-1 PC): resultado ajustado em ${delta > 0 ? '+1' : '-1'}.`);
}

function pushRollToHistory() {
  if (!lastRollResult) return;
  const s = computeRollSummary(lastRollResult);
  const label = lastRollResult.rolls.map(r => `${r.label}:${r.value}`).join(' + ');
  rollHistory.unshift({
    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    total: s.total,
    ra: s.ra,
    rb: s.rb,
    label,
    tag: s.isCrit ? 'CRÍTICO' : s.isFumble ? 'FALHA CRÍTICA' : (s.passed ? 'SUCESSO' : 'FALHA')
  });
  rollHistory = rollHistory.slice(0, 8);
  renderRollHistory();
}

function renderRollHistory() {
  const el = document.getElementById('roller-history-list');
  if (!el) return;
  if (rollHistory.length === 0) {
    el.innerHTML = `<span class="opacity-60">Nenhuma rolagem nesta sessão.</span>`;
    return;
  }
  el.innerHTML = rollHistory.map(h => `
    <div class="flex items-center justify-between gap-2 px-2 py-1 dossier-card rounded-sm">
      <span class="truncate"><span class="opacity-60">[${h.time}]</span> ${h.label}</span>
      <span class="shrink-0 font-black">${h.total} <span class="opacity-70">(RA ${h.ra}/RB ${h.rb})</span> • ${h.tag}</span>
    </div>
  `).join('');
}

function clearRollHistory() {
  rollHistory = [];
  renderRollHistory();
}

function attackWithWeapon(idx) {
  const item = state.inventory[idx];
  if (!item) return;
  let skillId = 'armas_brancas';
  if (item.cat === 'ranged') skillId = 'armas_fogo';
  else if (item.cat === 'explosives') skillId = 'explosivos';
  else if (item.catalogId === 'soco_ingles') skillId = 'briga';

  openRollerModal({
    attr: 'corpo',
    skillId,
    dt: 7,
    weapon: item,
    isUnarmed: item.catalogId === 'soco_ingles',
    title: `Ataque com ${item.name} (${item.damage})`
  });
}

function rollDodge() {
  const stats = getDerivedStats();
  if (!state.reactionUsed) {
    state.reactionUsed = true;
    saveAndRender();
  }
  openRollerModal({
    attr: 'corpo',
    skillId: 'reflexos',
    dt: stats.guarda + 1,
    isDodge: true,
    title: `Esquiva (Reação) — Substitui Guarda (${stats.guarda}) se for maior`
  });
}

// =============================================================================
// 10. SCENE SUBSYSTEMS (PÁG. 03: EQUILÍBRIO, FURTIVIDADE, FECHADURAS, HACKING)
// =============================================================================
function renderSceneTools() {
  if (!state) return;
  const banner = document.getElementById('p3-campaign-banner');
  if (banner) banner.classList.toggle('hidden', !activeCampaign);
  renderBalanceUI();
  renderStealthUI();
  renderLockpickUI();
  renderHackingUI();
}

// --- 10.1 EQUILÍBRIO ---
function renderBalanceUI() {
  const athDie = getSkillDie('atletismo');
  const hasRope = (state.inventory || []).some(i => i.catalogId === 'corda_gancho');
  const maxPool = getBalanceDiceCount(athDie) + (hasRope ? 1 : 0);
  if (balanceState.poolLeft === null) balanceState.poolLeft = maxPool;

  document.getElementById('sub-balance-pool-badge').textContent = `${balanceState.poolLeft} / ${maxPool} d4 (${athDie})`;
  const ui = document.getElementById('balance-ui');

  if (balanceState.d1 === null) {
    ui.innerHTML = `<p class="text-xs opacity-75 text-center py-3">Clique em <b>Rolar 2d10</b> para iniciar um teste de Equilíbrio.</p>`;
    return;
  }

  const diff = Math.abs(balanceState.d1 - balanceState.d2);
  const balanced = diff <= 1;
  ui.innerHTML = `
    <div class="flex items-center justify-around gap-3 mb-2">
      <div class="text-center">
        <span class="block font-mono text-[10px] opacity-70">Dado 1 (d10)</span>
        <span class="font-mono text-3xl font-black">${balanceState.d1}</span>
        ${!balanced && balanceState.poolLeft > 0 ? `<button onclick="spendBalanceDie(1)" class="block mx-auto mt-1 btn-tactical px-2 py-0.5 text-[10px] rounded-sm">+1d4 aqui</button>` : ''}
      </div>
      <div class="text-center">
        <span class="font-mono text-xs font-black px-2 py-1 rounded-sm ${balanced ? 'bg-emerald-700 text-white' : 'bg-red-800 text-white'}">
          ${balanced ? '✓ EQUILIBRADO' : `⚠ CAINDO (Dif: ${diff})`}
        </span>
      </div>
      <div class="text-center">
        <span class="block font-mono text-[10px] opacity-70">Dado 2 (d10)</span>
        <span class="font-mono text-3xl font-black">${balanceState.d2}</span>
        ${!balanced && balanceState.poolLeft > 0 ? `<button onclick="spendBalanceDie(2)" class="block mx-auto mt-1 btn-tactical px-2 py-0.5 text-[10px] rounded-sm">+1d4 aqui</button>` : ''}
      </div>
    </div>
    ${balanceState.history.length ? `<div class="text-[10px] font-mono opacity-75 pt-1.5 border-t border-current/20">${balanceState.history.join(' • ')}</div>` : ''}
  `;
}

function rollBalanceTest() {
  const maxPool = getBalanceDiceCount(getSkillDie('atletismo'));
  if (balanceState.poolLeft === null) balanceState.poolLeft = maxPool;
  balanceState.d1 = rollDie(10);
  balanceState.d2 = rollDie(10);
  balanceState.history = [`2d10 → ${balanceState.d1} e ${balanceState.d2}`];
  renderBalanceUI();
}

function spendBalanceDie(which) {
  if (balanceState.poolLeft <= 0) return;
  const add = rollDie(4);
  balanceState.poolLeft -= 1;
  if (which === 1) balanceState.d1 += add;
  else balanceState.d2 += add;
  balanceState.history.push(`+1d4 (${add}) no D${which}`);
  renderBalanceUI();
}

function resetBalancePool() {
  balanceState = { d1: null, d2: null, poolLeft: getBalanceDiceCount(getSkillDie('atletismo')), history: [] };
  renderBalanceUI();
  showToast('Reserva de Dados de Equilíbrio restaurada!');
}

// --- 10.2 FURTIVIDADE ---
function renderStealthUI() {
  const furtDie = getSkillDie('furtividade');
  document.getElementById('sub-stealth-die-badge').textContent = `Furtividade ${furtDie}`;
  const ui = document.getElementById('stealth-ui');
  const coords = state.stealthCoords || [];

  ui.innerHTML = `
    <div class="flex flex-wrap items-center gap-2 mb-3">
      ${coords.length === 0
        ? `<span class="text-xs opacity-70 italic">Sem Coordenadas ativas (descoberto ou fora de cena).</span>`
        : coords.map((val, i) => `
          <div class="die-chip is-ra rounded-sm flex items-center gap-2">
            <span class="text-lg font-black">${val}</span>
            <button onclick="removeStealthCoord(${i})" class="text-[10px] font-black text-red-700 dark:text-red-400" title="Gastar/Perder esta Coordenada">✕</button>
          </div>
        `).join('')}
    </div>
    <div class="flex items-center gap-1.5 pt-2 border-t border-current/20">
      <input type="number" id="guard-perception-input" min="1" max="12" placeholder="Nº do Vigia" class="dossier-input w-28 px-2 py-1 text-xs font-mono rounded-sm" />
      <button onclick="checkGuardPerception()" class="btn-tactical px-2.5 py-1 text-[10px] rounded-sm">Testar Percepção do Vigia</button>
    </div>
  `;
}

function startStealthScene() {
  const attrs = getFinalAttributes();
  const cDie = dieMax(attrs.corpo);
  const fDie = dieMax(getSkillDie('furtividade'));
  state.stealthCoords = [rollDie(cDie), rollDie(fDie)];
  saveAndRender();
  showToast(`Coordenadas de Furtividade geradas: ${state.stealthCoords.join(' e ')}`);
}

function reinforceStealth() {
  if (state.stealthCoords.length >= 3) {
    showToast('Limite máximo de 3 Coordenadas simultâneas atingido!');
    return;
  }
  const fDie = dieMax(getSkillDie('furtividade'));
  const n = rollDie(fDie);
  state.stealthCoords.push(n);
  saveAndRender();
  showToast(`Ocultação reforçada! Nova Coordenada: ${n}`);
}

function removeStealthCoord(idx) {
  state.stealthCoords.splice(idx, 1);
  saveAndRender();
}

function clearStealth() {
  state.stealthCoords = [];
  saveAndRender();
}

function checkGuardPerception() {
  const val = parseInt(document.getElementById('guard-perception-input')?.value, 10);
  if (!val) return;
  const idx = state.stealthCoords.indexOf(val);
  if (idx !== -1) {
    state.stealthCoords.splice(idx, 1);
    saveAndRender();
    showToast(state.stealthCoords.length === 0
      ? `⚠ Vigia tirou ${val}! Última coordenada perdida — VOCÊ FOI DESCOBERTO!`
      : `⚠ Vigia tirou ${val}! Você perdeu essa Coordenada.`);
  } else {
    showToast(`✓ Vigia tirou ${val} — você permanece oculto!`);
  }
}

// --- 10.3 DESTRANCAR FECHADURAS (CRIME) ---
function parseLockDiceList(raw) {
  if (!raw || !raw.trim()) return [];
  return raw
    .split(/[\s,;\-]+/)
    .map(s => parseInt(s.replace(/d/i, ''), 10))
    .filter(n => [4, 6, 8, 10, 12].includes(n))
    .slice(0, 6);
}

function formatLockDiceLabel(diceSizes) {
  if (!diceSizes || !diceSizes.length) return '';
  const allSame = diceSizes.every(d => d === diceSizes[0]);
  return allSame ? `${diceSizes.length}d${diceSizes[0]}` : diceSizes.map(d => 'd' + d).join(', ');
}

function renderLockpickUI() {
  const crimeDie = getSkillDie('crime');
  const attemptsPerRound = getLockpickAttempts(crimeDie);
  const hasOuvido = hasArchAbility('ouvido_absoluto');

  document.getElementById('sub-lock-attempts-badge').textContent = `${attemptsPerRound} tent./rodada (Crime ${crimeDie})`;
  document.getElementById('sub-lock-ouvido-note').textContent = hasOuvido ? '★ Ouvido Absoluto ativo ("Certo na posição errada").' : '';

  const ui = document.getElementById('lockpick-ui');
  if (!lockState) {
    ui.innerHTML = `
      <div class="space-y-2 mb-2.5">
        <div class="flex items-center justify-between flex-wrap gap-1">
          <span class="font-mono text-[10px] font-bold uppercase opacity-75">Pinos da Fechadura (${soloLockPins.length}):</span>
          <div class="flex gap-1">
            <button onclick="setSoloLockPreset([6,6,6])" class="btn-tactical px-1.5 py-0.5 text-[9px] rounded-sm">3d6</button>
            <button onclick="setSoloLockPreset([4,6,8])" class="btn-tactical px-1.5 py-0.5 text-[9px] rounded-sm">d4·d6·d8</button>
            <button onclick="setSoloLockPreset([6,8,10])" class="btn-tactical px-1.5 py-0.5 text-[9px] rounded-sm">d6·d8·d10</button>
            <button onclick="addSoloLockPin()" class="btn-tactical-solid px-1.5 py-0.5 text-[9px] rounded-sm">+ Pino</button>
            <button onclick="removeSoloLockPin()" class="btn-tactical px-1.5 py-0.5 text-[9px] rounded-sm">− Pino</button>
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${soloLockPins.map((sides, i) => `
            <div class="dossier-box px-1.5 py-1 rounded-sm flex items-center gap-1">
              <span class="font-mono text-[10px] font-bold opacity-75">P${i + 1}</span>
              <select onchange="setSoloLockPinDie(${i}, this.value)" class="dossier-input px-1 py-0.5 text-[11px] font-mono font-bold rounded-sm">
                ${[4, 6, 8, 10, 12, 20].map(d => `<option value="${d}" ${sides === d ? 'selected' : ''}>d${d}</option>`).join('')}
              </select>
            </div>
          `).join('')}
        </div>
        <div>
          <label class="block font-mono text-[10px] font-bold uppercase opacity-75 mb-1">Estado da Tranca</label>
          <select id="lock-dur-select" class="dossier-input w-full px-2 py-1 text-xs font-mono rounded-sm">
            ${LOCK_DURABILITIES.map(d => `<option value="${d.defaultMax}">${d.name} (${d.min}–${d.max} tent.)</option>`).join('')}
          </select>
        </div>
      </div>
      <button onclick="startLockpick()" class="btn-tactical-solid w-full py-2 text-xs rounded-sm">🔓 Gerar Fechadura Oculta</button>
    `;
    return;
  }

  const diceSizes = lockState.diceSizes || Array(lockState.count).fill(lockState.sides || 6);
  const ended = lockState.won || lockState.jammed;
  ui.innerHTML = `
    <div class="flex items-center justify-between text-[11px] font-mono mb-2">
      <span>Tentativas: <b>${lockState.attemptsUsed}/${lockState.maxAttempts}</b> (${formatLockDiceLabel(diceSizes)})</span>
      <button onclick="resetLockpick()" class="btn-tactical px-2 py-0.5 text-[10px] rounded-sm">Nova Tranca</button>
    </div>
    ${!ended ? `
      <div class="flex items-end gap-1.5 mb-2 flex-wrap">
        ${diceSizes.map((sides, i) => `
          <div class="flex flex-col items-center">
            <span class="font-mono text-[9px] font-bold opacity-75">d${sides}</span>
            <input type="number" id="lock-guess-${i}" min="1" max="${sides}" value="${lockState.lastGuess[i] || 1}" class="dossier-input w-12 py-1 text-center font-mono text-sm font-black rounded-sm" />
          </div>
        `).join('')}
        <button onclick="submitLockGuess()" class="btn-tactical-solid px-3 py-1.5 text-xs rounded-sm flex-1">Testar</button>
      </div>
    ` : `
      <div class="p-2 mb-2 rounded-sm font-mono text-xs font-black text-white ${lockState.won ? 'bg-emerald-700' : 'bg-red-800'}">
        ${lockState.won ? '🔓 FECHADURA DESTRANCADA!' : `✕ MECANISMO EMPERROU! Senha era: ${lockState.secret.join('–')}`}
      </div>
    `}
    <div class="space-y-1 max-h-32 overflow-y-auto">
      ${lockState.log.map(entry => `
        <div class="flex items-center gap-1 font-mono text-[10px]">
          <span class="opacity-60">#${entry.num}</span>
          ${entry.pins.map(p => `<span class="px-1.5 py-0.5 border rounded-sm font-bold ${p.cls}">${p.val}: ${p.label}</span>`).join('')}
        </div>
      `).join('')}
    </div>
  `;
}

function setSoloLockPinDie(idx, val) {
  soloLockPins[idx] = parseInt(val, 10) || 6;
  renderLockpickUI();
}
function addSoloLockPin() {
  if (soloLockPins.length < 6) {
    soloLockPins.push(soloLockPins[soloLockPins.length - 1] || 6);
    renderLockpickUI();
  }
}
function removeSoloLockPin() {
  if (soloLockPins.length > 2) {
    soloLockPins.pop();
    renderLockpickUI();
  }
}
function setSoloLockPreset(arr) {
  soloLockPins = [...arr];
  renderLockpickUI();
}

function startLockpick() {
  const diceSizes = [...soloLockPins];
  const maxAttempts = parseInt(document.getElementById('lock-dur-select')?.value, 10) || 10;
  const secret = diceSizes.map(s => rollDie(s));
  lockState = {
    count: diceSizes.length,
    sides: Math.max(...diceSizes),
    diceSizes,
    secret,
    maxAttempts,
    attemptsUsed: 0,
    lastGuess: Array(diceSizes.length).fill(1),
    log: [],
    won: false,
    jammed: false
  };
  renderLockpickUI();
}

function submitLockGuess() {
  if (!lockState || lockState.won || lockState.jammed) return;
  const hasOuvido = hasArchAbility('ouvido_absoluto');
  const diceSizes = lockState.diceSizes || Array(lockState.secret.length).fill(lockState.sides || 6);
  const guess = diceSizes.map((sides, i) => {
    const v = parseInt(document.getElementById(`lock-guess-${i}`)?.value, 10) || 1;
    return Math.max(1, Math.min(sides, v));
  });
  lockState.lastGuess = guess;
  lockState.attemptsUsed++;

  let exactCount = 0;
  const pins = guess.map((g, i) => {
    const s = lockState.secret[i];
    if (g === s) {
      exactCount++;
      return { val: g, label: 'Exato', cls: 'pin-exact' };
    }
    if (hasOuvido && lockState.secret.includes(g)) {
      return { val: g, label: 'Pos. Errada', cls: 'pin-misplaced' };
    }
    return g > s
      ? { val: g, label: 'Alto', cls: 'pin-high' }
      : { val: g, label: 'Baixo', cls: 'pin-low' };
  });

  lockState.log.unshift({ num: lockState.attemptsUsed, pins });
  if (exactCount === lockState.secret.length) lockState.won = true;
  else if (lockState.attemptsUsed >= lockState.maxAttempts) lockState.jammed = true;
  renderLockpickUI();
}

function resetLockpick() {
  lockState = null;
  renderLockpickUI();
}

// --- 10.4 HACKING (TECNOLOGIA) & EXPLOSIVOS ---
function addSoloHackDie() {
  if (soloHackConfig.dice.length < 5) {
    soloHackConfig.dice.push(soloHackConfig.dice[soloHackConfig.dice.length - 1] || 6);
    renderHackingUI();
  }
}
function removeSoloHackDie() {
  if (soloHackConfig.dice.length > 0) {
    soloHackConfig.dice.pop();
    renderHackingUI();
  }
}
function setSoloHackDieAt(idx, val) {
  soloHackConfig.dice[idx] = parseInt(val, 10) || 6;
  renderHackingUI();
}
function updateSoloHackConfig(field, val) {
  soloHackConfig[field] = val;
}

function buildHackKeyFromConfig(mode, keyNum, customDice = [], antiCountChoice = 'auto', antiDieChoice = 'auto') {
  const keyData = generateHackKey(mode, keyNum);
  if (customDice && customDice.length >= 2) {
    keyData.diceSizes = [...customDice];
    keyData.secret = keyData.diceSizes.map(rollDie);
  }
  if (antiCountChoice !== 'auto') {
    const cnt = parseInt(antiCountChoice, 10) || 0;
    if (cnt === 0) {
      keyData.antiDie = 0;
      keyData.antiValues = [];
    } else {
      const sorted = [...keyData.diceSizes].sort((a, b) => b - a);
      const die = antiDieChoice !== 'auto' ? (parseInt(antiDieChoice, 10) || 8) : (sorted[1] || sorted[0]);
      keyData.antiDie = die;
      keyData.antiValues = Array.from({ length: cnt }, () => rollDie(die));
    }
  } else if (antiDieChoice !== 'auto' && keyData.antiValues.length > 0) {
    const die = parseInt(antiDieChoice, 10) || 8;
    keyData.antiDie = die;
    keyData.antiValues = keyData.antiValues.map(() => rollDie(die));
  }
  return keyData;
}

function renderHackingUI() {
  const techDie = getSkillDie('tecnologia');
  const explDie = getSkillDie('explosivos');
  const crimeDie = getSkillDie('crime');
  const hasMaoLeve = hasArchAbility('mao_leve');
  const techAtt = getHackingAttempts(techDie);
  const explAtt = getExplosivesAttempts(hasMaoLeve && dieMax(crimeDie) > dieMax(explDie) ? crimeDie : explDie);

  document.getElementById('sub-hack-attempts-badge').textContent = `Tech: ${techAtt}/chave | Expl: ${explAtt}/chave`;

  const ui = document.getElementById('hacking-ui');
  if (!hackState) {
    ui.innerHTML = `
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-1">
          <label class="font-mono text-[10px] font-bold uppercase opacity-75">Montagem / Nível de Segurança</label>
          <div class="flex gap-1">
            <button onclick="addSoloHackDie()" class="btn-tactical-solid px-1.5 py-0.5 text-[9px] rounded-sm">+Dado</button>
            <button onclick="removeSoloHackDie()" class="btn-tactical px-1.5 py-0.5 text-[9px] rounded-sm">−Dado</button>
          </div>
        </div>
        <select id="hack-mode-select" onchange="updateSoloHackConfig('mode', this.value)" class="dossier-input w-full px-2 py-1 text-xs font-mono rounded-sm">
          <option value="1" ${soloHackConfig.mode === '1' ? 'selected' : ''}>Hacking Nível 1 (2 Chaves, d4–d8)</option>
          <option value="2" ${soloHackConfig.mode === '2' ? 'selected' : ''}>Hacking Nível 2 (2 Chaves, d6–d10)</option>
          <option value="3" ${soloHackConfig.mode === '3' ? 'selected' : ''}>Hacking Nível 3 (3 Chaves, Antihacking na 3ª)</option>
          <option value="4" ${soloHackConfig.mode === '4' ? 'selected' : ''}>Hacking Nível 4 (4 Chaves, Antihacking 3ª–4ª)</option>
          <option value="5" ${soloHackConfig.mode === '5' ? 'selected' : ''}>Hacking Nível 5 (5 Chaves, 2 Antihacking 3ª–5ª)</option>
          <option value="defuse" ${soloHackConfig.mode === 'defuse' ? 'selected' : ''}>💣 Desarmar Explosivo (Nível 3, -1 tent./chave)</option>
          <option value="arm" ${soloHackConfig.mode === 'arm' ? 'selected' : ''}>💣 Armar Explosivo (1 Chave de 4 dados, sem Anti)</option>
        </select>
        ${soloHackConfig.dice.length ? `
          <div class="flex flex-wrap gap-1">
            ${soloHackConfig.dice.map((sides, i) => `
              <select onchange="setSoloHackDieAt(${i}, this.value)" class="dossier-input px-1 py-0.5 text-[10px] font-mono font-bold rounded-sm">
                ${[4, 6, 8, 10, 12, 20].map(d => `<option value="${d}" ${sides === d ? 'selected' : ''}>d${d}</option>`).join('')}
              </select>
            `).join('')}
          </div>
        ` : `<div class="text-[10px] opacity-70 font-mono">Dados da Chave: Automático (ou clique +Dado)</div>`}
        <div class="grid grid-cols-2 gap-1.5">
          <select id="hack-anti-count" onchange="updateSoloHackConfig('antiCount', this.value)" class="dossier-input px-1.5 py-1 text-[10px] font-mono rounded-sm" title="Quantidade de Dados de Antihacking">
            <option value="auto" ${soloHackConfig.antiCount === 'auto' ? 'selected' : ''}>Anti: Auto</option>
            <option value="0" ${soloHackConfig.antiCount === '0' ? 'selected' : ''}>Sem Anti (0)</option>
            <option value="1" ${soloHackConfig.antiCount === '1' ? 'selected' : ''}>1 Antihacking</option>
            <option value="2" ${soloHackConfig.antiCount === '2' ? 'selected' : ''}>2 Antihacking</option>
            <option value="3" ${soloHackConfig.antiCount === '3' ? 'selected' : ''}>3 Antihacking</option>
          </select>
          <select id="hack-anti-die" onchange="updateSoloHackConfig('antiDie', this.value)" class="dossier-input px-1.5 py-1 text-[10px] font-mono rounded-sm" title="Dado de Antihacking">
            <option value="auto" ${soloHackConfig.antiDie === 'auto' ? 'selected' : ''}>Dado Anti: Auto</option>
            ${[4, 6, 8, 10, 12, 20].map(d => `<option value="${d}" ${String(soloHackConfig.antiDie) === String(d) ? 'selected' : ''}>d${d}</option>`).join('')}
          </select>
        </div>
        <div class="flex items-center justify-between gap-2">
          <label class="flex items-center gap-1 text-[10px] font-mono cursor-pointer">
            <input type="checkbox" id="hack-anti-per-try" ${soloHackConfig.rollAntiEveryTry ? 'checked' : ''} onchange="updateSoloHackConfig('rollAntiEveryTry', this.checked)" class="accent-red-700" />
            <span>Rolar Anti a cada tent.</span>
          </label>
          <input type="number" id="hack-attempts-override" min="1" value="${escapeHTML(String(soloHackConfig.attemptsOverride || ''))}" oninput="updateSoloHackConfig('attemptsOverride', this.value)" placeholder="Tent." class="dossier-input w-16 px-1.5 py-0.5 text-[10px] font-mono rounded-sm" title="Sobrescrever tentativas (vazio = automático da ficha)" />
        </div>
        <button onclick="startHacking()" class="btn-tactical-solid w-full py-2 text-xs rounded-sm">💻 Iniciar Sequência</button>
      </div>
    `;
    return;
  }

  const ended = hackState.won || hackState.locked;
  ui.innerHTML = `
    <div class="flex items-center justify-between text-[11px] font-mono mb-2 gap-1 flex-wrap">
      <span>Chave <b>${hackState.currentKey}/${hackState.totalKeys}</b> • Tent.: <b>${hackState.attemptsUsed}/${hackState.maxAttempts}</b>${hackState.antiValues.length ? ` • 🛡 Anti (${hackState.antiValues.length}x d${hackState.antiDie})` : ''}</span>
      <div class="flex items-center gap-1">
        ${!ended ? `<button onclick="rollSoloAntihackingSeparately()" class="btn-danger px-2 py-0.5 text-[10px] rounded-sm" title="Rola ou rerrola os dados de Antihacking">🎲 Anti</button>` : ''}
        <button onclick="resetHacking()" class="btn-tactical px-2 py-0.5 text-[10px] rounded-sm">Reset</button>
      </div>
    </div>
    <div class="font-mono text-[10px] opacity-75 mb-2">Dados desta chave: <b>${hackState.diceSizes.map(d => 'd' + d).join(', ')}</b>${hackState.rollAntiEveryTry ? ' • <i>Anti rerrolado a cada tent.</i>' : ''}</div>
    ${!ended ? `
      <div class="flex items-end gap-1.5 mb-2 flex-wrap">
        ${hackState.diceSizes.map((sides, i) => `
          <div class="flex flex-col items-center">
            <span class="font-mono text-[9px] font-bold opacity-75">d${sides}</span>
            <input type="number" id="hack-guess-${i}" min="1" max="${sides}" value="${hackState.lastGuess[i] || 1}" class="dossier-input w-12 py-1 text-center font-mono text-sm font-black rounded-sm" title="d${sides}" />
          </div>
        `).join('')}
        <button onclick="submitHackGuess()" class="btn-tactical-solid px-3 py-1.5 text-xs rounded-sm flex-1">Enviar</button>
      </div>
    ` : `
      <div class="p-2 mb-2 rounded-sm font-mono text-xs font-black text-white ${hackState.won ? 'bg-emerald-700' : 'bg-red-800'}">
        ${hackState.won
          ? (hackState.mode === 'defuse' ? '✓ EXPLOSIVO DESARMADO!' : hackState.mode === 'arm' ? '✓ EXPLOSIVO ARMADO!' : '✓ SISTEMA INVADIDO COM SUCESSO!')
          : (hackState.mode === 'defuse' || hackState.mode === 'arm' ? '💥 DETONAÇÃO! Tentativas esgotadas!' : '🚨 SISTEMA TRAVADO / ALARME DISPARADO!')}
      </div>
    `}
    <div class="space-y-1 max-h-32 overflow-y-auto">
      ${hackState.log.map(entry => entry.antiRerolled
        ? `<div class="p-1 bg-amber-700/20 border border-amber-700 font-mono text-[10px] font-bold rounded-sm">🛡 Antihacking rolado separado (${entry.count}×d${entry.die}).</div>`
        : entry.antiTriggered
          ? `<div class="p-1 bg-red-800 text-white font-mono text-[10px] font-bold rounded-sm">⚠ #${entry.num} ANTIHACKING ACIONADO (${entry.hitVal})! Combinação rerrolada!</div>`
          : `<div class="flex items-center gap-1 font-mono text-[10px] flex-wrap"><span class="opacity-60">#${entry.num}</span>${entry.pins.map(p => `<span class="px-1.5 py-0.5 border rounded-sm font-bold ${p.cls}">${p.val}: ${p.label}</span>`).join('')}</div>`
      ).join('')}
    </div>
  `;
}

function generateHackKey(mode, keyNum) {
  if (mode === 'arm') {
    const diceSizes = [6, 6, 8, 8];
    return { diceSizes, secret: diceSizes.map(rollDie), antiDie: 0, antiValues: [] };
  }
  const lvl = mode === 'defuse' ? HACKING_LEVELS[3] : HACKING_LEVELS[Number(mode)];
  const count = (mode === '5' && keyNum >= 4) ? 4 : (keyNum >= 3 && lvl.diceCount[1] === 4 ? 4 : lvl.diceCount[0]);
  const diceSizes = [];
  let topUsed = 0;
  for (let i = 0; i < count; i++) {
    let pick = lvl.diceRange[Math.floor(Math.random() * lvl.diceRange.length)];
    if (pick === lvl.topDie) {
      if (topUsed >= lvl.maxTop) pick = lvl.diceRange[0];
      else topUsed++;
    }
    diceSizes.push(pick);
  }
  const secret = diceSizes.map(rollDie);
  let antiDie = 0;
  let antiValues = [];
  if (keyNum >= lvl.antiFrom && lvl.antiCount > 0) {
    const sorted = [...diceSizes].sort((a, b) => b - a);
    antiDie = sorted[1] || sorted[0];
    antiValues = Array.from({ length: lvl.antiCount }, () => rollDie(antiDie));
  }
  return { diceSizes, secret, antiDie, antiValues };
}

function startHacking() {
  const mode = document.getElementById('hack-mode-select')?.value || soloHackConfig.mode || '3';
  const antiCountChoice = document.getElementById('hack-anti-count')?.value || soloHackConfig.antiCount || 'auto';
  const antiDieChoice = document.getElementById('hack-anti-die')?.value || soloHackConfig.antiDie || 'auto';
  const rollAntiEveryTry = !!(document.getElementById('hack-anti-per-try')?.checked ?? soloHackConfig.rollAntiEveryTry);
  const maxAttOverride = parseInt(document.getElementById('hack-attempts-override')?.value || soloHackConfig.attemptsOverride, 10);

  soloHackConfig.mode = mode;
  soloHackConfig.antiCount = antiCountChoice;
  soloHackConfig.antiDie = antiDieChoice;
  soloHackConfig.rollAntiEveryTry = rollAntiEveryTry;

  const techDie = getSkillDie('tecnologia');
  const explDie = getSkillDie('explosivos');
  const crimeDie = getSkillDie('crime');
  const hasMaoLeve = hasArchAbility('mao_leve');

  const totalKeys = mode === 'arm' ? 1 : (mode === 'defuse' ? 3 : HACKING_LEVELS[Number(mode)].keys);
  const autoAttempts = (mode === 'defuse' || mode === 'arm')
    ? getExplosivesAttempts(hasMaoLeve && dieMax(crimeDie) > dieMax(explDie) ? crimeDie : explDie)
    : getHackingAttempts(techDie);
  const maxAttempts = maxAttOverride > 0 ? maxAttOverride : autoAttempts;

  const customDice = soloHackConfig.dice.length >= 2 ? [...soloHackConfig.dice] : [];
  const keyData = buildHackKeyFromConfig(mode, 1, customDice, antiCountChoice, antiDieChoice);
  hackState = {
    mode,
    totalKeys,
    currentKey: 1,
    maxAttempts,
    attemptsUsed: 0,
    customDice,
    antiCountChoice,
    antiDieChoice,
    rollAntiEveryTry,
    ...keyData,
    lastGuess: Array(keyData.diceSizes.length).fill(1),
    log: [],
    won: false,
    locked: false
  };
  renderHackingUI();
}

function rollSoloAntihackingSeparately() {
  if (!hackState || hackState.won || hackState.locked) return;
  const count = (hackState.antiValues && hackState.antiValues.length)
    ? hackState.antiValues.length
    : (hackState.antiCountChoice && hackState.antiCountChoice !== 'auto' && parseInt(hackState.antiCountChoice, 10) > 0
      ? parseInt(hackState.antiCountChoice, 10)
      : 1);
  const sorted = [...hackState.diceSizes].sort((a, b) => b - a);
  const die = hackState.antiDie || (hackState.antiDieChoice && hackState.antiDieChoice !== 'auto' ? parseInt(hackState.antiDieChoice, 10) : (sorted[1] || sorted[0]));
  hackState.antiDie = die;
  hackState.antiValues = Array.from({ length: count }, () => rollDie(die));
  hackState.log.unshift({
    num: hackState.attemptsUsed,
    antiRerolled: true,
    count,
    die
  });
  renderHackingUI();
  showToast(`🛡 Antihacking rolado (${count}d${die})!`);
}

function submitHackGuess() {
  if (!hackState || hackState.won || hackState.locked) return;
  const guess = hackState.diceSizes.map((sides, i) => {
    const v = parseInt(document.getElementById(`hack-guess-${i}`)?.value, 10) || 1;
    return Math.max(1, Math.min(sides, v));
  });
  hackState.lastGuess = guess;
  hackState.attemptsUsed++;

  if (hackState.rollAntiEveryTry && hackState.antiValues?.length && hackState.antiDie) {
    hackState.antiValues = hackState.antiValues.map(() => rollDie(hackState.antiDie));
  }

  // Verifica Antihacking (p. 33)
  const hitAnti = guess.find(g => (hackState.antiValues || []).includes(g));
  if (hitAnti !== undefined) {
    hackState.log.unshift({ num: hackState.attemptsUsed, antiTriggered: true, hitVal: hitAnti });
    if (hackState.attemptsUsed >= hackState.maxAttempts) {
      hackState.locked = true;
    } else {
      // Rerrola combinação e novo Antihacking
      hackState.secret = hackState.diceSizes.map(rollDie);
      hackState.antiValues = hackState.antiValues.map(() => rollDie(hackState.antiDie));
    }
    renderHackingUI();
    return;
  }

  let exactCount = 0;
  const pins = guess.map((g, i) => {
    const s = hackState.secret[i];
    if (g === s) {
      exactCount++;
      return { val: g, label: 'Exato', cls: 'pin-exact' };
    }
    return g > s
      ? { val: g, label: 'Alto', cls: 'pin-high' }
      : { val: g, label: 'Baixo', cls: 'pin-low' };
  });

  hackState.log.unshift({ num: hackState.attemptsUsed, pins });

  if (exactCount === hackState.secret.length) {
    if (hackState.currentKey >= hackState.totalKeys) {
      hackState.won = true;
    } else {
      hackState.currentKey++;
      hackState.attemptsUsed = 0;
      const nextKey = buildHackKeyFromConfig(
        hackState.mode,
        hackState.currentKey,
        hackState.customDice || [],
        hackState.antiCountChoice || 'auto',
        hackState.antiDieChoice || 'auto'
      );
      Object.assign(hackState, nextKey);
      hackState.lastGuess = Array(nextKey.diceSizes.length).fill(1);
      hackState.log = [];
      showToast(`Chave ${hackState.currentKey - 1} quebrada! Avançando para Chave ${hackState.currentKey}.`);
    }
  } else if (hackState.attemptsUsed >= hackState.maxAttempts) {
    hackState.locked = true;
  }

  renderHackingUI();
}

function resetHacking() {
  hackState = null;
  renderHackingUI();
}

// =============================================================================
// 11. SHEET INTERACTIONS, STRESS TABLES & RESTS
// =============================================================================
function updateField(field, value) {
  state[field] = value;
  syncActiveCharacterToLibrary();
  if (field === 'name') {
    document.getElementById('p2-char-name').textContent = (value || 'SEM NOME').toUpperCase();
  }
}

function changeTipo(tipoId) {
  state.tipo = tipoId;
  state.tipoSkillChoices = { d6: [], d8: [], d10: [] };
  const stats = getDerivedStats();
  state.pvCurrent = stats.pvMax;
  state.pcCurrent = stats.pcMax;
  saveAndRender();
}

function changeEstilo(estiloId) {
  state.estilo = estiloId;
  saveAndRender();
}

function changeArquetipo(archId) {
  state.arquetipo = archId;
  state.archAbilities = { lv1: '', lv3: '', lv7: '', lv11: '' };
  saveAndRender();
}

function changeLevel(delta) {
  const next = Math.max(1, Math.min(12, state.level + delta));
  if (next === state.level) return;
  const oldStats = getDerivedStats();
  state.level = next;
  const newStats = getDerivedStats();
  if (newStats.pvMax > oldStats.pvMax) state.pvCurrent += (newStats.pvMax - oldStats.pvMax);
  if (newStats.pcMax > oldStats.pcMax) state.pcCurrent += (newStats.pcMax - oldStats.pcMax);
  state.pvCurrent = Math.min(state.pvCurrent, newStats.pvMax);
  state.pcCurrent = Math.min(state.pcCurrent, newStats.pcMax);
  saveAndRender();
}

function toggleFreeMode() {
  state.freeMode = !state.freeMode;
  saveAndRender();
}

function setBaseAttribute(attr, die) {
  state.baseAttributes[attr] = die;
  saveAndRender();
}

function adjustAttrDelta(attr, delta) {
  state.attrDeltas[attr] = (state.attrDeltas[attr] || 0) + delta;
  saveAndRender();
}

function adjustResource(res, delta) {
  const stats = getDerivedStats();
  const max = res === 'pvCurrent' ? stats.pvMax : stats.pcMax;
  const prev = state[res];
  const rawNext = prev + delta;
  state[res] = Math.max(0, Math.min(max, rawNext));

  if (res === 'pvCurrent' && prev > 0 && rawNext <= 0) {
    state.dyingExcess = Math.abs(rawNext);
    state.dyingRounds = 0;
    if (!state.conditions.includes('morrendo')) state.conditions.push('morrendo');
    if (!state.conditions.includes('inconsciente')) state.conditions.push('inconsciente');
    showToast(`☠ 0 PV! Morrendo (DT ${12 + state.dyingExcess}). Aplique Colapso Mental na barra de Estresse!`);
  } else if (res === 'pvCurrent' && state.pvCurrent > 0) {
    state.conditions = state.conditions.filter(c => c !== 'morrendo');
  }
  saveAndRender();
}

function setResource(res, val) {
  const num = parseInt(val, 10);
  if (isNaN(num)) return;
  const stats = getDerivedStats();
  const max = res === 'pvCurrent' ? stats.pvMax : stats.pcMax;
  state[res] = Math.max(0, Math.min(max, num));
  if (res === 'pvCurrent' && state[res] > 0) {
    state.conditions = state.conditions.filter(c => c !== 'morrendo');
  }
  syncActiveCharacterToLibrary();
  renderSheet();
}

function toggleDyingRound(r) {
  state.dyingRounds = state.dyingRounds === r ? r - 1 : r;
  if (state.dyingRounds >= 3) {
    showToast('☠ 3ª rodada concluída sem estabilização — o sobrevivente não resistiu.');
  }
  saveAndRender();
}

function setDyingExcess(val) {
  state.dyingExcess = Math.max(0, parseInt(val, 10) || 0);
  document.getElementById('dying-dt-badge').textContent = `DT ${12 + state.dyingExcess}`;
  syncActiveCharacterToLibrary();
}

function stabilizeSurvivor() {
  state.pvCurrent = Math.max(1, state.pvCurrent);
  state.dyingRounds = 0;
  state.dyingExcess = 0;
  state.conditions = state.conditions.filter(c => c !== 'morrendo');
  saveAndRender();
  showToast('✚ Sobrevivente estabilizado com 1 PV (permanece Inconsciente).');
}

function toggleCover(type) {
  state.cover = state.cover === type ? 'none' : type;
  saveAndRender();
}

function toggleReaction() {
  state.reactionUsed = !state.reactionUsed;
  saveAndRender();
}

function setFearDie(die) {
  state.fearDie = die;
  saveAndRender();
  showToast(die ? `👁 Dado de Medo (${die}) ativado!` : 'Dado de Medo desativado.');
}

function populateTempStressSelect() {
  const sel = document.getElementById('temp-stress-manual-select');
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Escolher efeito temporário (1–9) --</option>';
  TEMP_STRESS_TABLE.filter(t => t.roll !== 10).forEach(t => {
    const opt = document.createElement('option');
    opt.value = String(t.roll);
    opt.textContent = `${t.roll}. ${t.title}`;
    sel.appendChild(opt);
  });
}

function toggleTempStressPicker() {
  const el = document.getElementById('temp-stress-manual-picker');
  if (el) el.classList.toggle('hidden');
}

function applyTempStressEntry(entry) {
  if (!entry) return;
  if (!Array.isArray(state.tempStressEffects)) state.tempStressEffects = [];

  if (entry.roll === 10) {
    showToast('🎲 1d10 = 10: Nada! Você engoliu o pavor e seguiu em frente.');
    return;
  }

  let customDesc = entry.desc;
  if (entry.activatesFear) {
    state.fearDie = state.fearDie || 'd6';
    customDesc = `Dado de Medo (${state.fearDie}) ativado na ficha.`;
  } else if (entry.immediateEffect === 'pv') {
    const loss = rollDie(4);
    adjustResource('pvCurrent', -loss);
    customDesc = `Perdeu ${loss} PV imediatamente.`;
  } else if (entry.immediateEffect === 'pc') {
    const loss = rollDie(4);
    adjustResource('pcCurrent', -loss);
    customDesc = `Perdeu ${loss} PC imediatamente.`;
  } else if (entry.immediateEffect === 'will') {
    state.willpower = Math.max(0, state.willpower - 1);
    customDesc = 'Perdeu 1 Marcador de Vontade atual.';
  }

  state.tempStressEffects.push({
    id: 'ts_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    roll: entry.roll,
    title: entry.title,
    desc: customDesc
  });
  saveAndRender();
  showToast(`Estresse Temp. (${entry.roll}): ${entry.title}`);
}

function rollTempStress() {
  const r = rollDie(10);
  applyTempStressEntry(TEMP_STRESS_TABLE[r - 1]);
}

function addManualTempStress(rollVal) {
  const num = parseInt(rollVal, 10);
  if (!num) return;
  const entry = TEMP_STRESS_TABLE.find(t => t.roll === num);
  applyTempStressEntry(entry);
  const sel = document.getElementById('temp-stress-manual-select');
  if (sel) sel.value = '';
  const picker = document.getElementById('temp-stress-manual-picker');
  if (picker) picker.classList.add('hidden');
}

function removeTempStressEffect(idx) {
  if (!Array.isArray(state.tempStressEffects)) return;
  state.tempStressEffects.splice(idx, 1);
  saveAndRender();
}

function rollPermStress() {
  const r = rollDie(10);
  const entry = PERM_STRESS_TABLE[r - 1];
  if (r === 10) {
    showToast('🎲 1d10 = 10: Nada! Sua mente suportou sem sequela permanente desta vez.');
    return;
  }
  const emptyIdx = state.permanentStress.findIndex(s => !s || s.trim() === '');
  if (emptyIdx === -1) {
    showToast(`☠ 5ª Sequela (${entry.label})! O sobrevivente tornou-se INJOGÁVEL.`);
    return;
  }
  state.permanentStress[emptyIdx] = entry.label;
  saveAndRender();
  showToast(`🎲 Sequela Permanente (1d10 = ${r}) anotada no slot 0${emptyIdx + 1}: ${entry.label}`);
}

function spendPC(amount, label) {
  if (state.pcCurrent < amount) {
    showToast(`PC insuficiente para ${label} (precisa de ${amount} PC).`);
    return;
  }
  state.pcCurrent -= amount;
  saveAndRender();
  showToast(`${label}: -${amount} PC gastos.`);
}

function addStress(amount, label) {
  const stats = getDerivedStats();
  const maxS = stats.maxStress || 6;
  state.stress = Math.min(maxS, state.stress + amount);
  if (hasArchAbility('alimentado_caos')) {
    state.pcCurrent = Math.min(stats.pcMax, state.pcCurrent + amount * 2);
    showToast(`${label}: +${amount} Estresse (+${amount * 2} PC por Alimentado Pelo Caos!).`);
  } else {
    showToast(`${label}: +${amount} Marcador(es) de Estresse.`);
  }
  if (state.stress >= maxS) {
    showToast(`⚠ Limite de Estresse (${maxS}/${maxS}) atingido! Acione o Colapso Mental.`);
  }
  saveAndRender();
}

function toggleStressPip(index) {
  const stats = getDerivedStats();
  const maxS = stats.maxStress || 6;
  if (index > maxS) return;
  const prev = state.stress;
  state.stress = state.stress === index ? index - 1 : index;
  if (state.stress > prev && hasArchAbility('alimentado_caos')) {
    state.pcCurrent = Math.min(stats.pcMax, state.pcCurrent + (state.stress - prev) * 2);
  }
  if (state.stress >= maxS) {
    showToast(`⚠ Barra de Estresse cheia (${maxS}/${maxS})! Clique em "Colapso" para zerar e rolar Sequela.`);
  }
  saveAndRender();
}

function triggerMentalCollapse() {
  state.stress = 0;
  saveAndRender();
  rollPermStress();
}

function toggleWillPip(index) {
  state.willpower = state.willpower === index ? index - 1 : index;
  saveAndRender();
}

function spendWillpower(mode) {
  if (state.willpower < 1) {
    showToast('Você não possui Marcadores de Vontade disponíveis.');
    return;
  }
  state.willpower -= 1;
  if (mode === 'calm') {
    if (state.fearDie) {
      state.fearDie = '';
      showToast('1 Vontade gasta: Dado de Medo removido!');
    } else {
      state.stress = Math.max(0, state.stress - 1);
      showToast('1 Vontade gasta: -1 Marcador de Estresse removido.');
    }
  } else if (mode === 'reroll') {
    showToast('1 Vontade gasta: Refaça todos os dados do teste.');
  } else {
    showToast('1 Vontade gasta: Impulso de Sobrevivente ativado!');
  }
  saveAndRender();
}

function toggleCondition(condId) {
  if (state.conditions.includes(condId)) {
    state.conditions = state.conditions.filter(c => c !== condId);
  } else {
    state.conditions.push(condId);
    // Fome impõe Exausto automaticamente (p. 39)
    if (condId === 'fome' && !state.conditions.includes('exausto')) {
      state.conditions.push('exausto');
    }
  }
  saveAndRender();
}

function toggleTipoSkillChoice(skillId, tier) {
  const tipoObj = TIPOS[state.tipo];
  if (!tipoObj) return;
  const list = state.tipoSkillChoices[tier];
  const exists = list.includes(skillId);

  if (exists) {
    state.tipoSkillChoices[tier] = list.filter(id => id !== skillId);
  } else {
    ['d6', 'd8', 'd10'].forEach(t => {
      state.tipoSkillChoices[t] = state.tipoSkillChoices[t].filter(id => id !== skillId);
    });
    if (state.tipoSkillChoices[tier].length >= tipoObj.skillGrants[tier]) {
      showToast(`Limite de perícias ${tier} do Tipo atingido (${tipoObj.skillGrants[tier]}).`);
      return;
    }
    state.tipoSkillChoices[tier].push(skillId);
  }
  saveAndRender();
}

function adjustSkillDelta(skillId, delta) {
  state.skillDeltas[skillId] = (state.skillDeltas[skillId] || 0) + delta;
  saveAndRender();
}

function setPermanentStress(idx, val) {
  state.permanentStress[idx] = val;
  if (!val.trim().startsWith('4.') && !val.trim().startsWith('5.')) {
    state.permanentStressTargets[idx] = '';
  }
  saveAndRender();
}

function setPermanentStressTarget(idx, targetId) {
  state.permanentStressTargets[idx] = targetId;
  saveAndRender();
}

function openAlertRestModal() {
  const bonus = hasGenAbility('recuperacao_rapida') ? 6 : 4;
  document.getElementById('alert-rest-vitals-desc').textContent = `Recupera +${bonus} PV e +${bonus} PC.`;
  const listEl = document.getElementById('alert-rest-temp-list');
  const activeTemps = state.tempStressEffects || [];
  if (listEl) {
    listEl.innerHTML = activeTemps.map((eff, idx) => `
      <button onclick="executeAlertRest('temp', ${idx})" class="w-full dossier-card p-2.5 rounded-sm text-left hover:opacity-80 transition border-purple-700">
        <span class="block font-mono text-xs font-black uppercase text-purple-700 dark:text-purple-400">Opção 2B: Encerrar Estresse Temporário</span>
        <span class="text-xs opacity-80">${eff.roll ? `${eff.roll}. ` : ''}${escapeHTML(eff.title)}</span>
      </button>
    `).join('');
  }
  const modal = document.getElementById('alert-rest-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeAlertRestModal() {
  const modal = document.getElementById('alert-rest-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function executeAlertRest(choice, tempIdx = -1) {
  const stats = getDerivedStats();
  if (choice === 'vitals') {
    const bonus = hasGenAbility('recuperacao_rapida') ? 6 : 4;
    state.pvCurrent = Math.min(stats.pvMax, state.pvCurrent + bonus);
    state.pcCurrent = Math.min(stats.pcMax, state.pcCurrent + bonus);
    showToast(`Descanso Alerta: +${bonus} PV e +${bonus} PC recuperados.`);
  } else if (choice === 'temp' && tempIdx >= 0) {
    const removed = (state.tempStressEffects || []).splice(tempIdx, 1)[0];
    showToast(`Descanso Alerta: "${removed?.title || 'Efeito'}" encerrado.`);
  } else {
    state.stress = Math.max(0, state.stress - 1);
    showToast('Descanso Alerta: -1 Marcador de Estresse removido.');
  }
  closeAlertRestModal();
  saveAndRender();
}

function takeSafeRest() {
  const stats = getDerivedStats();
  state.pvCurrent = stats.pvMax;
  state.pcCurrent = stats.pcMax;
  state.stress = 0;
  state.fearDie = '';
  state.tempStressEffects = [];
  state.reactionUsed = false;
  state.conditions = state.conditions.filter(c => c !== 'exausto' && c !== 'hipotermia');
  saveAndRender();
  showToast('Descanso Seguro (8h): PV/PC no máximo, Estresse, Medo e Exaustão zerados!');
}

// =============================================================================
// 11B. SHEET INTERACTIONS: DAMAGE CALCULATOR (PP), NEW ROUND, SKILL FILTER, ESC
// =============================================================================
function toggleTrainedOnlySkills() {
  skillTrainedOnly = !skillTrainedOnly;
  renderSkills();
}

function startNewCombatRound() {
  state.reactionUsed = false;
  saveAndRender();
  showToast('↻ Nova Rodada iniciada: Reação recuperada!');
}

function openDamageModal() {
  damageReductionRoll = 0;
  const input = document.getElementById('damage-raw-input');
  const ignoreCb = document.getElementById('damage-ignore-pp');
  if (input) input.value = '4';
  if (ignoreCb) ignoreCb.checked = false;
  renderDamageAbilities();
  updateDamagePreview();
  const modal = document.getElementById('damage-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  if (input) input.focus();
}

function closeDamageModal() {
  const modal = document.getElementById('damage-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function renderDamageAbilities() {
  const box = document.getElementById('damage-abilities-box');
  if (!box) return;
  if (state.tipo !== 'robusto') {
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }
  box.classList.remove('hidden');
  const nv10 = state.level >= 10;
  box.innerHTML = `
    <div class="font-mono text-[10px] font-black uppercase">🛡 Duro na Queda (Robusto)</div>
    <div class="flex flex-wrap gap-1.5">
      <button onclick="useDuroNaQueda('stress')" class="btn-accent-pv px-2 py-1 text-[10px] rounded-sm">+1 Estresse: Reduzir ${nv10 ? '1d6' : '1d6'}</button>
      ${nv10 ? `<button onclick="useDuroNaQueda('pc')" class="btn-accent-pc px-2 py-1 text-[10px] rounded-sm">-3 PC (Nv 10): Reduzir 1d10</button>` : ''}
      ${damageReductionRoll > 0 ? `<span class="font-mono text-[10px] font-black text-emerald-700 dark:text-emerald-400 px-1.5 py-1">Redução rolada: -${damageReductionRoll}</span>` : ''}
    </div>
  `;
}

function useDuroNaQueda(mode) {
  if (mode === 'pc') {
    if (state.pcCurrent < 3) return showToast('PC insuficiente (precisa de 3 PC).');
    state.pcCurrent -= 3;
    damageReductionRoll = rollDie(10);
    showToast(`🛡 Duro na Queda (-3 PC): reduziu ${damageReductionRoll} de dano (1d10)!`);
  } else {
    damageReductionRoll = rollDie(6);
    addStress(1, 'Duro na Queda');
    showToast(`🛡 Duro na Queda (+1 Estresse): reduziu ${damageReductionRoll} de dano (1d6)!`);
  }
  saveAndRender();
  renderDamageAbilities();
  updateDamagePreview();
}

function useDuroDeMatar() {
  if (state.pcCurrent < 5) return showToast('PC insuficiente para Duro de Matar (precisa de 5 PC).');
  state.pcCurrent -= 5;
  state.pvCurrent = 1;
  state.dyingRounds = 0;
  state.conditions = state.conditions.filter(c => c !== 'morrendo');
  if (!state.conditions.includes('inconsciente')) state.conditions.push('inconsciente');
  addStress(2, 'Duro de Matar');
  saveAndRender();
  showToast('💀 Duro de Matar (-5 PC, +2 Estresse): permaneceu com 1 PV (Inconsciente)!');
}

function computeIncomingDamageBreakdown() {
  const stats = getDerivedStats();
  const raw = Math.max(0, parseInt(document.getElementById('damage-raw-input')?.value, 10) || 0);
  const ignorePP = !!document.getElementById('damage-ignore-pp')?.checked;
  const hypoBonus = (state.conditions.includes('hipotermia') && !stats.hasColdGear) ? 1 : 0;
  const effectiveRaw = Math.max(0, raw + hypoBonus - damageReductionRoll);

  let rem = effectiveRaw;
  let permAbs = 0;
  let tempAbs = 0;

  if (!ignorePP) {
    permAbs = Math.min(rem, stats.ppPerm);
    rem -= permAbs;
    tempAbs = Math.min(rem, stats.ppTemp);
    rem -= tempAbs;
  }

  const pvLoss = rem;
  const nextPv = Math.max(0, state.pvCurrent - pvLoss);
  const excess = pvLoss > state.pvCurrent ? (pvLoss - state.pvCurrent) : 0;
  return { raw, hypoBonus, effectiveRaw, ignorePP, permAbs, tempAbs, pvLoss, nextPv, excess };
}

function updateDamagePreview() {
  const box = document.getElementById('damage-preview-box');
  if (!box) return;
  const b = computeIncomingDamageBreakdown();
  box.innerHTML = `
    <div>Dano Bruto: <b>${b.raw}</b>${b.hypoBonus ? ` <span class="text-red-600">(+1 Hipotermia = ${b.effectiveRaw})</span>` : ''}</div>
    ${b.ignorePP
      ? `<div class="opacity-75">PP ignorado.</div>`
      : `<div>PP Permanente absorve: <b>-${b.permAbs}</b> | PP Temp. (Colete) absorve: <b>-${b.tempAbs}</b></div>`}
    <div class="pt-1 border-t border-current/25 text-sm">
      Dano final nos PV: <b class="text-red-700 dark:text-red-400">-${b.pvLoss} PV</b> &rarr; PV restante: <b>${b.nextPv}</b>
    </div>
    ${b.nextPv === 0 && b.pvLoss > 0 ? `<div class="text-red-700 dark:text-red-400 font-black">☠ CAIRÁ A 0 PV! DT de Morte: ${12 + b.excess} (Excedente: ${b.excess})</div>` : ''}
  `;
}

function applyIncomingDamage() {
  const b = computeIncomingDamageBreakdown();
  if (b.tempAbs > 0) {
    let toDeduct = b.tempAbs;
    (state.inventory || []).forEach(item => {
      if (toDeduct > 0 && item.equipped && item.ppTempCurrent > 0) {
        const take = Math.min(toDeduct, item.ppTempCurrent);
        item.ppTempCurrent -= take;
        toDeduct -= take;
      }
    });
  }
  closeDamageModal();
  if (b.pvLoss > 0) {
    adjustResource('pvCurrent', -b.pvLoss);
    showToast(`💥 Dano aplicado: -${b.pvLoss} PV (${b.permAbs + b.tempAbs} absorvido por PP).`);
  } else {
    saveAndRender();
    showToast(`🛡 Golpe totalmente absorvido pelos Pontos de Proteção (${b.permAbs}P / ${b.tempAbs}T)!`);
  }
}

function setupModalShortcuts() {
  const modalClosers = [
    ['wizard-modal', closeCreationWizard],
    ['damage-modal', closeDamageModal],
    ['roller-modal', closeRollerModal],
    ['ability-picker-modal', closeAbilityPickerModal],
    ['catalog-modal', closeCatalogModal],
    ['custom-item-modal', closeCustomItemModal],
    ['alert-rest-modal', closeAlertRestModal],
    ['rules-modal', closeRulesModal],
    ['confirm-delete-modal', closeConfirmDelete]
  ];

  modalClosers.forEach(([id, fn]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', (e) => {
      if (e.target === el) fn();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const [id, fn] of modalClosers) {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) {
        fn();
        break;
      }
    }
  });
}

// =============================================================================
// 11C. GUIA PASSO A PASSO DE CRIAÇÃO DE SOBREVIVENTE (5 FASES DO LIVRO)
// =============================================================================
function openCreationWizard(isNew = true) {
  const draft = isNew
    ? createBlankSurvivor('')
    : hydrateSurvivor(JSON.parse(JSON.stringify(state)));
  wizardState = { open: true, isNew, step: 1, archSearch: '', draft };
  const modal = document.getElementById('wizard-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  renderWizard();
}

function closeCreationWizard() {
  wizardState.open = false;
  const modal = document.getElementById('wizard-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function wizardGoToStep(stepNum) {
  wizardState.step = Math.max(1, Math.min(5, stepNum));
  renderWizard();
}

function wizardPrevStep() {
  if (wizardState.step > 1) {
    wizardState.step--;
    renderWizard();
  }
}

function wizardNextStep() {
  if (wizardState.step < 5) {
    wizardState.step++;
    renderWizard();
  }
}

function wizardUpdateDraftField(field, value) {
  if (!wizardState.draft) return;
  wizardState.draft[field] = value;
  updateWizardLivePreview();
}

function wizardToggleParanormal() {
  const d = wizardState.draft;
  if (!d) return;
  d.paranormalMode = !d.paranormalMode;
  if (!d.paranormalMode) {
    if (d.tipo && TIPOS[d.tipo] && TIPOS[d.tipo].paranormal) {
      d.tipo = '';
      d.tipoSkillChoices = { d6: [], d8: [], d10: [] };
    }
    if (d.arquetipo && ARQUETIPOS[d.arquetipo] && ARQUETIPOS[d.arquetipo].paranormal) {
      d.arquetipo = '';
      d.archAbilities.lv1 = '';
    }
    ['d6', 'd8', 'd10'].forEach(t => {
      d.tipoSkillChoices[t] = (d.tipoSkillChoices[t] || []).filter(id => id !== 'ocultismo');
    });
  }
  renderWizard();
}

function wizardSetTocadoAttr(attr) {
  const d = wizardState.draft;
  if (!d) return;
  d.tocadoAttrChoice = attr === 'corpo' ? 'corpo' : 'alma';
  renderWizard();
}

function wizardSelectTipo(tipoId) {
  const d = wizardState.draft;
  if (d.tipo !== tipoId) {
    d.tipo = tipoId;
    d.tipoSkillChoices = { d6: [], d8: [], d10: [] };
  }
  renderWizard();
}

function wizardSelectEstilo(estiloId) {
  wizardState.draft.estilo = estiloId;
  renderWizard();
}

function wizardSelectArquetipo(archId) {
  const d = wizardState.draft;
  if (d.arquetipo !== archId) {
    d.arquetipo = archId;
    d.archAbilities.lv1 = '';
    // Remove archetype skills from tipo choices if overlapping
    const arch = ARQUETIPOS[archId];
    if (arch) {
      const archSkillIds = Object.keys(arch.skills);
      ['d6', 'd8', 'd10'].forEach(t => {
        d.tipoSkillChoices[t] = d.tipoSkillChoices[t].filter(id => !archSkillIds.includes(id));
      });
    }
  }
  renderWizard();
}

function wizardSelectArchAbility(abId) {
  wizardState.draft.archAbilities.lv1 = abId;
  renderWizard();
}

function wizardSetD6Attr(attrKey) {
  const d = wizardState.draft;
  ['corpo', 'intelecto', 'alma'].forEach(k => {
    d.baseAttributes[k] = k === attrKey ? 'd6' : 'd8';
  });
  renderWizard();
}

function wizardToggleSkill(skillId, tier) {
  const d = wizardState.draft;
  const tipoObj = TIPOS[d.tipo];
  if (!tipoObj) return;
  const exists = d.tipoSkillChoices[tier].includes(skillId);
  if (exists) {
    d.tipoSkillChoices[tier] = d.tipoSkillChoices[tier].filter(x => x !== skillId);
  } else {
    ['d6', 'd8', 'd10'].forEach(t => {
      d.tipoSkillChoices[t] = d.tipoSkillChoices[t].filter(x => x !== skillId);
    });
    if (d.tipoSkillChoices[tier].length >= tipoObj.skillGrants[tier]) {
      showToast(`Você já alocou todas as ${tipoObj.skillGrants[tier]} perícias ${tier} do Tipo ${tipoObj.name}.`);
      return;
    }
    d.tipoSkillChoices[tier].push(skillId);
  }
  renderWizard();
}

function wizardFilterArch(val) {
  wizardState.archSearch = val;
  renderWizard();
  const inp = document.getElementById('wizard-arch-search');
  if (inp) {
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  }
}

function updateWizardLivePreview() {
  const el = document.getElementById('wizard-live-preview');
  if (!el || !wizardState.draft) return;
  const d = wizardState.draft;
  const stats = getDerivedStats(d);
  el.textContent = `${d.name || 'Sem Nome'} • CORPO ${stats.attrs.corpo} | INT ${stats.attrs.intelecto} | ALMA ${stats.attrs.alma} • PV ${stats.pvMax} | PC ${stats.pcMax}`;
}

function renderWizard() {
  const d = wizardState.draft;
  const step = wizardState.step;
  const stepsMeta = [
    { n: 1, label: '1. Conceito', done: !!d.name.trim() },
    { n: 2, label: '2. Tipo', done: !!d.tipo },
    { n: 3, label: '3. Estilo', done: !!d.estilo },
    { n: 4, label: '4. Arquétipo', done: !!d.arquetipo && !!d.archAbilities.lv1 },
    { n: 5, label: '5. Atributos & Perícias', done: false }
  ];

  document.getElementById('wizard-stepper').innerHTML = stepsMeta.map(s => `
    <button onclick="wizardGoToStep(${s.n})" class="wizard-step-pill rounded-sm ${step === s.n ? 'active' : s.done ? 'done' : ''}">
      ${s.done && step !== s.n ? '✓ ' : ''}${s.label}
    </button>
  `).join('');

  document.getElementById('wizard-prev-btn').disabled = step === 1;
  document.getElementById('wizard-next-btn').classList.toggle('hidden', step === 5);
  document.getElementById('wizard-finish-btn').classList.toggle('hidden', step !== 5);
  updateWizardLivePreview();

  const body = document.getElementById('wizard-body');

  if (step === 1) {
    body.innerHTML = `
      <div class="space-y-3">
        <div>
          <h4 class="font-mono text-sm font-black uppercase">Fase 1 — Imaginando um Conceito</h4>
          <p class="text-xs opacity-80 mt-0.5">Pense em quem seu sobrevivente era antes do colapso, o que fazia, como age sob estresse e como lida com os outros. Poucas linhas já bastam!</p>
        </div>
        <div class="dossier-box p-3.5 rounded-sm space-y-3">
          <div>
            <label class="block font-mono text-[10px] font-bold uppercase mb-1">Nome do Sobrevivente</label>
            <input type="text" value="${escapeHTML(d.name)}" oninput="wizardUpdateDraftField('name', this.value)" placeholder="Ex: Ricardo Gomes, Clara Mendes..." class="dossier-input w-full px-3 py-2 text-sm font-bold rounded-sm" />
          </div>
          <div>
            <label class="block font-mono text-[10px] font-bold uppercase mb-1">Conceito &amp; Histórico</label>
            <textarea rows="3" oninput="wizardUpdateDraftField('concept', this.value)" placeholder="Quem era antes do Declínio? Qual sua motivação para continuar vivo?" class="dossier-input w-full px-3 py-2 text-xs rounded-sm">${escapeHTML(d.concept)}</textarea>
          </div>
          <div class="p-3 rounded-sm border ${d.paranormalMode ? 'border-purple-700 bg-purple-900/15 dark:bg-purple-950/35' : 'border-current/25'} flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div class="font-mono text-xs font-black uppercase ${d.paranormalMode ? 'text-purple-700 dark:text-purple-400' : ''}">🕯 Suplemento Paranormal — ${d.paranormalMode ? 'ATIVADO' : 'Desativado'}</div>
              <p class="text-[11px] opacity-80 mt-0.5">Ative para liberar os Tipos (Sensitivo e Tocado), 4 Arquétipos paranormais, perícia Ocultismo, Rituais e Poderes Paranormais.</p>
            </div>
            <button type="button" onclick="wizardToggleParanormal()" class="${d.paranormalMode ? 'btn-accent-fear' : 'btn-tactical'} px-3 py-1.5 text-[11px] rounded-sm shrink-0">
              ${d.paranormalMode ? '✓ Paranormal Ativo' : 'Ativar Paranormal'}
            </button>
          </div>
        </div>
      </div>
    `;
  } else if (step === 2) {
    const visibleTipos = Object.values(TIPOS).filter(t => d.paranormalMode || !t.paranormal);
    body.innerHTML = `
      <div class="space-y-3">
        <div>
          <h4 class="font-mono text-sm font-black uppercase">Fase 2 — Escolhendo o Tipo</h4>
          <p class="text-xs opacity-80 mt-0.5">Define a característica marcante do personagem, aumento de passo em 1 Atributo, PV/PC iniciais, perícias iniciais e sua habilidade de Tipo.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          ${visibleTipos.map(t => {
            const attrLabel = t.id === 'tocado' ? 'CORPO ou ALMA' : t.attrBonus.toUpperCase();
            const fixedTxt = t.fixedSkills && t.fixedSkills.ocultismo ? 'Ocultismo (d6), ' : '';
            return `
            <div onclick="wizardSelectTipo('${t.id}')" class="wizard-choice-card p-3.5 rounded-sm ${d.tipo === t.id ? 'selected' : ''}">
              <div class="flex items-center justify-between mb-1.5">
                <h5 class="font-mono text-base font-black uppercase">${t.name}${t.paranormal ? ' 🕯' : ''}</h5>
                <span class="font-mono text-[10px] font-black px-1.5 py-0.5 border border-current">+1 ${attrLabel}</span>
              </div>
              <div class="font-mono text-[11px] space-y-1 mb-2 pb-2 border-b border-current/25">
                <div><b>PV:</b> CORPO + ${t.pvBase} (+${t.pvStep} Nv 4/8/12)</div>
                <div><b>PC:</b> ALMA + ${t.pcBase} (+${t.pcStep} Nv 4/8/12)</div>
                <div><b>Perícias:</b> ${fixedTxt}${formatSkillGrantText(t.skillGrants)}</div>
              </div>
              <p class="text-[11px] leading-snug"><b>${t.abilityName}:</b> ${t.abilityDesc}</p>
            </div>
          `;
          }).join('')}
        </div>
        ${d.tipo === 'tocado' ? `
          <div class="dossier-box p-3 rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-purple-700/60">
            <span class="font-mono text-xs font-black uppercase text-purple-700 dark:text-purple-400">Tocado — Escolha o Atributo do +1 passo:</span>
            <div class="flex gap-2">
              <button type="button" onclick="wizardSetTocadoAttr('corpo')" class="${d.tocadoAttrChoice === 'corpo' ? 'btn-tactical-solid' : 'btn-tactical'} px-3 py-1 text-[11px] rounded-sm">+1 CORPO</button>
              <button type="button" onclick="wizardSetTocadoAttr('alma')" class="${(d.tocadoAttrChoice || 'alma') === 'alma' ? 'btn-tactical-solid' : 'btn-tactical'} px-3 py-1 text-[11px] rounded-sm">+1 ALMA</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  } else if (step === 3) {
    body.innerHTML = `
      <div class="space-y-3">
        <div>
          <h4 class="font-mono text-sm font-black uppercase">Fase 3 — Escolhendo o Estilo</h4>
          <p class="text-xs opacity-80 mt-0.5">Define como seu sobrevivente age sob tensão, sua ordem natural na Iniciativa e habilidades de Nível 1 e Nível 6.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          ${Object.values(ESTILOS).map(e => `
            <div onclick="wizardSelectEstilo('${e.id}')" class="wizard-choice-card p-3.5 rounded-sm ${d.estilo === e.id ? 'selected' : ''}">
              <h5 class="font-mono text-base font-black uppercase mb-1">${e.name}</h5>
              <p class="font-mono text-[10px] opacity-80 mb-2 pb-2 border-b border-current/25">${e.initiative}</p>
              <div class="text-[11px] space-y-1.5">
                <p><b>Nv 1 — ${e.lv1.name} (${e.lv1.cost}):</b> ${e.lv1.desc}</p>
                <p class="opacity-80"><b>Nv 6 — ${e.lv6.name} (${e.lv6.cost}):</b> ${e.lv6.desc}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (step === 4) {
    const q = (wizardState.archSearch || '').trim().toLowerCase();
    const availableArchs = Object.values(ARQUETIPOS).filter(a => d.paranormalMode || !a.paranormal);
    const list = availableArchs
      .sort((a, b) => a.name.localeCompare(b.name))
      .filter(a => !q || a.name.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q));
    const selectedArch = ARQUETIPOS[d.arquetipo];

    body.innerHTML = `
      <div class="space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 class="font-mono text-sm font-black uppercase">Fase 4 — Arquétipo &amp; Habilidade Inicial (${availableArchs.length} opções)</h4>
            <p class="text-xs opacity-80">Escolha quem você era antes do colapso (concede 2 perícias: d8 e d6) e selecione 1 das 5 habilidades.</p>
          </div>
          <input type="text" id="wizard-arch-search" value="${escapeHTML(wizardState.archSearch)}" oninput="wizardFilterArch(this.value)" placeholder="Filtrar arquétipo..." class="dossier-input px-2.5 py-1.5 text-xs rounded-sm sm:w-52" />
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-1">
          ${list.map(a => {
            const skText = Object.entries(a.skills).map(([k, die]) => `${SKILLS_DATA.find(s => s.id === k)?.name || k} (${die})`).join(', ');
            return `
              <div onclick="wizardSelectArquetipo('${a.id}')" class="wizard-choice-card p-2 rounded-sm ${d.arquetipo === a.id ? 'selected' : ''}">
                <div class="font-mono text-xs font-black uppercase truncate">${a.name}</div>
                <div class="text-[10px] opacity-75 leading-tight mt-0.5">${skText}</div>
              </div>
            `;
          }).join('')}
        </div>

        ${selectedArch ? `
          <div class="dossier-box p-3 rounded-sm space-y-2">
            <div class="flex items-center justify-between">
              <h5 class="font-mono text-xs font-black uppercase">Habilidades de ${selectedArch.name} — Escolha 1 para o Nível 1:</h5>
              <span class="font-mono text-[10px] font-bold ${d.archAbilities.lv1 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}">${d.archAbilities.lv1 ? '✓ Selecionada' : 'Pendente'}</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${selectedArch.abilities.map(ab => `
                <div onclick="wizardSelectArchAbility('${ab.id}')" class="wizard-choice-card p-2.5 rounded-sm ${d.archAbilities.lv1 === ab.id ? 'selected' : ''}">
                  <div class="flex items-center justify-between gap-1">
                    <span class="font-mono text-xs font-black uppercase">${ab.name}</span>
                    <span class="font-mono text-[10px] opacity-75">${ab.cost || ''}</span>
                  </div>
                  <p class="text-[11px] opacity-85 mt-1 leading-snug">${ab.desc}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : `<p class="text-xs italic opacity-70 text-center py-2">Selecione um Arquétipo acima para escolher sua Habilidade inicial.</p>`}
      </div>
    `;
  } else if (step === 5) {
    const stats = getDerivedStats(d);
    const tipoObj = TIPOS[d.tipo];
    const archObj = ARQUETIPOS[d.arquetipo];
    const d6Key = ['corpo', 'intelecto', 'alma'].find(k => d.baseAttributes[k] === 'd6') || 'intelecto';

    const grants = tipoObj ? tipoObj.skillGrants : { d6: 0, d8: 0, d10: 0 };
    const tiers = ['d10', 'd8', 'd6'].filter(t => grants[t] > 0);
    const budgetSummary = tipoObj
      ? tiers.map(t => `${t}: <b>${d.tipoSkillChoices[t].length}/${grants[t]}</b>`).join(' | ')
      : 'Selecione um Tipo na Fase 2 para distribuir perícias.';

    body.innerHTML = `
      <div class="space-y-4">
        <div class="dossier-box p-3 rounded-sm">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <div>
              <h4 class="font-mono text-xs font-black uppercase">5A. Distribuição de Atributos (d8, d8, d6)</h4>
              <p class="text-[11px] opacity-80">Escolha qual atributo começa em <b>d6</b> (os outros dois recebem <b>d8</b>). O bônus do Tipo já é somado automaticamente!</p>
            </div>
            <div class="font-mono text-xs font-black px-2.5 py-1 border border-current rounded-sm">
              PV Máx: ${stats.pvMax} | PC Máx: ${stats.pcMax}
            </div>
          </div>
          <div class="grid grid-cols-3 gap-2">
            ${['corpo', 'intelecto', 'alma'].map(k => `
              <button onclick="wizardSetD6Attr('${k}')" class="wizard-choice-card p-2.5 rounded-sm text-center ${d6Key === k ? 'selected' : ''}">
                <span class="block font-mono text-[10px] font-bold uppercase opacity-75">${k}</span>
                <span class="block font-mono text-xl font-black">${stats.attrs[k]}</span>
                <span class="block font-mono text-[9px] opacity-75">Base: ${d.baseAttributes[k]}${tipoObj && ((tipoObj.id === 'tocado' ? (d.tocadoAttrChoice || 'alma') : tipoObj.attrBonus) === k) ? ' (+1 Tipo)' : ''}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="dossier-box p-3 rounded-sm">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <div>
              <h4 class="font-mono text-xs font-black uppercase">5B. Perícias Iniciais do Tipo</h4>
              <p class="text-[11px] opacity-80">Restantes: ${budgetSummary}</p>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5 max-h-60 overflow-y-auto p-1">
            ${SKILLS_DATA.filter(sk => d.paranormalMode || !sk.paranormal).map(sk => {
              const archDie = archObj && archObj.skills[sk.id];
              const fixedDie = tipoObj && tipoObj.fixedSkills && tipoObj.fixedSkills[sk.id];
              const lockedDie = archDie || fixedDie;
              return `
                <div class="dossier-card px-2 py-1.5 rounded-sm flex items-center justify-between gap-1">
                  <div class="min-w-0">
                    <span class="text-[11px] font-bold truncate block">${sk.name}</span>
                    ${archDie ? `<span class="font-mono text-[9px] font-black text-emerald-700 dark:text-emerald-400">ARQ: ${archDie}</span>` : fixedDie ? `<span class="font-mono text-[9px] font-black text-purple-700 dark:text-purple-400">TIPO: ${fixedDie}</span>` : ''}
                  </div>
                  <div class="flex gap-1 shrink-0">
                    ${lockedDie ? `<span class="font-mono text-[10px] font-black px-1.5 border border-current">${lockedDie}</span>` : tiers.map(t => {
                      const active = d.tipoSkillChoices[t].includes(sk.id);
                      return `<button onclick="wizardToggleSkill('${sk.id}', '${t}')" class="px-1.5 h-5 font-mono text-[9px] border border-current rounded-sm ${active ? 'bg-black text-white dark:bg-white dark:text-black font-black' : 'opacity-45 hover:opacity-100'}">${t}</button>`;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }
}

function finishCreationWizard() {
  const d = hydrateSurvivor(wizardState.draft);
  const stats = getDerivedStats(d);
  if (wizardState.isNew) {
    d.pvCurrent = stats.pvMax;
    d.pcCurrent = stats.pcMax;
    library.unshift(d);
    activeCharId = d.id;
    state = d;
    saveLibrary();
    if (currentUser && cloudAPI) cloudAPI.saveSurvivorImmediate(currentUser.uid, d);
    closeCreationWizard();
    currentView = 'sheet';
    switchPage(1);
    renderView();
    showToast(`Sobrevivente "${d.name || 'Sem Nome'}" criado com sucesso!`);
  } else {
    state = d;
    state.pvCurrent = Math.min(state.pvCurrent, stats.pvMax);
    state.pcCurrent = Math.min(state.pcCurrent, stats.pcMax);
    closeCreationWizard();
    saveAndRender();
    showToast('Ficha atualizada pelo Guia de Criação!');
  }
}

// =============================================================================
// 12. CATALOG & INVENTORY ACTIONS
// =============================================================================
function openCatalogModal() {
  const modal = document.getElementById('catalog-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  renderCatalogItems();
}

function closeCatalogModal() {
  const modal = document.getElementById('catalog-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function setCatalogCategory(cat) {
  currentCatalogCategory = cat;
  document.querySelectorAll('#catalog-cat-tabs button').forEach(btn => {
    btn.className = btn.dataset.cat === cat
      ? 'btn-tactical-solid px-2.5 py-1 text-[11px] rounded-sm'
      : 'btn-tactical px-2.5 py-1 text-[11px] rounded-sm';
  });
  renderCatalogItems();
}

function renderCatalogItems() {
  const grid = document.getElementById('catalog-items-grid');
  const query = (document.getElementById('catalog-search')?.value || '').trim().toLowerCase();
  const list = CATALOG_ITEMS.filter(item => {
    if (currentCatalogCategory !== 'all' && item.cat !== currentCatalogCategory) return false;
    if (query && !`${item.name} ${item.desc} ${(item.props || []).join(' ')}`.toLowerCase().includes(query)) return false;
    return true;
  });

  grid.innerHTML = list.map(item => `
    <div class="dossier-card p-3 rounded-sm flex flex-col justify-between gap-2">
      <div>
        <div class="flex items-center justify-between gap-2">
          <h4 class="font-mono text-xs font-black uppercase">${item.name}</h4>
          <span class="font-mono text-[10px] font-bold px-1.5 py-0.5 border border-current">${item.slots} slot${item.slots === 1 ? '' : 's'}</span>
        </div>
        <div class="flex flex-wrap gap-1 my-1">
          ${item.damage ? `<span class="font-mono text-[10px] px-1 bg-red-800 text-white font-bold">${item.damage}</span>` : ''}
          ${(item.props || []).map(p => `<span class="font-mono text-[9px] px-1 border border-current opacity-80">${p}</span>`).join('')}
        </div>
        <p class="text-[11px] opacity-80 leading-snug">${item.desc}</p>
      </div>
      <div class="flex gap-1.5 pt-1">
        <button onclick="addFromCatalog('${item.id}', 1)" class="btn-tactical-solid flex-1 py-1 text-[10px] rounded-sm">+ Adicionar</button>
        ${item.stackable ? `<button onclick="addFromCatalog('${item.id}', 10)" class="btn-tactical px-2.5 py-1 text-[10px] rounded-sm">+10</button>` : ''}
      </div>
    </div>
  `).join('');
}

function addFromCatalog(catalogId, qtyToAdd = 1) {
  const tpl = CATALOG_ITEMS.find(i => i.id === catalogId);
  if (!tpl) return;

  if (tpl.stackable) {
    const existing = state.inventory.find(i => i.catalogId === catalogId);
    if (existing) {
      existing.qty = (existing.qty || 1) + qtyToAdd;
      saveAndRender();
      showToast(`+${qtyToAdd} ${tpl.name} adicionado(s).`);
      return;
    }
  }

  const entry = {
    uid: 'item_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    catalogId: tpl.id,
    cat: tpl.cat,
    name: tpl.name,
    damage: tpl.damage || '',
    slots: tpl.slots || 0,
    qty: qtyToAdd,
    range: tpl.range || '',
    cap: tpl.cap || 0,
    currentAmmo: tpl.cap || 0,
    ammoType: tpl.ammoType || '',
    ammoKey: tpl.ammoKey || '',
    weightClass: tpl.weightClass || '',
    reliable: !!tpl.reliable,
    hasBurst: !!tpl.hasBurst,
    isChainsaw: !!tpl.isChainsaw,
    guardaBonus: tpl.guardaBonus || 0,
    ppPerm: tpl.ppPerm || 0,
    ppTempMax: tpl.ppTempMax || 0,
    ppTempCurrent: tpl.ppTempMax || 0,
    equipped: tpl.cat === 'armor',
    maxUses: tpl.maxUses || 0,
    usesLeft: tpl.maxUses || 0,
    isMedkit: !!tpl.isMedkit,
    isAdrenaline: !!tpl.isAdrenaline,
    isConsumable: !!tpl.isConsumable,
    isFood: !!tpl.isFood,
    isWater: !!tpl.isWater,
    isHolster: !!tpl.isHolster,
    isSling: !!tpl.isSling,
    hasToggle: !!tpl.hasToggle,
    toggleOn: false,
    toggleLabels: tpl.toggleLabels || [],
    stackable: !!tpl.stackable,
    stackSize: tpl.stackSize || 10,
    props: tpl.props || [],
    desc: tpl.desc || ''
  };

  state.inventory.push(entry);
  saveAndRender();
  showToast(`${tpl.name} adicionado ao inventário!`);
}

function openCustomItemModal() {
  const modal = document.getElementById('custom-item-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeCustomItemModal() {
  const modal = document.getElementById('custom-item-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function addCustomItem() {
  const name = document.getElementById('custom-name').value.trim();
  if (!name) {
    showToast('Informe o nome do item.');
    return;
  }
  state.inventory.push({
    uid: 'cust_' + Date.now(),
    catalogId: 'custom',
    cat: 'supplies',
    name,
    slots: Math.max(0, parseInt(document.getElementById('custom-slots').value, 10) || 0),
    qty: Math.max(1, parseInt(document.getElementById('custom-qty').value, 10) || 1),
    stackable: document.getElementById('custom-stackable').checked,
    stackSize: 10,
    desc: document.getElementById('custom-notes').value.trim()
  });
  document.getElementById('custom-name').value = '';
  document.getElementById('custom-notes').value = '';
  closeCustomItemModal();
  saveAndRender();
  showToast(`${name} adicionado!`);
}

function changeItemQty(idx, delta) {
  const item = state.inventory[idx];
  if (!item) return;
  item.qty = (item.qty || 1) + delta;
  if (item.qty <= 0) state.inventory.splice(idx, 1);
  saveAndRender();
}

function removeItem(idx) {
  state.inventory.splice(idx, 1);
  saveAndRender();
}

function fireWeapon(idx, shots) {
  const item = state.inventory[idx];
  if (!item) return;
  if ((item.currentAmmo ?? item.cap) < shots) {
    showToast(`Munição insuficiente em ${item.name}!`);
    return;
  }
  item.currentAmmo = (item.currentAmmo ?? item.cap) - shots;
  saveAndRender();
  showToast(`${item.name}: ${shots} disparo(s) efetuado(s).`);
}

function reloadWeapon(idx) {
  const item = state.inventory[idx];
  if (!item || !item.cap) return;
  const needed = item.cap - (item.currentAmmo ?? 0);
  if (needed <= 0) {
    showToast(`${item.name} já está carregada.`);
    return;
  }
  const ammoItem = state.inventory.find(i => i.ammoKey === item.ammoType && (i.qty || 0) > 0);
  if (!ammoItem) {
    showToast('Sem munição compatível no inventário!');
    return;
  }
  const loaded = Math.min(needed, ammoItem.qty);
  item.currentAmmo = (item.currentAmmo ?? 0) + loaded;
  ammoItem.qty -= loaded;
  if (ammoItem.qty <= 0) {
    state.inventory = state.inventory.filter(i => i !== ammoItem);
  }
  saveAndRender();
  showToast(`${item.name} recarregada (+${loaded}).`);
}

function toggleBroken(idx) {
  const item = state.inventory[idx];
  if (!item) return;
  item.broken = !item.broken;
  saveAndRender();
}

function useChainsawFuel(idx) {
  const fuel = state.inventory.find(i => i.ammoKey === 'combustivel' && (i.qty || 0) > 0);
  if (!fuel) {
    showToast('Sem combustível no inventário!');
    return;
  }
  fuel.qty -= 1;
  if (fuel.qty <= 0) state.inventory = state.inventory.filter(i => i !== fuel);
  saveAndRender();
  showToast('Serra Elétrica: 1 unidade de combustível consumida.');
}

function toggleEquipArmor(idx) {
  const item = state.inventory[idx];
  if (!item) return;
  item.equipped = !item.equipped;
  saveAndRender();
}

function adjustVestPP(idx, delta) {
  const item = state.inventory[idx];
  if (!item) return;
  item.ppTempCurrent = Math.max(0, Math.min(item.ppTempMax, (item.ppTempCurrent ?? item.ppTempMax) + delta));
  saveAndRender();
}

function useMedkit(idx) {
  const item = state.inventory[idx];
  if (!item) return;
  const heal = rollDie(4) + (hasArchAbility('primeiros_socorros_aprimorados') ? 2 : 0);
  item.usesLeft = Math.max(0, (item.usesLeft ?? item.maxUses) - 1);
  if (item.usesLeft <= 0) state.inventory.splice(idx, 1);
  saveAndRender();
  showToast(`✚ Kit de Primeiros Socorros usado: curou ${heal} PV (Medicina DT 7).`);
}

function useAdrenaline(idx) {
  if (state.pvCurrent <= 0) {
    showToast('Injeção de Adrenalina não funciona em alvos com 0 PV!');
    return;
  }
  const stats = getDerivedStats();
  state.pvCurrent = Math.min(stats.pvMax, state.pvCurrent + 4);
  state.conditions = state.conditions.filter(c => !['exausto', 'inconsciente', 'paralisado'].includes(c));
  changeItemQty(idx, -1);
  showToast('⚡ Adrenalina aplicada: +4 PV e condições removidas!');
}

function consumeItemUnit(idx) {
  const item = state.inventory[idx];
  if (!item) return;
  if (item.isFood) state.conditions = state.conditions.filter(c => c !== 'fome');
  if (item.isWater) state.conditions = state.conditions.filter(c => c !== 'sede');
  changeItemQty(idx, -1);
  showToast(`${item.name} consumido.`);
}

function toggleItemSwitch(idx) {
  const item = state.inventory[idx];
  if (!item) return;
  item.toggleOn = !item.toggleOn;
  saveAndRender();
}

function toggleHolster(idx) {
  const item = state.inventory[idx];
  if (!item) return;
  const was = !!item.inHolster;
  state.inventory.forEach(i => { i.inHolster = false; });
  item.inHolster = !was;
  saveAndRender();
}

function toggleSling(idx) {
  const item = state.inventory[idx];
  if (!item) return;
  const was = !!item.inSling;
  state.inventory.forEach(i => { i.inSling = false; });
  item.inSling = !was;
  saveAndRender();
}

// =============================================================================
// 13. CLOUD UI HELPERS, RULES MODAL & TOASTS
// =============================================================================
function updateCloudAuthUI(user) {
  const nameEl = document.getElementById('cloud-user-name');
  const subEl = document.getElementById('cloud-user-sub');
  const badgeEl = document.getElementById('cloud-sync-badge');
  const avatarEl = document.getElementById('cloud-user-avatar');
  const btnLogin = document.getElementById('btn-google-login');
  const btnLogout = document.getElementById('btn-google-logout');
  const btnSync = document.getElementById('btn-cloud-sync');

  if (user) {
    nameEl.textContent = user.displayName || user.email || 'Sobrevivente Conectado';
    subEl.textContent = `${user.email || ''} • Sincronização em tempo real ativa`;
    badgeEl.textContent = cloudSyncStatusText || '☁ Nuvem';
    if (user.photoURL) {
      avatarEl.innerHTML = `<img src="${user.photoURL}" alt="Avatar" class="w-full h-full object-cover" />`;
    } else {
      avatarEl.textContent = (user.displayName || 'G')[0].toUpperCase();
    }
    btnLogin.classList.add('hidden');
    btnLogout.classList.remove('hidden');
    btnSync.classList.remove('hidden');
  } else {
    nameEl.textContent = 'Modo Local (Offline)';
    subEl.textContent = 'Entre com sua conta Google para sincronizar seus sobreviventes em tempo real.';
    badgeEl.textContent = 'Local';
    avatarEl.textContent = '☁';
    btnLogin.classList.remove('hidden');
    btnLogout.classList.add('hidden');
    btnSync.classList.add('hidden');
  }
}

function loginWithGoogle() {
  if (cloudAPI) cloudAPI.login();
}

function logoutGoogle() {
  if (cloudAPI) cloudAPI.logout();
}

async function manualCloudRefresh() {
  if (currentUser && cloudAPI) {
    library = await cloudAPI.pullAll(currentUser.uid, library, deletedIds, true);
    library = library.map(hydrateSurvivor);
    saveLibrary();
    refreshCurrentView();
  }
}

function saveAndRender() {
  syncActiveCharacterToLibrary();
  renderSheet();
}

function openRulesModal() {
  const modal = document.getElementById('rules-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeRulesModal() {
  const modal = document.getElementById('rules-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function showToast(msg) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'sheet-container px-3.5 py-2 font-mono text-xs font-bold rounded-sm pointer-events-auto max-w-xs';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return String(str || '').replace(/'/g, "\\'");
}


// =============================================================================
// 15. BETA 1.0: CAMPANHA, ASSENTAMENTO, CENA DO MESTRE, VEÍCULO & AMEAÇAS
// =============================================================================
function adjustItemUses(idx, delta) {
  const item = state?.inventory?.[idx];
  if (!item || !item.maxUses) return;
  const cur = item.usesLeft ?? item.maxUses;
  item.usesLeft = Math.max(0, Math.min(item.maxUses, cur + delta));
  saveAndRender();
}

function renderOptionalTrackers() {
  const bar = document.getElementById('optional-trackers-bar');
  if (!bar || !state) return;
  const rules = activeCampaign?.optionalRules || {};
  const showInf = !!rules.infeccao;
  const showInj = !!rules.ferimentos_graves;
  if (!showInf && !showInj) {
    bar.classList.add('hidden');
    return;
  }
  bar.classList.remove('hidden');
  const infStage = INFECTION_STAGES.find(s => s.stage === (state.infectionStage || 0)) || INFECTION_STAGES[0];
  const injuries = state.seriousInjuries || [];

  bar.innerHTML = `
    <div class="flex items-center justify-between border-b border-current pb-1.5 mb-2">
      <h3 class="font-mono text-xs font-black uppercase text-red-700 dark:text-red-400">⚙ REGRAS OPCIONAIS ATIVAS NA MESA</h3>
      <span class="font-mono text-[10px] opacity-75">Campanha: ${escapeHTML(activeCampaign?.name || '')}</span>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
      ${showInf ? `
        <div class="dossier-card p-2.5 rounded-sm">
          <div class="flex items-center justify-between mb-1.5">
            <span class="font-mono text-[11px] font-black uppercase">☣ Relógio de Infecção</span>
            <span class="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-red-800 text-white rounded-sm">${escapeHTML(infStage.name)}</span>
          </div>
          <div class="flex gap-1 mb-1.5 flex-wrap no-print">
            ${INFECTION_STAGES.map(st => `
              <button onclick="setInfectionStage(${st.stage})" class="${(state.infectionStage || 0) === st.stage ? 'btn-danger' : 'btn-tactical'} px-2 py-0.5 text-[10px] rounded-sm">${st.stage}</button>
            `).join('')}
          </div>
          <p class="text-[11px] opacity-85">${escapeHTML(infStage.desc)}</p>
        </div>
      ` : ''}
      ${showInj ? `
        <div class="dossier-card p-2.5 rounded-sm">
          <div class="flex items-center justify-between mb-1.5">
            <span class="font-mono text-[11px] font-black uppercase">🩹 Ferimentos Graves (${injuries.length})</span>
            <button onclick="rollSeriousInjury()" class="btn-danger px-2 py-0.5 text-[10px] rounded-sm no-print">🎲 Rolar 1d6</button>
          </div>
          ${injuries.length ? injuries.map((inj, idx) => `
            <div class="flex items-start justify-between gap-2 text-[11px] border-t border-current/20 pt-1 mt-1">
              <div><b>${escapeHTML(inj.title)}:</b> <span class="opacity-80">${escapeHTML(inj.desc)}</span></div>
              <button onclick="removeSeriousInjury(${idx})" class="text-red-600 font-mono font-black px-1 no-print" title="Curado em Descanso Seguro">✕</button>
            </div>
          `).join('') : '<p class="text-[11px] opacity-70">Nenhum ferimento grave ativo.</p>'}
        </div>
      ` : ''}
    </div>
  `;
}

function setInfectionStage(stage) {
  if (!state) return;
  state.infectionStage = Math.max(0, Math.min(4, stage));
  saveAndRender();
}

function rollSeriousInjury() {
  if (!state) return;
  const r = rollDie(6);
  const entry = SERIOUS_INJURIES_TABLE.find(e => e.roll === r) || SERIOUS_INJURIES_TABLE[0];
  state.seriousInjuries = state.seriousInjuries || [];
  state.seriousInjuries.push({ id: 'inj_' + Date.now(), title: entry.title, desc: entry.desc });
  saveAndRender();
  showToast(`🩹 Ferimento Grave (${r}): ${entry.title}`);
}

function removeSeriousInjury(idx) {
  if (!state || !state.seriousInjuries) return;
  state.seriousInjuries.splice(idx, 1);
  saveAndRender();
}

function loadSavedCampaignsLocal() {
  try {
    const raw = localStorage.getItem(CAMPAIGNS_KEY);
    savedCampaignMeta = raw ? JSON.parse(raw) : [];
    const activeCode = localStorage.getItem(ACTIVE_CAMPAIGN_KEY);
    if (activeCode) {
      const cRaw = localStorage.getItem(`declinio_rpg_campaign_data_${activeCode}`);
      if (cRaw) activeCampaign = hydrateCampaign(JSON.parse(cRaw));
    }
  } catch (e) {
    console.warn('Erro ao carregar campanhas locais:', e);
  }
}

function saveCampaignMetaLocal() {
  localStorage.setItem(CAMPAIGNS_KEY, JSON.stringify(savedCampaignMeta));
  if (activeCampaign?.code) {
    localStorage.setItem(ACTIVE_CAMPAIGN_KEY, activeCampaign.code);
    localStorage.setItem(`declinio_rpg_campaign_data_${activeCampaign.code}`, JSON.stringify(activeCampaign));
  } else {
    localStorage.removeItem(ACTIVE_CAMPAIGN_KEY);
  }
}

function hydrateCampaign(raw) {
  const base = createBlankCampaign(raw?.name || 'Campanha', raw?.gmName || 'Mestre', raw?.gmUid || 'local_gm', raw?.code);
  const merged = { ...base, ...raw };
  merged.optionalRules = { ...base.optionalRules, ...(raw?.optionalRules || {}) };
  merged.settlement = { ...base.settlement, ...(raw?.settlement || {}) };
  merged.settlement.improvements = Array.isArray(raw?.settlement?.improvements) ? raw.settlement.improvements : [];
  merged.settlement.npcs = Array.isArray(raw?.settlement?.npcs) ? raw.settlement.npcs : [];
  merged.settlement.eventsLog = Array.isArray(raw?.settlement?.eventsLog) ? raw.settlement.eventsLog : [];
  merged.vehicle = { ...base.vehicle, ...(raw?.vehicle || {}) };
  merged.roster = Array.isArray(raw?.roster) ? raw.roster : [];
  merged.scene = { ...base.scene, ...(raw?.scene || {}) };
  merged.threats = Array.isArray(raw?.threats) ? raw.threats : [];
  merged.lootLog = Array.isArray(raw?.lootLog) ? raw.lootLog : [];
  return merged;
}

function generateCampaignCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'DEC-';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function createBlankCampaign(name, gmName, gmUid, forcedCode = null) {
  return {
    code: forcedCode || generateCampaignCode(),
    name: name || 'Campanha Declínio',
    gmUid: gmUid || 'local_gm',
    gmName: gmName || 'Mestre',
    createdAt: Date.now(),
    updatedTimestamp: Date.now(),
    optionalRules: {
      convencional: false,
      infeccao: false,
      ferimentos_graves: false,
      dado_recurso: false,
      zonas: false,
      sobrecarga_prog: false,
      sobrevivencia_pura: false
    },
    settlement: {
      name: 'Novo Abrigo',
      size: 'improvisado',
      location: 'rural',
      pop: 6,
      supplies: 10,
      materials: 8,
      securityBonus: 0,
      moral: 5,
      cycle: 1,
      devPlanActive: false,
      improvements: [],
      npcs: [],
      eventsLog: []
    },
    vehicle: {
      model: 'carro',
      name: 'Veículo do Grupo',
      pvCurrent: 25,
      fuel: 4,
      cargoNotes: ''
    },
    roster: [],
    scene: {
      activeType: null,
      title: '',
      openedAt: 0,
      lockpick: null,
      hacking: null,
      stealth: null
    },
    threats: [],
    lootLog: []
  };
}

function isCampaignGM(camp = activeCampaign) {
  if (!camp) return false;
  if (currentUser) {
    if (camp.gmUid === currentUser.uid) return true;
    if (camp.gmUid === 'local_gm') return !localGmOverride;
    return false;
  }
  return !localGmOverride;
}

function toggleLocalGmPreview() {
  localGmOverride = !localGmOverride;
  renderCampaignPage();
  showToast(localGmOverride ? '👁 Visualizando como Jogador' : '👑 Visualizando como Mestre');
}

function saveActiveCampaign(immediate = false, rerender = true) {
  if (!activeCampaign) return;
  activeCampaign.updatedTimestamp = Date.now();
  const idx = savedCampaignMeta.findIndex(m => m.code === activeCampaign.code);
  const meta = {
    code: activeCampaign.code,
    name: activeCampaign.name,
    role: isCampaignGM(activeCampaign) ? 'gm' : 'player',
    joinedAt: idx >= 0 ? savedCampaignMeta[idx].joinedAt : Date.now()
  };
  if (idx >= 0) savedCampaignMeta[idx] = meta;
  else savedCampaignMeta.unshift(meta);
  saveCampaignMetaLocal();
  if (currentUser && cloudAPI) {
    if (immediate) cloudAPI.saveCampaignImmediate(activeCampaign);
    else cloudAPI.saveCampaign(activeCampaign);
  }
  if (rerender) {
    renderCampaignPage();
    if (state) renderOptionalTrackers();
  }
}

async function syncUserCampaignsFromCloud(uid) {
  if (!cloudAPI || !uid) return;
  try {
    const cloudList = await cloudAPI.listUserCampaigns(uid);
    const map = new Map(savedCampaignMeta.map(m => [m.code, m]));
    cloudList.forEach(c => map.set(c.code, c));
    savedCampaignMeta = Array.from(map.values()).sort((a, b) => (b.joinedAt || 0) - (a.joinedAt || 0));
    saveCampaignMetaLocal();
  } catch (e) {
    console.warn('Sync user campaigns:', e);
  }
}

function subscribeToActiveCampaign(code) {
  if (!cloudAPI || !code) return;
  cloudAPI.subscribeCampaign(
    code,
    (cloudData, hasPendingWrites) => {
      if (hasPendingWrites || !cloudData) return;
      if (!activeCampaign || activeCampaign.code !== cloudData.code || (cloudData.updatedTimestamp || 0) >= (activeCampaign.updatedTimestamp || 0)) {
        activeCampaign = hydrateCampaign(cloudData);
        saveCampaignMetaLocal();
        const activeEl = document.activeElement;
        const isTypingInCamp = activeEl && activeEl.closest('#campaign-root') && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
        if (currentView === 'sheet' && currentPage === 4 && !isTypingInCamp) renderCampaignPage();
        if (state) renderOptionalTrackers();
      }
    },
    (err) => console.warn('Campaign listener:', err)
  );
}

function openCampaignQuickAccess() {
  if (!state) {
    if (library.length === 0) {
      const char = createBlankSurvivor('Sobrevivente');
      library.unshift(char);
      saveLibrary();
    }
    activeCharId = library[0].id;
    state = library[0];
  }
  currentView = 'sheet';
  renderView();
  renderSheet();
  switchPage(4);
}

async function createNewCampaign() {
  const nameInput = document.getElementById('camp-create-name');
  const gmInput = document.getElementById('camp-create-gm');
  const name = nameInput?.value.trim() || 'Nova Campanha';
  const gmName = gmInput?.value.trim() || currentUser?.displayName || 'Mestre';
  const gmUid = currentUser?.uid || 'local_gm';

  const camp = createBlankCampaign(name, gmName, gmUid);
  activeCampaign = camp;
  localGmOverride = false;
  activeCampaignSubtab = 'scene';
  saveActiveCampaign(true);
  if (currentUser && cloudAPI) {
    await cloudAPI.registerUserCampaign(currentUser.uid, { code: camp.code, name: camp.name, role: 'gm' });
    subscribeToActiveCampaign(camp.code);
  }
  showToast(`⚑ Campanha "${camp.name}" criada! Código: ${camp.code}`);
}

async function joinCampaignByCode(forcedCode = null, autoOpen = false) {
  const input = document.getElementById('camp-join-code');
  const code = (forcedCode || input?.value || '').trim().toUpperCase();
  if (!code) {
    showToast('Informe o código da campanha (ex: DEC-4F9A).');
    return;
  }

  let found = null;
  if (cloudAPI) {
    try {
      found = await cloudAPI.getCampaignByCode(code);
    } catch (e) {
      showToast('Erro de rede/permissão ao buscar campanha na nuvem.');
    }
  }
  if (!found) {
    const localRaw = localStorage.getItem(`declinio_rpg_campaign_data_${code}`);
    if (localRaw) found = JSON.parse(localRaw);
  }

  if (!found) {
    showToast(`Campanha "${code}" não encontrada.`);
    return;
  }

  activeCampaign = hydrateCampaign(found);
  localGmOverride = false;
  activeCampaignSubtab = 'scene';
  saveActiveCampaign(false);
  if (currentUser && cloudAPI) {
    await cloudAPI.registerUserCampaign(currentUser.uid, {
      code: activeCampaign.code,
      name: activeCampaign.name,
      role: isCampaignGM(activeCampaign) ? 'gm' : 'player'
    });
    subscribeToActiveCampaign(activeCampaign.code);
  }
  showToast(`✓ Conectado à campanha "${activeCampaign.name}"!`);
  if (autoOpen) openCampaignQuickAccess();
}

function openSavedCampaign(code) {
  joinCampaignByCode(code, false);
}

function leaveActiveCampaign() {
  if (cloudAPI) cloudAPI.unsubscribeCampaign();
  activeCampaign = null;
  localStorage.removeItem(ACTIVE_CAMPAIGN_KEY);
  renderCampaignPage();
  if (state) renderOptionalTrackers();
  showToast('Você saiu da visualização da campanha.');
}

async function removeSavedCampaignMeta(code) {
  savedCampaignMeta = savedCampaignMeta.filter(m => m.code !== code);
  if (activeCampaign?.code === code) leaveActiveCampaign();
  else saveCampaignMetaLocal();
  if (currentUser && cloudAPI) await cloudAPI.unregisterUserCampaign(currentUser.uid, code);
  renderCampaignPage();
}

function copyCampaignInvite(withUrl = false) {
  if (!activeCampaign) return;
  const text = withUrl
    ? `${window.location.origin}${window.location.pathname}?join=${activeCampaign.code}`
    : activeCampaign.code;
  navigator.clipboard?.writeText(text).then(() => {
    showToast(withUrl ? '🔗 Link de convite copiado!' : `📋 Código ${activeCampaign.code} copiado!`);
  }).catch(() => {
    showToast(`Código: ${text}`);
  });
}

function setCampaignSubtab(tab) {
  activeCampaignSubtab = tab;
  renderCampaignPage();
}

function linkSurvivorToCampaign(targetId = null) {
  if (!activeCampaign) return;
  const selectEl = document.getElementById('camp-link-survivor-select');
  const chosenId = targetId || selectEl?.value || state?.id;
  const charObj = library.find(c => c.id === chosenId) || state;
  if (!charObj) {
    showToast('Nenhuma ficha selecionada.');
    return;
  }

  const stats = getDerivedStats(charObj);
  const tipoName = TIPOS[charObj.tipo]?.name || 'Sem Tipo';
  const archName = ARQUETIPOS[charObj.arquetipo]?.name || 'Sem Arquétipo';
  const entry = {
    survivorId: charObj.id,
    ownerUid: currentUser?.uid || 'local',
    ownerName: currentUser?.displayName || 'Local',
    name: charObj.name || 'Sobrevivente Sem Nome',
    summary: `Nv.${charObj.level} • ${tipoName} • ${archName}`,
    pvCurrent: charObj.pvCurrent,
    pvMax: stats.pvMax,
    pcCurrent: charObj.pcCurrent,
    pcMax: stats.pcMax,
    guarda: stats.guarda,
    stress: charObj.stress,
    conditions: [...(charObj.conditions || [])],
    stealthCoords: [...(charObj.stealthCoords || [])],
    updatedAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  };

  const idx = activeCampaign.roster.findIndex(r => r.survivorId === charObj.id);
  if (idx >= 0) activeCampaign.roster[idx] = entry;
  else activeCampaign.roster.push(entry);

  saveActiveCampaign(true);
  showToast(`✓ Ficha "${entry.name}" vinculada/atualizada na campanha!`);
}
function linkCurrentSurvivorToCampaign() {
  linkSurvivorToCampaign(state?.id || null);
}

function removeRosterMember(survivorId) {
  if (!activeCampaign || !isCampaignGM()) return;
  activeCampaign.roster = activeCampaign.roster.filter(r => r.survivorId !== survivorId);
  saveActiveCampaign(true);
}

// --- CAMPAIGN SCENE TOOLS (GM CONTROLS + MASKED PLAYER VIEW) ---
function setGmLockPinDie(idx, val) {
  gmLockPins[idx] = parseInt(val, 10) || 6;
  renderCampaignPage();
}
function addGmLockPin() {
  if (gmLockPins.length < 6) {
    gmLockPins.push(gmLockPins[gmLockPins.length - 1] || 6);
    renderCampaignPage();
  }
}
function removeGmLockPin() {
  if (gmLockPins.length > 2) {
    gmLockPins.pop();
    renderCampaignPage();
  }
}
function setGmLockPreset(arr) {
  gmLockPins = [...arr];
  renderCampaignPage();
}
function addGmHackDie() {
  if (gmHackDice.length < 5) {
    gmHackDice.push(gmHackDice[gmHackDice.length - 1] || 6);
    renderCampaignPage();
  }
}
function removeGmHackDie() {
  if (gmHackDice.length > 0) {
    gmHackDice.pop();
    renderCampaignPage();
  }
}
function setGmHackDieAt(idx, val) {
  gmHackDice[idx] = parseInt(val, 10) || 6;
  renderCampaignPage();
}

function openCampaignLockpick() {
  if (!activeCampaign || !isCampaignGM()) return;
  const diceSizes = [...gmLockPins];

  const maxAttempts = Math.max(1, parseInt(document.getElementById('gm-lock-dur')?.value, 10) || 10);
  const title = document.getElementById('gm-lock-title')?.value.trim() || `Fechadura (${formatLockDiceLabel(diceSizes)})`;
  const customRaw = (document.getElementById('gm-lock-custom')?.value || '').trim();

  let secret = [];
  if (customRaw) {
    const parsedNums = customRaw.split(/[\s,\-]+/).map(n => parseInt(n, 10) || 1);
    secret = diceSizes.map((s, idx) => Math.max(1, Math.min(s, parsedNums[idx] ?? rollDie(s))));
  } else {
    secret = diceSizes.map(s => rollDie(s));
  }

  activeCampaign.scene = {
    activeType: 'lockpick',
    title,
    openedAt: Date.now(),
    lockpick: {
      count: diceSizes.length,
      sides: Math.max(...diceSizes),
      diceSizes,
      secret,
      maxAttempts,
      attemptsUsed: 0,
      lastGuess: Array(diceSizes.length).fill(1),
      log: [],
      won: false,
      jammed: false
    },
    hacking: null,
    stealth: null
  };
  saveActiveCampaign(true);
  showToast('🔓 Fechadura aberta para os jogadores na mesa!');
}

function submitCampaignLockGuess() {
  if (!activeCampaign?.scene?.lockpick) return;
  const lk = activeCampaign.scene.lockpick;
  if (lk.won || lk.jammed) return;
  const hasOuvido = state ? hasArchAbility('ouvido_absoluto') : false;
  const diceSizes = lk.diceSizes || Array(lk.secret.length).fill(lk.sides || 6);
  const guess = diceSizes.map((sides, i) => {
    const v = parseInt(document.getElementById(`camp-lock-guess-${i}`)?.value, 10) || 1;
    return Math.max(1, Math.min(sides, v));
  });
  lk.lastGuess = guess;
  lk.attemptsUsed++;

  let exactCount = 0;
  const pins = guess.map((g, i) => {
    const s = lk.secret[i];
    if (g === s) {
      exactCount++;
      return { val: g, label: 'Exato', cls: 'pin-exact' };
    }
    if (hasOuvido && lk.secret.includes(g)) {
      return { val: g, label: 'Pos. Errada', cls: 'pin-misplaced' };
    }
    return g > s ? { val: g, label: 'Alto', cls: 'pin-high' } : { val: g, label: 'Baixo', cls: 'pin-low' };
  });

  const actorName = state?.name || currentUser?.displayName || 'Jogador';
  lk.log.unshift({ num: lk.attemptsUsed, actor: actorName, pins });
  if (exactCount === lk.secret.length) lk.won = true;
  else if (lk.attemptsUsed >= lk.maxAttempts) lk.jammed = true;

  saveActiveCampaign(true);
}

function openCampaignHacking() {
  if (!activeCampaign || !isCampaignGM()) return;
  const mode = document.getElementById('gm-hack-mode')?.value || '3';
  const title = document.getElementById('gm-hack-title')?.value.trim() || (
    mode === 'defuse' ? 'Desarmar Explosivo' : mode === 'arm' ? 'Armar Explosivo' : `Terminal (Nível ${mode})`
  );
  const maxAttOverride = parseInt(document.getElementById('gm-hack-attempts')?.value, 10);
  const antiCountChoice = document.getElementById('gm-hack-anti-count')?.value || 'auto';
  const antiDieChoice = document.getElementById('gm-hack-anti-die')?.value || 'auto';
  const rollAntiEveryTry = !!document.getElementById('gm-hack-anti-per-try')?.checked;

  const totalKeys = mode === 'arm' ? 1 : (mode === 'defuse' ? 3 : HACKING_LEVELS[Number(mode)].keys);
  let keyData = generateHackKey(mode, 1);

  if (gmHackDice.length >= 2) {
    keyData.diceSizes = [...gmHackDice];
    keyData.secret = keyData.diceSizes.map(rollDie);
  }

  // Separate Antihacking configuration
  if (antiCountChoice !== 'auto') {
    const cnt = parseInt(antiCountChoice, 10) || 0;
    if (cnt === 0) {
      keyData.antiDie = 0;
      keyData.antiValues = [];
    } else {
      const sorted = [...keyData.diceSizes].sort((a, b) => b - a);
      const die = antiDieChoice !== 'auto' ? (parseInt(antiDieChoice, 10) || 8) : (sorted[1] || sorted[0]);
      keyData.antiDie = die;
      keyData.antiValues = Array.from({ length: cnt }, () => rollDie(die));
    }
  } else if (antiDieChoice !== 'auto' && keyData.antiValues.length > 0) {
    const die = parseInt(antiDieChoice, 10) || 8;
    keyData.antiDie = die;
    keyData.antiValues = keyData.antiValues.map(() => rollDie(die));
  }

  let maxAttempts = maxAttOverride > 0 ? maxAttOverride : 6;
  if (!maxAttOverride && state) {
    const techDie = getSkillDie('tecnologia');
    const explDie = getSkillDie('explosivos');
    const crimeDie = getSkillDie('crime');
    const hasMaoLeve = hasArchAbility('mao_leve');
    maxAttempts = (mode === 'defuse' || mode === 'arm')
      ? getExplosivesAttempts(hasMaoLeve && dieMax(crimeDie) > dieMax(explDie) ? crimeDie : explDie)
      : getHackingAttempts(techDie);
  }

  activeCampaign.scene = {
    activeType: 'hacking',
    title,
    openedAt: Date.now(),
    lockpick: null,
    hacking: {
      mode,
      totalKeys,
      currentKey: 1,
      maxAttempts,
      attemptsUsed: 0,
      antiCountChoice,
      antiDieChoice,
      rollAntiEveryTry,
      ...keyData,
      lastGuess: Array(keyData.diceSizes.length).fill(1),
      log: [],
      won: false,
      locked: false
    },
    stealth: null
  };
  saveActiveCampaign(true);
  showToast(`💻 Desafio "${title}" aberto na mesa!`);
}

function rollCampaignAntihackingSeparately() {
  if (!activeCampaign?.scene?.hacking || !isCampaignGM()) return;
  const hk = activeCampaign.scene.hacking;
  const count = (hk.antiValues && hk.antiValues.length) ? hk.antiValues.length : 1;
  const sorted = [...hk.diceSizes].sort((a, b) => b - a);
  const die = hk.antiDie || (hk.antiDieChoice && hk.antiDieChoice !== 'auto' ? parseInt(hk.antiDieChoice, 10) : (sorted[1] || sorted[0]));
  hk.antiDie = die;
  hk.antiValues = Array.from({ length: count }, () => rollDie(die));
  hk.log.unshift({
    num: hk.attemptsUsed,
    actor: 'Mestre',
    antiRerolled: true,
    count,
    die
  });
  saveActiveCampaign(true);
  showToast(`🛡 Antihacking rolado (${count}d${die}): [${hk.antiValues.join(', ')}]`);
}

function submitCampaignHackGuess() {
  if (!activeCampaign?.scene?.hacking) return;
  const hk = activeCampaign.scene.hacking;
  if (hk.won || hk.locked) return;

  const guess = hk.diceSizes.map((sides, i) => {
    const v = parseInt(document.getElementById(`camp-hack-guess-${i}`)?.value, 10) || 1;
    return Math.max(1, Math.min(sides, v));
  });
  hk.lastGuess = guess;
  hk.attemptsUsed++;
  const actorName = state?.name || currentUser?.displayName || 'Jogador';

  if (hk.rollAntiEveryTry && hk.antiValues?.length && hk.antiDie) {
    hk.antiValues = hk.antiValues.map(() => rollDie(hk.antiDie));
  }

  const hitAnti = guess.find(g => (hk.antiValues || []).includes(g));
  if (hitAnti !== undefined) {
    hk.log.unshift({ num: hk.attemptsUsed, actor: actorName, antiTriggered: true, hitVal: hitAnti });
    if (hk.attemptsUsed >= hk.maxAttempts) {
      hk.locked = true;
    } else {
      hk.secret = hk.diceSizes.map(rollDie);
      hk.antiValues = hk.antiValues.map(() => rollDie(hk.antiDie));
    }
    saveActiveCampaign(true);
    return;
  }

  let exactCount = 0;
  const pins = guess.map((g, i) => {
    const s = hk.secret[i];
    if (g === s) {
      exactCount++;
      return { val: g, label: 'Exato', cls: 'pin-exact' };
    }
    return g > s ? { val: g, label: 'Alto', cls: 'pin-high' } : { val: g, label: 'Baixo', cls: 'pin-low' };
  });

  hk.log.unshift({ num: hk.attemptsUsed, actor: actorName, pins });

  if (exactCount === hk.secret.length) {
    if (hk.currentKey >= hk.totalKeys) {
      hk.won = true;
    } else {
      hk.currentKey++;
      hk.attemptsUsed = 0;
      const nextKey = generateHackKey(hk.mode, hk.currentKey);
      Object.assign(hk, nextKey);
      hk.lastGuess = Array(nextKey.diceSizes.length).fill(1);
      hk.log = [];
      showToast(`Chave ${hk.currentKey - 1} quebrada! Avançando para Chave ${hk.currentKey}.`);
    }
  } else if (hk.attemptsUsed >= hk.maxAttempts) {
    hk.locked = true;
  }

  saveActiveCampaign(true);
}

function openCampaignStealth() {
  if (!activeCampaign || !isCampaignGM()) return;
  const diceStr = document.getElementById('gm-stealth-dice')?.value || '2d6';
  const title = document.getElementById('gm-stealth-title')?.value.trim() || 'Cena de Furtividade';
  activeCampaign.scene = {
    activeType: 'stealth',
    title,
    openedAt: Date.now(),
    lockpick: null,
    hacking: null,
    stealth: { guardDiceStr: diceStr, lastRoll: null, log: [] }
  };
  saveActiveCampaign(true);
  showToast('👁 Cena de Furtividade aberta na mesa!');
}

function rollCampaignStealthGuard() {
  if (!activeCampaign?.scene?.stealth || !isCampaignGM()) return;
  const st = activeCampaign.scene.stealth;
  const [cntStr, sidesStr] = (st.guardDiceStr || '2d6').split('d');
  const cnt = Math.max(1, parseInt(cntStr, 10) || 1);
  const sides = Math.max(4, parseInt(sidesStr, 10) || 6);
  const rolls = Array.from({ length: cnt }, () => rollDie(sides));

  const hits = [];
  (activeCampaign.roster || []).forEach(member => {
    const matched = (member.stealthCoords || []).filter(c => rolls.includes(c.val));
    if (matched.length > 0) {
      hits.push(`${member.name} perdeu coord. (${matched.map(m => m.val).join(', ')})`);
    }
  });

  st.lastRoll = rolls;
  st.log.unshift({
    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    rolls,
    hits
  });
  saveActiveCampaign(true);
}

function closeCampaignScene() {
  if (!activeCampaign || !isCampaignGM()) return;
  activeCampaign.scene = { activeType: null, title: '', openedAt: 0, lockpick: null, hacking: null, stealth: null };
  saveActiveCampaign(true);
  showToast('Cena encerrada.');
}

// --- SETTLEMENT MANAGEMENT ---
function updateSettlementField(field, value) {
  if (!activeCampaign) return;
  activeCampaign.settlement[field] = value;
  const shouldRerender = field === 'size' || field === 'location';
  saveActiveCampaign(false, shouldRerender);
  if (!shouldRerender && field === 'pop') {
    const prodConsEl = document.getElementById('sett-prod-cons');
    if (prodConsEl) {
      const s = activeCampaign.settlement;
      const locObj = SETTLEMENT_LOCATIONS[s.location] || SETTLEMENT_LOCATIONS.rural;
      const consumption = Math.max(1, Math.ceil((s.pop || 0) / 5));
      const production = (locObj.supplyProd || 0) + s.improvements.reduce((acc, id) => {
        const imp = SETTLEMENT_IMPROVEMENTS.find(i => i.id === id);
        return acc + (imp?.supplyBonus || 0);
      }, 0);
      prodConsEl.textContent = `+${production} prod / -${consumption} cons`;
    }
  }
}

function toggleSettlementDevPlan() {
  if (!activeCampaign) return;
  activeCampaign.settlement.devPlanActive = !activeCampaign.settlement.devPlanActive;
  saveActiveCampaign();
}

function getImprovementCost(imp) {
  if (!activeCampaign?.settlement?.devPlanActive) return imp.cost;
  return Math.max(1, Math.floor(imp.cost / 2));
}

function toggleSettlementImprovement(impId) {
  if (!activeCampaign) return;
  const s = activeCampaign.settlement;
  const sizeObj = SETTLEMENT_SIZES[s.size] || SETTLEMENT_SIZES.improvisado;
  const maxImp = s.location === 'movel' ? 2 : sizeObj.maxImprovements;
  const exists = s.improvements.includes(impId);

  if (exists) {
    s.improvements = s.improvements.filter(id => id !== impId);
    saveActiveCampaign(true);
    return;
  }

  if (s.improvements.length >= maxImp) {
    showToast(`Limite de ${maxImp} melhorias atingido para este tamanho/local!`);
    return;
  }

  const imp = SETTLEMENT_IMPROVEMENTS.find(i => i.id === impId);
  const cost = getImprovementCost(imp);
  if ((s.materials || 0) < cost) {
    showToast(`Materiais insuficientes! Precisa de ${cost} Materiais.`);
    return;
  }

  s.materials -= cost;
  s.improvements.push(impId);
  s.eventsLog.unshift({
    cycle: s.cycle,
    title: `Melhoria Construída: ${imp.name}`,
    desc: `Custo: ${cost} Materiais${s.devPlanActive ? ' (Plano de Desenvolvimento)' : ''}.`
  });
  saveActiveCampaign(true);
  showToast(`✓ ${imp.name} construída!`);
}

function runSettlementCycle() {
  if (!activeCampaign) return;
  const s = activeCampaign.settlement;
  const loc = SETTLEMENT_LOCATIONS[s.location] || SETTLEMENT_LOCATIONS.rural;
  const consumption = Math.max(1, Math.ceil((s.pop || 0) / 5));
  const prod = (loc.supplyProd || 0) + s.improvements.reduce((acc, id) => {
    const imp = SETTLEMENT_IMPROVEMENTS.find(i => i.id === id);
    return acc + (imp?.supplyBonus || 0);
  }, 0);

  s.supplies = (s.supplies || 0) + prod - consumption;
  if (s.supplies < 0) {
    s.supplies = 0;
    s.moral = Math.max(0, (s.moral || 0) - 2);
  }
  const evRoll = rollDie(10);
  const ev = SETTLEMENT_EVENTS.find(e => e.roll === evRoll) || SETTLEMENT_EVENTS[9];

  s.eventsLog.unshift({
    cycle: s.cycle,
    title: `Ciclo ${s.cycle} — ${ev.title} (1d10=${evRoll})`,
    desc: `Prod: +${prod} | Consumo: -${consumption} | ${ev.desc}`
  });
  s.cycle = (s.cycle || 1) + 1;
  saveActiveCampaign(true);
  showToast(`🏕 Ciclo executado! Evento (${evRoll}): ${ev.title}`);
}

function addSettlementNPC() {
  if (!activeCampaign) return;
  const name = document.getElementById('npc-new-name')?.value.trim();
  const role = document.getElementById('npc-new-role')?.value.trim() || 'Contato';
  if (!name) {
    showToast('Informe o nome do NPC ou facção.');
    return;
  }
  activeCampaign.settlement.npcs.push({
    id: 'npc_' + Date.now(),
    name,
    role,
    stage: 3
  });
  saveActiveCampaign(true);
}

function setSettlementNPCRelation(idx, stage) {
  if (!activeCampaign?.settlement?.npcs?.[idx]) return;
  activeCampaign.settlement.npcs[idx].stage = stage;
  saveActiveCampaign(true);
}

function removeSettlementNPC(idx) {
  if (!activeCampaign?.settlement?.npcs) return;
  activeCampaign.settlement.npcs.splice(idx, 1);
  saveActiveCampaign(true);
}

// --- VEHICLE & COLLISION ---
function changeVehicleModel(modelId) {
  if (!activeCampaign) return;
  const m = VEHICLE_MODELS[modelId];
  if (!m) return;
  activeCampaign.vehicle.model = modelId;
  activeCampaign.vehicle.pvCurrent = m.pvMax;
  activeCampaign.vehicle.fuel = Math.min(activeCampaign.vehicle.fuel || 0, m.fuelMax);
  saveActiveCampaign(true);
}

function updateVehicleField(field, value) {
  if (!activeCampaign) return;
  activeCampaign.vehicle[field] = value;
  saveActiveCampaign(false, false);
}

function rollVehicleCollision(speedTier) {
  const tiers = {
    baixa: { label: 'Baixa Velocidade', dice: 2, dt: 10 },
    media: { label: 'Média Velocidade', dice: 3, dt: 13 },
    alta: { label: 'Alta Velocidade', dice: 4, dt: 16 }
  };
  const t = tiers[speedTier] || tiers.media;
  const rolls = Array.from({ length: t.dice }, () => rollDie(6));
  const total = rolls.reduce((a, b) => a + b, 0);
  lastCollisionResult = { ...t, rolls, total };
  renderCampaignPage();
  showToast(`💥 Colisão (${t.label}): ${total} de dano [${rolls.join('+')}]`);
}

// --- OPTIONAL RULES & CAMPAIGN EXPORT/IMPORT ---
function toggleCampaignOptionalRule(ruleId) {
  if (!activeCampaign || !isCampaignGM()) return;
  activeCampaign.optionalRules[ruleId] = !activeCampaign.optionalRules[ruleId];
  saveActiveCampaign(true);
  if (state) renderSheet();
}

function exportCampaignJSON() {
  if (!activeCampaign) return;
  downloadJSON(activeCampaign, `declinio_campanha_${activeCampaign.code}.json`);
  showToast('💾 Campanha exportada em JSON!');
}

function importCampaignJSON(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed || !parsed.settlement) {
        showToast('Arquivo JSON de campanha inválido.');
        return;
      }
      activeCampaign = hydrateCampaign(parsed);
      saveActiveCampaign(true);
      showToast(`✓ Campanha "${activeCampaign.name}" importada!`);
    } catch {
      showToast('Erro ao ler JSON da campanha.');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

// --- GM PANEL: THREATS (BESTIARY + MODULAR + RECUSA EM CAIR) & LOOT ---
function addThreatFromPreset(presetId) {
  if (!activeCampaign || !isCampaignGM()) return;
  const p = BESTIARY_PRESETS.find(b => b.id === presetId);
  if (!p) return;
  activeCampaign.threats.push({
    id: 'thr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
    name: p.name,
    chassis: p.chassis,
    profile: p.profile,
    pvMax: p.pv,
    pvCurrent: p.pv,
    pp: p.pp,
    guard: p.guard,
    speed: p.speed,
    traits: [...p.traits],
    at0PvRolls: 0,
    defeated: false
  });
  saveActiveCampaign(true);
  showToast(`👹 ${p.name} adicionado ao combate!`);
}

function addCustomThreat() {
  if (!activeCampaign || !isCampaignGM()) return;
  const name = document.getElementById('gm-thr-name')?.value.trim() || 'Ameaça Modular';
  const chassisId = document.getElementById('gm-thr-chassis')?.value || 'perigosa';
  const profileId = document.getElementById('gm-thr-profile')?.value || 'instintivo';
  const traitId = document.getElementById('gm-thr-trait')?.value || '';
  const ch = THREAT_CHASSIS[chassisId] || THREAT_CHASSIS.perigosa;

  const traits = traitId ? [traitId] : [];
  const ppBonus = traitId === 'carapaca' ? 2 : 0;

  activeCampaign.threats.push({
    id: 'thr_' + Date.now(),
    name,
    chassis: chassisId,
    profile: profileId,
    pvMax: ch.pvDefault,
    pvCurrent: ch.pvDefault,
    pp: ch.pp + ppBonus,
    guard: ch.guard,
    speed: traitId === 'veloz' ? '12m (8q)' : '9m (6q)',
    traits,
    at0PvRolls: 0,
    defeated: false
  });
  saveActiveCampaign(true);
}

function adjustThreatPV(threatId, delta) {
  if (!activeCampaign || !isCampaignGM()) return;
  const t = activeCampaign.threats.find(x => x.id === threatId);
  if (!t) return;
  t.pvCurrent = Math.max(0, t.pvCurrent + delta);
  if (t.pvCurrent > 0) {
    t.defeated = false;
    t.at0PvRolls = 0;
  } else if (!t.traits.includes('recusa_cair')) {
    t.defeated = true;
  }
  saveActiveCampaign(true);
}

function rollThreatRecusaEmCair(threatId) {
  if (!activeCampaign || !isCampaignGM()) return;
  const t = activeCampaign.threats.find(x => x.id === threatId);
  if (!t) return;
  t.at0PvRolls = Math.min(6, (t.at0PvRolls || 0) + 1);
  const diceCount = t.at0PvRolls;
  const rolls = Array.from({ length: diceCount }, () => rollDie(6));
  const fell = rolls.includes(6);
  if (fell) t.defeated = true;
  lastThreatRollResult = {
    title: `${t.name} — Recusa em Cair (${diceCount}d6)`,
    detail: `Dados: [${rolls.join(', ')}] → ${fell ? '☠ CAIU DE VEZ (saiu 6)!' : '⚡ CONTINUA DE PÉ!'}`
  };
  saveActiveCampaign(true);
}

function rollThreatAction(threatId, kind) {
  const t = activeCampaign?.threats?.find(x => x.id === threatId);
  if (!t) return;
  const ch = THREAT_CHASSIS[t.chassis] || THREAT_CHASSIS.perigosa;
  const diceList = kind === 'perc' ? ch.percDice : ch.atkDice;
  const rolls = diceList.map(d => rollDie(parseInt(d.slice(1), 10)));
  const total = rolls.reduce((a, b) => a + b, 0);
  const rb = Math.min(...rolls);
  lastThreatRollResult = {
    title: `${t.name} — ${kind === 'perc' ? 'Percepção' : 'Ataque'} (${diceList.join(' + ')})`,
    detail: kind === 'perc'
      ? `Total: ${total} [${rolls.join(', ')}]`
      : `Acerto: ${total} [${rolls.join(', ')}] | Dano: RB(${rb}) + ${ch.dmgBonus} = ${rb + ch.dmgBonus} (ou Fixo ${ch.dmgFixo})`
  };
  renderCampaignPage();
}

function removeThreat(threatId) {
  if (!activeCampaign || !isCampaignGM()) return;
  activeCampaign.threats = activeCampaign.threats.filter(t => t.id !== threatId);
  saveActiveCampaign(true);
}

function rollCampaignLoot(zoneKey) {
  if (!activeCampaign || !isCampaignGM()) return;
  const z = LOOT_TABLE[zoneKey] || LOOT_TABLE.casa;
  const r = rollDie(6);
  const isRare = r >= 5;
  const pool = isRare ? z.rare : z.common;
  const item = pool[Math.floor(Math.random() * pool.length)];
  const noise = rollDie(6);
  lastLootResult = {
    zone: z.name,
    roll: r,
    rarity: isRare ? 'Raro' : 'Comum',
    item,
    noise: noise <= 2 ? `⚠ Barulho alto (${noise}) — atrai ameaças!` : `Silencioso (${noise})`
  };
  activeCampaign.lootLog.unshift({ ...lastLootResult, time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) });
  if (activeCampaign.lootLog.length > 10) activeCampaign.lootLog.length = 10;
  saveActiveCampaign(true);
}

// --- MAIN PAGE 4 RENDERER ---
function renderCampaignPage() {
  const root = document.getElementById('campaign-root');
  if (!root) return;

  if (!activeCampaign) {
    root.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="dossier-box p-4 rounded-sm space-y-3">
          <h3 class="font-mono text-sm font-black uppercase border-b border-current pb-1.5">👑 Criar Nova Campanha (Mestre)</h3>
          <p class="text-xs opacity-80">Crie uma mesa compartilhada com código de convite para gerenciar Assentamento, Ferramentas de Cena, Veículo e Ameaças.</p>
          <div>
            <label class="block font-mono text-[10px] font-bold uppercase mb-1">Nome da Campanha</label>
            <input type="text" id="camp-create-name" placeholder="Ex: Fortaleza em Ruínas" class="dossier-input w-full px-2.5 py-1.5 text-xs rounded-sm" />
          </div>
          <div>
            <label class="block font-mono text-[10px] font-bold uppercase mb-1">Nome do Mestre</label>
            <input type="text" id="camp-create-gm" value="${escapeAttr(currentUser?.displayName || 'Mestre')}" class="dossier-input w-full px-2.5 py-1.5 text-xs rounded-sm" />
          </div>
          <button onclick="createNewCampaign()" class="btn-danger w-full py-2 text-xs rounded-sm">⚑ Criar Campanha &amp; Gerar Código</button>
        </div>

        <div class="dossier-box p-4 rounded-sm space-y-3">
          <h3 class="font-mono text-sm font-black uppercase border-b border-current pb-1.5">🛡 Entrar em Campanha (Jogador)</h3>
          <p class="text-xs opacity-80">Cole o código enviado pelo Mestre (ex: <b>DEC-4F9A</b>) ou abra o link de convite. ${!currentUser ? '<span class="text-amber-700 dark:text-amber-400 font-bold">Entre com Google na Biblioteca para sincronizar online entre dispositivos.</span>' : ''}</p>
          <div class="flex gap-2">
            <input type="text" id="camp-join-code" placeholder="DEC-XXXX" class="dossier-input flex-1 px-2.5 py-1.5 text-sm font-mono font-black uppercase rounded-sm" />
            <button onclick="joinCampaignByCode()" class="btn-tactical-solid px-4 py-1.5 text-xs rounded-sm">Entrar</button>
          </div>
          <div class="pt-2 border-t border-current/30">
            <label class="btn-tactical inline-block px-3 py-1.5 text-xs rounded-sm cursor-pointer">
              📂 Importar Campanha JSON
              <input type="file" accept=".json" class="hidden" onchange="importCampaignJSON(event)" />
            </label>
          </div>
        </div>
      </div>

      ${savedCampaignMeta.length ? `
        <div class="dossier-box p-4 rounded-sm">
          <h3 class="font-mono text-xs font-black uppercase mb-2.5">📚 Minhas Campanhas Salvas</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${savedCampaignMeta.map(m => `
              <div class="dossier-card p-2.5 rounded-sm flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="font-mono text-xs font-black uppercase truncate">${escapeHTML(m.name)}</div>
                  <div class="font-mono text-[10px] opacity-75">${escapeHTML(m.code)} • ${m.role === 'gm' ? '👑 Mestre' : '🛡 Jogador'}</div>
                </div>
                <div class="flex gap-1.5 shrink-0">
                  <button onclick="openSavedCampaign('${escapeAttr(m.code)}')" class="btn-tactical-solid px-2.5 py-1 text-[10px] rounded-sm">Abrir</button>
                  <button onclick="removeSavedCampaignMeta('${escapeAttr(m.code)}')" class="btn-tactical px-2 py-1 text-[10px] rounded-sm text-red-700 dark:text-red-400">✕</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;
    return;
  }

  const isGM = isCampaignGM();
  const c = activeCampaign;

  const subtabs = [
    { id: 'scene', label: '🔐 Cena Ativa' },
    { id: 'settlement', label: '🏕 Assentamento' },
    { id: 'vehicle', label: '🚐 Veículo & Grupo' },
    { id: 'rules', label: '⚙ Regras Opcionais' },
    ...(isGM ? [{ id: 'gm', label: '👹 Painel do Mestre' }] : [])
  ];

  root.innerHTML = `
    <!-- Campaign Header Bar -->
    <div class="dossier-box p-3.5 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 flex-wrap">
          <span class="font-mono text-base font-black uppercase">${escapeHTML(c.name)}</span>
          <span class="font-mono text-[10px] font-black px-2 py-0.5 ${isGM ? 'bg-red-800 text-white' : 'bg-black text-white dark:bg-white dark:text-black'} rounded-sm">
            ${isGM ? '👑 MESTRE' : '🛡 JOGADOR'}
          </span>
          <span class="font-mono text-[11px] font-black px-2 py-0.5 border border-current rounded-sm">CÓDIGO: ${escapeHTML(c.code)}</span>
        </div>
        <p class="text-[11px] opacity-75 mt-0.5">Mestre: ${escapeHTML(c.gmName)} • ${currentUser ? '☁ Sincronização em tempo real ativa' : '💾 Modo Local (entre com Google para sincronizar online)'}</p>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <button onclick="copyCampaignInvite(false)" class="btn-tactical px-2.5 py-1 text-[10px] rounded-sm">📋 Copiar Código</button>
        <button onclick="copyCampaignInvite(true)" class="btn-tactical px-2.5 py-1 text-[10px] rounded-sm">🔗 Link Convite</button>
        ${library.length ? `
          <div class="flex items-center gap-1">
            <select id="camp-link-survivor-select" class="dossier-input px-2 py-1 text-[10px] font-mono rounded-sm max-w-[140px]">
              ${library.map(ch => `<option value="${escapeAttr(ch.id)}" ${ch.id === state?.id ? 'selected' : ''}>${escapeHTML(ch.name || 'Sem Nome')} (Nv.${ch.level})</option>`).join('')}
            </select>
            <button onclick="linkSurvivorToCampaign()" class="btn-tactical-solid px-2.5 py-1 text-[10px] rounded-sm">+ Vincular</button>
          </div>
        ` : ''}
        ${(!currentUser || c.gmUid === 'local_gm') ? `<button onclick="toggleLocalGmPreview()" class="btn-tactical px-2.5 py-1 text-[10px] rounded-sm">${isGM ? '👁 Simular Jogador' : '👑 Voltar Mestre'}</button>` : ''}
        <button onclick="leaveActiveCampaign()" class="btn-tactical px-2.5 py-1 text-[10px] rounded-sm text-red-700 dark:text-red-400">Sair</button>
      </div>
    </div>

    <!-- Subtabs -->
    <div class="subtab-bar flex flex-wrap gap-1">
      ${subtabs.map(st => `
        <button onclick="setCampaignSubtab('${st.id}')" class="subtab-btn ${activeCampaignSubtab === st.id ? 'active' : ''} px-3 py-1.5 text-xs">${st.label}</button>
      `).join('')}
    </div>

    <div id="campaign-subtab-body">${renderCampaignSubtabHTML(isGM)}</div>
  `;
}

function renderCampaignSubtabHTML(isGM) {
  if (activeCampaignSubtab === 'scene') return renderCampaignSceneHTML(isGM);
  if (activeCampaignSubtab === 'settlement') return renderCampaignSettlementHTML(isGM);
  if (activeCampaignSubtab === 'vehicle') return renderCampaignVehicleHTML(isGM);
  if (activeCampaignSubtab === 'rules') return renderCampaignRulesHTML(isGM);
  if (activeCampaignSubtab === 'gm' && isGM) return renderCampaignGMHTML();
  return renderCampaignSceneHTML(isGM);
}

function renderCampaignSceneHTML(isGM) {
  const sc = activeCampaign.scene || {};
  const gmControls = isGM ? `
    <div class="dossier-box p-3.5 rounded-sm space-y-3 border-red-700/70">
      <div class="flex items-center justify-between border-b border-current pb-1.5">
        <h4 class="font-mono text-xs font-black uppercase text-red-700 dark:text-red-400">👑 CONTROLE DO MESTRE — ABRIR FERRAMENTA DE CENA</h4>
        ${sc.activeType ? `<button onclick="closeCampaignScene()" class="btn-danger px-2.5 py-1 text-[10px] rounded-sm">🔒 Encerrar Cena Ativa</button>` : ''}
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <!-- Fechadura -->
        <div class="dossier-card p-2.5 rounded-sm space-y-2">
          <div class="flex items-center justify-between gap-1">
            <div class="font-mono text-[11px] font-black uppercase">🔓 Fechadura</div>
            <div class="flex gap-1">
              <button onclick="setGmLockPreset([6,6,6])" class="btn-tactical px-1.5 py-0.5 text-[9px] rounded-sm">3d6</button>
              <button onclick="setGmLockPreset([4,6,8])" class="btn-tactical px-1.5 py-0.5 text-[9px] rounded-sm">d4·d6·d8</button>
              <button onclick="addGmLockPin()" class="btn-tactical-solid px-1.5 py-0.5 text-[9px] rounded-sm">+Pino</button>
              <button onclick="removeGmLockPin()" class="btn-tactical px-1.5 py-0.5 text-[9px] rounded-sm">−Pino</button>
            </div>
          </div>
          <input type="text" id="gm-lock-title" placeholder="Ex: Cofre da Delegacia" class="dossier-input w-full px-2 py-1 text-xs rounded-sm" />
          <div class="flex flex-wrap gap-1">
            ${gmLockPins.map((sides, i) => `
              <div class="dossier-box px-1.5 py-0.5 rounded-sm flex items-center gap-1">
                <span class="font-mono text-[9px] font-bold opacity-75">P${i + 1}</span>
                <select onchange="setGmLockPinDie(${i}, this.value)" class="dossier-input px-1 py-0.5 text-[10px] font-mono font-bold rounded-sm">
                  ${[4, 6, 8, 10, 12, 20].map(d => `<option value="${d}" ${sides === d ? 'selected' : ''}>d${d}</option>`).join('')}
                </select>
              </div>
            `).join('')}
          </div>
          <select id="gm-lock-dur" class="dossier-input w-full px-1.5 py-1 text-[11px] font-mono rounded-sm">
            ${LOCK_DURABILITIES.map(d => `<option value="${d.defaultMax}">${d.name} (${d.defaultMax} tent.)</option>`).join('')}
          </select>
          <input type="text" id="gm-lock-custom" placeholder="Senha fixa opcional (ex: 2-5-1)" class="dossier-input w-full px-2 py-1 text-[11px] font-mono rounded-sm" />
          <button onclick="openCampaignLockpick()" class="btn-tactical-solid w-full py-1.5 text-[11px] rounded-sm">Abrir Fechadura</button>
        </div>

        <!-- Hacking / Explosivos -->
        <div class="dossier-card p-2.5 rounded-sm space-y-2">
          <div class="flex items-center justify-between gap-1">
            <div class="font-mono text-[11px] font-black uppercase">💻 Hacking / 💣 Explosivos</div>
            <div class="flex gap-1">
              <button onclick="addGmHackDie()" class="btn-tactical-solid px-1.5 py-0.5 text-[9px] rounded-sm">+Dado</button>
              <button onclick="removeGmHackDie()" class="btn-tactical px-1.5 py-0.5 text-[9px] rounded-sm">−Dado</button>
            </div>
          </div>
          <input type="text" id="gm-hack-title" placeholder="Ex: Bomba no Portão" class="dossier-input w-full px-2 py-1 text-xs rounded-sm" />
          <select id="gm-hack-mode" class="dossier-input w-full px-1.5 py-1 text-[11px] font-mono rounded-sm">
            <option value="1">Hacking Nível 1 (2 Chaves)</option>
            <option value="2">Hacking Nível 2 (2 Chaves)</option>
            <option value="3" selected>Hacking Nível 3 (3 Chaves + Anti)</option>
            <option value="4">Hacking Nível 4 (4 Chaves + Anti)</option>
            <option value="5">Hacking Nível 5 (5 Chaves + 2 Anti)</option>
            <option value="defuse">💣 Desarmar Explosivo (Nível 3)</option>
            <option value="arm">💣 Armar Explosivo (1 Chave 4d)</option>
          </select>
          ${gmHackDice.length ? `
            <div class="flex flex-wrap gap-1">
              ${gmHackDice.map((sides, i) => `
                <select onchange="setGmHackDieAt(${i}, this.value)" class="dossier-input px-1 py-0.5 text-[10px] font-mono font-bold rounded-sm">
                  ${[4, 6, 8, 10, 12, 20].map(d => `<option value="${d}" ${sides === d ? 'selected' : ''}>d${d}</option>`).join('')}
                </select>
              `).join('')}
            </div>
          ` : `<div class="text-[10px] opacity-70 font-mono">Dados da Chave: Automático (ou clique +Dado)</div>`}
          <div class="grid grid-cols-2 gap-1.5">
            <select id="gm-hack-anti-count" class="dossier-input px-1.5 py-1 text-[10px] font-mono rounded-sm" title="Quantidade de Dados de Antihacking">
              <option value="auto">Anti: Auto</option>
              <option value="0">Sem Anti (0)</option>
              <option value="1">1 Antihacking</option>
              <option value="2">2 Antihacking</option>
              <option value="3">3 Antihacking</option>
            </select>
            <select id="gm-hack-anti-die" class="dossier-input px-1.5 py-1 text-[10px] font-mono rounded-sm" title="Dado de Antihacking">
              <option value="auto">Dado Anti: Auto</option>
              <option value="4">d4</option>
              <option value="6">d6</option>
              <option value="8">d8</option>
              <option value="10">d10</option>
              <option value="12">d12</option>
              <option value="20">d20</option>
            </select>
          </div>
          <div class="flex items-center justify-between gap-2">
            <label class="flex items-center gap-1 text-[10px] font-mono cursor-pointer">
              <input type="checkbox" id="gm-hack-anti-per-try" class="accent-red-700" />
              <span>Rolar Anti a cada tent.</span>
            </label>
            <input type="number" id="gm-hack-attempts" min="1" placeholder="Tent." class="dossier-input w-16 px-1.5 py-0.5 text-[10px] font-mono rounded-sm" />
          </div>
          <button onclick="openCampaignHacking()" class="btn-tactical-solid w-full py-1.5 text-[11px] rounded-sm">Abrir Hacking/Explosivo</button>
        </div>

        <!-- Furtividade -->
        <div class="dossier-card p-2.5 rounded-sm space-y-2">
          <div class="font-mono text-[11px] font-black uppercase">👁 Furtividade em Grupo</div>
          <input type="text" id="gm-stealth-title" placeholder="Ex: Pátio com Vigias" class="dossier-input w-full px-2 py-1 text-xs rounded-sm" />
          <select id="gm-stealth-dice" class="dossier-input w-full px-1.5 py-1 text-[11px] font-mono rounded-sm">
            <option value="1d6">Vigia Menor (1d6)</option>
            <option value="2d6" selected>Vigia Alerta (2d6)</option>
            <option value="2d8">Patrulha Treinada (2d8)</option>
            <option value="2d10">Sniper / Sensor (2d10)</option>
          </select>
          <button onclick="openCampaignStealth()" class="btn-tactical-solid w-full py-1.5 text-[11px] rounded-sm">Abrir Cena de Furtividade</button>
        </div>
      </div>
    </div>
  ` : '';

  let activeChallengeHTML = `
    <div class="dossier-box p-6 text-center rounded-sm">
      <p class="font-mono text-sm font-bold uppercase mb-1">Nenhuma Ferramenta de Cena aberta pelo Mestre</p>
      <p class="text-xs opacity-75">Quando o Mestre abrir uma Fechadura, Terminal, Explosivo ou Cena de Furtividade, o desafio aparecerá aqui em tempo real.</p>
    </div>
  `;

  if (sc.activeType === 'lockpick' && sc.lockpick) {
    const lk = sc.lockpick;
    const diceSizes = lk.diceSizes || Array(lk.count).fill(lk.sides || 6);
    const ended = lk.won || lk.jammed;
    activeChallengeHTML = `
      <div class="dossier-box p-4 rounded-sm space-y-3">
        <div class="flex items-center justify-between flex-wrap gap-2 border-b border-current pb-2">
          <div>
            <span class="font-mono text-sm font-black uppercase">🔓 ${escapeHTML(sc.title || 'Fechadura')}</span>
            <span class="ml-2 font-mono text-xs px-2 py-0.5 border border-current rounded-sm">${formatLockDiceLabel(diceSizes)}</span>
          </div>
          <span class="font-mono text-xs font-bold">Tentativas da Mesa: ${lk.attemptsUsed} / ${lk.maxAttempts}</span>
        </div>
        ${isGM ? `<div class="p-2 bg-red-900/15 border border-red-700 rounded-sm font-mono text-xs"><b>👑 Visão do Mestre — Senha Oculta:</b> ${lk.secret.join(' – ')}</div>` : ''}
        ${!ended ? `
          <div class="flex items-end gap-2 flex-wrap">
            ${diceSizes.map((sides, i) => `
              <div class="flex flex-col items-center">
                <span class="font-mono text-[10px] font-bold opacity-75">d${sides}</span>
                <input type="number" id="camp-lock-guess-${i}" min="1" max="${sides}" value="${lk.lastGuess?.[i] || 1}" class="dossier-input w-14 py-1.5 text-center font-mono text-base font-black rounded-sm" />
              </div>
            `).join('')}
            <button onclick="submitCampaignLockGuess()" class="btn-tactical-solid px-4 py-2 text-xs rounded-sm">Testar Combinação</button>
          </div>
        ` : `
          <div class="p-3 rounded-sm font-mono text-xs font-black text-white ${lk.won ? 'bg-emerald-700' : 'bg-red-800'}">
            ${lk.won ? '🔓 FECHADURA DESTRANCADA!' : `✕ MECANISMO EMPERROU!`}
          </div>
        `}
        <div class="space-y-1 max-h-48 overflow-y-auto">
          ${(lk.log || []).map(entry => `
            <div class="flex items-center gap-1.5 font-mono text-[11px] flex-wrap">
              <span class="opacity-60">#${entry.num} (${escapeHTML(entry.actor || '')})</span>
              ${entry.pins.map(p => `<span class="px-1.5 py-0.5 border rounded-sm font-bold ${p.cls}">${p.val}: ${p.label}</span>`).join('')}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else if (sc.activeType === 'hacking' && sc.hacking) {
    const hk = sc.hacking;
    const ended = hk.won || hk.locked;
    activeChallengeHTML = `
      <div class="dossier-box p-4 rounded-sm space-y-3">
        <div class="flex items-center justify-between flex-wrap gap-2 border-b border-current pb-2">
          <div>
            <span class="font-mono text-sm font-black uppercase">${hk.mode === 'defuse' || hk.mode === 'arm' ? '💣' : '💻'} ${escapeHTML(sc.title || 'Terminal')}</span>
            <span class="ml-2 font-mono text-xs px-2 py-0.5 border border-current rounded-sm">Dados: ${hk.diceSizes.map(d => 'd' + d).join(', ')}</span>
          </div>
          <span class="font-mono text-xs font-bold">Chave ${hk.currentKey}/${hk.totalKeys} • Tent.: ${hk.attemptsUsed}/${hk.maxAttempts}${hk.antiValues?.length ? ` • 🛡 Anti (${hk.antiValues.length}x d${hk.antiDie})` : ''}</span>
        </div>
        ${isGM ? `
          <div class="p-2 bg-red-900/15 border border-red-700 rounded-sm font-mono text-xs flex flex-wrap items-center justify-between gap-2">
            <div><b>👑 Visão do Mestre — Senha:</b> ${hk.secret.join(' – ')}${hk.antiValues?.length ? ` | <b>Antihacking (${hk.antiValues.length}×d${hk.antiDie}):</b> [${hk.antiValues.join(', ')}]` : ' | <i>Sem Antihacking ativo</i>'}</div>
            ${!ended ? `<button onclick="rollCampaignAntihackingSeparately()" class="btn-danger px-2.5 py-1 text-[10px] rounded-sm">🎲 Rolar Antihacking Separado</button>` : ''}
          </div>
        ` : ''}
        ${!ended ? `
          <div class="flex items-center gap-2 flex-wrap">
            ${hk.diceSizes.map((sides, i) => `
              <input type="number" id="camp-hack-guess-${i}" min="1" max="${sides}" value="${hk.lastGuess?.[i] || 1}" title="d${sides}" class="dossier-input w-14 py-1.5 text-center font-mono text-base font-black rounded-sm" />
            `).join('')}
            <button onclick="submitCampaignHackGuess()" class="btn-tactical-solid px-4 py-2 text-xs rounded-sm">Enviar Código</button>
          </div>
        ` : `
          <div class="p-3 rounded-sm font-mono text-xs font-black text-white ${hk.won ? 'bg-emerald-700' : 'bg-red-800'}">
            ${hk.won ? '✓ DESAFIO CONCLUÍDO COM SUCESSO!' : '🚨 SISTEMA TRAVADO / DETONAÇÃO!'}
          </div>
        `}
        <div class="space-y-1 max-h-48 overflow-y-auto">
          ${(hk.log || []).map(entry => entry.antiRerolled
            ? `<div class="p-1.5 bg-amber-700/20 border border-amber-700 font-mono text-[11px] font-bold rounded-sm">🛡 Mestre rolou Antihacking separado (${entry.count}×d${entry.die}).</div>`
            : entry.antiTriggered
              ? `<div class="p-1.5 bg-red-800 text-white font-mono text-[11px] font-bold rounded-sm">⚠ #${entry.num} (${escapeHTML(entry.actor || '')}) ANTIHACKING ACIONADO (${entry.hitVal})! Combinação rerrolada!</div>`
              : `<div class="flex items-center gap-1.5 font-mono text-[11px] flex-wrap"><span class="opacity-60">#${entry.num} (${escapeHTML(entry.actor || '')})</span>${entry.pins.map(p => `<span class="px-1.5 py-0.5 border rounded-sm font-bold ${p.cls}">${p.val}: ${p.label}</span>`).join('')}</div>`
          ).join('')}
        </div>
      </div>
    `;
  } else if (sc.activeType === 'stealth' && sc.stealth) {
    const st = sc.stealth;
    activeChallengeHTML = `
      <div class="dossier-box p-4 rounded-sm space-y-3">
        <div class="flex items-center justify-between flex-wrap gap-2 border-b border-current pb-2">
          <span class="font-mono text-sm font-black uppercase">👁 ${escapeHTML(sc.title || 'Furtividade')} (${escapeHTML(st.guardDiceStr)})</span>
          ${isGM ? `<button onclick="rollCampaignStealthGuard()" class="btn-danger px-3 py-1.5 text-xs rounded-sm">🎲 Rolar Percepção do Vigia</button>` : ''}
        </div>
        <p class="text-xs opacity-80">Gere suas Coordenadas na Pág. 03 e clique em <b>↻ Vincular Ficha</b> para que o Vigia teste contra seu grupo.</p>
        <div class="space-y-1.5 max-h-48 overflow-y-auto">
          ${(st.log || []).map(l => `
            <div class="dossier-card p-2 rounded-sm font-mono text-xs">
              <b>[${l.time}] Vigia rolou: [${l.rolls.join(', ')}]</b>
              <div class="${l.hits.length ? 'text-red-600 dark:text-red-400 font-bold' : 'text-emerald-700 dark:text-emerald-400'}">
                ${l.hits.length ? l.hits.join(' | ') : 'Nenhuma coordenada descoberta!'}
              </div>
            </div>
          `).join('') || '<p class="text-xs opacity-60 italic">Aguardando primeira rolagem de vigilância.</p>'}
        </div>
      </div>
    `;
  }

  return `${gmControls}${activeChallengeHTML}`;
}

function renderCampaignSettlementHTML(isGM) {
  const s = activeCampaign.settlement;
  const sizeObj = SETTLEMENT_SIZES[s.size] || SETTLEMENT_SIZES.improvisado;
  const locObj = SETTLEMENT_LOCATIONS[s.location] || SETTLEMENT_LOCATIONS.rural;
  const maxImp = s.location === 'movel' ? 2 : sizeObj.maxImprovements;

  const totalSec = (locObj.initSecurity || 0) + (parseInt(s.securityBonus, 10) || 0) + s.improvements.reduce((acc, id) => {
    const imp = SETTLEMENT_IMPROVEMENTS.find(i => i.id === id);
    return acc + (imp?.secBonus || 0);
  }, 0);
  const totalMoral = (parseInt(s.moral, 10) || 0) + s.improvements.reduce((acc, id) => {
    const imp = SETTLEMENT_IMPROVEMENTS.find(i => i.id === id);
    return acc + (imp?.moralBonus || 0);
  }, 0);
  const consumption = Math.max(1, Math.ceil((s.pop || 0) / 5));
  const production = (locObj.supplyProd || 0) + s.improvements.reduce((acc, id) => {
    const imp = SETTLEMENT_IMPROVEMENTS.find(i => i.id === id);
    return acc + (imp?.supplyBonus || 0);
  }, 0);

  return `
    <div class="space-y-4">
      <div class="dossier-box p-3.5 rounded-sm grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label class="block font-mono text-[10px] font-bold uppercase mb-1">Nome do Assentamento</label>
          <input type="text" value="${escapeAttr(s.name)}" oninput="updateSettlementField('name', this.value)" class="dossier-input w-full px-2.5 py-1.5 text-xs font-bold rounded-sm" />
        </div>
        <div>
          <label class="block font-mono text-[10px] font-bold uppercase mb-1">Porte / Capacidade</label>
          <select onchange="updateSettlementField('size', this.value)" class="dossier-input w-full px-2 py-1.5 text-xs rounded-sm">
            ${Object.entries(SETTLEMENT_SIZES).map(([k, v]) => `<option value="${k}" ${s.size === k ? 'selected' : ''}>${v.name} (máx ${v.maxPop} hab / ${v.maxImprovements} melh.)</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block font-mono text-[10px] font-bold uppercase mb-1">Localização</label>
          <select onchange="updateSettlementField('location', this.value)" class="dossier-input w-full px-2 py-1.5 text-xs rounded-sm">
            ${Object.entries(SETTLEMENT_LOCATIONS).map(([k, v]) => `<option value="${k}" ${s.location === k ? 'selected' : ''}>${v.name}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- KPIs -->
      <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <div class="dossier-card p-2.5 rounded-sm text-center">
          <span class="block font-mono text-[10px] uppercase opacity-75">População (máx ${sizeObj.maxPop})</span>
          <input type="number" min="0" value="${s.pop}" oninput="updateSettlementField('pop', parseInt(this.value,10)||0)" class="dossier-input w-16 mx-auto mt-1 text-center font-mono text-base font-black rounded-sm" />
        </div>
        <div class="dossier-card p-2.5 rounded-sm text-center">
          <span class="block font-mono text-[10px] uppercase opacity-75">Suprimentos</span>
          <input type="number" min="0" value="${s.supplies}" oninput="updateSettlementField('supplies', parseInt(this.value,10)||0)" class="dossier-input w-16 mx-auto mt-1 text-center font-mono text-base font-black rounded-sm" />
          <span id="sett-prod-cons" class="block font-mono text-[9px] opacity-70 mt-0.5">+${production} prod / -${consumption} cons</span>
        </div>
        <div class="dossier-card p-2.5 rounded-sm text-center">
          <span class="block font-mono text-[10px] uppercase opacity-75">Materiais</span>
          <input type="number" min="0" value="${s.materials}" oninput="updateSettlementField('materials', parseInt(this.value,10)||0)" class="dossier-input w-16 mx-auto mt-1 text-center font-mono text-base font-black rounded-sm" />
        </div>
        <div class="dossier-card p-2.5 rounded-sm text-center">
          <span class="block font-mono text-[10px] uppercase opacity-75">Segurança Total</span>
          <div class="font-mono text-xl font-black mt-1">${totalSec}</div>
          <span class="block font-mono text-[9px] opacity-70">Base ${locObj.initSecurity} + Melh.</span>
        </div>
        <div class="dossier-card p-2.5 rounded-sm text-center">
          <span class="block font-mono text-[10px] uppercase opacity-75">Moral</span>
          <div class="font-mono text-xl font-black mt-1">${totalMoral}</div>
          <button onclick="runSettlementCycle()" class="btn-danger w-full py-1 mt-1 text-[10px] rounded-sm">▶ Turno (Ciclo ${s.cycle})</button>
        </div>
      </div>

      <!-- Melhorias -->
      <div class="dossier-box p-3.5 rounded-sm">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-current pb-2 mb-3">
          <div>
            <h4 class="font-mono text-xs font-black uppercase">🛠 MELHORIAS DO ASSENTAMENTO (${s.improvements.length} / ${maxImp})</h4>
            <p class="text-[11px] opacity-75">${escapeHTML(locObj.risk)}</p>
          </div>
          <label class="flex items-center gap-1.5 text-xs font-mono cursor-pointer">
            <input type="checkbox" ${s.devPlanActive ? 'checked' : ''} onchange="toggleSettlementDevPlan()" class="accent-black dark:accent-white" />
            <span>Plano de Desenvolvimento (½ Custo)</span>
          </label>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${SETTLEMENT_IMPROVEMENTS.map(imp => {
            const built = s.improvements.includes(imp.id);
            const cost = getImprovementCost(imp);
            return `
              <div class="dossier-card p-2.5 rounded-sm flex items-start justify-between gap-2 ${built ? 'border-emerald-700' : ''}">
                <div class="min-w-0">
                  <div class="font-mono text-xs font-black uppercase">${built ? '✓ ' : ''}${escapeHTML(imp.name)}</div>
                  <div class="font-mono text-[10px] opacity-75">Custo: ${cost} Mat. • ${escapeHTML(imp.skill)}</div>
                  <p class="text-[11px] opacity-85 mt-0.5">${escapeHTML(imp.effect)}</p>
                </div>
                <button onclick="toggleSettlementImprovement('${imp.id}')" class="${built ? 'btn-tactical' : 'btn-tactical-solid'} px-2.5 py-1 text-[10px] rounded-sm shrink-0">
                  ${built ? 'Remover' : 'Construir'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- NPCs & Eventos -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="dossier-box p-3.5 rounded-sm space-y-2.5">
          <h4 class="font-mono text-xs font-black uppercase border-b border-current pb-1.5">🤝 Escala de Relação com NPCs &amp; Facções</h4>
          <div class="flex gap-1.5">
            <input type="text" id="npc-new-name" placeholder="Nome / Facção" class="dossier-input flex-1 px-2 py-1 text-xs rounded-sm" />
            <input type="text" id="npc-new-role" placeholder="Papel" class="dossier-input w-24 px-2 py-1 text-xs rounded-sm" />
            <button onclick="addSettlementNPC()" class="btn-tactical-solid px-2.5 py-1 text-xs rounded-sm">+</button>
          </div>
          <div class="space-y-1.5 max-h-52 overflow-y-auto">
            ${(s.npcs || []).map((npc, idx) => `
              <div class="dossier-card p-2 rounded-sm flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <div class="font-mono text-xs font-black truncate">${escapeHTML(npc.name)} <span class="opacity-70 font-normal">(${escapeHTML(npc.role)})</span></div>
                  <div class="flex gap-1 mt-1">
                    ${NPC_RELATION_STAGES.map(st => `
                      <button onclick="setSettlementNPCRelation(${idx}, ${st.stage})" title="${escapeAttr(st.desc)}" class="${npc.stage === st.stage ? 'btn-tactical-solid' : 'btn-tactical'} px-1.5 py-0.5 text-[9px] rounded-sm">${st.stage}. ${st.name}</button>
                    `).join('')}
                  </div>
                </div>
                <button onclick="removeSettlementNPC(${idx})" class="btn-ghost-danger text-xs px-1.5 py-0.5">✕</button>
              </div>
            `).join('') || '<p class="text-xs opacity-60 italic">Nenhum NPC ou facção registrada.</p>'}
          </div>
        </div>

        <div class="dossier-box p-3.5 rounded-sm space-y-2">
          <h4 class="font-mono text-xs font-black uppercase border-b border-current pb-1.5">📜 Diário de Ciclos &amp; Eventos (1d10)</h4>
          <div class="space-y-1.5 max-h-56 overflow-y-auto">
            ${(s.eventsLog || []).map(ev => `
              <div class="dossier-card p-2 rounded-sm text-xs">
                <div class="font-mono font-black">${escapeHTML(ev.title)}</div>
                <div class="opacity-80 text-[11px]">${escapeHTML(ev.desc)}</div>
              </div>
            `).join('') || '<p class="text-xs opacity-60 italic">Clique em ▶ Turno para rodar o primeiro ciclo semanal.</p>'}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderCampaignVehicleHTML(isGM) {
  const v = activeCampaign.vehicle;
  const m = VEHICLE_MODELS[v.model] || VEHICLE_MODELS.carro;
  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="dossier-box p-3.5 rounded-sm space-y-3">
        <h4 class="font-mono text-xs font-black uppercase border-b border-current pb-1.5">🚐 Veículo do Grupo</h4>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block font-mono text-[10px] font-bold uppercase mb-1">Modelo</label>
            <select onchange="changeVehicleModel(this.value)" class="dossier-input w-full px-2 py-1.5 text-xs rounded-sm">
              ${Object.entries(VEHICLE_MODELS).map(([k, val]) => `<option value="${k}" ${v.model === k ? 'selected' : ''}>${val.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block font-mono text-[10px] font-bold uppercase mb-1">Apelido / Placa</label>
            <input type="text" value="${escapeAttr(v.name)}" oninput="updateVehicleField('name', this.value)" class="dossier-input w-full px-2 py-1.5 text-xs rounded-sm" />
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="dossier-card p-2 rounded-sm">
            <span class="block font-mono text-[10px] uppercase opacity-75">PV (${m.pvMax} máx)</span>
            <input type="number" min="0" value="${v.pvCurrent}" oninput="updateVehicleField('pvCurrent', parseInt(this.value,10)||0)" class="dossier-input w-14 mx-auto mt-1 text-center font-mono text-sm font-black rounded-sm" />
          </div>
          <div class="dossier-card p-2 rounded-sm">
            <span class="block font-mono text-[10px] uppercase opacity-75">PP / Desloc.</span>
            <div class="font-mono text-sm font-black mt-1">${m.pp} PP • ${m.speed}</div>
          </div>
          <div class="dossier-card p-2 rounded-sm">
            <span class="block font-mono text-[10px] uppercase opacity-75">Combustível (${m.fuelMax})</span>
            <input type="number" min="0" value="${v.fuel}" oninput="updateVehicleField('fuel', parseInt(this.value,10)||0)" class="dossier-input w-14 mx-auto mt-1 text-center font-mono text-sm font-black rounded-sm" />
          </div>
        </div>
        <div class="text-[11px] opacity-80">Capacidade: <b>${m.capacity}</b></div>
        <div>
          <label class="block font-mono text-[10px] font-bold uppercase mb-1">Porta-Malas / Notas</label>
          <textarea rows="2" oninput="updateVehicleField('cargoNotes', this.value)" class="dossier-input w-full px-2 py-1.5 text-xs rounded-sm">${escapeHTML(v.cargoNotes || '')}</textarea>
        </div>
        <div class="pt-2 border-t border-current/30">
          <span class="block font-mono text-[10px] font-bold uppercase mb-1.5">💥 Rolador de Colisão (Reflexos para Metade)</span>
          <div class="flex flex-wrap gap-1.5">
            <button onclick="rollVehicleCollision('baixa')" class="btn-tactical px-2.5 py-1 text-[10px] rounded-sm">Baixa (2d6 / DT 10)</button>
            <button onclick="rollVehicleCollision('media')" class="btn-tactical px-2.5 py-1 text-[10px] rounded-sm">Média (3d6 / DT 13)</button>
            <button onclick="rollVehicleCollision('alta')" class="btn-danger px-2.5 py-1 text-[10px] rounded-sm">Alta (4d6 / DT 16)</button>
          </div>
          ${lastCollisionResult ? `<div class="mt-2 p-2 dossier-card rounded-sm font-mono text-xs"><b>${lastCollisionResult.label}:</b> ${lastCollisionResult.total} de dano [${lastCollisionResult.rolls.join(' + ')}] (DT ${lastCollisionResult.dt})</div>` : ''}
        </div>
      </div>

      <div class="dossier-box p-3.5 rounded-sm space-y-2.5">
        <div class="flex items-center justify-between flex-wrap gap-2 border-b border-current pb-1.5">
          <h4 class="font-mono text-xs font-black uppercase">👥 Sobreviventes da Campanha (${activeCampaign.roster.length})</h4>
          ${library.length ? `<button onclick="linkSurvivorToCampaign()" class="btn-tactical-solid px-2.5 py-1 text-[10px] rounded-sm">+ Vincular Ficha Selecionada</button>` : ''}
        </div>
        <div class="space-y-2 max-h-96 overflow-y-auto">
          ${(activeCampaign.roster || []).map(r => `
            <div class="dossier-card p-2.5 rounded-sm flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="font-mono text-xs font-black uppercase">${escapeHTML(r.name)} <span class="opacity-70 font-normal">(${escapeHTML(r.summary)})</span></div>
                <div class="font-mono text-[11px] mt-0.5">PV: <b>${r.pvCurrent}/${r.pvMax}</b> • PC: <b>${r.pcCurrent}/${r.pcMax}</b> • Guarda: <b>${r.guarda}</b> • Estresse: <b>${r.stress}/6</b></div>
                ${r.conditions?.length ? `<div class="text-[10px] text-red-700 dark:text-red-400 mt-0.5">Condições: ${r.conditions.join(', ')}</div>` : ''}
              </div>
              ${isGM ? `<button onclick="removeRosterMember('${escapeAttr(r.survivorId)}')" class="btn-ghost-danger text-xs px-1.5 py-0.5">✕</button>` : ''}
            </div>
          `).join('') || '<p class="text-xs opacity-60 italic">Nenhum sobrevivente vinculado ainda. Clique em "↻ Atualizar Minha Ficha".</p>'}
        </div>
      </div>
    </div>
  `;
}

function renderCampaignRulesHTML(isGM) {
  const rules = activeCampaign.optionalRules || {};
  return `
    <div class="dossier-box p-4 rounded-sm space-y-3">
      <div class="flex items-center justify-between flex-wrap gap-2 border-b border-current pb-2">
        <div>
          <h4 class="font-mono text-xs font-black uppercase">⚙ REGRAS OPCIONAIS DA MESA (BETA 1.1)</h4>
          <p class="text-[11px] opacity-75">${isGM ? 'Como Mestre, você ativa ou desativa as regras abaixo para toda a campanha.' : 'Visualização das regras ativas definidas pelo Mestre.'}</p>
        </div>
        <div class="flex gap-2">
          <button onclick="exportCampaignJSON()" class="btn-tactical px-3 py-1.5 text-[10px] rounded-sm">💾 Exportar Campanha JSON</button>
          <label class="btn-tactical px-3 py-1.5 text-[10px] rounded-sm cursor-pointer">
            📂 Importar JSON
            <input type="file" accept=".json" class="hidden" onchange="importCampaignJSON(event)" />
          </label>
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        ${OPTIONAL_RULES_LIST.map(r => {
          const active = !!rules[r.id];
          return `
            <div class="dossier-card p-3 rounded-sm flex items-start justify-between gap-2 ${active ? 'border-emerald-700' : ''}">
              <div>
                <div class="font-mono text-xs font-black uppercase">${active ? '✓ ' : ''}${escapeHTML(r.name)}</div>
                <p class="text-[11px] opacity-80 mt-0.5">${escapeHTML(r.desc)}</p>
              </div>
              ${isGM ? `
                <button onclick="toggleCampaignOptionalRule('${r.id}')" class="${active ? 'btn-toggle-on' : 'btn-tactical'} px-2.5 py-1 text-[10px] rounded-sm shrink-0">
                  ${active ? 'Ativa' : 'Off'}
                </button>
              ` : `<span class="font-mono text-[10px] font-bold px-2 py-0.5 border border-current rounded-sm shrink-0">${active ? 'ATIVA' : 'OFF'}</span>`}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderCampaignGMHTML() {
  return `
    <div class="space-y-4">
      <!-- Bestiary & Modular Threat Builder -->
      <div class="dossier-box p-3.5 rounded-sm space-y-3">
        <h4 class="font-mono text-xs font-black uppercase border-b border-current pb-1.5">👹 ADICIONAR AMEAÇA AO COMBATE</h4>
        <div class="flex flex-wrap gap-1.5">
          ${BESTIARY_PRESETS.map(b => `
            <button onclick="addThreatFromPreset('${b.id}')" class="btn-tactical px-2 py-1 text-[10px] rounded-sm">+ ${escapeHTML(b.name)} (${b.pv} PV)</button>
          `).join('')}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2 border-t border-current/20">
          <input type="text" id="gm-thr-name" placeholder="Nome customizado" class="dossier-input px-2 py-1 text-xs rounded-sm" />
          <select id="gm-thr-chassis" class="dossier-input px-2 py-1 text-xs rounded-sm">
            ${Object.entries(THREAT_CHASSIS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}
          </select>
          <select id="gm-thr-profile" class="dossier-input px-2 py-1 text-xs rounded-sm">
            ${Object.entries(THREAT_PROFILES).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('')}
          </select>
          <select id="gm-thr-trait" class="dossier-input px-2 py-1 text-xs rounded-sm">
            <option value="">-- Traço inicial --</option>
            ${THREAT_TRAITS.map(t => `<option value="${t.id}">${t.family}: ${t.name}</option>`).join('')}
          </select>
          <button onclick="addCustomThreat()" class="btn-danger px-3 py-1 text-xs rounded-sm">+ Criar Modular</button>
        </div>
      </div>

      ${lastThreatRollResult ? `
        <div class="p-3 dossier-card border-red-700 rounded-sm font-mono text-xs">
          <b>${escapeHTML(lastThreatRollResult.title)}</b> — ${escapeHTML(lastThreatRollResult.detail)}
        </div>
      ` : ''}

      <!-- Active Threats Tracker -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${(activeCampaign.threats || []).map(t => {
          const hasRecusa = (t.traits || []).includes('recusa_cair');
          const nextRecusa = Math.min(6, (t.at0PvRolls || 0) + 1);
          return `
            <div class="dossier-card p-3 rounded-sm space-y-2 ${t.defeated ? 'opacity-60 border-red-800' : ''}">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="font-mono text-xs font-black uppercase">${t.defeated ? '☠ ' : ''}${escapeHTML(t.name)}</div>
                  <div class="font-mono text-[10px] opacity-75">Guarda: ${t.guard} • PP: ${t.pp} • Desloc.: ${t.speed}</div>
                </div>
                <button onclick="removeThreat('${t.id}')" class="btn-ghost-danger text-xs px-1.5 py-0.5">✕</button>
              </div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="font-mono text-xs font-black text-red-700 dark:text-red-400">PV: ${t.pvCurrent}/${t.pvMax}</span>
                <button onclick="adjustThreatPV('${t.id}', -5)" class="btn-accent-pv px-2 py-0.5 text-[10px] rounded-sm">-5</button>
                <button onclick="adjustThreatPV('${t.id}', -1)" class="btn-accent-pv px-2 py-0.5 text-[10px] rounded-sm">-1</button>
                <button onclick="adjustThreatPV('${t.id}', 1)" class="btn-tactical px-2 py-0.5 text-[10px] rounded-sm">+1</button>
                <button onclick="rollThreatAction('${t.id}', 'atk')" class="btn-roll px-2 py-0.5 text-[10px] rounded-sm">⚔ Atacar</button>
                <button onclick="rollThreatAction('${t.id}', 'perc')" class="btn-roll px-2 py-0.5 text-[10px] rounded-sm">👁 Perc.</button>
              </div>
              ${(hasRecusa && t.pvCurrent <= 0 && !t.defeated) ? `
                <button onclick="rollThreatRecusaEmCair('${t.id}')" class="btn-danger w-full py-1.5 text-[11px] rounded-sm">
                  🎲 Testar Recusa em Cair (${nextRecusa}d6 — cai no 6)
                </button>
              ` : ''}
              <div class="text-[10px] opacity-80">
                ${(t.traits || []).map(trId => {
                  const tr = THREAT_TRAITS.find(x => x.id === trId);
                  return tr ? `<b>${escapeHTML(tr.name)}:</b> ${escapeHTML(tr.desc)}` : trId;
                }).join(' • ')}
              </div>
            </div>
          `;
        }).join('') || '<p class="text-xs opacity-60 italic">Nenhuma ameaça ativa no rastreador.</p>'}
      </div>

      <!-- Loot & Noise Generator -->
      <div class="dossier-box p-3.5 rounded-sm space-y-2.5">
        <h4 class="font-mono text-xs font-black uppercase border-b border-current pb-1.5">🎒 GERADOR DE SAQUE &amp; BARULHO</h4>
        <div class="flex flex-wrap gap-1.5">
          ${Object.entries(LOOT_TABLE).map(([k, v]) => `
            <button onclick="rollCampaignLoot('${k}')" class="btn-roll px-3 py-1.5 text-[11px] rounded-sm">🎲 Saquear: ${escapeHTML(v.name)}</button>
          `).join('')}
        </div>
        ${(activeCampaign.lootLog || []).length ? `
          <div class="space-y-1 max-h-36 overflow-y-auto">
            ${activeCampaign.lootLog.map(l => `
              <div class="dossier-card p-2 rounded-sm font-mono text-[11px]">
                <b>[${l.time}] ${escapeHTML(l.zone)}</b> (${l.rarity}, 1d6=${l.roll}): <span class="text-emerald-700 dark:text-emerald-400 font-bold">${escapeHTML(l.item)}</span> — ${escapeHTML(l.noise)}
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

// =============================================================================
// 14. EXPOSE HANDLERS TO WINDOW (COMPATIBLE WITH ES MODULES + INLINE HTML)
// =============================================================================
// =============================================================================
// MÓDULO PARANORMAL (SUPLEMENTO BETA 1.1)
// =============================================================================
function toggleParanormalMode() {
  if (!state) return;
  state.paranormalMode = !state.paranormalMode;
  showToast(state.paranormalMode
    ? '🕯 Modo Paranormal ATIVADO nesta ficha (Ocultismo, Rituais e Tipos/Arquétipos liberados).'
    : 'Modo Paranormal desativado nesta ficha.');
  saveAndRender();
}

function setTocadoAttr(attr) {
  if (!state) return;
  state.tocadoAttrChoice = attr === 'corpo' ? 'corpo' : 'alma';
  saveAndRender();
}

function getRitualEffectivePcCost(ritual) {
  let cost = ritual.pcCost || 0;
  if (hasArchAbility('economia_eterea')) cost = Math.max(1, cost - 1);
  if (state.tipo === 'sensitivo' && state.level >= 10 && ritual.degree === 1) cost = 1;
  return cost;
}

function learnRitual(ritualId) {
  if (!state || !ritualId) return;
  const list = state.knownRituals || [];
  if (list.includes(ritualId)) {
    showToast('Este ritual já está na sua memória.');
    return;
  }
  const ritual = PARANORMAL_RITUALS.find(r => r.id === ritualId);
  if (!ritual) return;
  state.knownRituals = [...list, ritualId];
  showToast(`🕯 Ritual aprendido: ${ritual.name}`);
  saveAndRender();
}

function forgetRitual(ritualId) {
  if (!state) return;
  state.knownRituals = (state.knownRituals || []).filter(id => id !== ritualId);
  saveAndRender();
}

function castRitual(ritualId) {
  if (!state) return;
  const ritual = PARANORMAL_RITUALS.find(r => r.id === ritualId);
  if (!ritual) return;

  const pcCost = getRitualEffectivePcCost(ritual);
  const stressCost = ritual.stressCost || 0;

  if (state.pcCurrent < pcCost) {
    showToast(`PC insuficiente! Este ritual custa ${pcCost} PC.`);
    return;
  }

  state.pcCurrent = Math.max(0, state.pcCurrent - pcCost);
  if (stressCost > 0) {
    addStress(stressCost, ritual.name);
  }

  const stats = getDerivedStats();
  const almaDie = stats.attrs.alma || 'd6';
  const ocultDie = getSkillDie('ocultismo');
  const r1 = rollDie(dieMax(almaDie));
  const r2 = rollDie(dieMax(ocultDie));
  const total = r1 + r2;
  const passed = total >= ritual.dt;
  const rolledOne = (r1 === 1 || r2 === 1);

  if (!passed) {
    addStress(1, `Falha em ${ritual.name}`);
  }
  if (rolledOne) {
    if (!state.fearDie) {
      state.fearDie = 'd6';
      showToast(`👁 Eco do Medo! Saiu 1 na conjuração de ${ritual.name} — Dado de Medo (d6) ativado!`);
    } else {
      addStress(1, `Eco do Medo (${ritual.name})`);
    }
  }

  showToast(
    `🕯 ${ritual.name} (ALMA ${almaDie} [${r1}] + Ocultismo ${ocultDie} [${r2}] = ${total} vs DT ${ritual.dt}) → ${passed ? 'SUCESSO!' : 'FALHOU (+1 Estresse)!'}`,
    5500
  );
  saveAndRender();
}

function toggleParanormalPower(powerId) {
  if (!state) return;
  const activeIds = getActiveParanormalPowerIds(state);
  const isCurrentlyActive = activeIds.includes(powerId);
  const milestones = [
    { key: 'lv2', lv: 2 },
    { key: 'lv4', lv: 4 },
    { key: 'lv5', lv: 5 },
    { key: 'lv8', lv: 8 },
    { key: 'lv9', lv: 9 },
    { key: 'lv12', lv: 12 }
  ];

  if (isCurrentlyActive) {
    state.paranormalPowers = (state.paranormalPowers || []).filter(id => id !== powerId);
    milestones.forEach(m => {
      if (state.genAbilities && state.genAbilities[m.key] === powerId) {
        state.genAbilities[m.key] = '';
      }
    });
  } else {
    if (!(state.paranormalPowers || []).includes(powerId)) {
      state.paranormalPowers = [...(state.paranormalPowers || []), powerId];
    }
    const alreadyInGen = milestones.some(m => (state.level || 1) >= m.lv && state.genAbilities && state.genAbilities[m.key] === powerId);
    if (!alreadyInGen) {
      const emptySlot = milestones.find(m => (state.level || 1) >= m.lv && !(state.genAbilities && state.genAbilities[m.key]));
      if (emptySlot) {
        state.genAbilities[emptySlot.key] = powerId;
      }
    }
  }

  const stats = getDerivedStats();
  if (state.stress > stats.maxStress) {
    state.stress = stats.maxStress;
  }
  saveAndRender();
}

function renderParanormalPanel(stats) {
  const panel = document.getElementById('paranormal-panel');
  if (!panel) return;
  if (!state || !state.paranormalMode) {
    panel.classList.add('hidden');
    panel.innerHTML = '';
    return;
  }
  panel.classList.remove('hidden');

  const almaMax = dieMax(stats.attrs.alma || 'd6');
  const ritualLimit = Math.floor(almaMax / 2);
  const knownIds = state.knownRituals || [];
  const activePowers = getActiveParanormalPowerIds(state);
  const availableRituals = PARANORMAL_RITUALS.filter(r => !knownIds.includes(r.id));

  panel.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-purple-700/60 pb-2 mb-3 gap-2">
      <div>
        <h3 class="font-mono text-sm font-black uppercase tracking-wider text-purple-700 dark:text-purple-400">🕯 MÓDULO PARANORMAL — RITUAIS &amp; CORRUPÇÃO</h3>
        <span class="font-mono text-[10px] opacity-75">Acesso universal (ALMA + Ocultismo) • Limite Mental: <b>${knownIds.length} / ${ritualLimit}</b> rituais • Estresse Máx: <b>${stats.maxStress}/6</b></span>
      </div>
      <div class="flex items-center gap-1.5 no-print">
        <select id="learn-ritual-select" class="dossier-input px-2 py-1 text-[11px] font-bold rounded-sm">
          <option value="">+ Aprender Ritual...</option>
          ${availableRituals.map(r => `<option value="${r.id}">Grau ${r.degree} — ${r.name} (DT ${r.dt} | ${r.pcCost} PC)</option>`).join('')}
        </select>
        <button onclick="learnRitual(document.getElementById('learn-ritual-select').value)" class="btn-accent-fear px-2.5 py-1 text-[11px] rounded-sm">Aprender</button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-7 space-y-2">
        <span class="block font-mono text-[10px] font-black uppercase opacity-75">Rituais na Memória (${knownIds.length}/${ritualLimit})</span>
        ${knownIds.length === 0
          ? `<div class="dossier-card p-3 rounded-sm text-xs opacity-75">Nenhum ritual aprendido ainda. Use o seletor acima para adicionar rituais encontrados em expedições.</div>`
          : knownIds.map(id => {
              const r = PARANORMAL_RITUALS.find(x => x.id === id);
              if (!r) return '';
              const pc = getRitualEffectivePcCost(r);
              return `
                <div class="dossier-card p-2.5 rounded-sm flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="font-mono text-[9px] font-black px-1.5 py-0.5 bg-purple-700 text-white rounded-sm uppercase">Grau ${r.degree}</span>
                      <span class="font-mono text-xs font-black">${escapeHTML(r.name)}</span>
                      <span class="font-mono text-[10px] opacity-75">DT ${r.dt} • ${pc} PC${r.stressCost ? ` + ${r.stressCost} Estresse` : ''}</span>
                    </div>
                    <p class="text-[11px] opacity-85 mt-1 leading-snug">${escapeHTML(r.desc)}</p>
                  </div>
                  <div class="flex items-center gap-1 shrink-0 no-print">
                    <button onclick="castRitual('${r.id}')" class="btn-accent-fear px-2 py-1 text-[10px] rounded-sm" title="Gasta PC e rola ALMA + Ocultismo contra DT ${r.dt}">🕯 Conjurar</button>
                    <button onclick="forgetRitual('${r.id}')" class="btn-tactical px-1.5 py-1 text-[10px] rounded-sm text-red-600 dark:text-red-400" title="Remover ritual">✕</button>
                  </div>
                </div>
              `;
            }).join('')
        }
      </div>

      <div class="lg:col-span-5 space-y-2">
        <span class="block font-mono text-[10px] font-black uppercase opacity-75">Poderes Paranormais (cada poder reduz -1 Estresse Máx.)</span>
        <div class="space-y-1.5">
          ${PARANORMAL_POWERS.map(p => {
            const active = activePowers.includes(p.id);
            return `
              <button onclick="toggleParanormalPower('${p.id}')" class="w-full text-left dossier-card p-2 rounded-sm border transition ${active ? 'border-purple-700 bg-purple-900/15 dark:bg-purple-950/40' : 'opacity-75 hover:opacity-100'}">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-mono text-[11px] font-black">${active ? '✓ ' : '+ '}${escapeHTML(p.name)}</span>
                  <span class="font-mono text-[9px] uppercase ${active ? 'text-purple-700 dark:text-purple-400 font-bold' : 'opacity-60'}">${active ? 'Ativo (-1 Estresse Máx)' : 'Disponível'}</span>
                </div>
                <p class="text-[10px] opacity-80 mt-0.5 leading-snug">${escapeHTML(p.desc)}</p>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

Object.assign(window, {
  triggerPWAInstall,
  toggleTheme,
  togglePlayMode,
  toggleParanormalMode,
  setTocadoAttr,
  wizardToggleParanormal,
  wizardSetTocadoAttr,
  learnRitual,
  forgetRitual,
  castRitual,
  toggleParanormalPower,
  openRulesModal,
  closeRulesModal,
  loginWithGoogle,
  logoutGoogle,
  manualCloudRefresh,
  renderLibrary,
  createNewCharacterInLibrary,
  createRicardoInLibrary,
  openCharacterFromLibrary,
  returnToLibrary,
  duplicateCharacterInLibrary,
  askDeleteCharacter,
  closeConfirmDelete,
  confirmDeleteCharacter,
  exportAllLibrary,
  exportSingleFromLibrary,
  exportCurrentCharacter,
  importToLibrary,
  switchPage,
  updateField,
  changeTipo,
  changeEstilo,
  changeArquetipo,
  changeLevel,
  toggleFreeMode,
  setBaseAttribute,
  adjustAttrDelta,
  adjustResource,
  setResource,
  toggleDyingRound,
  setDyingExcess,
  stabilizeSurvivor,
  toggleCover,
  toggleReaction,
  rollDodge,
  setFearDie,
  rollTempStress,
  rollPermStress,
  spendPC,
  addStress,
  toggleStressPip,
  triggerMentalCollapse,
  toggleWillPip,
  spendWillpower,
  toggleCondition,
  toggleTipoSkillChoice,
  adjustSkillDelta,
  setPermanentStress,
  setPermanentStressTarget,
  openAbilityPickerModal,
  closeAbilityPickerModal,
  confirmPickAbility,
  openAlertRestModal,
  closeAlertRestModal,
  executeAlertRest,
  takeSafeRest,
  openCatalogModal,
  closeCatalogModal,
  setCatalogCategory,
  renderCatalogItems,
  addFromCatalog,
  openCustomItemModal,
  closeCustomItemModal,
  addCustomItem,
  changeItemQty,
  removeItem,
  attackWithWeapon,
  fireWeapon,
  reloadWeapon,
  toggleBroken,
  useChainsawFuel,
  toggleEquipArmor,
  adjustVestPP,
  useMedkit,
  useAdrenaline,
  consumeItemUnit,
  toggleItemSwitch,
  toggleHolster,
  toggleSling,
  openRollerModal,
  activatePreRollAbility,
  togglePreRollFlag,
  useCacadorEficiente,
  useImprovisoOnDie,
  useLeituraFriaOnDie,
  useParanoia,
  useMenteBlindada,
  useRoteiroImprovisado,
  useDuroNaQueda,
  useDuroDeMatar,
  closeRollerModal,
  updateRollerPreview,
  executeDeclinioRoll,
  surrenderToFear,
  rerollWithWillpower,
  tacticalNudge,
  clearRollHistory,
  rollBalanceTest,
  spendBalanceDie,
  resetBalancePool,
  startStealthScene,
  reinforceStealth,
  removeStealthCoord,
  clearStealth,
  checkGuardPerception,
  startLockpick,
  submitLockGuess,
  resetLockpick,
  addSoloHackDie,
  removeSoloHackDie,
  setSoloHackDieAt,
  updateSoloHackConfig,
  rollSoloAntihackingSeparately,
  startHacking,
  submitHackGuess,
  resetHacking,
  toggleTempStressPicker,
  addManualTempStress,
  removeTempStressEffect,
  renderSkills,
  toggleTrainedOnlySkills,
  startNewCombatRound,
  openDamageModal,
  closeDamageModal,
  updateDamagePreview,
  applyIncomingDamage,
  openCreationWizard,
  closeCreationWizard,
  wizardGoToStep,
  wizardPrevStep,
  wizardNextStep,
  wizardUpdateDraftField,
  wizardSelectTipo,
  wizardSelectEstilo,
  wizardSelectArquetipo,
  wizardSelectArchAbility,
  wizardSetD6Attr,
  wizardToggleSkill,
  wizardFilterArch,
  finishCreationWizard,
  adjustItemUses,
  setInfectionStage,
  rollSeriousInjury,
  removeSeriousInjury,
  openCampaignQuickAccess,
  createNewCampaign,
  joinCampaignByCode,
  openSavedCampaign,
  leaveActiveCampaign,
  removeSavedCampaignMeta,
  copyCampaignInvite,
  setCampaignSubtab,
  toggleLocalGmPreview,
  linkCurrentSurvivorToCampaign,
  removeRosterMember,
  openCampaignLockpick,
  submitCampaignLockGuess,
  openCampaignHacking,
  submitCampaignHackGuess,
  openCampaignStealth,
  rollCampaignStealthGuard,
  closeCampaignScene,
  updateSettlementField,
  toggleSettlementDevPlan,
  toggleSettlementImprovement,
  runSettlementCycle,
  addSettlementNPC,
  setSettlementNPCRelation,
  removeSettlementNPC,
  changeVehicleModel,
  updateVehicleField,
  rollVehicleCollision,
  toggleCampaignOptionalRule,
  exportCampaignJSON,
  importCampaignJSON,
  addThreatFromPreset,
  addCustomThreat,
  adjustThreatPV,
  rollThreatRecusaEmCair,
  rollThreatAction,
  removeThreat,
  rollCampaignLoot,
  setSoloLockPinDie,
  addSoloLockPin,
  removeSoloLockPin,
  setSoloLockPreset,
  setGmLockPinDie,
  addGmLockPin,
  removeGmLockPin,
  setGmLockPreset,
  addGmHackDie,
  removeGmHackDie,
  setGmHackDieAt,
  linkSurvivorToCampaign,
  rollCampaignAntihackingSeparately
});

document.addEventListener('DOMContentLoaded', init);
