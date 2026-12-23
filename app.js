// Échappement de tout texte inséré dans du HTML (noms de professeurs, matières, classes saisis ou importés).
function escHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
// Texte passé en argument dans un attribut onclick="f(...)" : chaîne JSON, puis échappée pour l'attribut.
function jsArg(value) {
    return escHtml(JSON.stringify(String(value == null ? "" : value)));
}

/**
 * DHG MANAGER V2 - Version Finale
 */

const PRESETS = {
    'college': {
        levels: [
            { level: "6ème", students: 0, div: 0, target: 28.0 },
            { level: "5ème", students: 0, div: 0, target: 29.0 },
            { level: "4ème", students: 0, div: 0, target: 29.0 },
            { level: "3ème", students: 0, div: 0, target: 29.0 }
        ],
        subjects: {
            "Français": {"6ème":4.5,"5ème":4.5,"4ème":4.5,"3ème":4}, "Maths": {"6ème":4.5,"5ème":3.5,"4ème":3.5,"3ème":3.5},
            "Hist-Géo": {"6ème":3,"5ème":3,"4ème":3,"3ème":3.5}, "LV1 Anglais": {"6ème":4,"5ème":3,"4ème":3,"3ème":3},
            "LV2 Espagnol": {"6ème":0,"5ème":2.5,"4ème":2.5,"3ème":2.5}, "SVT": {"6ème":2,"5ème":1.5,"4ème":1.5,"3ème":1.5},
            "Phys-Chi": {"6ème":2,"5ème":1.5,"4ème":1.5,"3ème":1.5}, "Techno": {"6ème":0,"5ème":1.5,"4ème":1.5,"3ème":1.5},
            "EPS": {"6ème":4,"5ème":3,"4ème":3,"3ème":3}, "Arts Plast.": {"6ème":1,"5ème":1,"4ème":1,"3ème":1},
            "Education Musicale": {"6ème":1,"5ème":1,"4ème":1,"3ème":1}, 
            "LCA Latin": {"6ème":0,"5ème":2,"4ème":2,"3ème":2},
            "Autonomie EPLE": { "6ème": 0, "5ème": 0, "4ème": 0, "3ème": 0 },
            "UNSS": { "6ème": 0, "5ème": 0, "4ème": 0, "3ème": 0 }
        }
    },
    'lgt': {
        levels: [
            { level: "2nde", students: 0, div: 0, target: 29.0 },
            { level: "1ère", students: 0, div: 0, target: 28.0 },
            { level: "Terminale", students: 0, div: 0, target: 28.0 }
        ],
        subjects: {
            "Français": {"2nde":4, "1ère":4, "Terminale":0}, "Philosophie": {"2nde":0, "1ère":0, "Terminale":4},
            "Hist-Géo": {"2nde":3, "1ère":3, "Terminale":3}, "LVA": {"2nde":3, "1ère":2.5, "Terminale":2},
            "LVB": {"2nde":2.5, "1ère":2, "Terminale":2}, "SES": {"2nde":1.5, "1ère":0, "Terminale":0},
            "Maths (TC)": {"2nde":4, "1ère":0, "Terminale":0}, "Phys-Chi (TC)": {"2nde":3, "1ère":0, "Terminale":0},
            "SVT (TC)": {"2nde":1.5, "1ère":0, "Terminale":0}, "EPS": {"2nde":2, "1ère":2, "Terminale":2},
            "Ens. Scientifique": {"2nde":0, "1ère":2, "Terminale":2}, "EMC": {"2nde":0.5, "1ère":0.5, "Terminale":0.5},
            "Autonomie EPLE": { "2nde": 0, "1ère": 0, "Terminale": 0 },
            "UNSS": { "2nde": 0, "1ère": 0, "Terminale": 0 }
        }
    },
    'lp': {
        levels: [{ level: "2nde BacPro", students: 0, div: 0, target: 30.0 }],
        subjects: { 
            "Lettres-Hist": {"2nde BacPro": 4}, "Maths-Sciences": {"2nde BacPro": 4}, "EPS": {"2nde BacPro": 2}, 
            "Autonomie EPLE": { "2nde BacPro": 0 }, "UNSS": { "2nde BacPro": 0 }
        }
    }
};

const SUBJECT_MAPPING = {
    // Lettres & Langues
    "LET MODERN": "Français", "FRANCAIS": "Français", "LETTRES MODERNES": "Français",
    "LITT.  MODERNES": "Français", "MODERN": "Français",
    "LET CLASS": "LCA Latin", "LITT. CLASSIQUES": "LCA Latin", "CLASS": "LCA Latin",
    "ANGLAIS": "LV1 Anglais", "ESPAGNOL": "LV2 Espagnol", 
    "ALLEMAND": "LV2 Allemand", "ITALIEN": "LV2 Italien",
    "ANGLAIS LCE": "LV1 Anglais", "LANGUE ET LITTERATURE ANGLAISE": "LV1 Anglais",
    "LATIN": "LCA Latin", "GREC": "LCA Grec",
    
    // Sciences
    "MATHEMATIQ": "Maths", "MATHEMATIQUES": "Maths", "MATHS": "Maths",
    "S. V. T.": "SVT", "SC. VIE TERRE": "SVT", "SVT": "SVT",
    "PHY.CHIMIE": "Phys-Chi", "PHYSIQUE-CHIMIE": "Phys-Chi", "SC. PHYSIQUES": "Phys-Chi",
    "TECHNOLOGI": "Techno", "TECHNOLOGIE": "Techno", "TECHNO": "Techno",
    "MATHS-SCIENCES": "Maths-Sciences",
    
    // Humanités & Arts
    "HIST. GEO.": "Hist-Géo", "HISTOIRE-GEOGRAPHIE": "Hist-Géo", "HISTOIRE-GEO": "Hist-Géo",
    "ARTS PLAST": "Arts Plast.", "ARTS PLASTIQUES": "Arts Plast.", "PLAST": "Arts Plast.",
    "EDU MUSICA": "Education Musicale", "EDUCATION MUSICALE": "Education Musicale", "MUSIQUE": "Education Musicale", "MUSICA": "Education Musicale",
    
    // Sport & Autres
    "E. P. S": "EPS", "EPS": "EPS", "ED. PHYS. SPORT.": "EPS",
    "DOCUMENTA": "Documentation", "DOCUMENTATION": "Documentation"
};

// --- FONCTION CORRECTIVE POUR LES NOMS DE CLASSES ---
// --- NOUVELLE FONCTION DE PRÉFIXE (ANTI-CONFLIT TST2S) ---
function getLevelPrefix(name) {
    if (!name) return "";
    
    // 1. Si le nom COMMENCE par un chiffre (ex: "2nde", "6ème")
    // On prend juste ce chiffre.
    if (/^[0-9]/.test(name)) {
        return name.match(/^[0-9]+/)[0];
    }
    
    // 2. Sinon (ex: "TST2S", "BTS", "UPE2A")
    // On prend les 3 premiers caractères en majuscules.
    // TST2S deviendra "TST" (et non plus "2")
    return name.substring(0, 3).toUpperCase();
}

// --- FONCTION MAÎTRESSE : GÉNÈRE TOUS LES PRÉFIXES UNIQUES ---
function getAllUniquePrefixes() {
    const uniquePrefixes = [];
    const usedRegistry = {};

    DATA.structure.forEach(lvl => {
        // 1. On calcule le préfixe de base (ex: "1")
        let p = getLevelPrefix(lvl.level);
        
        // 2. S'il est déjà pris, on cherche une variante (ex: "12", "13", "14")
        if (usedRegistry[p]) {
            let suffix = 2;
            let candidate = p + suffix;
            while (usedRegistry[candidate]) {
                suffix++;
                candidate = p + suffix;
            }
            p = candidate;
        }
        
        // 3. On valide ce préfixe
        usedRegistry[p] = true;
        uniquePrefixes.push(p);
    });
    
    // Retourne la liste des préfixes dans l'ordre des niveaux
    // Ex: ["6", "5", "4", "3", "2", "1", "12", "T"]
    return uniquePrefixes;
}

let DATA = null;
let chartInstance = null;
let showRhCodes = false;


// --- SYSTEME UNDO / REDO ---
let undoStack = [];
let redoStack = [];
const MAX_STACK_SIZE = 50;

let restoringState = false; // vrai pendant Annuler / Rétablir : le réaffichage ne crée pas d'étape

function pushState() {
    if (!DATA || restoringState) return;
    const state = JSON.stringify(DATA);
    if (undoStack.length > 0 && undoStack[undoStack.length - 1] === state) {
        return;
    }
    undoStack.push(state);
    if (undoStack.length > MAX_STACK_SIZE) {
        undoStack.shift();
    }
    redoStack = []; // Reset redo stack on new action
    updateUndoRedoButtons();
}

function undo() {
    if (undoStack.length <= 1) return;
    document.activeElement?.blur?.(); // valide la case en cours avant de revenir en arrière
    const currentState = undoStack.pop();
    redoStack.push(currentState);
    const prevState = undoStack[undoStack.length - 1];
    DATA = JSON.parse(prevState);
    localStorage.setItem('DHG_Data_V9', prevState);
    restoringState = true;
    try { updateAllAfterStateChange(); } finally { restoringState = false; }
    updateUndoRedoButtons();
}

function redo() {
    if (redoStack.length === 0) return;
    const nextState = redoStack.pop();
    undoStack.push(nextState);
    DATA = JSON.parse(nextState);
    localStorage.setItem('DHG_Data_V9', nextState);
    restoringState = true;
    try { updateAllAfterStateChange(); } finally { restoringState = false; }
    updateUndoRedoButtons();
}

function updateUndoRedoButtons() {
    const btnUndo = document.getElementById('btn-undo');
    const btnRedo = document.getElementById('btn-redo');
    if (btnUndo) btnUndo.disabled = (undoStack.length <= 1);
    if (btnRedo) btnRedo.disabled = (redoStack.length === 0);
}

function updateAllAfterStateChange() {
    if (typeof calculateNeeds === 'function') calculateNeeds();
    if (typeof renderStructure === 'function') renderStructure();
    if (typeof renderGridSystem === 'function') renderGridSystem();
    if (typeof renderRH === 'function') renderRH();
    if (typeof renderSubjectsConfig === 'function') renderSubjectsConfig();
    if (typeof calculateRecap === 'function') calculateRecap();
    if (typeof renderScenariosTable === 'function') renderScenariosTable();
    if (typeof calculateBudget === 'function') calculateBudget();
    if (typeof renderDiagnosticTable === 'function') renderDiagnosticTable();
    if (typeof renderPPSummaryTable === 'function') renderPPSummaryTable();
    if (typeof calculateRoomsOccupancy === 'function') calculateRoomsOccupancy();
    if (typeof runStressTest === 'function') runStressTest(document.getElementById('stress-test-input')?.value || -10);
        calculateBudget();
        renderDiagnosticTable();
    
    // Refresh active section specifically
    const activeSection = document.querySelector('.section.active');
    if (activeSection) {
        const id = activeSection.id;
        if (id === 'dashboard' && typeof drawDashboardChart === 'function') {
            drawDashboardChart();
        } else if (id === 'ventilation' && typeof renderGridSystem === 'function') {
            renderGridSystem();
        } else if (id === 'pilotage' && typeof renderRHDisc === 'function') {
            renderRHDisc();
        } else if (id === 'professeurs' && typeof renderRH === 'function') {
            renderRH();
        } else if (id === 'equipes' && typeof renderTeams === 'function') {
            renderTeams();
        } else if (id === 'repartition' && typeof renderRepartition === 'function') {
            renderRepartition();
        } else if (id === 'recap' && typeof calculateRecap === 'function') {
            calculateRecap();
        } else if (id === 'matieres' && typeof renderSubjectsConfig === 'function') {
            renderSubjectsConfig();
        } else if (id === 'eds' && typeof renderEDS === 'function') {
            renderEDS();
        }
    }
}

// --- GESTION DU THEME SOMBRE ---
function initTheme() {
    const savedTheme = localStorage.getItem('DHG_Theme') || 'light';
    const btn = document.getElementById('theme-toggle-btn');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        if (btn) btn.innerHTML = '☀️ Mode Clair';
    } else {
        document.body.classList.remove('dark-mode');
        if (btn) btn.innerHTML = '🌓 Mode Sombre';
    }
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('DHG_Theme', isDark ? 'dark' : 'light');
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) btn.innerHTML = isDark ? '☀️ Mode Clair' : '🌓 Mode Sombre';
}

window.onload = function() {
    // Tentative de récupération de la sauvegarde
    if(localStorage.getItem('DHG_Data_V9')) {
        try { DATA = JSON.parse(localStorage.getItem('DHG_Data_V9')); } catch(e) {}
    }
    
    if(DATA) {
        // Vérification des structures de données existantes
        if(!DATA.subjectMeta) DATA.subjectMeta = {};

        // Restauration des scénarios embarqués dans la sauvegarde
        if (Array.isArray(DATA._scenarios) && !localStorage.getItem('DHG_Scenarios')) {
            localStorage.setItem('DHG_Scenarios', JSON.stringify(DATA._scenarios));
        }

        // --- AJOUT SPÉCIFIQUE POUR LE MENU ÉQUIPES ---
        // Initialise le stockage des affectations profs/classes si inexistant
        if(!DATA.assignments) DATA.assignments = {}; 
        // ---------------------------------------------

        // Initialisation des modes par défaut pour les matières (si manquant)
        DATA.subjects.forEach(s => {
            if(!DATA.subjectMeta[s]) DATA.subjectMeta[s] = {};
            if(!DATA.subjectMeta[s].mode) {
                DATA.subjectMeta[s].mode = 'div';
                DATA.subjectMeta[s].levels = getDefaultActiveLevels(s);
                DATA.subjectMeta[s].etab = 0;
                DATA.subjectMeta[s].volLevel = {};
            }
        });
        checkAndFixData();
        // Masquer l'écran d'accueil et lancer l'interface
        document.getElementById('setup-overlay').style.display = 'none';
        initYearSelector();
        initUI();
        initTheme();
        pushState();
        calculateRecap(); // Alimente les KPI du tableau de bord (conso, HP, HSA, marge)
        if (typeof drawDashboardChart === 'function') drawDashboardChart();
        renderScenariosTable();
        calculateBudget();
        renderDiagnosticTable();
        calculateRoomsOccupancy();
        runStressTest(document.getElementById('stress-test-input')?.value || -10);
    } else {
        // Pas de données : Afficher l'écran de configuration
        document.getElementById('setup-overlay').style.display = 'flex';
        initTheme();
    }
};

function getDefaultActiveLevels(s) {
    if(!DATA || !DATA.structure) return [];
    let all = DATA.structure.map(l => l.level);
    if(s.includes("Techno") || s.includes("Espagnol") || s.includes("LV2")) {
        return all.filter(l => !l.includes("6"));
    }
    if(s.includes("Philosophie")) {
        return all.filter(l => l.toLowerCase().includes("term"));
    }
    return all;
}

function initData(type) {
    const preset = PRESETS[type];
    const currentYear = new Date().getFullYear();
    DATA = {
        type: type,
        config: { year: currentYear, total: 0, hp: 0, hsa: 0 },
        structure: JSON.parse(JSON.stringify(preset.levels)),
        additionalMeans: { total: 0 },
        subjects: Object.keys(preset.subjects),
        subjectMeta: {},
        levelConfig: {},
        classOverrides: {},
        classNames: {}, 
        teachers: [],
        recapComments: {},
        assignments: {},
        // NOUVEAU : Stockage des EDS
        eds: {
            premiere: [],
            terminale: []
        }
    };
    
    DATA.subjects.forEach(s => {
        DATA.subjectMeta[s] = {
            mode: 'div',
            levels: getDefaultActiveLevels(s),
            etab: 0,
            volLevel: {},
            parent: "",
            code: ""
        };
        
        if(s.includes("Latin") || s.includes("LCA")) DATA.subjectMeta[s].parent = "Français";
        
        if(s === "UNSS") {
            DATA.subjectMeta[s].mode = 'etab';
            DATA.subjectMeta[s].etab = 3;
            DATA.subjectMeta[s].parent = "EPS";
        }
    });

    DATA.structure.forEach(lvl => {
        DATA.levelConfig[lvl.level] = {};
        DATA.subjects.forEach(s => {
            const hrs = preset.subjects[s]?.[lvl.level] || 0;
            DATA.levelConfig[lvl.level][s] = {base: hrs, marge: 0, coef: 1.0};
        });
    });
    
    saveData();
    document.getElementById('setup-overlay').style.display = 'none';
    initYearSelector();
    initUI();
}

async function changeEpleType() {
    if((await uiConfirm("⚠️ Attention : Changer de type d'établissement va réinitialiser les données actuelles.\n\nAvez-vous pensé à sauvegarder ?\n\nConfirmer le changement ?"))) {
        localStorage.removeItem('DHG_Data_V9');
        location.reload();
    }
}

function initYearSelector() {
    const select = document.getElementById('dash-year');
    const yNow = new Date().getFullYear();
    const saved = DATA.config.year || yNow;
    select.innerHTML = '';
    for(let y = saved - 1; y <= saved + 5; y++) { let opt = new Option(y, y); if(y == saved) opt.selected = true; select.appendChild(opt); }
}

function initUI() {
    // Le module Spécialités & EDS ne concerne que le lycée général et technologique
    const menuEds = document.getElementById('menu-eds');
    if (menuEds) menuEds.style.display = DATA.type === 'college' ? 'none' : '';
    document.getElementById('global-dhg-display').value = DATA.config.total;
    document.getElementById('global-hp').value = DATA.config.hp;
    document.getElementById('global-hsa').value = DATA.config.hsa;
    if(!DATA.classNames) DATA.classNames = {}; 
    renderStructure(); renderGridSystem(); renderRH(); calculateRecap();
    renderSubjectsConfig();
}

// Menu repliable sur téléphone
function basculerMenu(force) {
    const ouvert = typeof force === 'boolean' ? force : !document.body.classList.contains('menu-ouvert');
    document.body.classList.toggle('menu-ouvert', ouvert);
    const b = document.querySelector('.menu-toggle');
    if (b) b.setAttribute('aria-expanded', String(ouvert));
}

// Accessibilité : donne un nom aux champs générés sans étiquette (en-tête de colonne + libellé de ligne),
// et rend focalisables au clavier les zones qui défilent.
function nommerChampsSansEtiquette(racine = document) {
    racine.querySelectorAll('input:not([type=hidden]):not([type=file]), select, textarea').forEach(el => {
        if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.title) return;
        if (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) return;
        if (el.closest('label')) return;
        let nom = el.placeholder || '';
        const td = el.closest('td, th');
        if (!nom && td) {
            const tr = td.parentElement;
            const table = td.closest('table');
            const idx = Array.prototype.indexOf.call(tr.children, td);
            const enTetes = table ? table.querySelectorAll('thead tr:last-child th, thead tr:last-child td') : [];
            const col = enTetes[idx] ? enTetes[idx].innerText.trim() : '';
            const ligne = tr.children[0] && tr.children[0] !== td ? tr.children[0].innerText.trim() : '';
            nom = [ligne, col].filter(Boolean).join(' — ');
        }
        if (!nom) {
            const prec = el.previousElementSibling;
            if (prec && prec.innerText) nom = prec.innerText.trim();
        }
        el.setAttribute('aria-label', (nom || 'Valeur').replace(/\s+/g, ' ').slice(0, 120));
    });
    racine.querySelectorAll('.grid-wrapper, .team-table, [style*="overflow"]').forEach(z => {
        if (z.scrollWidth > z.clientWidth + 2 || z.scrollHeight > z.clientHeight + 2) {
            if (!z.hasAttribute('tabindex')) z.setAttribute('tabindex', '0');
        }
    });
}
let minuteurEtiquettes = null;
new MutationObserver(() => {
    clearTimeout(minuteurEtiquettes);
    minuteurEtiquettes = setTimeout(() => nommerChampsSansEtiquette(), 60);
}).observe(document.documentElement, { childList: true, subtree: true });

function nav(id, btn) {
    if (window.matchMedia('(max-width: 900px)').matches) basculerMenu(false);
    // Blocage si EDS cliqué en mode collège
    if(id === 'eds' && DATA.type === 'college') {
        uiAlert("Ce module est réservé aux structures Lycée (EDS/Spécialités).");
        return;
    }

    document.querySelectorAll('.section').forEach(el => el.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    
    document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('active'));
    if(btn) btn.classList.add('active');
    
    if(id === 'dashboard') { calculateRecap(); drawDashboardChart(); }
    else if(id === 'ventilation') renderGridSystem();
    else if(id === 'pilotage') renderRHDisc();
    else if(id === 'professeurs') renderRH();
    else if(id === 'equipes') renderTeams();
	else if(id === 'repartition') renderRepartition(); 
    else if(id === 'recap') calculateRecap();
    else if(id === 'matieres') renderSubjectsConfig();
    else if(id === 'eds') renderEDS();
}

function drawDashboardChart() {
    const canvas = document.getElementById('dhgChart');
    if(!canvas || canvas.offsetParent === null) return; 

    const totN = parseFloat(document.getElementById('dash-conso').innerText) || 0;
    const glo = parseFloat(document.getElementById('dash-total-dhg').innerText) || 0;
    const solde = glo - totN;

    const ctx = canvas.getContext('2d');
    if(chartInstance) chartInstance.destroy();
    
    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Consommé', 'Dispo', 'Déficit'],
            datasets: [{
                data: [
                    Math.min(totN, glo), 
                    Math.max(0, solde), 
                    solde < 0 ? Math.abs(solde) : 0
                ],
                backgroundColor: ['#1f5f9a', '#1f7a45', '#b3261e']
            }]
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false,
            animation: { duration: 500 }
        }
    });
}

async function addNewLevel() {
    const name = (await uiPrompt("Nom du niveau (ex: BTS 1) ?"));
    if(!name) return;
    if(DATA.structure.some(l => l.level === name)) { (await uiAlert("Existe déjà !")); return; }
    DATA.structure.push({ level: name, students: 0, div: 0, target: 29.0 });
    DATA.levelConfig[name] = {};
    DATA.subjects.forEach(s => DATA.levelConfig[name][s] = {base:0, marge:0, coef:1.0});
    saveData(); renderStructure(); renderGridSystem();
}
async function renameLevel(idx) {
    const lvl = DATA.structure[idx];
    const oldName = lvl.level;
    
    const newName = (await uiPrompt("Renommer " + oldName + " en :", oldName));
    if (!newName || newName === oldName) return;

    // 1. On calcule les préfixes AVANT et APRÈS le changement
    // (Nécessite la fonction getLevelPrefix ajoutée précédemment)
    const oldPrefix = getLevelPrefix(oldName); 
    const newPrefix = getLevelPrefix(newName);

    // 2. "Geler" les noms actuels des classes
    // Si une classe s'appelle "6A" par défaut, on enregistre "6A" comme nom fixe.
    // Ainsi, même si le code interne devient "N6A", l'affichage restera "6A".
    if (!DATA.classNames) DATA.classNames = {};
    for (let i = 0; i < lvl.div; i++) {
        const oldId = `${oldPrefix}${String.fromCharCode(65 + i)}`;
        // Si aucun nom personnalisé n'existe, on force le nom actuel
        if (!DATA.classNames[oldId]) {
            DATA.classNames[oldId] = oldId;
        }
    }

    // 3. Appliquer le nouveau nom au niveau
    lvl.level = newName;

    // 4. Migrer la configuration du niveau (Matières)
    if (DATA.levelConfig[oldName]) {
        DATA.levelConfig[newName] = JSON.parse(JSON.stringify(DATA.levelConfig[oldName]));
        delete DATA.levelConfig[oldName];
    }
    
    // Mettre à jour les références dans les Méta-données des matières (si utilisé en mode "niveau")
    DATA.subjects.forEach(s => {
        if (DATA.subjectMeta[s].levels && DATA.subjectMeta[s].levels.includes(oldName)) {
            const i = DATA.subjectMeta[s].levels.indexOf(oldName);
            DATA.subjectMeta[s].levels[i] = newName;
        }
        if (DATA.subjectMeta[s].volLevel && DATA.subjectMeta[s].volLevel[oldName]) {
            DATA.subjectMeta[s].volLevel[newName] = DATA.subjectMeta[s].volLevel[oldName];
            delete DATA.subjectMeta[s].volLevel[oldName];
        }
    });

    // 5. MIGRATION DES CLASSES (Noms & Heures personnalisées)
    // On doit déplacer les données de l'ancien ID (ex: "6A") vers le nouvel ID (ex: "N6A")
    // tout en gardant le nom d'affichage "6A".
    
    if (oldPrefix !== newPrefix) {
        // Migration des noms de classes
        const newClassNames = { ...DATA.classNames };
        Object.keys(DATA.classNames).forEach(key => {
            if (key.startsWith(oldPrefix)) {
                // On crée la nouvelle clé (ex: remplace '6' par 'N6' au début)
                // Attention : on utilise une regex pour ne remplacer que le début
                const newKey = key.replace(new RegExp('^' + oldPrefix), newPrefix);
                newClassNames[newKey] = DATA.classNames[key]; // On garde la valeur (le nom affiché)
                delete newClassNames[key]; // On supprime l'ancienne clé
            }
        });
        DATA.classNames = newClassNames;

        // Migration des surcharges horaires (Overrides)
        if (DATA.classOverrides) {
            const newOverrides = { ...DATA.classOverrides };
            Object.keys(DATA.classOverrides).forEach(key => {
                if (key.startsWith(oldPrefix)) {
                    const newKey = key.replace(new RegExp('^' + oldPrefix), newPrefix);
                    newOverrides[newKey] = DATA.classOverrides[key];
                    delete newOverrides[key];
                }
            });
            DATA.classOverrides = newOverrides;
        }
        
        // Migration des affectations Professeurs (Équipes Pédagogiques)
        if (DATA.assignments) {
            const newAssignments = { ...DATA.assignments };
            Object.keys(DATA.assignments).forEach(key => {
                // key est sous forme "CLASSE_PROFINDEX" (ex: "6A_12")
                const parts = key.split('_');
                const cId = parts[0];
                if (cId.startsWith(oldPrefix)) {
                    const newCId = cId.replace(new RegExp('^' + oldPrefix), newPrefix);
                    const newKey = `${newCId}_${parts[1]}`;
                    newAssignments[newKey] = DATA.assignments[key];
                    delete newAssignments[key];
                }
            });
            DATA.assignments = newAssignments;
        }
    }

    saveData();
    renderStructure();
    renderGridSystem();
    renderSubjectsConfig();
    // Rafraîchir les onglets si nécessaire
    if (document.getElementById('equipes').classList.contains('active')) renderTeams();
}
async function deleteLevel(idx) {
    const lvlName = DATA.structure[idx].level;
    if((await uiConfirm(`Supprimer le niveau "${lvlName}" ?`))) {
        DATA.structure.splice(idx, 1);
        delete DATA.levelConfig[lvlName];
        saveData(); renderStructure(); renderGridSystem();
    }
}

function renderStructure() {
    const tbody = document.getElementById('structure-body');
    tbody.innerHTML = '';
    let totEleves = 0, totDiv = 0, totHeures = 0;
    
    // ON RÉCUPÈRE LES PRÉFIXES UNIQUES ICI
    const allPrefixes = getAllUniquePrefixes();

    DATA.structure.forEach((lvl, idx) => {
        const besoin = lvl.div * lvl.target;
        totEleves += lvl.students; totDiv += lvl.div; totHeures += besoin;
        
        const avg = lvl.div > 0 ? (lvl.students / lvl.div) : 0;
        const threshold = getThresholdLimit(lvl.level, DATA.type);
        let alertHTML = '';
        if (avg > threshold) {
            alertHTML = `<span style="background:var(--danger); color:white; padding:2px 6px; border-radius:10px; font-size:0.75rem; margin-left:6px;" title="Seuil dépassé (${escHtml(threshold)} max)">⚠️ Dépassement (${escHtml(threshold)} max)</span>`;
        } else if (lvl.div > 0 && avg >= threshold - 2) {
            alertHTML = `<span style="background:var(--accent); color:white; padding:2px 6px; border-radius:10px; font-size:0.75rem; margin-left:6px;" title="Seuil proche (${escHtml(threshold)} max)">⚠️ Proche seuil</span>`;
        }

        tbody.innerHTML += `<tr>
            <td><b>${escHtml(lvl.level)}</b></td>
            <td><input type="number" value="${escHtml(lvl.students)}" onchange="updStruct(${escHtml(idx)},'students',this.value)"></td>
            <td><input type="number" value="${escHtml(lvl.div)}" onchange="updStruct(${escHtml(idx)},'div',this.value)"></td>
            <td>${lvl.div>0 ? avg.toFixed(1) : 0}${alertHTML}</td>
            <td><input type="number" value="${escHtml(lvl.target)}" step="0.5" style="background:#fffbe6; font-weight:bold; text-align:center;" onchange="updStruct(${escHtml(idx)},'target',this.value)"></td>
            <td style="font-weight:bold; color:var(--primary)">${besoin.toFixed(1)} h</td>
            <td>
                <div style="display:flex; gap:5px; justify-content:center;">
                    <button class="btn-sm" style="background:#e2e8f0; color:#1e293b;" onclick="simulateDivDelta(${escHtml(idx)}, -1)" title="Simuler -1 division">-1 div</button>
                    <button class="btn-sm" style="background:#dbeafe; color:#1e40af;" onclick="simulateDivDelta(${escHtml(idx)}, 1)" title="Simuler +1 division">+1 div</button>
                    <button class="btn-sm btn-warning" onclick="renameLevel(${escHtml(idx)})">✏️</button>
                    <button class="btn-sm btn-danger" onclick="deleteLevel(${escHtml(idx)})">🗑️</button>
                </div>
            </td>
        </tr>`;
    });

    if(!DATA.additionalMeans) DATA.additionalMeans = { total: 0 };
    const suppTotal = parseFloat(DATA.additionalMeans.total || 0);
    totHeures += suppTotal;

    tbody.innerHTML += `
    <tr class="row-supp">
        <td colspan="4" style="text-align:right; font-weight:bold; font-style:italic;">
            Moyens supplémentaires :
        </td>
        <td>
            <div class="supp-label-group">
                <input type="number" class="input-supp" value="${escHtml(suppTotal)}" onchange="updSupp(this.value)">
            </div>
        </td>
        <td style="font-weight:bold;">${suppTotal.toFixed(1)} h</td>
        <td></td>
    </tr>
    `;

    const moyGen = totDiv > 0 ? (totEleves / totDiv).toFixed(1) : 0;
    tbody.innerHTML += `<tr class="structure-total-row"><td>TOTAL GÉNÉRAL</td><td>${escHtml(totEleves)}</td><td>${escHtml(totDiv)}</td><td>${escHtml(moyGen)}</td><td style="text-align:right;">Total Moyens :</td><td style="color:#f1c40f;">${totHeures.toFixed(1)} h</td><td></td></tr>`;
    
    // Génération des badges classes en bas de page
    const c = document.getElementById('class-list-container'); c.innerHTML = '';
    
    DATA.structure.forEach((lvl, idx) => {
        // ON UTILISE L'INDEX POUR RÉCUPÉRER LE BON PRÉFIXE UNIQUE
        const prefix = allPrefixes[idx];
        
        for(let i=0; i<lvl.div; i++) {
            const defId = `${prefix}${String.fromCharCode(65+i)}`;
            const displayName = DATA.classNames && DATA.classNames[defId] ? DATA.classNames[defId] : defId;
            c.innerHTML += `<span style="background:var(--secondary); color:white; padding:4px 8px; border-radius:4px; font-size:0.8rem;">${escHtml(displayName)}</span>`;
        }
    });

    DATA.config.total = totHeures;
    const dbTotal = document.getElementById('dash-total-dhg');
    if(dbTotal) dbTotal.innerText = totHeures;
    const dbDisplay = document.getElementById('global-dhg-display');
    if(dbDisplay) dbDisplay.value = totHeures;
    
    saveData();
}
function updStruct(i,f,v) { DATA.structure[i][f] = parseFloat(v); if(f==='div') generateClasses(false); saveData(); renderStructure(); }
// Saisie directe de la DGH notifiée par le rectorat :
// l'écart avec la somme (divisions × moyens par division) est porté par les « Moyens supplémentaires ».
function setGlobalDHG(val) {
    const cible = parseFloat(val);
    if (isNaN(cible) || cible < 0) { renderStructure(); return; }
    const parDivision = DATA.structure.reduce((a, l) => a + (l.div || 0) * (l.target || 0), 0);
    if (!DATA.additionalMeans) DATA.additionalMeans = { total: 0 };
    DATA.additionalMeans.total = +(cible - parDivision).toFixed(2);
    saveData();
    renderStructure();
    // La DGH a changé : le HP notifié reste fixe, le HSA en est déduit
    const hpEl = document.getElementById('global-hp');
    if (hpEl && parseFloat(hpEl.value) > 0) updateGlobalDHG('hp');
    else if (typeof calculateRecap === 'function') calculateRecap();
    if (typeof renderDiagnosticTable === 'function') renderDiagnosticTable();
}
function updSupp(val) { if(!DATA.additionalMeans) DATA.additionalMeans = { total: 0 }; DATA.additionalMeans.total = parseFloat(val) || 0; saveData(); renderStructure(); }
async function generateClasses(conf) {
    // Si on clique sur le bouton "Régénérer", on force le reset (avec confirmation)
    if(conf) {
        if(!(await uiConfirm("⚠️ Attention : Cela va réinitialiser les noms des classes.\nContinuer ?"))) return;
        DATA.classNames = {};
    }

    // Sécurité si l'objet n'existe pas
    if(!DATA.classNames) DATA.classNames = {};
    
    // 1. On récupère les préfixes
    const allPrefixes = getAllUniquePrefixes();
    
    // 2. On parcourt la structure pour AJOUTER ou GARDER les classes
    DATA.structure.forEach((lvl, idx) => {
        const prefix = allPrefixes[idx];
        
        for(let i=0; i<lvl.div; i++) {
            const id = `${prefix}${String.fromCharCode(65+i)}`; // Ex: 12A
            
            // LA CORRECTION EST ICI : 
            // Si le nom n'existe pas, on le crée. 
            // S'il existe déjà (ex: "6ème SEGPA"), on ne le touche pas !
            if (!DATA.classNames[id]) {
                DATA.classNames[id] = id;
            }
        }
    });
    
    // (Optionnel) Nettoyage : On peut supprimer les classes qui seraient "hors limite" 
    // si tu réduis le nombre de divisions (ex: passage de 6 à 5 classes), 
    // mais le plus important est de ne pas écraser les existantes.
    
    saveData();
    renderStructure();
    renderGridSystem();
}

function calculateNeeds() {
    let n = {}; 
    DATA.subjects.forEach(s => n[s] = 0);
    
    DATA.subjects.forEach(s => {
        const meta = DATA.subjectMeta[s] || { mode: 'div', levels: [] };
        
        // --- CORRECTIF ANTI-DOUBLON ---
        // Si c'est un EDS, son besoin est géré par le forfait global, donc ici c'est 0.
        if (meta.isEds) return; 
        // ------------------------------

        // 1. MODE DIVISION
        if(meta.mode === 'div') {
            DATA.structure.forEach(lvl => {
                if(meta.levels && meta.levels.includes(lvl.level)) {
                    const prefix = getLevelPrefix(lvl.level);
                    const cfg = DATA.levelConfig[lvl.level][s] || {base:0, marge:0, coef:1.0};
                    const coef = cfg.coef || 1.0;
                    const hours = (cfg.base||0) + (cfg.marge||0);
                    const barrettes = (DATA.barrettes || []).filter(b => b.subject === s && b.level === lvl.level);
                    const groupedClasses = new Set(barrettes.flatMap(b => b.classes || []));
                    
                    for(let i=0; i<lvl.div; i++) {
                        const c = `${prefix}${String.fromCharCode(65+i)}`;
                        if (groupedClasses.has(c)) continue;
                        if (DATA.classOverrides[c] && DATA.classOverrides[c][s]) {
                            const ov = DATA.classOverrides[c][s];
                            n[s] += ((ov.base||0) + (ov.marge||0)) * coef;
                        } else { 
                            n[s] += hours * coef; 
                        }
                    }
                    barrettes.forEach(b => {
                        n[s] += (parseFloat(b.groups) || 1) * hours * coef;
                    });
                }
            });
        }
        // 2. MODE NIVEAU
        else if (meta.mode === 'level') {
            DATA.structure.forEach(lvl => {
                const val = meta.volLevel ? parseFloat(meta.volLevel[lvl.level] || 0) : 0;
                n[s] += val;
            });
        }
        // 3. MODE ÉTABLISSEMENT
        else if (meta.mode === 'etab') {
            n[s] += (parseFloat(meta.etab) || 0);
        }
    });
    return n;
}

function renderGridSystem() {
    const tabs = document.getElementById('grid-tabs');
    tabs.innerHTML = DATA.structure.map((l,i) => `<div class="tab ${i===0?'active':''}" onclick="changeTab(this, ${escHtml(i)})">${escHtml(l.level)}</div>`).join('');
    
    tabs.innerHTML += `<div class="tab global-tab" onclick="changeTab(this, -1)">🌍 Vue Globale</div>`;
    
    const activeIdx = window.lastActiveGridTab !== undefined ? window.lastActiveGridTab : 0;
    if(activeIdx === -1) {
        const t = tabs.querySelector('.global-tab');
        if(t) { t.classList.add('active'); renderGlobalGrid(); }
    } else {
        const t = tabs.children[activeIdx];
        if(t) { t.classList.add('active'); renderLevelGrid(activeIdx); }
    }
	updateGridCounter();
}

function changeTab(el, idx) {
    document.querySelectorAll('#grid-tabs .tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    window.lastActiveGridTab = idx;
    if(idx === -1) renderGlobalGrid();
    else renderLevelGrid(idx);
}

async function renameClass(originalId) {
    if(!DATA.classNames) DATA.classNames = {};
    const currentName = DATA.classNames[originalId] || originalId;
    const newName = (await uiPrompt("Renommer la classe :", currentName));
    if(newName) {
        DATA.classNames[originalId] = newName;
        saveData();
        const activeTab = document.querySelector('#grid-tabs .tab.active');
        if(activeTab.innerText.includes("Vue Globale")) renderGlobalGrid();
        else renderGridSystem(); 
    }
}

function renderLevelGrid(idx) {
    const lvl = DATA.structure[idx]; if(!lvl) return;
    const name = lvl.level; 
    const safeName = name.replace(/'/g, "\\'");

    // 1. RÉCUPÉRATION DES PRÉFIXES UNIQUES (Ex: 12A, 12B...)
    const allPrefixes = getAllUniquePrefixes();
    const prefix = allPrefixes[idx];
    const cont = document.getElementById('grid-container');
    
    // 2. INITIALISATION
    if(!DATA.levelConfig[name]) DATA.levelConfig[name] = {};
    DATA.subjects.forEach(s => { 
        if(!DATA.levelConfig[name][s]) DATA.levelConfig[name][s] = {base:0, marge:0, coef:1.0}; 
        if(DATA.levelConfig[name][s].coef === undefined) DATA.levelConfig[name][s].coef = 1.0;
    });

    // 3. FILTRAGE MATIÈRES : On masque les spécialités individuelles (isEds) pour la lisibilité
    const visibleSubjects = DATA.subjects.filter(s => {
        const m = DATA.subjectMeta[s];
        if (m.isEds) return false; // Masque les EDS individuels dans cette vue
        if (m.mode === 'etab') return false;
        if (m.mode === 'level') {
            const vol = m.volLevel ? parseFloat(m.volLevel[name] || 0) : 0;
            return vol > 0;
        }
        return (!m.levels || m.levels.includes(name));
    });

    let h = `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px; padding:8px 12px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <select id="floor-profile-select" style="padding:6px 8px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.84rem; background:#fff;">
                <option value="auto">Profil auto (${DATA.type || 'college'})</option>
                <option value="college">Collège standard</option>
                <option value="college_rep">Collège REP / REP+ (+marge)</option>
                <option value="lgt">Lycée (LGT)</option>
                <option value="lp">Lycée Pro (Bac Pro)</option>
            </select>
            <button class="btn btn-primary" style="padding:6px 12px; font-size:0.85rem;" onclick="prefillFloorHours('${safeName}')">📏 Pré-remplir horaires planchers (${name})</button>
            <button class="btn" style="padding:6px 12px; font-size:0.85rem; background:#fff; border:1px solid #cbd5e1; color:#1e293b;" onclick="openBarrettesModal('${safeName}')">🔗 Barrettes / Groupes (${(DATA.barrettes||[]).filter(b=>b.level===name).length})</button>
        </div>
        <div style="font-size:0.8rem; color:#64748b;">
            <span style="display:inline-block; width:10px; height:10px; background:#fdecea; border:1px solid #e74c3c; border-radius:2px; margin-right:4px;"></span>
            Sous le plancher réglementaire
        </div>
    </div>
    <div class="grid-wrapper"><table class="grid-table">
    <thead>
        <tr>
            <th class="th-class" style="vertical-align:bottom; padding-bottom:10px;"><span style="font-size:1.1rem; color:#2c3e50;">${escHtml(name)}</span></th>
            ${visibleSubjects.map(s => {
                const safeS = s.replace(/'/g, "\\'");
                return `<th class="th-vertical"><span class="del-badge" onclick="delSubject(${jsArg(s)})">×</span><div class="th-text-wrapper">${escHtml(s)}</div></th>`;
            }).join('')}
            <th class="th-vertical" style="vertical-align:bottom;"><div style="writing-mode:vertical-rl; transform:rotate(180deg); color:#2c3e50; font-weight:bold; height:auto; margin:0 auto;">TOTAL</div></th>
        </tr>
    </thead>
    <tbody>
    
    <tr style="background:#fcf3ff;"><td style="text-align:center; font-weight:bold; color:#6c2f86; font-size:0.75rem;">Coeff.</td>
    ${visibleSubjects.map(s => `<td><input class="inp-coef" value="${escHtml(DATA.levelConfig[name][s].coef || 1)}" onchange="updLvl(${jsArg(name)},${jsArg(s)},'coef',this.value)"></td>`).join('')}
    <td style="background:#f4f6f9;"></td></tr>
    
    <tr style="background:#fff;"><td style="text-align:center; font-weight:bold; color:#4f5b5c; font-size:0.75rem;">Off.</td>
    ${visibleSubjects.map(s => {
        const m = DATA.subjectMeta[s];
        if (m.mode === 'level') return `<td style="background:#fdf2e9; color:#a3420b; font-weight:bold; text-align:center;">${escHtml(m.volLevel[name] || 0)}</td>`;
        return `<td><input class="inp-hours" value="${escHtml(DATA.levelConfig[name][s].base)}" onchange="updLvl(${jsArg(name)},${jsArg(s)},'base',this.value)"></td>`;
    }).join('')}
    <td rowspan="2" id="tot-lvl" style="font-weight:bold; font-size:1.1rem; vertical-align:middle;">-</td></tr>
    
    <tr style="background:#fffcf5;"><td style="text-align:center; font-weight:bold; color:#a3420b; font-size:0.65rem;">Autonomie</td>
    ${visibleSubjects.map(s => {
        if (DATA.subjectMeta[s].mode === 'level') return `<td style="background:#fdf2e9;"></td>`; 
        return `<td><input class="inp-marge" value="${escHtml(DATA.levelConfig[name][s].marge)}" onchange="updLvl(${jsArg(name)},${jsArg(s)},'marge',this.value)"></td>`;
    }).join('')}
    </tr>
    
    <tr style="height:15px; background:#f4f6f9;"><td colspan="${escHtml(visibleSubjects.length+2)}"></td></tr>`;
    
    // 4. CALCUL DES CLASSES
    let grandTotalLevel = 0;
    let colTotals = {}; 
    visibleSubjects.forEach(s => colTotals[s] = 0);

    for(let i=0; i<lvl.div; i++) {
        const c = `${prefix}${String.fromCharCode(65+i)}`;
        const safeC = c.replace(/'/g, "\\'");
        const isOv = !!DATA.classOverrides[c]; 
        let rowT = 0; 
        const displayName = (DATA.classNames && DATA.classNames[c]) ? DATA.classNames[c] : c;

        h += `<tr style="background:${isOv ? '#eaf2f8' : 'white'}">
            <td class="td-class">
                <button class="class-name-btn" onclick="renameClass(${jsArg(c)})">${escHtml(displayName)}</button>
                <label style="display:block; font-size:0.6rem;" title="Personnaliser cette classe (CHAM, Bilangue, Section Euro…)"><input type="checkbox" ${isOv?'checked':''} onchange="toggleOv(${jsArg(c)})"> Perso.</label>
            </td>`;
            
        visibleSubjects.forEach(s => {
            if (DATA.subjectMeta[s].mode === 'level') {
                h += `<td style="background:#fdf2e9; color:#ccc; text-align:center;">-</td>`;
            } else {
                let v = isOv && DATA.classOverrides[c][s] ? DATA.classOverrides[c][s] : DATA.levelConfig[name][s];
                const cellTotal = ((v.base||0) + (v.marge||0)) * (DATA.levelConfig[name][s].coef || 1.0);
                const floor = getFloorHours(name, s);
                const isBelowFloor = floor > 0 && ((v.base||0) + (v.marge||0)) < floor;
                const tdStyle = `${isOv?'':'opacity:0.6; pointer-events:none;'} ${isBelowFloor ? 'background:#fdecea; border:1px solid #e74c3c;' : ''}`;
                const tdTitle = isBelowFloor ? `title="Sous le plancher réglementaire (${floor}h)"` : '';
                rowT += cellTotal; colTotals[s] += cellTotal; 
                h += `<td style="${tdStyle}" ${tdTitle}><div class="vertical-stack"><input class="inp-hours" value="${escHtml(v.base)}" onchange="updOv(${jsArg(c)},${jsArg(s)},'base',this.value)"><input class="inp-marge" value="${escHtml(v.marge)}" onchange="updOv(${jsArg(c)},${jsArg(s)},'marge',this.value)"></div></td>`;
            }
        });
        grandTotalLevel += rowT;
        h += `<td style="font-weight:bold;">${rowT.toFixed(1)}</td></tr>`;
    }

    // 5. LOGIQUE EDS : On affiche uniquement la ligne de résumé global du niveau
    let totalEdsNiveau = 0;
    const lowerName = name.toLowerCase();
    let levelKey = "";
    
    if (lowerName.includes("1") || lowerName.includes("prem")) levelKey = "premiere";
    else if (lowerName.includes("term") || lowerName.includes("tle")) levelKey = "terminale";

    if (levelKey && DATA.eds && DATA.eds[levelKey]) {
        DATA.eds[levelKey].forEach(e => {
            const vol = parseFloat(e.hPerGroup) || (levelKey === 'premiere' ? 4 : 6);
            totalEdsNiveau += (parseFloat(e.groups) || 0) * vol;
        });
    }

    if (totalEdsNiveau > 0) {
        h += `<tr style="background:#ebf5fb; font-style:italic; font-weight:bold; color:#1f5f9a;">
            <td style="text-align:right; padding-right:10px;">🎓 Spécialités (EDS)</td>
            <td colspan="${visibleSubjects.length}" style="text-align:left; padding-left:20px; color:#4f5b5c; font-weight:normal;">
                Volume global calculé dans l'onglet Spécialités
            </td>
            <td>${totalEdsNiveau.toFixed(1)}</td>
        </tr>`;
        grandTotalLevel += totalEdsNiveau;
    }

    // 6. PIED DE TABLEAU
    h += `<tr style="background:#34495e; color:white; font-weight:bold;">
            <td style="text-align:right; padding-right:10px;">TOTAL NIV.</td>`;
    visibleSubjects.forEach(s => {
        const m = DATA.subjectMeta[s];
        if (m.mode === 'level') {
            const vol = parseFloat(m.volLevel[name] || 0);
            h += `<td>${vol.toFixed(1)}</td>`;
            grandTotalLevel += vol;
        } else {
            h += `<td>${colTotals[s].toFixed(1)}</td>`;
        }
    });
    h += `<td id="total-final-grille" style="font-size:1.1rem; color:#f1c40f;">${grandTotalLevel.toFixed(1)}</td></tr>`;

    cont.innerHTML = h + '</tbody></table></div>';

    // Mise à jour des compteurs et KPI
    let totConf = 0; 
    visibleSubjects.forEach(s => {
        const m = DATA.subjectMeta[s];
        if (m.mode === 'level') totConf += parseFloat(m.volLevel[name] || 0);
        else totConf += (DATA.levelConfig[name][s].base + DATA.levelConfig[name][s].marge) * (DATA.levelConfig[name][s].coef || 1);
    });
    const el = document.getElementById('tot-lvl');
    if(el) el.innerText = totConf.toFixed(1);

    updateGridCounter();
}

function renderGlobalGrid() {
    const cont = document.getElementById('grid-container');
    
    // Séparation des matières par mode pour l'organisation des colonnes
    const subjectsDiv = DATA.subjects.filter(s => DATA.subjectMeta[s].mode === 'div');
    const subjectsLevel = DATA.subjects.filter(s => DATA.subjectMeta[s].mode === 'level');
    const subjectsEtab = DATA.subjects.filter(s => DATA.subjectMeta[s].mode === 'etab');
    
    let totalDecharges = 0;
    DATA.teachers.forEach(t => totalDecharges += (t.decharge || 0));

    let grandTotalTotalEtab = 0; 
    let colTotals = {}; 
    DATA.subjects.forEach(s => colTotals[s] = 0);

    // Construction de l'en-tête de la table
    let h = `<div class="grid-wrapper"><table class="grid-table" style="font-size:0.8rem;">
    <thead><tr><th class="th-class" style="width:100px;">Classe / Niveau</th>
    ${subjectsDiv.map(s => `<th class="th-vertical" style="height:120px;"><div class="th-text-wrapper" style="height:80px;">${escHtml(s)}</div></th>`).join('')}
    ${subjectsLevel.map(s => `<th class="th-vertical" style="height:120px; background:#fdf2e9; border-bottom:2px solid #a3520f;"><div class="th-text-wrapper" style="height:80px; color:#a3420b;">${escHtml(s)}<br>(Niv)</div></th>`).join('')}
    ${subjectsEtab.map(s => `<th class="th-vertical" style="height:120px; background:#e8f8f5; border-bottom:2px solid #0e6e5b;"><div class="th-text-wrapper" style="height:80px; color:#0e6e5b;">${escHtml(s)}<br>(Etab)</div></th>`).join('')}
    <th class="th-vertical" style="height:120px; background:#fffcf5; border-bottom:2px solid #8a5a00;"><div class="th-text-wrapper" style="height:80px; color:#a3420b;">Dégagements<br>(Interne)</div></th>
    <th class="th-vertical" style="height:120px;"><div style="writing-mode:vertical-rl; transform:rotate(180deg); margin:0 auto;">Total</div></th>
    </tr></thead><tbody>`;

    const allPrefixes = getAllUniquePrefixes();

    DATA.structure.forEach((lvl, idx) => {
        const name = lvl.level;
        const prefix = allPrefixes[idx];
        
        let levelColTotals = {};
        DATA.subjects.forEach(s => levelColTotals[s] = 0);
        let levelRowTotalTC = 0;

        // --- 1. AFFICHAGE DES CLASSES ---
        for(let i=0; i<lvl.div; i++) {
             const c = `${prefix}${String.fromCharCode(65+i)}`;
             const displayName = (DATA.classNames && DATA.classNames[c]) ? DATA.classNames[c] : c;
             let rowTotal = 0;
             
             h += `<tr><td style="font-weight:bold; padding-left:15px;">${escHtml(displayName)}</td>`;
             
             subjectsDiv.forEach(s => {
                 let val = 0;
                 if(DATA.subjectMeta[s].levels && DATA.subjectMeta[s].levels.includes(name)) {
                     const isOv = DATA.classOverrides[c] && DATA.classOverrides[c][s];
                     const cfg = isOv ? DATA.classOverrides[c][s] : DATA.levelConfig[name][s];
                     val = ((cfg.base||0) + (cfg.marge||0)) * (cfg.coef || 1.0);
                 }
                 if(val > 0) {
                     levelColTotals[s] += val; 
                     colTotals[s] += val;      
                     rowTotal += val;
                 }
                 h += `<td>${val > 0 ? parseFloat(val.toFixed(2)) : '-'}</td>`;
             });
             
             // Colonnes vides pour les modes Hors-Division au niveau de la classe
             subjectsLevel.forEach(s => h += `<td style="background:#fdf2e9; opacity:0.5;">-</td>`);
             subjectsEtab.forEach(s => h += `<td style="background:#e8f8f5; opacity:0.5;">-</td>`);
             h += `<td style="background:#fffcf5; opacity:0.5;">-</td>`;
             h += `<td style="font-weight:bold;">${parseFloat(rowTotal.toFixed(2))}</td></tr>`;
             levelRowTotalTC += rowTotal;
        }

        // --- 2. GESTION DES EDS (Spécialités Lycée) ---
        let totalEdsNiveau = 0;
        let levelKey = "";
        const lowerName = name.toLowerCase();
        
        if (lowerName.match(/1ère|1er|1g|premi/)) {
            levelKey = "premiere";
        } else if (lowerName.match(/term|tle|tg/)) {
            levelKey = "terminale";
        }
        
        if (levelKey && DATA.eds && DATA.eds[levelKey]) {
            DATA.eds[levelKey].forEach(e => {
                const vol = parseFloat(e.hPerGroup) || (levelKey === 'premiere' ? 4 : 6);
                totalEdsNiveau += (parseFloat(e.groups) || 0) * vol;
            });
        }

        // Affichage de la ligne EDS si applicable
        if (totalEdsNiveau > 0) {
            h += `<tr style="background:#ebf5fb; font-style:italic;">
                <td style="text-align:left; padding-left:25px; color:#1f5f9a;">↳ Spécialités (EDS)</td>
                <td colspan="${subjectsDiv.length}" style="color:#4f5b5c; font-size:0.75rem; text-align:center;">Volume global du niveau</td>`;
            
            subjectsLevel.forEach(s => h += `<td style="background:#fdf2e9; opacity:0.5;">-</td>`);
            subjectsEtab.forEach(s => h += `<td style="background:#e8f8f5; opacity:0.5;">-</td>`);
            h += `<td style="background:#fffcf5; opacity:0.5;">-</td>`;
            h += `<td style="font-weight:bold; color:#1f5f9a;">${totalEdsNiveau.toFixed(1)}</td></tr>`;
        }

        // --- 3. SOUS-TOTAL DU NIVEAU ---
        h += `<tr style="background:#ecf0f1; border-top:1px solid #6b7273; font-weight:bold;">
            <td style="text-align:right; color:#2c3e50; font-style:italic;">SOUS-TOTAL ${escHtml(name.toUpperCase())}</td>`;
        
        let subRowSum = totalEdsNiveau; 
        subjectsDiv.forEach(s => {
            const val = levelColTotals[s];
            subRowSum += val;
            h += `<td style="font-size:0.85rem;">${val > 0 ? parseFloat(val.toFixed(2)) : '-'}</td>`;
        });

        subjectsLevel.forEach(s => {
            const val = DATA.subjectMeta[s].volLevel ? parseFloat(DATA.subjectMeta[s].volLevel[name] || 0) : 0;
            colTotals[s] += val;
            subRowSum += val;
            h += `<td style="background:#fae5d3; color:#a3420b;">${val > 0 ? val.toFixed(1) : '-'}</td>`;
        });

        subjectsEtab.forEach(s => h += `<td style="background:#e8f8f5;">-</td>`);
        h += `<td style="background:#fffcf5;">-</td>`;

        grandTotalTotalEtab += subRowSum; 
        h += `<td style="background:#6b7273; color:#2c3e50;">${subRowSum.toFixed(1)}</td></tr>`;
    });

    // --- 4. PIED DE TABLEAU (TOTAL GÉNÉRAL ÉTABLISSEMENT) ---
    h += `<tr style="background:#2c3e50; color:white; font-weight:bold; border-top:3px solid #34495e;">
          <td style="text-align:right; padding-right:10px;">TOTAL GÉNÉRAL</td>`;
    
    subjectsDiv.forEach(s => h += `<td>${colTotals[s] > 0 ? colTotals[s].toFixed(1) : '-'}</td>`);
    subjectsLevel.forEach(s => h += `<td style="color:#a3520f;">${colTotals[s] > 0 ? colTotals[s].toFixed(1) : '-'}</td>`);
    
    // Affichage forcé des matières au forfait Établissement
    subjectsEtab.forEach(s => {
        let val = parseFloat(DATA.subjectMeta[s].etab || 0);
        grandTotalTotalEtab += val;
        h += `<td style="color:#0e6e5b; font-size:1rem;">${val > 0 ? val.toFixed(1) : '0.0'}</td>`;
    });
    
    h += `<td style="background:#8a5a00; color:white; font-size:1rem;">${totalDecharges > 0 ? totalDecharges.toFixed(1) : '-'}</td>`;
    grandTotalTotalEtab += totalDecharges;

    h += `<td style="background:#0e6e5b; color:white; font-size:1.2rem;">${grandTotalTotalEtab.toFixed(1)}</td></tr>`;

    cont.innerHTML = h + '</tbody></table></div>';
}

async function openWeightingMenu() {
    const choice = (await uiPrompt("Gestion des Coefficients (Pondération)\n\nEntrez une valeur pour l'appliquer à TOUTES les matières.\n\n(Laissez vide pour annuler)"));
    if(choice) {
        const val = parseFloat(choice);
        if(!isNaN(val)) {
            if((await uiConfirm(`Appliquer le coefficient ${val} à TOUTES les matières de TOUS les niveaux ?`))) {
                DATA.structure.forEach(l => {
                    DATA.subjects.forEach(s => {
                        if(DATA.levelConfig[l.level][s]) DATA.levelConfig[l.level][s].coef = val;
                    });
                });
                saveData();
                renderGridSystem();
                (await uiAlert("✅ Coefficients mis à jour !"));
            }
        }
    }
}

async function addSubject(){ const s=(await uiPrompt("Nom ?")); if(s && !DATA.subjects.includes(s)){ 
    DATA.subjects.push(s); 
    DATA.subjectMeta[s]={ mode:'div', levels: getDefaultActiveLevels(s), etab:0, volLevel:{}, parent:"", code:""}; 
    DATA.structure.forEach(l=>DATA.levelConfig[l.level][s]={base:0,marge:0,coef:1.0}); 
    saveData(); renderGridSystem(); renderRH(); renderSubjectsConfig(); 
} }

function cleanDuplicateSubjects() {
    const mergeMap = {
        'MODERN': 'Français', 'LETTRES': 'Français', 'LET MODERN': 'Français',
        'MUSICA': 'Education Musicale', 'PLAST': 'Arts Plast.'
    };
    const toRemove = DATA.subjects.filter(s => mergeMap[s.toUpperCase()] && DATA.subjects.includes(mergeMap[s.toUpperCase()]));
    if (toRemove.length === 0) return alert("✅ Aucun doublon détecté (CLASS, MODERN, MUSICA, PLAST).");
    if (!confirm(`Fusionner et supprimer ${toRemove.length} doublon(s) (${toRemove.join(', ')}) vers leurs matières principales (Français, Education Musicale, Arts Plast.) ?`)) return;

    toRemove.forEach(dup => {
        const target = mergeMap[dup.toUpperCase()];
        (DATA.teachers || []).forEach(t => { if (t.subject === dup) t.subject = target; });
        Object.keys(DATA.assignments || {}).forEach(k => {
            if (k.endsWith('|' + dup)) {
                const cls = k.split('|')[0];
                if (!DATA.assignments[cls + '|' + target]) DATA.assignments[cls + '|' + target] = DATA.assignments[k];
                delete DATA.assignments[k];
            }
        });
        DATA.subjects = DATA.subjects.filter(s => s !== dup);
        delete DATA.subjectMeta[dup];
        Object.keys(DATA.levelConfig || {}).forEach(l => delete DATA.levelConfig[l][dup]);
    });
    saveData();
    renderSubjectsConfig();
    renderGridSystem();
    renderRH();
    if (typeof renderRHDisc === 'function') renderRHDisc();
    if (typeof calculateRecap === 'function') calculateRecap();
    alert(`✅ ${toRemove.length} doublon(s) nettoyé(s) !`);
}

async function delSubject(s) { if((await uiConfirm("Supprimer ?"))) { DATA.subjects=DATA.subjects.filter(sub=>sub!==s); delete DATA.subjectMeta[s]; Object.keys(DATA.levelConfig).forEach(l=>delete DATA.levelConfig[l][s]); saveData(); renderSubjectsConfig(); renderGridSystem(); renderRH(); } }
function openBarrettesModal(levelName) {
    if (!DATA.barrettes) DATA.barrettes = [];
    const existing = document.getElementById('barrettes-modal-overlay');
    if (existing) existing.remove();

    const lvl = DATA.structure.find(l => l.level === levelName);
    const prefix = getLevelPrefix(levelName);
    const classes = [];
    if (lvl) {
        for (let i = 0; i < (lvl.div || 0); i++) classes.push(`${prefix}${String.fromCharCode(65 + i)}`);
    }
    const subjects = DATA.subjects.filter(s => {
        const m = DATA.subjectMeta?.[s];
        return m && !m.isEds && m.mode === 'div' && (!m.levels || m.levels.includes(levelName));
    });
    const lvlBarrettes = DATA.barrettes.map((b, idx) => ({ ...b, idx })).filter(b => b.level === levelName);

    const overlay = document.createElement('div');
    overlay.id = 'barrettes-modal-overlay';
    overlay.style = 'position:fixed; inset:0; background:rgba(15,23,42,0.55); z-index:10000; display:flex; align-items:center; justify-content:center; padding:16px;';
    overlay.innerHTML = `<div style="background:#fff; border-radius:12px; max-width:620px; width:100%; padding:20px; box-shadow:0 20px 40px rgba(0,0,0,0.2); max-height:90vh; overflow-y:auto;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
            <h3 style="margin:0;">🔗 Barrettes & Regroupements — ${levelName}</h3>
            <button onclick="document.getElementById('barrettes-modal-overlay').remove()" style="border:none; background:none; font-size:1.3rem; cursor:pointer;">✕</button>
        </div>
        <p style="font-size:0.84rem; color:#64748b; margin-top:0;">Regroupez plusieurs classes sur une matière (LV2, LCA, groupes de besoin) pour compter un nombre de groupes au lieu d'une heure par classe.</p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px; background:#f8fafc; padding:12px; border-radius:8px; border:1px solid #e2e8f0;">
            <div>
                <label style="font-size:0.78rem; font-weight:600;">Matière</label>
                <select id="bar-sub" style="width:100%; padding:6px;">${subjects.map(s => `<option value="${s}">${s}</option>`).join('')}</select>
            </div>
            <div>
                <label style="font-size:0.78rem; font-weight:600;">Nombre de groupes</label>
                <input type="number" id="bar-groups" value="1" min="1" step="1" style="width:100%; padding:6px;">
            </div>
            <div style="grid-column:1/-1;">
                <label style="font-size:0.78rem; font-weight:600;">Classes regroupées</label>
                <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:4px;">
                    ${classes.map(c => `<label style="font-size:0.82rem; display:flex; align-items:center; gap:4px;"><input type="checkbox" class="bar-cls-cb" value="${c}" checked> ${DATA.classNames?.[c] || c}</label>`).join('')}
                </div>
            </div>
            <div style="grid-column:1/-1; text-align:right;">
                <button class="btn btn-primary" style="padding:6px 14px;" onclick="addBarrette('${levelName.replace(/'/g, "\\'")}')">+ Ajouter la barrette</button>
            </div>
        </div>
        <div>
            <strong style="font-size:0.85rem;">Barrettes actives (${lvlBarrettes.length})</strong>
            ${lvlBarrettes.length === 0 ? '<p style="font-size:0.82rem; color:#94a3b8;">Aucune barrette sur ce niveau.</p>' : lvlBarrettes.map(b => `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 10px; border:1px solid #e2e8f0; border-radius:6px; margin-top:6px; font-size:0.84rem;">
                    <div><strong>${b.subject}</strong> : ${(b.classes||[]).join(', ')} → <strong>${b.groups} groupe(s)</strong></div>
                    <button onclick="delBarrette(${b.idx}, '${levelName.replace(/'/g, "\\'")}')" style="border:none; background:#fee2e2; color:#b91c1c; border-radius:4px; padding:3px 8px; cursor:pointer;">Suppr.</button>
                </div>
            `).join('')}
        </div>
    </div>`;
    document.body.appendChild(overlay);
}

function addBarrette(levelName) {
    const subject = document.getElementById('bar-sub')?.value;
    const groups = parseInt(document.getElementById('bar-groups')?.value) || 1;
    const classes = Array.from(document.querySelectorAll('.bar-cls-cb:checked')).map(cb => cb.value);
    if (!subject || classes.length === 0) return alert("Sélectionnez une matière et au moins une classe.");
    if (!DATA.barrettes) DATA.barrettes = [];
    DATA.barrettes.push({ level: levelName, subject, groups, classes });
    saveData();
    renderGridSystem();
    if (typeof renderRH === 'function') renderRH();
    if (typeof calculateRecap === 'function') calculateRecap();
    openBarrettesModal(levelName);
}

function delBarrette(idx, levelName) {
    if (!DATA.barrettes) return;
    DATA.barrettes.splice(idx, 1);
    saveData();
    renderGridSystem();
    if (typeof renderRH === 'function') renderRH();
    if (typeof calculateRecap === 'function') calculateRecap();
    openBarrettesModal(levelName);
}

function simulateDivDelta(idx, delta) {
    const lvl = DATA.structure[idx];
    if (!lvl) return;
    const newDiv = Math.max(0, (parseInt(lvl.div) || 0) + delta);
    if (newDiv === lvl.div) return;
    const newAvg = newDiv > 0 ? (lvl.students / newDiv) : 0;
    const diffHours = delta * (parseFloat(lvl.target) || 0);
    const etp = diffHours / 18;
    const boxId = 'div-sim-box';
    let box = document.getElementById(boxId);
    if (!box) {
        box = document.createElement('div');
        box.id = boxId;
        const tbody = document.getElementById('structure-body');
        if (tbody && tbody.closest('table')) tbody.closest('table').insertAdjacentElement('afterend', box);
    }
    const sign = diffHours >= 0 ? '+' : '';
    box.innerHTML = `<div style="margin-top:12px; padding:12px 16px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; font-size:0.88rem; color:#1e3a8a;">
        <div>
            <strong>🎛️ Simulation ${lvl.level} (${delta > 0 ? '+1' : '-1'} division) :</strong>
            ${lvl.div} → <strong>${newDiv}</strong> classes |
            Effectif/classe : <strong>${newAvg.toFixed(1)}</strong> élèves |
            Impact DGH : <strong>${sign}${diffHours.toFixed(1)} h</strong> (${sign}${etp.toFixed(2)} ETP)
        </div>
        <div style="display:flex; gap:8px;">
            <button class="btn btn-primary" style="padding:5px 12px; font-size:0.82rem;" onclick="updStruct(${idx},'div',${newDiv}); document.getElementById('${boxId}')?.remove();">Appliquer</button>
            <button class="btn" style="padding:5px 10px; font-size:0.82rem; background:#fff; border:1px solid #cbd5e1;" onclick="document.getElementById('${boxId}')?.remove();">Fermer</button>
        </div>
    </div>`;
}

function getFloorHours(levelName, subjectName, profileOverride) {
    const prof = profileOverride && profileOverride !== 'auto' ? (profileOverride === 'college_rep' ? 'college' : profileOverride) : (DATA.type || 'college');
    const preset = PRESETS[prof] || PRESETS.college;
    if (preset && preset.subjects && preset.subjects[subjectName] && preset.subjects[subjectName][levelName] !== undefined) {
        return parseFloat(preset.subjects[subjectName][levelName]) || 0;
    }
    for (const key of Object.keys(PRESETS)) {
        const p = PRESETS[key];
        if (p.subjects && p.subjects[subjectName] && p.subjects[subjectName][levelName] !== undefined) {
            return parseFloat(p.subjects[subjectName][levelName]) || 0;
        }
    }
    return 0;
}

function prefillFloorHours(levelName) {
    if (!DATA.levelConfig[levelName]) DATA.levelConfig[levelName] = {};
    const profileSel = document.getElementById('floor-profile-select')?.value || 'auto';
    const hasExisting = DATA.subjects.some(s => (DATA.levelConfig[levelName][s]?.base || 0) > 0);
    if (hasExisting && !confirm(`Pré-remplir les horaires planchers officiels pour le niveau ${levelName} ?\n(Les valeurs actuelles de la ligne "Off." seront remplacées, la colonne "Autonomie" et les coefficients seront conservés.)`)) {
        return;
    }
    DATA.subjects.forEach(s => {
        if (!DATA.levelConfig[levelName][s]) DATA.levelConfig[levelName][s] = { base: 0, marge: 0, coef: 1.0 };
        const floor = getFloorHours(levelName, s, profileSel);
        DATA.levelConfig[levelName][s].base = floor;
        DATA.levelConfig[levelName][s].marge = (profileSel === 'college_rep' && floor > 0) ? 0.5 : 0;
    });
    saveData();
    renderGridSystem();
    if (typeof renderRH === 'function') renderRH();
    if (typeof calculateRecap === 'function') calculateRecap();
}

function updLvl(l, s, k, v) {
    DATA.levelConfig[l][s][k] = parseFloat(v) || 0;
    saveData();
	updateGridCounter();
    if (k === 'marge' || k === 'base') {
        const prefix = l.replace(/[^0-9]/g, '') || l.charAt(0);
        let ignoredClasses = [];
        Object.keys(DATA.classOverrides).forEach(c => {
            if (c.startsWith(prefix)) { 
                if (DATA.classOverrides[c][s]) {
                    const displayName = (DATA.classNames && DATA.classNames[c]) ? DATA.classNames[c] : c;
                    ignoredClasses.push(displayName);
                }
            }
        });
        if (ignoredClasses.length > 0) {
            uiAlert(`⚠️ ATTENTION :\n\nVous avez modifié la ${k === 'marge' ? 'marge' : 'base'} pour tout le niveau ${l}.\n\nCependant, les classes suivantes sont en mode "Personnalisé" et n'ont PAS été modifiées :\n\n👉 ${ignoredClasses.join(', ')}\n\nPensez à vérifier leurs horaires manuellement.`);
        }
    }
    renderLevelGrid(DATA.structure.findIndex(x => x.level === l));
}
function toggleOv(c){ 
    if(DATA.classOverrides[c]) delete DATA.classOverrides[c]; 
    else { 
        let foundLvl = null;
        for(let l of DATA.structure) {
            let p = l.level.replace(/[^0-9]/g, '') || l.level.charAt(0);
            if(c.startsWith(p)) { foundLvl=l.level; break; }
        }
        if(foundLvl) DATA.classOverrides[c]=JSON.parse(JSON.stringify(DATA.levelConfig[foundLvl])); 
    } 
    saveData(); 
    const activeTab = document.querySelector('.tab.active');
    if(activeTab) changeTab(activeTab, window.lastActiveGridTab);
}
function updOv(c,s,k,v){ 
    if (!DATA.classOverrides[c]) DATA.classOverrides[c] = {};
    if (!DATA.classOverrides[c][s]) DATA.classOverrides[c][s] = { base: 0, marge: 0, coef: 1.0 };
    DATA.classOverrides[c][s][k] = parseFloat(v)||0; 
    saveData(); 
	updateGridCounter();
    const activeTab = document.querySelector('.tab.active');
    if(activeTab) changeTab(activeTab, window.lastActiveGridTab);
}

function renderSubjectsConfig() { 
    const t = document.getElementById('subjects-body'); 
    t.innerHTML = ''; 
    
    const sortedSubjects = [...DATA.subjects].sort();

    sortedSubjects.forEach(s => { 
        const m = DATA.subjectMeta[s];
        const safeS = s.replace(/'/g, "\\'"); 

        // 1. Select Parent
        let parentOptions = `<option value="">(Aucun - Racine)</option>`;
        sortedSubjects.forEach(parentName => {
            if (parentName !== s) {
                const isSelected = m.parent === parentName ? 'selected' : '';
                parentOptions += `<option value="${escHtml(parentName)}" ${escHtml(isSelected)}>${escHtml(parentName)}</option>`;
            }
        });

        // 2. BOUTON MODALE (Remplacement de la liste)
        // On compte combien de matières sont déjà liées pour l'afficher sur le bouton
        const linkCount = (m.linkedSubjects && m.linkedSubjects.length > 0) ? m.linkedSubjects.length : 0;
        
        // Style du bouton : Gris si 0, Bleu si des liens existent
        const btnStyle = linkCount > 0 
            ? "background:#1f5f9a; color:white; border:1px solid #1f5f9a;" 
            : "background:white; color:#4f5b5c; border:1px solid #6b7273;";
            
        const linkedBtn = `
            <button class="btn btn-sm" 
                    style="${escHtml(btnStyle)} width:100%; display:flex; justify-content:center; align-items:center; gap:5px;"
                    onclick="openLinkedSubjectsModal(${jsArg(s)})">
                <span>🔗 Gérer</span>
                <span style="background:rgba(0,0,0,0.2); padding:1px 6px; border-radius:10px; font-size:0.75rem;">${escHtml(linkCount)}</span>
            </button>
        `;

        // 3. Paramètres (Niveaux/Volumes)
        let paramHtml = "";
        if (m.mode === 'div') {
            paramHtml = `<div class="lvl-check-container">`;
            DATA.structure.forEach(lvl => {
                const isChecked = m.levels && m.levels.includes(lvl.level);
                const safeLvl = lvl.level.replace(/'/g, "\\'");
                paramHtml += `<label class="lvl-check-item"><input type="checkbox" ${isChecked?'checked':''} onchange="toggleSubLevel(${jsArg(s)},${jsArg(lvl.level)})">${escHtml(lvl.level)}</label>`;
            });
            paramHtml += `</div>`;
        } else if (m.mode === 'level') {
            paramHtml = `<div style="display:flex; flex-wrap:wrap; gap:8px;">`;
            DATA.structure.forEach(lvl => {
                const val = m.volLevel ? (m.volLevel[lvl.level] || 0) : 0;
                const safeLvl = lvl.level.replace(/'/g, "\\'");
                paramHtml += `<div class="lvl-input-item" style="background:#fff; border:1px solid #ddd; padding:2px 6px; border-radius:4px;"><span style="font-size:0.8rem; font-weight:bold;">${escHtml(lvl.level)}:</span><input type="number" step="0.5" value="${escHtml(val)}" style="width:50px !important; text-align:center; height:24px;" onchange="updSubVolLevel(${jsArg(s)},${jsArg(lvl.level)},this.value)"></div>`;
            });
            paramHtml += `</div>`;
        } else if (m.mode === 'etab') {
             paramHtml = `<div class="lvl-input-item"><span style="font-weight:bold; color:#0e6e5b;">Forfait :</span><input type="number" step="0.5" value="${escHtml(m.etab||0)}" style="width:80px !important; text-align:center; font-weight:bold; color:#0e6e5b; border:2px solid #0e6e5b; margin-left: 10px;" onchange="updSubEtab(${jsArg(s)},this.value)"></div>`;
        }

        t.innerHTML += `<tr>
            <td style="width:80px;"><input type="text" value="${escHtml(m.code||'')}" placeholder="Code" style="font-family:monospace; text-align:center;" onchange="updateSubjectMeta(${jsArg(s)},'code',this.value)"></td>
            <td><input type="text" value="${escHtml(s)}" style="font-weight:bold;" onchange="renameSubject(${jsArg(s)},this.value)"></td>
            <td style="width:180px;"><select style="font-size:0.9rem;" onchange="updateSubjectMeta(${jsArg(s)},'parent',this.value)">${parentOptions}</select></td>
            
            <td style="width:140px; text-align:center;">${linkedBtn}</td>

            <td style="width:160px;">
                <select onchange="updateSubjectMeta(${jsArg(s)},'mode',this.value)">
                    <option value="div" ${m.mode==='div'?'selected':''}>Division</option>
                    <option value="level" ${m.mode==='level'?'selected':''}>Niveau</option>
                    <option value="etab" ${m.mode==='etab'?'selected':''}>Établissement</option>
                </select>
            </td>
            <td style="text-align:left;">${paramHtml}</td>
            <td style="width:50px;"><button class="btn btn-danger btn-sm" onclick="delSubject(${jsArg(s)})">×</button></td>
        </tr>`; 
    }); 
}

/**
 * Active ou désactive le lien entre deux matières
 * @param {string} targetSubject - La matière principale (ex: "Ens. Scientifique")
 * @param {string} linkedSubject - La matière à autoriser (ex: "Maths")
 */
function toggleLinkedSubject(targetSubject, linkedSubject) {
    if (!DATA.subjectMeta[targetSubject]) return;
    
    // Initialisation du tableau si inexistant
    if (!DATA.subjectMeta[targetSubject].linkedSubjects) {
        DATA.subjectMeta[targetSubject].linkedSubjects = [];
    }
    
    const arr = DATA.subjectMeta[targetSubject].linkedSubjects;
    const idx = arr.indexOf(linkedSubject);
    
    if (idx > -1) {
        // Si existe déjà, on retire
        arr.splice(idx, 1);
    } else {
        // Sinon, on ajoute
        arr.push(linkedSubject);
    }
    
    saveData();
    // On ne recharge pas toute la vue pour ne pas perdre le scroll ou le focus,
    // La sauvegarde suffit car l'état visuel (checked) a déjà changé via le clic.
}

function updateSubjectMeta(s,f,v){ 
    if(!DATA.subjectMeta[s]) DATA.subjectMeta[s]={}; 
    DATA.subjectMeta[s][f]=v; 
    
    if(f === 'mode') {
         if(v === 'div' && !DATA.subjectMeta[s].levels) DATA.subjectMeta[s].levels = getDefaultActiveLevels(s);
         if(v === 'level' && !DATA.subjectMeta[s].volLevel) DATA.subjectMeta[s].volLevel = {};
    }
    
    saveData(); 
    renderSubjectsConfig();
}
function toggleSubLevel(s, lvl) {
    if(!DATA.subjectMeta[s].levels) DATA.subjectMeta[s].levels = [];
    const arr = DATA.subjectMeta[s].levels;
    if(arr.includes(lvl)) DATA.subjectMeta[s].levels = arr.filter(x => x !== lvl);
    else arr.push(lvl);
    saveData();
}
function updSubVolLevel(s, lvl, val) {
    if(!DATA.subjectMeta[s].volLevel) DATA.subjectMeta[s].volLevel = {};
    DATA.subjectMeta[s].volLevel[lvl] = parseFloat(val) || 0;
    saveData();
}
function updSubEtab(s, val) {
    DATA.subjectMeta[s].etab = parseFloat(val) || 0;
    saveData();
}

function renameSubject(oldName, newName) { 
    if(!newName || newName===oldName) { renderSubjectsConfig(); return; }
    if(DATA.subjects.includes(newName)) { uiAlert("Ce nom existe déjà !"); renderSubjectsConfig(); return; }

    DATA.subjects[DATA.subjects.indexOf(oldName)] = newName; 
    
    if(DATA.subjectMeta[oldName]){
        DATA.subjectMeta[newName] = DATA.subjectMeta[oldName];
        delete DATA.subjectMeta[oldName];
    }
    
    Object.keys(DATA.subjectMeta).forEach(s => { 
        if(DATA.subjectMeta[s].parent === oldName) {
            DATA.subjectMeta[s].parent = newName;
        }
    }); 
    
    Object.keys(DATA.levelConfig).forEach(l => {
        if(DATA.levelConfig[l][oldName]){
            DATA.levelConfig[l][newName] = DATA.levelConfig[l][oldName];
            delete DATA.levelConfig[l][oldName];
        }
    }); 
    
    Object.keys(DATA.classOverrides).forEach(c => {
        if(DATA.classOverrides[c][oldName]) {
            DATA.classOverrides[c][newName] = DATA.classOverrides[c][oldName];
            delete DATA.classOverrides[c][oldName];
        }
    });

    DATA.teachers.forEach(t => {
        if(t.subject === oldName) t.subject = newName;
    }); 
    
    saveData(); 
    renderSubjectsConfig();
    
    if(document.getElementById('ventilation').classList.contains('active')) renderGridSystem();
}

// ------------------------------------------------------------------------------------------------
// VUE PILOTAGE (DISCIPLINE) - Double-valence & Complément de service interne
// ------------------------------------------------------------------------------------------------
function autoDispatchServices() {
    try {
        if (!DATA || !DATA.structure || !DATA.teachers) return alert("Données non initialisées.");

        if (!DATA.assignments) DATA.assignments = {};
    const allPrefixes = typeof getAllUniquePrefixes === 'function' ? getAllUniquePrefixes() : DATA.structure.map(l => getLevelPrefix(l.level));

    // CSD posés par un dispatch précédent (csdAuto) : recalculés. CSD saisis à la main : conservés.
    const unknownCsd = DATA.teachers.filter(t => (parseFloat(t.csd) || 0) > 0 && !t.csd_sub && t.csdAuto === undefined && !isHorsDHG(t));
    if (unknownCsd.length > 0 && confirm(`${unknownCsd.length} CSD déjà présent(s), d'origine inconnue :\n`
        + unknownCsd.map(t => `- ${t.name} : ${t.csd} h`).join('\n')
        + `\n\nOK : ils viennent d'un dispatch précédent, les recalculer.\nAnnuler : ils ont été saisis à la main, les conserver.`)) {
        unknownCsd.forEach(t => { t.csdAuto = parseFloat(t.csd) || 0; });
    }
    DATA.teachers.forEach(t => {
        t.csd = Math.max(0, (parseFloat(t.csd) || 0) - (parseFloat(t.csdAuto) || 0));
        t.csdAuto = 0;
    });

    // Réinitialiser les affectations de cours (on garde les PP et les forfaits niveau / établissement)
    const ppKeys = Object.keys(DATA.assignments).filter(k => DATA.assignments[k].isPP);
    const isForfait = k => k.startsWith('ETAB_') || DATA.structure.some(l => k.startsWith(l.level + '_'));
    Object.keys(DATA.assignments).forEach(k => {
        if (!k.endsWith('|PP') && !isForfait(k)) delete DATA.assignments[k];
    });
    DATA.teachers.forEach(t => Object.keys(t.extraHours || {}).forEach(s => {
        if (DATA.subjectMeta[s]?.mode === 'div' && t.extraHours[s].cells) delete t.extraHours[s];
    }));

    const bmpReport = {};
    const teacherLoad = {};
    DATA.teachers.forEach((t, idx) => {
        let extra = 0;
        if (t.extraHours) {
            Object.values(t.extraHours).forEach(ex => {
                extra += (parseFloat(ex?.hp) || 0) + (parseFloat(ex?.hsa) || 0);
            });
        }
        Object.keys(DATA.assignments).forEach(k => {
            if (isForfait(k) && k.endsWith('_' + idx)) extra += parseFloat(DATA.assignments[k].quota) || 0;
        });
        teacherLoad[idx] = extra;
    });

    DATA.subjects.forEach(s => {
        const m = DATA.subjectMeta?.[s];
        if (!m || m.isEds || m.mode !== 'div') return;

        // 1. Collecter les classes entières pour cette matière
        const classBlocks = [];
        DATA.structure.forEach((lvl, lIdx) => {
            if (m.levels && !m.levels.includes(lvl.level)) return;
            const prefix = allPrefixes[lIdx];
            for (let i = 0; i < (lvl.div || 0); i++) {
                const c = `${prefix}${String.fromCharCode(65 + i)}`;
                const isOv = DATA.classOverrides?.[c]?.[s];
                const cfg = isOv || DATA.levelConfig?.[lvl.level]?.[s];
                if (!cfg) continue;
                const hrs = ((parseFloat(cfg.base) || 0) + (parseFloat(cfg.marge) || 0)) * (parseFloat(cfg.coef) || 1);
                if (hrs > 0) classBlocks.push({ classId: c, hrs });
            }
        });

        // Trier par volume décroissant (First-Fit Decreasing)
        classBlocks.sort((a, b) => b.hrs - a.hrs);

        // 2. Titulaires disponibles (hors Documentation / BMP)
        let profs = DATA.teachers
            .map((t, idx) => {
                const expectedORS = (parseFloat(t.ors) || 0) - (parseFloat(t.csd) || 0) - (parseFloat(t.decharge) || 0) - (parseFloat(t.dech_ext) || 0);
                return { t, idx, expectedORS, maxCap: expectedORS + 2.0 };
            })
            .filter(p => p.t.subject === s && p.expectedORS > 0.05 && !isHorsDHG(p.t) && !/bmp/i.test(p.t.status || ''));

        // Si discipline Latin : confier en bloc à une seule enseignante (même en HSA)
        if (/latin/i.test(s) && profs.length === 0) {
            const frProfs = DATA.teachers
                .map((t, idx) => {
                    const expectedORS = (parseFloat(t.ors) || 0) - (parseFloat(t.csd) || 0) - (parseFloat(t.decharge) || 0) - (parseFloat(t.dech_ext) || 0);
                    return { t, idx, expectedORS, maxCap: expectedORS + 6.0 };
                })
                .filter(p => /fran/i.test(p.t.subject || '') && !isHorsDHG(p.t));
            if (frProfs.length > 0) {
                const choice = prompt(`Heures de ${s} (${classBlocks.reduce((a, b) => a + b.hrs, 0).toFixed(1)}h) :\nÀ quelle enseignante confier l'ensemble du Latin (en HSA) ?\n` + frProfs.map((p, i) => `${i + 1}. ${p.t.name}`).join('\n'), "1");
                const cIdx = (parseInt(choice, 10) || 1) - 1;
                if (frProfs[cIdx]) profs = [frProfs[cIdx]];
            }
        }

        // Si surplus d'heures titulaires : demander qui est le plus jeune (mis en sous-service en priorité)
        const totalNeedSub = classBlocks.reduce((a, b) => a + b.hrs, 0);
        const totalOrsSub = profs.reduce((a, p) => a + p.expectedORS, 0);
        if (profs.length > 1 && totalOrsSub > totalNeedSub + 0.5) {
            const choice = prompt(`⚠️ Surplus en ${s} (Besoin : ${totalNeedSub.toFixed(1)}h / ORS : ${totalOrsSub.toFixed(1)}h).\nQui est le/la plus jeune (prendra le sous-service / CSD en priorité) ?\n(Si le poste disparaît, indiquez aussi le 2e plus jeune séparé par une virgule, ex: "4, 2")\n` + profs.map((p, i) => `${i + 1}. ${p.t.name}`).join('\n'), String(profs.length));
            if (choice) {
                const indices = choice.split(',').map(x => parseInt(x.trim(), 10) - 1).filter(i => !isNaN(i) && i >= 0 && i < profs.length);
                const orderedEnd = [];
                const seen = new Set();
                indices.forEach(idx => {
                    if (!seen.has(idx)) { seen.add(idx); orderedEnd.push(profs[idx]); }
                });
                const rest = profs.filter((_, i) => !seen.has(i));
                // orderedEnd[0] = le plus jeune (tout à la fin), orderedEnd[1] = 2e plus jeune (juste avant)
                profs = [...rest, ...orderedEnd.reverse()];
            }
        }

        classBlocks.forEach(blk => {
            // Priorité 1 : charger les titulaires (hors le plus jeune) jusqu'à ORS + 2 HSA pour maximiser les HSA et libérer des HP (CSD)
            let chosen = profs.find((p, pIdx) => (profs.length === 1 || pIdx < profs.length - 1) && (teacherLoad[p.idx] + blk.hrs) <= p.maxCap + 0.01);
            // Priorité 2 : si un prof (non dernier) est encore sous son ORS, lui donner une classe même au-delà de +2 HSA pour éviter tout sous-service
            if (!chosen) {
                chosen = profs.find((p, pIdx) => pIdx < profs.length - 1 && teacherLoad[p.idx] < p.expectedORS - 0.05);
            }
            // Priorité 3 : le/la plus jeune (dans la limite de ORS + 2 HSA)
            if (!chosen) {
                chosen = profs.find(p => (teacherLoad[p.idx] + blk.hrs) <= p.maxCap + 0.01);
            }
            if (chosen) {
                DATA.assignments[`${blk.classId}|${s}`] = chosen.t.name;
                if (chosen.t.subject === s) DATA.assignments[`${blk.classId}_${chosen.idx}`] = { mode: 'CLASS', quota: blk.hrs, isPP: false };
                teacherLoad[chosen.idx] += blk.hrs;
            } else {
                if (!bmpReport[s]) bmpReport[s] = { hours: 0, classes: [] };
                bmpReport[s].hours += blk.hrs;
                bmpReport[s].classes.push(`${DATA.classNames?.[blk.classId] || blk.classId} (${blk.hrs.toFixed(1)}h)`);
            }
        });

        // Passe d'équilibrage (swap) : si un titulaire (hors le plus jeune) est encore sous son ORS, échanger avec le plus jeune pour le compléter
        if (profs.length > 1) {
            const youngest = profs[profs.length - 1];
            for (let pIdx = 0; pIdx < profs.length - 1; pIdx++) {
                const p = profs[pIdx];
                let guard = 0;
                while (teacherLoad[p.idx] < p.expectedORS - 0.05 && guard++ < 10) {
                    const pBlocks = classBlocks.filter(b => DATA.assignments[`${b.classId}|${s}`] === p.t.name);
                    const yBlocks = classBlocks.filter(b => DATA.assignments[`${b.classId}|${s}`] === youngest.t.name);
                    let swapped = false;
                    // Essayer de donner un bloc plus petit à youngest et prendre un plus grand, ou prendre un bloc de youngest (même au-delà de +2 HSA pour éviter le sous-service)
                    for (const yb of yBlocks) {
                        DATA.assignments[`${yb.classId}|${s}`] = p.t.name;
                        DATA.assignments[`${yb.classId}_${p.idx}`] = { mode: 'CLASS', quota: yb.hrs, isPP: false };
                        delete DATA.assignments[`${yb.classId}_${youngest.idx}`];
                        teacherLoad[p.idx] += yb.hrs;
                        teacherLoad[youngest.idx] -= yb.hrs;
                        swapped = true;
                        break;
                    }
                    if (!swapped) {
                        for (const pb of pBlocks) {
                            for (const yb of yBlocks) {
                                if (yb.hrs > pb.hrs && teacherLoad[p.idx] - pb.hrs + yb.hrs <= p.expectedORS + 2.01) {
                                    DATA.assignments[`${pb.classId}|${s}`] = youngest.t.name;
                                    DATA.assignments[`${pb.classId}_${youngest.idx}`] = { mode: 'CLASS', quota: pb.hrs, isPP: false };
                                    delete DATA.assignments[`${pb.classId}_${p.idx}`];
                                    DATA.assignments[`${yb.classId}|${s}`] = p.t.name;
                                    DATA.assignments[`${yb.classId}_${p.idx}`] = { mode: 'CLASS', quota: yb.hrs, isPP: false };
                                    delete DATA.assignments[`${yb.classId}_${youngest.idx}`];
                                    teacherLoad[p.idx] += (yb.hrs - pb.hrs);
                                    teacherLoad[youngest.idx] += (pb.hrs - yb.hrs);
                                    swapped = true;
                                    break;
                                }
                            }
                            if (swapped) break;
                        }
                    }
                    if (!swapped) break;
                }
            }
        }
    });

    // Rétablir les professeurs principaux qui gardent leur classe
    const lostPP = [];
    ppKeys.forEach(k => {
        if (DATA.assignments[k]) DATA.assignments[k].isPP = true;
        else {
            const cut = k.lastIndexOf('_'), cId = k.slice(0, cut);
            lostPP.push(`${DATA.classNames?.[cId] || cId} (${DATA.teachers[k.slice(cut + 1)]?.name || '?'})`);
        }
    });

    // Mettre à jour les HSA calculées et les CSD sortants automatiquement
    DATA.teachers.forEach((t, idx) => {
        if (isHorsDHG(t)) return;
        // Le CSD manuel est déduit du service : t.csd ne contient plus que lui à ce stade
        const baseORS = (parseFloat(t.ors) || 0) - t.csd - (parseFloat(t.decharge) || 0) - (parseFloat(t.dech_ext) || 0);
        const load = teacherLoad[idx] || 0;
        t.hsa = 0;
        if (load > baseORS + 0.05) {
            t.hsa = Math.round((load - baseORS) * 2) / 2;
        } else if (baseORS > 0 && load < baseORS - 0.05) {
            t.csdAuto = Math.round((baseORS - load) * 2) / 2;
            t.csd += t.csdAuto;
        }
    });

    saveData();
    if (typeof renderRepartition === 'function') renderRepartition();
    if (typeof renderRH === 'function') renderRH();
    if (typeof renderRHDisc === 'function') renderRHDisc();
    if (typeof calculateRecap === 'function') calculateRecap();

    const reportEl = document.getElementById('auto-dispatch-bmp-report');
    if (reportEl) {
        const entries = Object.entries(bmpReport);
        const totalBmp = entries.reduce((a, [, v]) => a + v.hours, 0);
        let html = '';
        if (entries.length === 0) {
            html += `<div style="padding:10px 14px; background:#ecfdf5; border:1px solid #a7f3d0; border-radius:8px; color:#065f46; font-size:0.86rem; margin-bottom:8px;">
                ✅ <strong>Aucun BMP nécessaire :</strong> Toutes les classes sont couvertes par les titulaires (dans la limite de ORS + 2 HSA).
            </div>`;
        } else {
            html += `<div style="padding:12px 14px; background:#fff7ed; border:1px solid #fdba74; border-radius:8px; color:#9a3412; font-size:0.85rem; margin-bottom:8px;">
                <div style="font-weight:700; margin-bottom:4px;">📢 Postes / Heures à pourvoir en BMP (${totalBmp.toFixed(1)} h — ${(totalBmp / 18).toFixed(2)} ETP)</div>
                <ul style="margin:0; padding-left:18px;">
                    ${entries.map(([sub, data]) => `<li><strong>${sub}</strong> : ${data.hours.toFixed(1)} h non couvertes → ${data.classes.join(', ')}</li>`).join('')}
                </ul>
            </div>`;
        }
        if (lostPP.length > 0) {
            html += `<div style="padding:10px 14px; background:#fef2f2; border:1px solid #fecaca; border-radius:8px; color:#991b1b; font-size:0.83rem; margin-top:8px;">
                <strong>👑 Professeurs principaux à redésigner (ils n'ont plus la classe) :</strong> ${escHtml(lostPP.join(' | '))}
            </div>`;
        }
        reportEl.innerHTML = html;
    }
    } catch (e) {
        alert("Erreur lors du dispatch : " + e.message);
    }
}

function isHorsDHG(t) {
    return /document/i.test(t?.subject || '') || /documentaliste|intervenant/i.test(t?.status || '');
}

function calculateDynamicApports() {
    const apports = {};
    DATA.subjects.forEach(s => {
        apports[s] = { hp: 0, hsa: 0, total: 0 };
    });
    
    (DATA.teachers || []).forEach((t, tIdx) => {
        if (isHorsDHG(t)) return;
        const ors = parseFloat(t.ors || 0);
        const thsa = parseFloat(t.hsa || 0);
        const csd = parseFloat(t.csd || 0);
        const dechInt = parseFloat(t.decharge || 0);
        const dechExt = parseFloat(t.dech_ext || 0);
        
        const expectedORS = ors - csd - dechExt;
        // HSA du professeur : total de sa fiche, ou HSA saisies sur ses autres matières si elles le dépassent
        const manual = Object.entries(t.extraHours || {}).filter(([s]) => s !== t.subject && apports[s]);
        const capacity = expectedORS + Math.max(thsa, manual.reduce((a, [, ex]) => a + (parseFloat(ex.hsa) || 0), 0));
        
        const allocated = {};
        DATA.subjects.forEach(s => allocated[s] = 0);
        
        let totalAssigned = 0;
        Object.keys(DATA.assignments || {}).forEach(k => {
            if (DATA.assignments[k] === t.name && k.includes('|') && !k.endsWith('|PP')) {
                const parts = k.split('|');
                const classId = parts[0];
                const subjectName = parts[1];
                
                let matchingLevel = null;
                DATA.structure.forEach(lvl => {
                    if (classId.startsWith(getLevelPrefix(lvl.level))) {
                        matchingLevel = lvl.level;
                    }
                });
                
                if (matchingLevel) {
                    const isOv = DATA.classOverrides && DATA.classOverrides[classId] && DATA.classOverrides[classId][subjectName];
                    const cfg = isOv ? DATA.classOverrides[classId][subjectName] : (DATA.levelConfig[matchingLevel] ? DATA.levelConfig[matchingLevel][subjectName] : null);
                    if (cfg) {
                        const hrs = ((parseFloat(cfg.base)||0) + (parseFloat(cfg.marge)||0)) * (parseFloat(cfg.coef)||1);
                        allocated[subjectName] = (allocated[subjectName] || 0) + hrs;
                        totalAssigned += hrs;
                    }
                }
            }
        });
        
        // Heures saisies à la main dans d'autres matières : elles remplacent le marqueur du dispatch
        // et sont prises sur le service, sans s'y ajouter une seconde fois.
        manual.forEach(([s, ex]) => {
            totalAssigned += extraTotal(ex) - (allocated[s] || 0);
            allocated[s] = extraTotal(ex);
        });

        // CSD interne : la discipline d'origine est saturée, donc les HSA du professeur
        // sont effectuées dans la discipline receveuse (ex: Vinagre, LC → LM).
        const hasInternalCsd = csd > 0 && t.csd_sub && t.csd_sub !== t.subject && apports[t.csd_sub];
        const homeCapacity = hasInternalCsd ? expectedORS : capacity;

        if (t.subject && DATA.subjects.includes(t.subject)) {
            allocated[t.subject] = (allocated[t.subject] || 0) + Math.max(0, homeCapacity - totalAssigned);
        }

        let cumulativeHP = 0;
        let distributedHSA = 0;
        const subjectOrder = DATA.subjects.filter(s => s !== t.subject);
        if (t.subject && DATA.subjects.includes(t.subject)) {
            subjectOrder.push(t.subject);
        }

        subjectOrder.forEach(s => {
            const manualEx = (s !== t.subject && t.extraHours && t.extraHours[s]) ? t.extraHours[s] : null;
            if (manualEx) {
                const hpPart = parseFloat(manualEx.hp) || 0;
                const hsaPart = parseFloat(manualEx.hsa) || 0;
                apports[s].hp += hpPart;
                apports[s].hsa += hsaPart;
                apports[s].total += (hpPart + hsaPart);
                cumulativeHP += hpPart;
                distributedHSA += hsaPart;
                return;
            }
            const alloc = allocated[s] || 0;
            if (alloc > 0) {
                const hpPart = Math.min(alloc, Math.max(0, expectedORS - cumulativeHP));
                const hsaPart = alloc - hpPart;

                apports[s].hp += hpPart;
                apports[s].hsa += hsaPart;
                apports[s].total += alloc;

                cumulativeHP += hpPart;
                distributedHSA += hsaPart;
            }
        });

        // CSD interne : les heures données (et les HSA restantes) sont créditées
        // à la discipline receveuse. Si des classes lui sont déjà affectées via la
        // grille Équipes, seul le surplus non couvert est crédité (pas de double comptage).
        if (hasInternalCsd) {
            const extraHp = Math.max(0, csd - (allocated[t.csd_sub] || 0));
            const extraHsa = Math.max(0, thsa - distributedHSA);
            apports[t.csd_sub].hp += extraHp;
            apports[t.csd_sub].hsa += extraHsa;
            apports[t.csd_sub].total += extraHp + extraHsa;
        }
    });

    return apports;
}

function getTeacherAllocationInSubject(t, tIdx, sub) {
    const ors = parseFloat(t.ors || 0);
    const thsa = parseFloat(t.hsa || 0);
    const csd = parseFloat(t.csd || 0);
    const dechExt = parseFloat(t.dech_ext || 0);
    
    const expectedORS = ors - csd - dechExt;
    const manual = Object.entries(t.extraHours || {}).filter(([s]) => s !== t.subject);
    const capacity = expectedORS + Math.max(thsa, manual.reduce((a, [, ex]) => a + (parseFloat(ex.hsa) || 0), 0));
    
    const allocated = {};
    DATA.subjects.forEach(s => allocated[s] = 0);
    
    let totalAssigned = 0;
    Object.keys(DATA.assignments || {}).forEach(k => {
        if (DATA.assignments[k] === t.name && k.includes('|') && !k.endsWith('|PP')) {
            const parts = k.split('|');
            const classId = parts[0];
            const subjectName = parts[1];
            
            let matchingLevel = null;
            DATA.structure.forEach(lvl => {
                if (classId.startsWith(getLevelPrefix(lvl.level))) {
                    matchingLevel = lvl.level;
                }
            });
            
            if (matchingLevel) {
                const isOv = DATA.classOverrides && DATA.classOverrides[classId] && DATA.classOverrides[classId][subjectName];
                const cfg = isOv ? DATA.classOverrides[classId][subjectName] : (DATA.levelConfig[matchingLevel] ? DATA.levelConfig[matchingLevel][subjectName] : null);
                if (cfg) {
                    const hrs = ((parseFloat(cfg.base)||0) + (parseFloat(cfg.marge)||0)) * (parseFloat(cfg.coef)||1);
                    allocated[subjectName] = (allocated[subjectName] || 0) + hrs;
                    totalAssigned += hrs;
                }
            }
        }
    });
    
    // Heures saisies à la main dans d'autres matières : elles remplacent le marqueur du dispatch
    // et sont prises sur le service, sans s'y ajouter une seconde fois.
    manual.forEach(([s, ex]) => {
        totalAssigned += extraTotal(ex) - (allocated[s] || 0);
        allocated[s] = extraTotal(ex);
    });

    // CSD interne : la discipline d'origine est saturée, les HSA suivent la discipline receveuse
    const hasInternalCsd = csd > 0 && t.csd_sub && t.csd_sub !== t.subject;
    const homeCapacity = hasInternalCsd ? expectedORS : capacity;

    if (t.subject && DATA.subjects.includes(t.subject)) {
        allocated[t.subject] = (allocated[t.subject] || 0) + Math.max(0, homeCapacity - totalAssigned);
    }

    let cumulativeHP = 0;
    let distributedHSA = 0;
    const subjectOrder = DATA.subjects.filter(s => s !== t.subject);
    if (t.subject && DATA.subjects.includes(t.subject)) {
        subjectOrder.push(t.subject);
    }

    let hpPart = 0;
    let hsaPart = 0;

    subjectOrder.forEach(s => {
        const ex = s !== t.subject && t.extraHours ? t.extraHours[s] : null;
        if (ex) {
            const exHp = parseFloat(ex.hp) || 0, exHsa = parseFloat(ex.hsa) || 0;
            if (s === sub) { hpPart = exHp; hsaPart = exHsa; }
            cumulativeHP += exHp;
            distributedHSA += exHsa;
            return;
        }
        const alloc = allocated[s] || 0;
        if (alloc > 0) {
            const currentHp = Math.min(alloc, Math.max(0, expectedORS - cumulativeHP));
            const currentHsa = alloc - currentHp;

            if (s === sub) {
                hpPart = currentHp;
                hsaPart = currentHsa;
            }

            cumulativeHP += currentHp;
            distributedHSA += currentHsa;
        }
    });

    // CSD interne : les heures données (+ HSA restantes) comptent dans la discipline receveuse
    // (seul le surplus non déjà couvert par des affectations de la grille est ajouté)
    if (hasInternalCsd && sub === t.csd_sub) {
        hpPart += Math.max(0, csd - (allocated[sub] || 0));
        hsaPart += Math.max(0, thsa - distributedHSA);
    }

    return { hp: hpPart, hsa: hsaPart, total: hpPart + hsaPart };
}

function updExtraHours(teacherIdx, sub, field, val) {
    const t = DATA.teachers && DATA.teachers[teacherIdx];
    if (!t) return;
    if (!t.extraHours) t.extraHours = {};
    if (!t.extraHours[sub]) t.extraHours[sub] = { hp: 0, hsa: 0 };
    t.extraHours[sub][field] = parseFloat(val) || 0;
    saveData();
    renderRHDisc();
    if (typeof calculateRecap === 'function') calculateRecap();
}

function assignExistingTeacherToSubject(sub, teacherIdxStr) {
    if (teacherIdxStr === '') return;
    const idx = parseInt(teacherIdxStr, 10);
    const t = DATA.teachers && DATA.teachers[idx];
    if (!t) return;
    if (!Array.isArray(t.extraSubjects)) t.extraSubjects = [];
    if (t.subject !== sub && !t.extraSubjects.includes(sub)) {
        t.extraSubjects.push(sub);
        saveData();
        renderRHDisc();
    }
}

function renderRHDisc() {
    const needs = calculateNeeds();
    const tBody = document.getElementById('rh-disc-body');
    const tFoot = document.getElementById('rh-disc-total');
    tBody.innerHTML = '';
    
    const roots = DATA.subjects.filter(s => !DATA.subjectMeta[s]?.parent).sort();
    const apports = calculateDynamicApports();

    const getStats = (sub) => {
        const profs = DATA.teachers.map((t, idx) => {
            let assignedHrs = 0;
            Object.keys(DATA.assignments || {}).forEach(k => {
                if (DATA.assignments[k] === t.name && k.endsWith('|' + sub)) {
                    const classId = k.split('|')[0];
                    let matchingLevel = null;
                    DATA.structure.forEach(lvl => {
                        if (classId.startsWith(getLevelPrefix(lvl.level))) {
                            matchingLevel = lvl.level;
                        }
                    });
                    if (matchingLevel) {
                        const isOv = DATA.classOverrides && DATA.classOverrides[classId] && DATA.classOverrides[classId][sub];
                        const cfg = isOv ? DATA.classOverrides[classId][sub] : (DATA.levelConfig[matchingLevel] ? DATA.levelConfig[matchingLevel][sub] : null);
                        if (cfg) {
                            assignedHrs += ((parseFloat(cfg.base)||0) + (parseFloat(cfg.marge)||0)) * (parseFloat(cfg.coef)||1);
                        }
                    }
                }
            });
            return { ...t, idx: idx, assignedInSub: assignedHrs };
        }).filter(t => t.subject === sub || t.assignedInSub > 0 || (t.csd_sub === sub && (t.csd || 0) > 0) || (Array.isArray(t.extraSubjects) && t.extraSubjects.includes(sub)));
        
        const hp = apports[sub] ? apports[sub].hp : 0;
        const hsa = apports[sub] ? apports[sub].hsa : 0;
        const dechInt = profs.filter(t => t.subject === sub).reduce((a,t)=>a+(t.decharge||0), 0);
        const bes = (needs[sub] || 0) + dechInt;
        const app = hp + hsa;
        return { bes, app, hp, hsa, profs };
    };

    roots.forEach(r => {
        const rStats = getStats(r);
        const safeR = r.replace(/'/g, "\'");
        const kids = DATA.subjects.filter(s => DATA.subjectMeta[s]?.parent === r);
        
        if (kids.length > 0) {
            let poleBes = rStats.bes;
            let poleApp = rStats.app;
            let poleHP = rStats.hp;
            let poleHSA = rStats.hsa;
            
            const kidsData = kids.map(k => {
                const kStats = getStats(k);
                poleBes += kStats.bes;
                poleApp += kStats.app;
                poleHP += kStats.hp;
                poleHSA += kStats.hsa;
                return { name: k, stats: kStats };
            });

            const soldePole = poleApp - poleBes;
            
            tBody.innerHTML += `<tr class="row-header">
                <td style="text-align:left; padding-left:10px;">📦 PÔLE ${escHtml(r.toUpperCase())}</td>
                <td style="color:#f1c40f;">${poleBes.toFixed(1)}</td>
                <td style="color:#81d4fa;">${poleApp.toFixed(1)}</td>
                <td>${poleHP.toFixed(1)}</td>
                <td>${poleHSA.toFixed(1)}</td>
                <td style="background:${soldePole>=0?'#1f7a45':'#a1281c'}; color:white;">${soldePole.toFixed(1)}</td>
            </tr>`;

            renderSubjectRow(r, rStats, true, `↳ ${r}`, safeR);

            kidsData.forEach(kd => {
                renderSubjectRow(kd.name, kd.stats, true, `↳ ${kd.name}`, kd.name.replace(/'/g, "\'"));
            });

        } else {
            renderSubjectRow(r, rStats, false, r, safeR, true);
        }
    });

    function renderSubjectRow(name, stats, isChild, displayName, safeName, isHeader = false) {
        if(stats.bes === 0 && stats.app === 0) return;

        let rowClass = isChild ? 'row-sub-master' : 'row-master';
        let styleBes = isChild ? 'background:#fcf3cf; color:#a3420b;' : 'background:#fdf2e9; color:#a3420b;';
        let styleApp = isChild ? 'background:#d6eaf8; color:#1f5f9a;' : 'background:#ebf5fb; color:#1f5f9a;';
        
        if (isHeader) {
            rowClass = 'row-header';
            styleBes = 'color:#f1c40f;'; 
            styleApp = 'color:#81d4fa;'; 
        }

        const addBtn = `<button class="btn-add-subject-teacher" onclick="addTeacherToSubject(${jsArg(name)})" style="${isHeader ? 'border:1px solid white;' : ''}">+</button>`;
        const existingSelect = `<select onchange="assignExistingTeacherToSubject(${jsArg(name)}, this.value); this.value='';" style="margin-left:6px; padding:2px 6px; font-size:0.75rem; border-radius:4px; border:1px solid #cbd5e1; background:#fff; color:#1e293b; max-width:150px;" title="Associer un enseignant existant à ${escHtml(displayName)}">
            <option value="">+ Prof existant...</option>
            ${(DATA.teachers || []).map((t, tIdx) => `<option value="${tIdx}">${escHtml(t.name)} (${escHtml(t.subject)})</option>`).join('')}
        </select>`;
        const solde = stats.app - stats.bes;
        const paddingName = isChild ? 'padding-left:20px;' : '';

        tBody.innerHTML += `<tr class="${escHtml(rowClass)}">
            <td style="text-align:left; display:flex; align-items:center; flex-wrap:wrap; gap:4px; ${escHtml(paddingName)}">${escHtml(displayName)} ${addBtn} ${existingSelect}</td>
            <td style="${escHtml(styleBes)}">${stats.bes.toFixed(1)}</td>
            <td style="${escHtml(styleApp)}">${stats.app.toFixed(1)}</td>
            <td><small>${stats.hp.toFixed(1)}</small></td>
            <td><small>${stats.hsa.toFixed(1)}</small></td>
            <td style="color:${solde>=0 ? (isHeader?'#1f7a45':'#1f7a45') : (isHeader?'#b3261e':'#b3261e')}">${solde.toFixed(1)}</td>
        </tr>`;

        stats.profs.forEach(p => {
            let detailsTxt = "";
            const isPrimary = (p.subject === name);
            const alloc = getTeacherAllocationInSubject(p, p.idx, name);
            
            if(p.bmp > 0) {
                detailsTxt += `<div onclick="setBMP(${escHtml(p.idx)})" title="Modifier le volume du BMP" style="cursor:pointer; background:#ebf5fb; border:1px solid #aed6f1; color:#2c3e50; font-size:0.75rem; font-weight:bold; margin-top:2px; padding:2px 5px; border-radius:4px; display:inline-flex; align-items:center; gap:5px;">
                   <span>★ BMP : ${escHtml(p.bmp)}h</span> <span>✏️</span>
                </div><br>`;
            }
            
            if(p.csd > 0) {
                detailsTxt += `<div onclick="setCSD(${escHtml(p.idx)})" title="Modifier le volume CSD" style="cursor:pointer; background:#fdf2e9; border:1px solid #fad7a0; color:#a3520f; font-size:0.75rem; font-weight:bold; margin-top:2px; padding:2px 5px; border-radius:4px; display:inline-flex; align-items:center; gap:5px;">
                   <span>(Dont ${escHtml(p.csd)}h CSD${escHtml(p.csd_sub ? ' → ' + p.csd_sub : ' ext.')})</span> <span>✏️</span>
                </div><br>`;
            }

            if(p.decharge > 0) detailsTxt += `<span style="color:#6c2f86; font-size:0.7rem; display:block; margin-top:2px;">(Dont ${escHtml(p.decharge)}h DGH)</span>`;
            if(p.dech_ext > 0) detailsTxt += `<span style="color:#1f7a45; font-size:0.7rem; display:block; margin-top:2px;">(Dont ${escHtml(p.dech_ext)}h Rect.)</span>`;

            const paddingProf = isChild ? 'padding-left:50px;' : 'padding-left:30px;';

            const btnBmp = (p.bmp > 0) 
                ? '' 
                : `<button onclick="setBMP(${escHtml(p.idx)})" style="cursor:pointer; background:#34495e; color:white; border:none; border-radius:3px; padding:1px 5px; font-size:0.65rem; margin-left:5px;" title="Définir BMP">BMP ?</button>`;

            const btnCsd = (p.csd > 0) 
                ? '' 
                : `<button onclick="setCSD(${escHtml(p.idx)})" style="cursor:pointer; background:#0d6f80; color:white; border:none; border-radius:3px; padding:1px 5px; font-size:0.65rem; margin-left:5px;" title="Définir CSD">CSD ?</button>`;

            let nameHTML = `<input type="text" value="${escHtml(p.name)}" onchange="updT(${escHtml(p.idx)},'name',this.value)" style="border:none; border-bottom:1px dashed #6b7273; background:transparent; width:140px; color:#2c3e50; font-weight:500;" placeholder="Nom">`;
            if (!isPrimary) {
                nameHTML = `<span style="font-weight:600; color:#1f5f9a;">${escHtml(p.name)}</span> <span style="font-size:0.7rem; background:#ebf5fb; color:#1f5f9a; padding:1px 4px; border-radius:3px; margin-left:5px;">Interne</span>`;
            }
            
            let hpInput = `<input type="number" class="input-inline" value="${escHtml(p.ors)}" step="0.5" onchange="updT(${escHtml(p.idx)},'ors',this.value)">`;
            let hsaInput = `<input type="number" class="input-inline" value="${escHtml(p.hsa)}" step="0.5" onchange="updT(${escHtml(p.idx)},'hsa',this.value)">`;
            
            if (!isPrimary) {
                const ex = (p.extraHours && p.extraHours[name]) ? p.extraHours[name] : { hp: alloc.hp, hsa: alloc.hsa };
                hpInput = `<input type="number" class="input-inline" value="${ex.hp}" step="0.5" min="0" onchange="updExtraHours(${p.idx},${jsArg(name)},'hp',this.value)"> <span style="font-size:0.65rem; color:#4f5b5c;">(HP)</span>`;
                hsaInput = `<input type="number" class="input-inline" value="${ex.hsa}" step="0.5" min="0" onchange="updExtraHours(${p.idx},${jsArg(name)},'hsa',this.value)"> <span style="font-size:0.65rem; color:#4f5b5c;">(HSA)</span>`;
            }

            tBody.innerHTML += `<tr class="row-detail">
                <td style="${escHtml(paddingProf)} text-align:left; display:flex; align-items:center;">
                    <span style="color:#6b7273; margin-right:5px;">↳</span>
                    ${nameHTML}
                    ${isPrimary ? btnBmp + " " + btnCsd : ""}
                    <span style="font-size:0.75rem; color:#5f6b6c; margin-left:5px;">(${escHtml(p.status)})</span>
                    <button onclick="delT(${p.idx})" title="Supprimer cet enseignant" style="margin-left:6px; border:none; background:#fee2e2; color:#b91c1c; border-radius:4px; padding:1px 6px; font-size:0.7rem; cursor:pointer;">✕</button>
                </td>
                <td colspan="2"></td>
                <td>
                    ${hpInput}
                    <div style="display:flex; flex-direction:column; align-items:center;">${isPrimary ? detailsTxt : ""}</div>
                </td>
                <td>${hsaInput}</td>
                <td style="font-weight:bold; color:#4f5b5c;">${alloc.total.toFixed(1)}</td>
            </tr>`;
        });
    }
    
    let realHP=0, realHSA=0, realBesoin = 0; 
    Object.keys(apports).forEach(s => {
        realHP += apports[s].hp;
        realHSA += apports[s].hsa;
    });
    DATA.teachers.forEach(t=>{ 
        realBesoin += (t.decharge || 0);
    });
    Object.values(needs).forEach(v=>realBesoin+=v);
    const realApport = realHP + realHSA;

    // Synthèse BMP & Moyens provisoires par discipline
    const bmpBySub = {};
    let totalBmp = 0;
    (DATA.teachers || []).forEach(t => {
        const bmpVal = parseFloat(t.bmp) || 0;
        const isProv = /bmp|tzr|contractuel/i.test(t.status || '');
        const h = bmpVal > 0 ? bmpVal : (isProv ? ((parseFloat(t.ors) || 0) - (parseFloat(t.csd) || 0) - (parseFloat(t.dech_ext) || 0)) : 0);
        if (h > 0 && t.subject) {
            bmpBySub[t.subject] = (bmpBySub[t.subject] || 0) + h;
            totalBmp += h;
        }
    });
    const tableEl = tBody.closest('table');
    if (tableEl) {
        let bmpBox = document.getElementById('bmp-summary-box');
        if (!bmpBox) {
            bmpBox = document.createElement('div');
            bmpBox.id = 'bmp-summary-box';
            tableEl.insertAdjacentElement('beforebegin', bmpBox);
        }
        const items = Object.entries(bmpBySub).map(([sub, hrs]) => `<span style="background:#fff; border:1px solid #bae6fd; padding:3px 8px; border-radius:12px; font-size:0.8rem;"><strong>${sub}</strong> : ${hrs.toFixed(1)} h</span>`).join(' ');
        bmpBox.innerHTML = `<div style="margin-bottom:12px; padding:10px 14px; background:#f0f9ff; border:1px solid #bae6fd; border-radius:8px; font-size:0.86rem; color:#0c4a6e; display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
            <strong>📋 Suivi BMP / Moyens provisoires :</strong>
            <span>Total : <strong>${totalBmp.toFixed(1)} h</strong> (${(totalBmp / 18).toFixed(2)} ETP)</span>
            ${items ? `<span style="margin-left:6px; display:flex; flex-wrap:wrap; gap:6px;">${items}</span>` : '<span style="color:#64748b;">Aucun BMP ou moyen provisoire saisi.</span>'}
        </div>`;
    }
}
function calculatePutativeDHG() {
    if (!DATA || !DATA.structure) return;
    let totalPutative = 0;
    let totalPlancher = 0;
    let totalMarge = 0;

    DATA.structure.forEach(lvl => {
        const div = parseFloat(lvl.div) || 0;
        if (div <= 0) return;
        const n = (lvl.level || '').toLowerCase();
        let plancher = 26.0;
        let marge = 3.0;
        if (n.includes('6')) { plancher = 26.0; marge = 2.0; }
        else if (n.includes('5') || n.includes('4') || n.includes('3')) { plancher = 26.0; marge = 3.0; }
        else if (n.includes('2nde') && !n.includes('bacpro')) { plancher = 26.5; marge = 2.5; }
        else if (n.includes('1') || n.includes('term')) { plancher = 25.5; marge = 2.5; }
        else if (n.includes('bacpro') || n.includes('cap')) { plancher = 27.0; marge = 3.0; }

        lvl.target = plancher + marge;
        totalPlancher += div * plancher;
        totalMarge += div * marge;
        totalPutative += div * (plancher + marge);
    });

    if (totalPutative <= 0) {
        return alert("Veuillez d'abord renseigner le nombre de divisions dans « Structure (Niveaux) ».");
    }

    if (!DATA.additionalMeans) DATA.additionalMeans = { total: 0 };
    DATA.additionalMeans.total = 0;

    const hsaPct = parseFloat(document.getElementById('putative-hsa-pct')?.value ?? 10) || 0;
    const hsaVal = Math.round((totalPutative * (hsaPct / 100)) * 2) / 2;
    const hpVal = Math.max(0, totalPutative - hsaVal);

    if (!DATA.config) DATA.config = { year: new Date().getFullYear(), total: 0, hp: 0, hsa: 0 };
    DATA.config.total = totalPutative;
    DATA.config.hp = hpVal;
    DATA.config.hsa = hsaVal;
    DATA.config.hsaPct = hsaPct;

    const dhgInp = document.getElementById('global-dhg-display');
    const hpInp = document.getElementById('global-hp');
    const hsaInp = document.getElementById('global-hsa');
    if (dhgInp) dhgInp.value = totalPutative;
    if (hpInp) hpInp.value = hpVal;
    if (hsaInp) hsaInp.value = hsaVal;

    saveData();
    if (typeof renderStructure === 'function') renderStructure();
    if (typeof calculateRecap === 'function') calculateRecap();

    const info = document.getElementById('putative-dhg-info');
    if (info) {
        info.innerText = `DGH putative : ${totalPutative.toFixed(1)} h (${totalPlancher.toFixed(1)} h planchers + ${totalMarge.toFixed(1)} h marge | ${hpVal.toFixed(1)} h HP + ${hsaVal.toFixed(1)} h HSA)`;
    }
}

function updateYear(v){ DATA.config.year=parseInt(v); saveData(); }
// DGH = HP + HSA : en modifiant l'un des deux champs, l'autre est déduit de la dotation globale.
function updateGlobalDHG(source){
    const hpEl = document.getElementById('global-hp'), hsaEl = document.getElementById('global-hsa');
    const total = parseFloat(DATA.config.total) || 0;
    let hp = parseFloat(hpEl.value), hsa = parseFloat(hsaEl.value);
    if (source === 'hp' && !isNaN(hp) && total > 0) hsa = Math.max(0, +(total - hp).toFixed(2));
    else if (source === 'hsa' && !isNaN(hsa) && total > 0) hp = Math.max(0, +(total - hsa).toFixed(2));
    DATA.config.hp = isNaN(hp) ? 0 : hp; DATA.config.hsa = isNaN(hsa) ? 0 : hsa; delete DATA.config.hsaPct;
    hpEl.value = DATA.config.hp; hsaEl.value = DATA.config.hsa;
    saveData(); calculateRecap();
}
function saveData(a){ 
    try {
        localStorage.setItem('DHG_Data_V9', JSON.stringify(DATA)); 
    } catch (e) {
        if (DATA && Array.isArray(DATA.undoStack)) {
            DATA.undoStack = DATA.undoStack.slice(-2);
            try { localStorage.setItem('DHG_Data_V9', JSON.stringify(DATA)); } catch (_) {}
        }
    }
    if (typeof pushState === 'function') { try { pushState(); } catch (_) {} }
    if(a) uiAlert("✅ Sauvegardé"); 
}

function loadSaveFile(input) {
    const f = input.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = e => {
        try {
            let loadedData = JSON.parse(String(e.target.result).replace(/^\uFEFF/, ''));
            // Le sélecteur accepte tous les noms (.data-2, .data-3…) : c'est le contenu qui est contrôlé
            if (!loadedData || !Array.isArray(loadedData.structure) || !Array.isArray(loadedData.teachers) || !Array.isArray(loadedData.subjects)) {
                uiAlert(`❌ « ${f.name} » n'est pas une sauvegarde de Vers un TRM. Vos données actuelles n'ont pas été modifiées.`);
                return;
            }
            
            // --- MIGRATIONS & INITIALISATIONS ---
            // On garde les migrations existantes si elles sont définies dans ton code
            if (typeof migrateV18toV19 === 'function') {
                loadedData = migrateV18toV19(loadedData);
            }
            
            // Initialisations V3
            if (!loadedData.assignments) loadedData.assignments = {}; 
            if (!loadedData.config) loadedData.config = { year: new Date().getFullYear(), total: 0, hp: 0, hsa: 0 };
            if (loadedData.teachers) {
                loadedData.teachers.forEach(p => {
                    if (p.csd === undefined) p.csd = 0;
                    if (p.csd_sub === undefined) p.csd_sub = "";
                    if (p.decharge === undefined) p.decharge = 0;
                    if (p.dech_ext === undefined) p.dech_ext = 0; 
                });
            }

            // --- CHARGEMENT EN MÉMOIRE ---
            DATA = loadedData;

            // Restauration des scénarios embarqués dans le fichier
            if (Array.isArray(DATA._scenarios)) {
                localStorage.setItem('DHG_Scenarios', JSON.stringify(DATA._scenarios));
            }

            // --- DÉTECTION INTELLIGENTE (LGT vs COLLÈGE) ---
            let isLGT = false;
            // On sécurise la lecture de la structure pour éviter le bug "Fichier corrompu"
            if (DATA.structure && Array.isArray(DATA.structure)) {
                isLGT = DATA.structure.some(lvl => {
                    // On gère les deux noms de propriétés possibles (.level ou .name)
                    const nom = lvl.level || lvl.name || ""; 
                    return nom.includes("1ère") || nom.includes("Terminale");
                });
            }

            // --- DÉCISION ---
            if (isLGT) {
                // Cas LGT : On sauvegarde et on lance l'assistant de nettoyage
                saveData(); 
                uiAlert("✅ Fichier chargé ! Une étape de vérification des Spécialités va s'ouvrir pour nettoyer votre grille.");
                
                if (typeof showEdsIdentificationModal === 'function') {
                    showEdsIdentificationModal(); 
                } else {
                    console.error("Fonction showEdsIdentificationModal introuvable, rechargement standard.");
                    location.reload();
                }
                return; // STOP : On ne recharge pas la page tout de suite
            }
            
            // Cas Autre (Collège) : On termine normalement
            saveData();
            uiAlert("✅ Fichier chargé avec succès !").then(() => location.reload());
            
        } catch (err) {
            console.error("Erreur import:", err);
            uiAlert(`❌ « ${f.name} » n'a pas pu être lu.\n(Détail : ${err.message})`);
        }
    };
    r.onerror = () => uiAlert(`❌ « ${f.name} » n'a pas pu être ouvert. S'il est dans un dossier synchronisé, vérifiez qu'il est bien téléchargé sur l'ordinateur.`);
    r.readAsText(f);
    input.value = '';
}


function showEdsIdentificationModal() {
    // 1. Création de l'interface (Overlay + Fenêtre)
    const overlay = document.createElement('div');
    overlay.id = 'eds-check-overlay';
    overlay.style = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.85); z-index: 10000;
        display: flex; justify-content: center; align-items: center;
    `;

    const modal = document.createElement('div');
    modal.style = `
        background: white; padding: 25px; border-radius: 12px;
        width: 600px; max-height: 90vh; display: flex; flex-direction: column;
        box-shadow: 0 10px 40px rgba(0,0,0,0.5); font-family: 'Segoe UI', sans-serif;
    `;

    // 2. Contenu HTML de la fenêtre
    modal.innerHTML = `
        <h2 style="margin-top:0; color:#2c3e50;">🧹 Nettoyage de la Grille (LGT)</h2>
        <p style="color:#666; font-size:0.9rem; margin-bottom:20px;">
            Cochez les matières qui sont des <strong>Spécialités (EDS)</strong>.<br>
            <em>Elles seront masquées de la grille horaire principale pour éviter les doublons et alléger l'affichage.</em>
        </p>
        <div style="flex:1; overflow-y:auto; border:1px solid #eee; border-radius:8px; padding:10px; margin-bottom:20px;" id="eds-check-list">
            </div>
        <div style="display:flex; justify-content:flex-end; gap:10px;">
            <button id="btn-skip-eds" style="padding:10px 20px; background:#6b7273; border:none; border-radius:6px; cursor:pointer; font-weight:bold; color:white;">Passer (Tout garder)</button>
            <button id="btn-save-eds" style="padding:10px 20px; background:#1f7a45; border:none; border-radius:6px; cursor:pointer; font-weight:bold; color:white;">Valider & Masquer</button>
        </div>
    `;

    // 3. Génération de la liste des matières
    const listContainer = modal.querySelector('#eds-check-list');
    const sortedSubjects = DATA.subjects.slice().sort(); // Tri alphabétique

    let htmlTable = `<table style="width:100%; border-collapse:collapse;">
        <tr style="background:#f8f9fa; text-align:left; color:#4f5b5c;">
            <th style="padding:8px;">Matière</th>
            <th style="padding:8px; text-align:center;">Masquer en 1ère ?</th>
            <th style="padding:8px; text-align:center;">Masquer en Term ?</th>
        </tr>`;

    sortedSubjects.forEach(sub => {
        const meta = DATA.subjectMeta[sub] || {};
        
        // On essaye de deviner si c'est déjà un EDS pour pré-cocher
        const isLikelyEds = meta.isEds || meta.parent === "Spécialités";
        const hasPrem = meta.levels && meta.levels.some(l => l.includes('1ère'));
        const hasTerm = meta.levels && meta.levels.some(l => l.includes('Term'));

        htmlTable += `
            <tr style="border-bottom:1px solid #eee;">
                <td style="padding:8px; font-weight:500;">${escHtml(sub)}</td>
                <td style="padding:8px; text-align:center;">
                    <input type="checkbox" class="chk-prem" data-sub="${escHtml(sub)}" 
                           ${(isLikelyEds && hasPrem) ? 'checked' : ''} 
                           style="transform:scale(1.3); cursor:pointer;">
                </td>
                <td style="padding:8px; text-align:center;">
                    <input type="checkbox" class="chk-term" data-sub="${escHtml(sub)}" 
                           ${(isLikelyEds && hasTerm) ? 'checked' : ''} 
                           style="transform:scale(1.3); cursor:pointer;">
                </td>
            </tr>
        `;
    });
    htmlTable += `</table>`;
    listContainer.innerHTML = htmlTable;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // --- 4. GESTION DES CLICS ---

    // Bouton "Passer"
    document.getElementById('btn-skip-eds').onclick = async () => {
        if((await uiConfirm("Aucune matière ne sera masquée. Continuer ?"))) {
            document.body.removeChild(overlay);
            location.reload();
        }
    };

    // Bouton "Valider" (Logique de Nettoyage Uniquement)
    document.getElementById('btn-save-eds').onclick = () => {
        const rows = listContainer.querySelectorAll('tr');
        
        // On parcourt chaque ligne du tableau (sauf l'en-tête)
        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            const chkPrem = row.querySelector('.chk-prem');
            const chkTerm = row.querySelector('.chk-term');
            const subjectName = chkPrem.getAttribute('data-sub');
            
            // Si au moins une case est cochée pour cette matière
            if (chkPrem.checked || chkTerm.checked) {
                if (!DATA.subjectMeta[subjectName]) DATA.subjectMeta[subjectName] = {};
                
                // A. On active le masquage (isEds)
                DATA.subjectMeta[subjectName].isEds = true;
                DATA.subjectMeta[subjectName].mode = 'level';
                DATA.subjectMeta[subjectName].parent = "Spécialités";
                
                // B. On supprime les heures manuelles de la grille (Nettoyage)
                DATA.subjectMeta[subjectName].volLevel = {}; 

                // C. On met à jour les niveaux concernés
                let levels = [];
                if (chkPrem.checked) levels.push("1ère");
                if (chkTerm.checked) levels.push("Terminale");
                DATA.subjectMeta[subjectName].levels = levels;
                
                // NOTE : On n'ajoute PAS la matière dans le tableau EDS du bas (DATA.eds).
                // Elle est juste masquée de la grille principale.
            }
        }

        saveData();
        uiAlert("✅ Grille nettoyée ! Les matières sélectionnées ont été masquées.");
        document.body.removeChild(overlay);
        location.reload(); // Rechargement final pour afficher le résultat
    };
}

// Fonction utilitaire pour créer l'entrée dans le tableau EDS du bas si elle n'existe pas
function ensureEdsExistsInManager(levelCode, subjectName) {
    if (!DATA.eds) DATA.eds = { premiere: [], terminale: [] };
    if (!DATA.eds[levelCode]) DATA.eds[levelCode] = [];

    const exists = DATA.eds[levelCode].some(e => e.name === subjectName);
    if (!exists) {
        DATA.eds[levelCode].push({
            name: subjectName,
            students: 0,
            groups: 0,
            hPerGroup: (levelCode === 'premiere' ? 4 : 6) // Forfait par défaut (4h ou 6h)
        });
    }
}
function migrateV18toV19(data) {
    if (!data.subjects || !data.structure) return data;
    const allLevels = data.structure.map(l => l.level);
    if (!data.subjectMeta) data.subjectMeta = {};

    data.subjects.forEach(s => {
        if (!data.subjectMeta[s]) data.subjectMeta[s] = {};
        const meta = data.subjectMeta[s];

        if (!meta.mode) {
            if (meta.type === 'div' || !meta.type) meta.mode = 'div';
            else if (meta.type === 'etab') meta.mode = 'etab';
            else if (meta.type === 'level') meta.mode = 'level';
        }

        if (!meta.levels || !Array.isArray(meta.levels)) {
            if (s.includes("Techno") || s.includes("Espagnol") || s.includes("LV2")) {
                meta.levels = allLevels.filter(l => !l.includes("6"));
            } else if (s.includes("Philosophie")) {
                meta.levels = allLevels.filter(l => l.toLowerCase().includes("term"));
            } else {
                meta.levels = [...allLevels]; 
            }
        }

        if (meta.etab === undefined) meta.etab = 0;
        if (!meta.volLevel) meta.volLevel = {};
        if (!meta.code) meta.code = "";
    });

    return data;
}

// --- FONCTION DE SAUVEGARDE SUR DISQUE (Correction) ---
function downloadSaveFile() {
    DATA._scenarios = getScenarios(); // Les scénarios voyagent avec le fichier
    // Heure dans le nom : deux exports du même jour ne deviennent plus « .data-2 »
    const now = new Date(), p2 = n => String(n).padStart(2, '0');
    const dateStr = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-${p2(now.getDate())}_${p2(now.getHours())}h${p2(now.getMinutes())}m${p2(now.getSeconds())}`;
    const filename = `DHG_Manager_Export_${dateStr}.data`;
    
    // On convertit l'objet DATA en chaîne JSON propre
    const blob = new Blob([JSON.stringify(DATA)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    // Création d'un lien invisible pour déclencher le téléchargement
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    
    // Nettoyage
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function switchRHView(mode) { 
    document.getElementById('rh-view-list').style.display=mode==='list'?'block':'none'; 
    document.getElementById('rh-view-disc').style.display=mode==='disc'?'block':'none'; 
    document.getElementById('btn-view-list').classList.toggle('active',mode==='list'); 
    document.getElementById('btn-view-disc').classList.toggle('active',mode==='disc'); 
    if(mode==='disc') renderRHDisc(); 
}

function toggleRhCodes() { showRhCodes = !showRhCodes; document.getElementById('btn-toggle-codes').classList.toggle('active', showRhCodes); renderRH(); }

// ------------------------------------------------------------------------------------------------
// GESTION RH (CORRECTIF V2.9.2) - Correction alignement hauteur des boutons
// ------------------------------------------------------------------------------------------------
function parseEdtDuration(str) {
    if (!str) return 0;
    const s = String(str).trim().replace(',', '.');
    const m = s.match(/^(-?)\s*(\d+)\s*h\s*(\d*)/i);
    if (m) {
        const sign = m[1] === '-' ? -1 : 1;
        const hrs = parseInt(m[2], 10) || 0;
        const mins = parseInt(m[3], 10) || 0;
        return sign * (hrs + mins / 60);
    }
    return parseFloat(s) || 0;
}

function mapEdtDiscipline(raw) {
    if (!raw) return DATA.subjects[0] || '';
    const cleaned = String(raw).replace(/^L\d+\s+/i, '').trim().toUpperCase();
    if (SUBJECT_MAPPING[cleaned]) return SUBJECT_MAPPING[cleaned];
    for (const [k, v] of Object.entries(SUBJECT_MAPPING)) {
        if (cleaned.includes(k) || k.includes(cleaned)) return v;
    }
    const exactSub = DATA.subjects.find(s => s.toUpperCase() === cleaned);
    return exactSub || (DATA.subjects[0] || cleaned);
}

async function importEdtCsv(input) {
    try {
        const file = input.files && input.files[0];
        if (!file) return;
        const buf = await file.arrayBuffer();
        let text = new TextDecoder('utf-8').decode(buf);
        if (text.includes('\uFFFD')) text = new TextDecoder('windows-1252').decode(buf);
        text = text.replace(/^\uFEFF/, '');

        const lines = text.split(/\r?\n/).filter(l => l.trim());
        if (lines.length < 2) { input.value = ''; return alert("Fichier CSV EDT vide ou invalide."); }

        const first = lines[0];
        const sep = first.includes(';') ? ';' : (first.includes('\t') ? '\t' : ',');
        const splitCsv = (line) => line.split(sep).map(c => c.replace(/^"|"$/g, '').trim());
        const headers = splitCsv(first).map(h => h.toLowerCase());

        const idxNom = headers.findIndex(h => h === 'nom' || h.startsWith('nom'));
        const idxPrenom = headers.findIndex(h => h.includes('prénom') || h.includes('prenom'));
        const idxApport = headers.findIndex(h => h.includes('apport') || h === 'ors');
        const idxHsa = headers.findIndex(h => h === 'hsa' || h.includes('hsa'));
        const idxDisc = headers.findIndex(h => h.includes('discipline') || h.includes('matière') || h.includes('matiere'));
        const idxStatut = headers.findIndex(h => h.includes('statut'));

        if (idxNom === -1 || idxApport === -1) {
            input.value = '';
            return alert("Colonnes EDT non reconnues.\nEn-têtes trouvés : " + headers.join(' | '));
        }

        const imported = [];
        for (let i = 1; i < lines.length; i++) {
            const cols = splitCsv(lines[i]);
            const nom = cols[idxNom] || '';
            const prenom = idxPrenom !== -1 ? (cols[idxPrenom] || '') : '';
            const fullName = `${nom} ${prenom}`.trim();
            if (!fullName) continue;

            const ors = Math.max(0, parseEdtDuration(cols[idxApport]));
            const hsa = idxHsa !== -1 ? Math.max(0, parseEdtDuration(cols[idxHsa])) : 0;
            const subject = idxDisc !== -1 ? mapEdtDiscipline(cols[idxDisc]) : (DATA.subjects[0] || '');
            const rawStatut = idxStatut !== -1 ? (cols[idxStatut] || '') : '';
            const status = /ulis/i.test(subject) || ors === 21 ? 'PE' : (/agr/i.test(rawStatut) ? 'Agrégé' : (/bmp|tzr|contractuel/i.test(rawStatut) ? rawStatut : 'Certifié'));

            imported.push({ name: fullName, subject, status, ors, hsa, decharge: 0, dech_ext: 0, csd: 0, bmp: 0, pacte: 0 });
        }

        if (imported.length === 0) {
            input.value = '';
            return alert("Aucun professeur trouvé dans le fichier.");
        }

        const replace = confirm(`${imported.length} professeur(s) détecté(s) depuis EDT.\n\nCliquez sur OK pour REMPLACER la liste actuelle, ou Annuler pour les AJOUTER à la suite.`);
        if (replace) DATA.teachers = imported;
        else DATA.teachers = [...(DATA.teachers || []), ...imported];

        input.value = '';
        saveData();
        if (typeof renderRH === 'function') renderRH();
        if (typeof renderRHDisc === 'function') renderRHDisc();
        if (typeof calculateRecap === 'function') calculateRecap();
        alert(`✅ ${imported.length} professeur(s) importé(s) depuis EDT !`);
    } catch (e) {
        input.value = '';
        alert("❌ Erreur lors de l'import CSV EDT : " + e.message);
    }
}

function renderRH() { 
    const t = document.getElementById('rh-body'); 
    t.innerHTML = ''; 
    const headers = document.querySelectorAll('#rh-table-list th');
    headers.forEach(h => { if(h.classList.contains('col-code-header')) h.style.display = showRhCodes ? 'table-cell' : 'none'; });

    // 1. CRÉATION D'UNE VUE TRIÉE (On garde l'index original en mémoire)
    // Cela permet d'afficher par ordre alphabétique sans casser les liens avec les Équipes Pédagogiques
    const sortedTeachers = DATA.teachers.map((t, index) => ({...t, originalIndex: index}));
    
    // Tri alphabétique (insensible à la casse et aux accents)
    sortedTeachers.sort((a, b) => a.name.localeCompare(b.name, 'fr', {sensitivity: 'base'}));

    // 2. BOUCLE D'AFFICHAGE SUR LA LISTE TRIÉE
    sortedTeachers.forEach((p) => { 
        // IMPORTANT : On utilise l'index original (p.originalIndex) pour toutes les modifications
        const i = p.originalIndex;

        // Initialisation des valeurs si manquantes
        if (p.csd === undefined) p.csd = 0;
        if (p.csd_sub === undefined) p.csd_sub = "";
        if (p.decharge === undefined) p.decharge = 0;
        if (p.dech_ext === undefined) p.dech_ext = 0;
        if (p.bmp === undefined) p.bmp = 0; 

        let metaCode = DATA.subjectMeta[p.subject]?.code || "";
        let codeHtml = showRhCodes ? `<td class="col-code">${escHtml(metaCode)}</td>` : '';
        
        let infoDisplay = ``;
        let rowStyle = ``;
        
        // Gestion des affichages conditionnels (Couleurs de lignes)
        if (p.bmp > 0) {
            infoDisplay += `<div style="font-size:0.7rem; color:#2c3e50; font-weight:bold;">★ BMP/CSR : ${escHtml(p.bmp)}h</div>`;
            rowStyle = `background: linear-gradient(90deg, #fff 0%, #ebf5fb 100%);`; 
        }
        if (p.csd > 0) {
            infoDisplay += `<div style="font-size:0.7rem; color:#0d6f80; font-weight:bold;">- ${escHtml(p.csd)}h CSD${escHtml(p.csd_sub ? ' → ' + p.csd_sub : ' (ext.)')}</div>`;
            if(!rowStyle) rowStyle = `background: linear-gradient(90deg, #fff 0%, #eefbfd 100%);`; 
        }
        if (p.decharge > 0) {
            infoDisplay += `<div style="font-size:0.7rem; color:#a3520f; font-weight:bold;">- ${escHtml(p.decharge)}h DGH</div>`;
            if(!rowStyle) rowStyle = `background: linear-gradient(90deg, #fff 0%, #fffcf5 100%);`; 
        }
        if (p.dech_ext > 0) {
            infoDisplay += `<div style="font-size:0.7rem; color:#1f7a45; font-weight:bold;">- ${escHtml(p.dech_ext)}h Rect.</div>`;
            if(!rowStyle) rowStyle = `background: linear-gradient(90deg, #fff 0%, #eafaf1 100%);`; 
        }

        const btnStyle = "padding:2px 5px; margin:0; font-size:0.7rem;";
        
        // Boutons d'action (utilisent 'i', l'index original)
        const bmpBtn = `<button class="btn btn-sm" style="background:#34495e; color:white; ${escHtml(btnStyle)}" onclick="setBMP(${escHtml(i)})" title="Définir comme BMP">BMP</button>`;
        const csdBtn = `<button class="btn btn-sm" style="background:#0d6f80; color:white; ${escHtml(btnStyle)}" onclick="setCSD(${escHtml(i)})" title="CSD">CSD</button>`;
        const dechBtn = `<button class="btn btn-sm" style="background:#6c2f86; color:white; ${escHtml(btnStyle)}" onclick="openDechargeMenu(${escHtml(i)})" title="Décharge">Déch.</button>`;
        
        const children = DATA.subjects.filter(s => DATA.subjectMeta[s].parent === p.subject);
        let splitBtn = '';
        if (children.length > 0) {
            splitBtn = `<button class="btn btn-warning btn-sm" style="${escHtml(btnStyle)}" onclick="splitTeacher(${escHtml(i)})" title="Ventiler">✂️</button>`;
        }

        t.innerHTML += `<tr style="${escHtml(rowStyle)}">
            <td style="vertical-align:middle;"><input type="text" value="${escHtml(p.name)}" onchange="updT(${escHtml(i)},'name',this.value)"></td>
            ${codeHtml}
            <td style="vertical-align:middle;"><select onchange="updT(${escHtml(i)},'subject',this.value)">${DATA.subjects.map(s => `<option ${s === p.subject ? 'selected' : ''}>${escHtml(s)}</option>`).join('')}</select></td>
            <td style="vertical-align:middle;">
                <select onchange="updT(${escHtml(i)},'status',this.value)">
                    <option>Certifié</option>
                    <option ${p.status == 'Agrégé' ? 'selected' : ''}>Agrégé</option>
                    <option ${p.status == 'BMP/CSR' ? 'selected' : ''}>BMP/CSR</option>
                    <option ${p.status == 'Contractuel' ? 'selected' : ''}>Contractuel</option>
                </select>
            </td>
            
            <td style="vertical-align:middle;">
                <div style="display:flex; flex-direction:column; align-items:center;">
                    <input type="number" value="${escHtml(p.ors)}" step="0.5" style="width:60px; text-align:center;" onchange="updT(${escHtml(i)},'ors',this.value)">
                    ${infoDisplay}
                </div>
            </td>
            
            <td style="vertical-align:middle;"><input type="number" value="${escHtml(p.hsa)}" step="0.5" style="width:60px" onchange="updT(${escHtml(i)},'hsa',this.value)"></td>
            
            <td style="vertical-align:middle; font-weight:bold; color:var(--weight);">${getTeacherWeighting(i).toFixed(1)} h</td>
            
            <td style="vertical-align:middle;"><input type="number" value="${escHtml(p.pacte || 0)}" min="0" step="1" style="width:50px" onchange="updT(${escHtml(i)},'pacte',parseInt(this.value)||0)"></td>
            
            <td style="vertical-align:middle;">
                ${(() => {
                    const expected = p.ors + p.hsa - p.csd - p.decharge - p.dech_ext;
                    const pond = getTeacherWeighting(i);
                    const assigned = getGlobalTeacherService(i) + pond;
                    const diff = assigned - expected;
                    let alertRH = '';
                    if (diff < 0) {
                        alertRH = `<div style="color:var(--danger); font-size:0.75rem; font-weight:bold;">⚠️ Sous-service (${Math.abs(diff).toFixed(1)}h)</div>`;
                    } else if (diff > 0) {
                        alertRH = `<div style="color:var(--accent); font-size:0.75rem; font-weight:bold;">⚠️ Surcharge (${diff.toFixed(1)}h)</div>`;
                    }
                    if (p.hsa > 2) {
                        alertRH += `<div style="color:var(--danger); font-size:0.7rem;">⚠️ Max 2 HSA réglementaires</div>`;
                    }
                    return `<div><strong>${assigned.toFixed(1)}h</strong> <span style="font-size:0.75rem; color:var(--text-muted);">/ ${expected.toFixed(1)}h</span></div>${alertRH}`;
                })()}
            </td>
            
            <td style="vertical-align:middle; width:220px;">
                <div style="display:flex; justify-content:center; align-items:center; gap:4px; flex-wrap:wrap;">
                    ${splitBtn} ${bmpBtn} ${dechBtn} ${csdBtn}
                    <button class="btn btn-sm" style="background:#6c2f86; color:white; ${escHtml(btnStyle)}" onclick="exportTeacherServicePDF(${escHtml(i)})" title="Fiche Service PDF">📄 PDF</button>
                    <button class="btn btn-danger btn-sm" style="${escHtml(btnStyle)}" onclick="delT(${escHtml(i)})">X</button>
                </div>
            </td>
        </tr>`; 
    }); 
    
    if (document.getElementById('pilotage').classList.contains('active')) renderRHDisc(); 
    
    // Update KPIs
    const totalTeachersCount = DATA.teachers.length;
    const totalHSA = DATA.teachers.reduce((acc, curr) => acc + (parseFloat(curr.hsa) || 0), 0);
    const totalPacte = DATA.teachers.reduce((acc, curr) => acc + (parseInt(curr.pacte) || 0), 0);

    const kpiCount = document.getElementById('rh-kpi-count');
    const kpiHsa = document.getElementById('rh-kpi-hsa');
    const kpiPacte = document.getElementById('rh-kpi-pacte');
    if (kpiCount) kpiCount.innerText = totalTeachersCount;
    if (kpiHsa) kpiHsa.innerText = totalHSA.toFixed(1) + " h";
    if (kpiPacte) kpiPacte.innerText = totalPacte;
}

async function setCSD(idx) {
    const teacher = DATA.teachers[idx];
    const current = teacher.csd || 0;

    const val = (await uiPrompt(`Gérer le CSD (Complément de Service Donné) pour ${teacher.name}.\n\nCe professeur fera une partie de son service dans une autre discipline ou un autre établissement.\nCombien d'heures donne-t-il ?`, current));

    if (val !== null) {
        const hours = parseFloat(val);
        if (isNaN(hours) || hours < 0) return (await uiAlert("Valeur invalide"));
        if (hours >= teacher.ors) return (await uiAlert("Le CSD ne peut pas être supérieur ou égal à l'ORS total !"));

        teacher.csd = hours;
        teacher.csdAuto = 0; // saisi à la main : le dispatch le conserve

        // Destination du CSD : interne (vers une autre discipline de l'établissement) ou externe
        if (hours > 0) {
            const otherSubjects = DATA.subjects.filter(s => s !== teacher.subject);
            const listing = otherSubjects.map((s, i) => `${i + 1}. ${s}`).join('\n');
            const destRaw = (await uiPrompt(
                `Destination du CSD de ${teacher.name} (${hours}h) :\n\n` +
                `Laissez VIDE si le complément part vers un AUTRE ÉTABLISSEMENT (les heures sortent de la DHG).\n\n` +
                `Sinon, saisissez le numéro de la discipline INTERNE qui reçoit ces heures (ex: le professeur de Lettres Classiques qui complète en Lettres Modernes) :\n\n` + listing,
                teacher.csd_sub ? (otherSubjects.indexOf(teacher.csd_sub) + 1) : ''
            ));
            if (destRaw !== null && destRaw.trim() !== '') {
                const num = parseInt(destRaw.trim());
                if (!isNaN(num) && num >= 1 && num <= otherSubjects.length) {
                    teacher.csd_sub = otherSubjects[num - 1];
                } else if (DATA.subjects.includes(destRaw.trim())) {
                    teacher.csd_sub = destRaw.trim();
                } else {
                    (await uiAlert("Discipline non reconnue : le CSD est considéré comme EXTERNE."));
                    teacher.csd_sub = "";
                }
            } else {
                teacher.csd_sub = "";
            }
        } else {
            teacher.csd_sub = "";
        }

        saveData();
        renderRH();
        // On rafraîchit les tableaux de bord car l'apport change
        if (document.getElementById('rh-view-disc').style.display !== 'none') renderRHDisc();
        calculateRecap();
    }
}

// Total des heures de CSD interne reçues par une discipline
// (professeurs d'une autre discipline qui viennent y faire un complément de service)
function getCsdReceived(subject, teachersArr) {
    let total = 0;
    (teachersArr || DATA.teachers || []).forEach(t => {
        if (t.csd_sub === subject && t.subject !== subject) {
            total += parseFloat(t.csd || 0);
        }
    });
    return total;
}

// Liste détaillée des CSD internes reçus par une discipline (pour affichage)
function getCsdReceivedDetails(subject) {
    return (DATA.teachers || [])
        .filter(t => t.csd_sub === subject && t.subject !== subject && parseFloat(t.csd || 0) > 0)
        .map(t => ({ name: t.name, from: t.subject, hours: parseFloat(t.csd || 0) }));
}

async function setDecharge(idx) {
    const teacher = DATA.teachers[idx];
    const current = teacher.decharge || 0;
    
    const val = (await uiPrompt(`Gérer les Décharges / Heures de Labo pour ${teacher.name}.\n\nCes heures sont PAYÉES mais ne sont PAS des heures de cours (face élèves).\nEx: Heure de Vaisselle, Cabinet, Syndical...\n\nVolume à déduire du temps de cours :`, current));
    
    if (val !== null) {
        const hours = parseFloat(val);
        if (isNaN(hours) || hours < 0) return (await uiAlert("Valeur invalide"));
        if (hours >= teacher.ors) return (await uiAlert("La décharge ne peut pas dépasser l'ORS !"));
        
        teacher.decharge = hours;
        saveData();
        renderRH();
        if (document.getElementById('rh-view-disc').style.display !== 'none') renderRHDisc();
        calculateRecap();
    }
}

// ------------------------------------------------------------------------------------------------
// VENTILATION VISUELLE (V2.5) - Pop-up avec cases multiples
// ------------------------------------------------------------------------------------------------

let currentSplitIdx = -1; // Pour mémoriser quel prof on modifie

function splitTeacher(idx) {
    const teacher = DATA.teachers[idx];
    
    // 1. Trouver les sous-matières
    const children = DATA.subjects.filter(s => DATA.subjectMeta[s].parent === teacher.subject);
    
    if (children.length === 0) return uiAlert("⚠️ Cette matière n'a aucune sous-matière rattachée (ex: UNSS, Section...) dans l'onglet 'Matières'.");

    currentSplitIdx = idx;
    
    // 2. Remplir les infos du Pop-up
    document.getElementById('split-info').innerHTML = `
        Professeur : ${escHtml(teacher.name)}<br>
        Discipline : ${escHtml(teacher.subject)}<br>
        <span style="display:block; margin-top:5px; border-top:1px solid #a2d9ce; padding-top:5px;">
        Disponible sur cette ligne : <strong>${escHtml(teacher.ors)} h</strong>
        </span>
    `;

    const container = document.getElementById('split-container');
    container.innerHTML = '';

    // 3. Générer une ligne pour chaque matière fille
    children.forEach(child => {
        container.innerHTML += `
            <div class="split-row">
                <label>${escHtml(child)}</label>
                <input type="number" id="split-val-${escHtml(child)}" placeholder="0" min="0" max="${escHtml(teacher.ors)}" step="0.5">
            </div>
        `;
    });

    // 4. Afficher le Pop-up
    document.getElementById('split-overlay').style.display = 'flex';
    
    // Focus sur la première case
    setTimeout(() => {
        const firstInput = container.querySelector('input');
        if(firstInput) firstInput.focus();
    }, 100);
}

function confirmVentilation() {
    if (currentSplitIdx === -1) return;
    
    const teacher = DATA.teachers[currentSplitIdx];
    const children = DATA.subjects.filter(s => DATA.subjectMeta[s].parent === teacher.subject);
    let totalVentile = 0;
    let newLines = [];

    // 1. On récupère les valeurs saisies
    for (let child of children) {
        const input = document.getElementById(`split-val-${child}`);
        const val = parseFloat(input.value);
        
        if (!isNaN(val) && val > 0) {
            totalVentile += val;
            newLines.push({ subject: child, hours: val });
        }
    }

    // 2. Vérifications
    if (totalVentile === 0) {
        return closeSplitModal(); // Rien à faire
    }
    if (totalVentile > teacher.ors) {
        uiAlert(`⛔ Erreur : Vous essayez de ventiler ${totalVentile}h alors que le professeur n'a que ${teacher.ors}h sur cette ligne !`);
        return;
    }

    // 3. Application des changements
    // A. On réduit la ligne mère
    teacher.ors -= totalVentile;

    // B. On insère les nouvelles lignes juste en dessous
    // On inverse la boucle pour les insérer dans le bon ordre visuel
    for (let i = newLines.length - 1; i >= 0; i--) {
        const line = newLines[i];
        DATA.teachers.splice(currentSplitIdx + 1, 0, {
            name: teacher.name,
            subject: line.subject,
            status: teacher.status,
            ors: line.hours,
            hsa: 0 // Pas d'HSA sur les ventilations
        });
    }

    // 4. Sauvegarde et Fermeture
    saveData();
    renderRH();
    closeSplitModal();
    
    // Petit feedback sympa
    // alert(`✅ Ventilation effectuée avec succès !`); 
}

function closeSplitModal() {
    document.getElementById('split-overlay').style.display = 'none';
    currentSplitIdx = -1;
}

function updT(i,f,v){ 
    DATA.teachers[i][f]=(f=='ors'||f=='hsa')?parseFloat(v)||0:v; 
    saveData(); 
    
    // CORRECTION : Si on est sur l'onglet Pilotage, on rafraîchit le tableau de pilotage
    if(document.getElementById('pilotage').classList.contains('active')) {
        renderRHDisc(); 
    } else {
        renderRH(); // Sinon on rafraîchit la liste
    }
}
function addTeacherToSubject(s) { 
    DATA.teachers.push({name:"Nouveau", subject:s, status:"Certifié", ors:18, hsa:0, csd:0, csd_sub:"", decharge:0}); 
    renderRH(); 
    saveData(); 
    // CORRECTION : Si on est déjà sur le pilotage (ce qui est le cas quand on clique sur le +), on recharge le pilotage
    if(document.getElementById('pilotage').classList.contains('active')) renderRHDisc(); 
}
function delT(i){ DATA.teachers.splice(i,1); renderRH(); saveData(); }
async function clearTeachers(){ if((await uiConfirm("Vider ?"))) { DATA.teachers=[]; renderRH(); saveData(); } }
async function promptAddTeacher() { 
    let s = (await uiPrompt("Discipline ?")); 
    if(!s) return; 

    if(!DATA.subjects.includes(s)) { 
        if((await uiConfirm("La matière '" + s + "' n'existe pas. Voulez-vous la créer ?"))) { 
            // 1. On ajoute le nom
            DATA.subjects.push(s); 
            
            // 2. CORRECTION : On initialise immédiatement les paramètres de la matière
            // (C'est cette partie qui manquait et faisait planter l'affichage)
            DATA.subjectMeta[s] = { 
                mode: 'div', 
                levels: getDefaultActiveLevels(s), 
                etab: 0, 
                volLevel: {}, 
                parent: "", 
                code: ""
            }; 

            // 3. On initialise les heures à 0 pour tous les niveaux
            DATA.structure.forEach(l => {
                if(!DATA.levelConfig[l.level]) DATA.levelConfig[l.level] = {};
                DATA.levelConfig[l.level][s] = {base:0, marge:0, coef:1.0};
            });

            saveData(); 
        } else {
            return; // Si on annule la création, on s'arrête là
        }
    } 
    
    // Si la matière existe (ou vient d'être créée proprement), on ajoute le prof
    addTeacherToSubject(s); 
}

function importRH(input) {
    const f = input.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = e => {
        try {
            const wb = XLSX.read(new Uint8Array(e.target.result), { type: 'array', codepage: 1252 });
            const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
            let cnt = 0;
            rows.forEach(r => {
                const get = k => r[Object.keys(r).find(x => x.trim().toLowerCase() === k.toLowerCase())];
                const n = get('Nom') || get('NOM');
                const d = get('Discipline') || get('DISCIPLINE');
                if (n && d) {
                    let codeRaw = "";
                    let codeMatch = d.match(/^([A-Z0-9]+)\s+/);
                    if (codeMatch) codeRaw = codeMatch[1];
                    let cl = d.replace(/^([A-Z0-9]+)\s+/, '').replace(/^[L]\d+\s+/, '').trim().toUpperCase();
                    let fin = cl;
                    
                    // Votre logique de mapping originale (V2.old) qui fonctionne bien pour vous
                    for (const [k, v] of Object.entries(SUBJECT_MAPPING))
                        if (cl.includes(k)) { fin = v; break; }

                    if (!DATA.subjects.includes(fin)) {
                        DATA.subjects.push(fin);
                        DATA.subjectMeta[fin] = { mode: 'div', levels: getDefaultActiveLevels(fin), etab: 0, volLevel: {}, parent: "", code: codeRaw };
                        DATA.structure.forEach(l => DATA.levelConfig[l.level][fin] = { base: 0, marge: 0, coef: 1.0 });
                    }

                    // --- MODIFICATION ICI ---
                    // On ajoute csd:0 et decharge:0 pour la compatibilité V2
                    DATA.teachers.push({ 
                        name: `${n} ${get('Prénom') || ''}`.trim(), 
                        subject: fin, 
                        status: "Certifié", 
                        ors: 18, 
                        hsa: 0,
                        csd: 0,       // Ajouté
                        csd_sub: "",
                        decharge: 0   // Ajouté
                    });
                    cnt++;
                }
            });
            uiAlert(`${cnt} importés`); renderRH(); saveData();
        } catch (err) {
            console.error(err); // J'ai ajouté ceci pour voir l'erreur précise dans la console (F12) au cas où
            uiAlert("Erreur lors de l'import");
        }
        input.value = '';
    };
    r.readAsArrayBuffer(f);
}


function calculateRecap() { 
    // Sécurité : On vérifie que les besoins sont calculés
    const needs = (typeof calculateNeeds === 'function') ? calculateNeeds() : {};
    const t = document.getElementById('recap-body'); 
    if (!t) return; 
    t.innerHTML = ''; 
    
    // --- 1. CALCUL PASSERELLE EDS (Volume Dynamique) ---
    let totalHeuresEDS = 0;
    if (DATA.type !== 'college' && DATA.eds) {
        ['premiere', 'terminale'].forEach(lvl => {
            if (DATA.eds[lvl]) {
                DATA.eds[lvl].forEach(e => {
                    // Utilise le volume saisi par ligne ou le défaut officiel (4h/6h)
                    const vol = parseFloat(e.hPerGroup) || (lvl === 'premiere' ? 4 : 6);
                    totalHeuresEDS += (parseFloat(e.groups) || 0) * vol;
                });
            }
        });
    }

    // 2. Initialisation des compteurs et commentaires
    let res = {}; 
    let autoComments = {}; 

    DATA.subjects.forEach(s => {
        res[s] = { teaching:0, cost:0, hsa:0, dechInt:0 };
        autoComments[s] = []; 
    }); 
    
    // 3. Calculs issus des professeurs (Apports)
    DATA.teachers.forEach(p => {
        if (!p.subject) return;
        if (!res[p.subject]) res[p.subject] = { teaching:0, cost:0, hsa:0, dechInt:0 };
        if (!autoComments[p.subject]) autoComments[p.subject] = [];

        const csd = parseFloat(p.csd || 0);
        const dechInt = parseFloat(p.decharge || 0);
        const dechExt = parseFloat(p.dech_ext || 0);
        const ors = parseFloat(p.ors || 0);
        const hsa = parseFloat(p.hsa || 0);
        const bmp = parseFloat(p.bmp || 0);

        // CSD interne : discipline d'origine saturée, les HSA suivent la discipline receveuse
        const hasInternalCsd = csd > 0 && p.csd_sub && p.csd_sub !== p.subject;

        // Coût financier réel : (ORS - CSD - DechExterne) + HSA
        const homeHsa = hasInternalCsd ? 0 : hsa;
        res[p.subject].cost += (ors - csd - dechExt) + homeHsa;
        res[p.subject].hsa += homeHsa;
        res[p.subject].dechInt += dechInt;

        // Génération des tags automatiques (BMP, CSD)
        if (bmp > 0) autoComments[p.subject].push(`BMP ${bmp}h`);
        if (csd > 0) autoComments[p.subject].push(`CSD ${p.name} ${csd}h` + (p.csd_sub ? ` → ${p.csd_sub}` : ' (ext.)'));

        // CSD interne : les heures données (+ HSA du professeur) sont créditées à la discipline receveuse
        if (hasInternalCsd) {
            if (!res[p.csd_sub]) res[p.csd_sub] = { teaching:0, cost:0, hsa:0, dechInt:0 };
            if (!autoComments[p.csd_sub]) autoComments[p.csd_sub] = [];
            res[p.csd_sub].cost += csd + hsa;
            res[p.csd_sub].hsa += hsa;
            autoComments[p.csd_sub].push(`CSD reçu ${p.name} (${p.subject}) ${csd}h` + (hsa > 0 ? ` + ${hsa}h HSA` : ''));
        }
    });

    // --- CORRECTIF ICI ---
    // On initialise l'apport à 0 (ce sont les profs qui vont le remplir plus bas)
    let globalNeed = totalHeuresEDS, totalApport = 0, totalHSA = 0;
    // ---------------------

    // 4. Fonction de rendu des lignes (Restauration de votre logique visuelle)
    const renderRow = (s, label, isPole, isChild) => {
        const stats = res[s] || { cost:0, hsa:0, dechInt:0 };
        const structNeed = needs[s] || 0;
        const totalNeed = structNeed + stats.dechInt; 
        const apport = stats.cost;
        const ecart = apport - totalNeed;
        const hpOnly = apport - stats.hsa;

        if (!isPole && totalNeed === 0 && apport === 0) return null;

        const meta = DATA.subjectMeta[s];
        const isCounted = (meta && meta.isCounted !== false);
        const safeS = s.replace(/'/g, "\\'");
        
        if (!DATA.recapComments) DATA.recapComments = {};
        const comm = DATA.recapComments[s] || ""; 
        
        let rowClass = "";
        let bgStyle = "";
        let nameStyle = "text-align:left; font-weight:bold;";
        
        if (isPole) rowClass = "row-header"; 
        else if (!isChild && !isPole) rowClass = "row-header"; 
        else if (isChild) { bgStyle = "background:#f9f9f9;"; nameStyle += " padding-left:20px;"; }
        else if (!isCounted) bgStyle = "background:#f4f6f6; color:#5f6b6c; font-style:italic;";

        const badge = (!isPole && !isCounted && rowClass !== "row-header") ? '<span style="font-size:0.7rem; background:#5f6b6c; color:white; padding:1px 4px; border-radius:3px; margin-left:5px;">HORS DHG</span>' : '';
        const isHeader = (rowClass === "row-header");

        const autoTags = autoComments[s] || [];
        let autoHTML = "";
        const alertColor = isHeader ? '#ffca28' : '#a3420b'; 

        if (autoTags.length > 0 && !isPole) {
            autoHTML = `<div style="margin-bottom:4px; font-size:0.75rem; color:${escHtml(alertColor)}; font-weight:bold;">${escHtml(autoTags.join(' / '))}</div>`;
        }

        return {
            html: `<tr class="${escHtml(rowClass)}" style="${escHtml(bgStyle)}">
                <td style="${escHtml(nameStyle)}; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escHtml(label)} ${badge}</td>
                <td style="font-weight:bold; ${isHeader?'color:#f1c40f;':'color:#a1281c;'}">${totalNeed.toFixed(1)}</td>
                <td style="font-weight:bold; ${isHeader?'color:#81d4fa;':'color:#0e6e5b;'}">${apport.toFixed(1)}</td>
                <td>${hpOnly.toFixed(1)}</td> 
                <td>${stats.hsa.toFixed(1)}</td>
                <td style="font-weight:bold; color:${ecart>=0?(isHeader?'#1f7a45':'#1f7a45'):(isHeader?'#b3261e':'#b3261e')};">${ecart.toFixed(1)}</td>
                <td style="padding:4px; vertical-align:middle;">
                    ${!isPole ? `${autoHTML}<input class="input-comment" value="${escHtml(comm)}" onchange="updComment(${jsArg(s)},this.value)" style="width:100%; box-sizing:border-box; border:1px solid ${isHeader?'#78909c':'#ccc'}; padding:4px; color:black;" placeholder="Autre commentaire...">` : ''}
                </td>
            </tr>`,
            data: { need: totalNeed, apport: apport, hsa: stats.hsa, counted: isCounted }
        };
    };

    // --- 5. INSERTION DE LA LIGNE EDS (Gris Anthracite) ---
    if (totalHeuresEDS > 0) {
        t.innerHTML += `<tr class="row-header" style="background:#2c3e50; color:white;">
            <td style="text-align:left; font-weight:bold;">🎓 ENVELOPPE SPÉCIALITÉS (EDS)</td>
            <td style="color:#f1c40f;">${totalHeuresEDS.toFixed(1)}</td>
            <td style="color:#81d4fa;">-</td>
            <td>-</td>
            <td>-</td>
            <td style="color:#b3261e;">-${totalHeuresEDS.toFixed(1)}</td>
            <td style="font-size:0.8rem; font-style:italic;">Besoin global à couvrir par les matières ci-dessous</td>
        </tr>`;
    }

    // 6. Boucle d'affichage des pôles et matières
    const roots = DATA.subjects.filter(s => DATA.subjectMeta[s] && !DATA.subjectMeta[s].parent).sort();

    roots.forEach(r => {
        const kids = DATA.subjects.filter(s => DATA.subjectMeta[s] && DATA.subjectMeta[s].parent === r);
        if (kids.length > 0) {
            let poleNeed = 0, poleApport = 0, poleHSA = 0;
            let rowsToRender = [];
            const rRow = renderRow(r, `↳ ${r}`, false, true);
            if (rRow) {
                if(rRow.data.counted) { poleNeed += rRow.data.need; poleApport += rRow.data.apport; poleHSA += rRow.data.hsa; }
                rowsToRender.push(rRow.html);
            }
            kids.forEach(k => {
                const kRow = renderRow(k, `↳ ${k}`, false, true);
                if (kRow) {
                    if(kRow.data.counted) { poleNeed += kRow.data.need; poleApport += kRow.data.apport; poleHSA += kRow.data.hsa; }
                    rowsToRender.push(kRow.html);
                }
            });
            const poleEcart = poleApport - poleNeed;
            const poleHPOnly = poleApport - poleHSA;
            if (rowsToRender.length > 0) {
                t.innerHTML += `<tr class="row-header">
                    <td style="text-align:left; font-weight:bold;">📦 PÔLE ${escHtml(r.toUpperCase())}</td>
                    <td style="font-weight:bold; color:#f1c40f;">${poleNeed.toFixed(1)}</td>
                    <td style="font-weight:bold; color:#81d4fa;">${poleApport.toFixed(1)}</td>
                    <td>${poleHPOnly.toFixed(1)}</td>
                    <td>${poleHSA.toFixed(1)}</td>
                    <td style="font-weight:bold; background:${poleEcart>=0?'#1f7a45':'#a1281c'}; color:white;">${poleEcart.toFixed(1)}</td>
                    <td></td>
                </tr>`;
                rowsToRender.forEach(html => t.innerHTML += html);
            }
            globalNeed += poleNeed; totalApport += poleApport; totalHSA += poleHSA;
        } else {
            const row = renderRow(r, r, false, false);
            if (row) {
                t.innerHTML += row.html;
                if(row.data.counted) { globalNeed += row.data.need; totalApport += row.data.apport; totalHSA += row.data.hsa; }
            }
        }
    });
    
    // 7. Mise à jour des Totaux (Pied de tableau)
    const totalEl = document.getElementById('recap-total');
    if(totalEl) {
        totalEl.innerHTML = `
            <td style="text-align:right;">TOTAL GÉNÉRAL</td>
            <td style="color:#a1281c; font-size:1.1rem;">${globalNeed.toFixed(1)}</td>
            <td style="color:#0e6e5b; font-size:1.1rem;">${totalApport.toFixed(1)}</td>
            <td>${(totalApport - totalHSA).toFixed(1)}</td>
            <td>${totalHSA.toFixed(1)}</td>
            <td style="color:${(totalApport - globalNeed)>=0?'#1f7a45':'#b3261e'}; font-size:1.1rem;">${(totalApport - globalNeed).toFixed(1)}</td>
            <td></td>`; 
    }
    
    // 8. Mise à jour des KPI du Dashboard d'accueil
    if(DATA.config && document.getElementById('dash-total-dhg')) {
        const g = DATA.config.total || 0; 
        document.getElementById('dash-total-dhg').innerText = g; 
        document.getElementById('dash-conso').innerText = totalApport.toFixed(1); 
        document.getElementById('dash-hsa').innerText = totalHSA.toFixed(1); 
        document.getElementById('dash-solde').innerText = (g - totalApport).toFixed(1);
        
        const hpUsed = Math.max(0, totalApport - totalHSA);
        document.getElementById('dash-hp-used').innerText = hpUsed.toFixed(1);

        const hsaInput = document.getElementById('global-hsa');
        const globalHsaInput = hsaInput ? (parseFloat(hsaInput.value) || 0) : 0;
        const globalDotation = parseFloat(document.getElementById('dash-total-dhg').innerText) || 0;
        let ratio = 0; if(globalDotation > 0) { ratio = (globalHsaInput / globalDotation) * 100; }
        document.getElementById('global-hsa-percent-display').innerText = ratio.toFixed(1) + "%";
    }
    if (typeof renderPreCAAnomalies === 'function') renderPreCAAnomalies();
}

function renderPreCAAnomalies() {
    const container = document.getElementById('pre-ca-anomalies');
    if (!container || !DATA || !DATA.structure) return;

    const alerts = [];
    const totalDhg = parseFloat(DATA.config?.total || 0);
    const needs = typeof calculateNeeds === 'function' ? calculateNeeds() : {};
    const totalNeeds = Object.values(needs).reduce((a, b) => a + (parseFloat(b) || 0), 0);

    // 1. Écart DGH vs Besoins
    if (totalDhg > 0 && totalNeeds > totalDhg + 0.05) {
        alerts.push({
            level: 'danger',
            title: 'Déficit budgétaire',
            msg: `Les besoins (${totalNeeds.toFixed(1)} h) dépassent la DGH notifiée (${totalDhg.toFixed(1)} h) de ${(totalNeeds - totalDhg).toFixed(1)} h.`
        });
    }

    // 2. Enseignants en sous-service ou dépassement d'HSA (> 2h)
    const sousService = [];
    const hsaExcess = [];
    (DATA.teachers || []).forEach((t, tIdx) => {
        const expected = (parseFloat(t.ors) || 0) - (parseFloat(t.csd) || 0) - (parseFloat(t.decharge) || 0) - (parseFloat(t.dech_ext) || 0);
        const hsa = parseFloat(t.hsa) || 0;
        const assigned = getGlobalTeacherService(tIdx);
        if (expected > 0 && assigned > 0 && assigned < expected - 0.1) {
            sousService.push(`${t.name} (${assigned.toFixed(1)}/${expected.toFixed(1)}h)`);
        }
        if (hsa > 2.0) {
            hsaExcess.push(`${t.name} (${hsa.toFixed(1)}h)`);
        }
    });
    if (sousService.length > 0) {
        alerts.push({ level: 'warning', title: `${sousService.length} poste(s) en sous-service`, msg: sousService.slice(0, 4).join(', ') + (sousService.length > 4 ? '…' : '') });
    }
    if (hsaExcess.length > 0) {
        alerts.push({ level: 'warning', title: `${hsaExcess.length} dépassement(s) > 2 HSA`, msg: hsaExcess.slice(0, 4).join(', ') + (hsaExcess.length > 4 ? '…' : '') });
    }

    // 3. Classes sans PP & matières sous le plancher
    const noPP = [];
    const belowFloor = [];
    const allPrefixes = DATA.structure.map(l => getLevelPrefix(l.level));
    DATA.structure.forEach((lvl, idx) => {
        const prefix = allPrefixes[idx];
        for (let i = 0; i < (lvl.div || 0); i++) {
            const c = `${prefix}${String.fromCharCode(65 + i)}`;
            const disp = DATA.classNames?.[c] || c;
            if (!DATA.teachers.some((t, i) => DATA.assignments?.[`${c}_${i}`]?.isPP)) noPP.push(disp);
            DATA.subjects.forEach(s => {
                const m = DATA.subjectMeta?.[s];
                if (!m || m.isEds || m.mode === 'etab' || m.mode === 'level') return;
                if (m.levels && !m.levels.includes(lvl.level)) return;
                const floor = getFloorHours(lvl.level, s);
                if (floor > 0) {
                    const isOv = DATA.classOverrides?.[c]?.[s];
                    const cfg = isOv || DATA.levelConfig?.[lvl.level]?.[s];
                    const hrs = (parseFloat(cfg?.base) || 0) + (parseFloat(cfg?.marge) || 0);
                    if (hrs < floor) belowFloor.push(`${disp} (${s})`);
                }
            });
        }
    });
    if (noPP.length > 0) {
        alerts.push({ level: 'info', title: `${noPP.length} classe(s) sans Professeur Principal`, msg: noPP.slice(0, 6).join(', ') + (noPP.length > 6 ? '…' : '') });
    }
    if (belowFloor.length > 0) {
        alerts.push({ level: 'danger', title: `${belowFloor.length} horaire(s) sous le plancher`, msg: belowFloor.slice(0, 5).join(', ') + (belowFloor.length > 5 ? '…' : '') });
    }

    if (alerts.length === 0) {
        container.innerHTML = `<div style="padding:10px 14px; background:#ecfdf5; border:1px solid #a7f3d0; border-radius:8px; color:#065f46; font-size:0.88rem; display:flex; align-items:center; gap:8px;">
            <span>✅</span> <strong>Contrôle pré-CA :</strong> Aucune anomalie détectée (DGH, services, planchers et PP conformes).
        </div>`;
        return;
    }

    const colorMap = {
        danger: { bg: '#fef2f2', border: '#fecaca', text: '#991b1b', icon: '🚨' },
        warning: { bg: '#fffbeb', border: '#fde68a', text: '#92400e', icon: '⚠️' },
        info: { bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af', icon: 'ℹ️' }
    };
    container.innerHTML = `<div style="background:#fff; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px;">
        <div style="font-weight:700; font-size:0.92rem; color:#1e293b; margin-bottom:8px;">🛡️ Assistant d'anomalies pré-CA (${alerts.length})</div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:8px;">
            ${alerts.map(a => {
                const c = colorMap[a.level];
                return `<div style="background:${c.bg}; border:1px solid ${c.border}; color:${c.text}; padding:8px 10px; border-radius:6px; font-size:0.82rem;">
                    <div style="font-weight:700;">${c.icon} ${a.title}</div>
                    <div style="opacity:0.9; margin-top:2px;">${a.msg}</div>
                </div>`;
            }).join('')}
        </div>
    </div>`;
}
function renderFinalKPIs(need, apport, hsa) {
    const totalEl = document.getElementById('recap-total');
    if(totalEl) {
        totalEl.innerHTML = `
            <td style="text-align:right;">TOTAL GÉNÉRAL</td>
            <td style="color:#a1281c;">${need.toFixed(1)}</td>
            <td style="color:#0e6e5b;">${apport.toFixed(1)}</td>
            <td>${(apport - hsa).toFixed(1)}</td><td>${hsa.toFixed(1)}</td>
            <td style="color:${(apport - need)>=0?'#1f7a45':'#b3261e'};">${(apport - need).toFixed(1)}</td><td></td>`; 
    }
    // Mise à jour Dashboard
    document.getElementById('dash-conso').innerText = apport.toFixed(1);
    document.getElementById('dash-solde').innerText = (DATA.config.total - apport).toFixed(1);
}

function updComment(s,v){ if(!DATA.recapComments)DATA.recapComments={}; DATA.recapComments[s]=v; saveData(); }

// Variable globale pour savoir quelle page on est en train d'exporter
let pendingExportSection = "";
let pendingExportTitle = "";
function exportCurrentPage(type) {
    // 1. Identification de la section active
    const activeSection = document.querySelector('.section.active').id;
    
    // ========================================================================
    // CAS SPÉCIFIQUE : ONGLET RÉPARTITION
    // ========================================================================
    if (activeSection === 'repartition') {
        
        // A. Sous-vue "Par Enseignant" (Cartes visuelles)
        if (typeof currentRepartitionView !== 'undefined' && currentRepartitionView === 'profs') {
            if (type === 'excel') {
                if (DATA.type === 'college') return exportClasseurDHG();
                uiAlert("⛔ Export Excel impossible sur la vue 'Cartes Enseignants'.\n\nCette vue est graphique. Utilisez l'export PDF pour imprimer les fiches, ou passez en vue 'Par Matière' pour un export Excel.");
                return;
            }
            if (type === 'pdf') {
                // Lance la fonction PDF spécifique "Cartes"
                generateRepartitionProfsPDF(); 
                return;
            }
        } 
        
        // B. Sous-vue "Par Matière" (Tableaux)
        else {
            if (type === 'excel') {
                // Lance la fonction Excel spécifique (Multi-onglets par Pôle)
                exportRepartitionMatiereExcel(); 
                return;
            }
            if (type === 'pdf') {
                // Lance la fonction PDF spécifique (Sauts de page par Pôle)
                exportRepartitionMatierePDF(); 
                return;
            }
        }
    }

    // ========================================================================
    // CAS STANDARD : AUTRES ONGLETS
    // ========================================================================
    
    const dateStr = new Date().toLocaleDateString('fr-FR');
    let title = 'Export';
    let tableId = null;

    // Configuration des IDs de tableaux selon la page
    if (activeSection === 'dashboard') title = 'Tableau de Bord';
    else if (activeSection === 'structure') { title = 'Structure'; tableId = 'structure-table'; }
    else if (activeSection === 'ventilation') title = 'Grille Horaire'; 
    else if (activeSection === 'professeurs') { title = 'Liste des Enseignants'; tableId = 'rh-table-list'; }
    else if (activeSection === 'pilotage') { title = 'Ventilation par Matière'; tableId = 'rh-table-disc'; }
    else if (activeSection === 'recap') { title = 'Bilan'; tableId = 'recap-table'; }
    else if (activeSection === 'equipes') title = 'Equipes Pédagogiques';
    else if (activeSection === 'matieres') { title = 'Matières'; tableId = 'subjects-table'; }

    const filename = `DHG - ${title} - ${dateStr}`;

    // --- Export EXCEL Standard ---
    if (type === 'excel') {
        const wb = XLSX.utils.book_new();
        
        // Cas 1 : Tableaux complexes nécessitant un nettoyage (Inputs -> Texte)
        if (activeSection === 'ventilation' || activeSection === 'matieres' || activeSection === 'structure') {
            let grid = null;
            if (activeSection === 'ventilation') grid = document.querySelector('.grid-table');
            else if (activeSection === 'matieres') grid = document.getElementById('subjects-table');
            else if (activeSection === 'structure') grid = document.getElementById('structure-table');
            
            if(grid) {
                const cleanT = cleanTableForExport(grid);
                XLSX.utils.book_append_sheet(wb, XLSX.utils.table_to_sheet(cleanT), "Données");
            }
        }
        // Cas 2 : Tableaux simples via ID
        else if (tableId) {
            const el = document.getElementById(tableId);
            if(el) {
                const cleanT = cleanTableForExport(el);
                XLSX.utils.book_append_sheet(wb, XLSX.utils.table_to_sheet(cleanT), "Données");
            }
        }
        // Cas 3 : Pilotage (Tableau spécifique)
        else if (activeSection === 'pilotage') {
             const el = document.getElementById('rh-table-disc');
             if(el) XLSX.utils.book_append_sheet(wb, XLSX.utils.table_to_sheet(el), "Données");
        }
        // Cas 4 : Rien à exporter
        else {
            uiAlert("Rien à exporter sur cette vue.");
            return;
        }
        
        XLSX.writeFile(wb, `${filename}.xlsx`);
    } 
    
    // --- Export PDF Standard (Via Modale) ---
    else if (type === 'pdf') {
        // On stocke le contexte et on ouvre la modale de choix (A4/A3, Portrait/Paysage)
        pendingExportSection = activeSection;
        pendingExportTitle = title;
        openExportModal();
    }
}

// --- UTILITAIRE : Convertit un index (0, 1, 2) en lettre Excel (A, B, C... AA, AB) ---
function getExcelAlpha(colIndex) {
    let temp, letter = '';
    while (colIndex >= 0) {
        temp = (colIndex) % 26;
        letter = String.fromCharCode(temp + 65) + letter;
        colIndex = (colIndex - temp - 1) / 26;
    }
    return letter;
}

function exportRepartitionMatiereExcel() {
    // Collège : classeur interconnecté avec Besoins et TRMD (classeur.js)
    if (DATA.type === 'college' && typeof exportClasseurDHG === 'function') return exportClasseurDHG();
    const wb = XLSX.utils.book_new();
    const roots = DATA.subjects.filter(s => !DATA.subjectMeta[s]?.parent).sort();

    // --- STYLES PREMUM (SLATE & EMERALD) ---
    const baseStyle = {
        border: {
            top: { style: "thin", color: { rgb: "BDC3C7" } },
            bottom: { style: "thin", color: { rgb: "BDC3C7" } },
            left: { style: "thin", color: { rgb: "BDC3C7" } },
            right: { style: "thin", color: { rgb: "BDC3C7" } }
        },
        font: { name: "Segoe UI", sz: 10 }
    };

    const headerStyle = {
        ...baseStyle,
        fill: { fgColor: { rgb: "2C3E50" } }, // Bleu ardoise foncé
        font: { name: "Segoe UI", sz: 10, bold: true, color: { rgb: "FFFFFF" } },
        alignment: { horizontal: "center", vertical: "center" }
    };

    const needStyle = {
        ...baseStyle,
        fill: { fgColor: { rgb: "EAFAF1" } }, // Vert émeraude très clair
        font: { name: "Segoe UI", sz: 10, italic: true, color: { rgb: "196F3D" } }
    };

    const relStyle = {
        ...baseStyle,
        fill: { fgColor: { rgb: "FDEDEC" } }, // Rouge très clair pour reliquat
        font: { name: "Segoe UI", sz: 10, bold: true, color: { rgb: "C0392B" } }
    };
    
    // Fonction nettoyage nom onglet
    const cleanSheetName = (name) => name.replace(/[\\/?*[\]]/g, ' ').substring(0, 31);

    roots.forEach(root => {
        const subjectsInPole = [root, ...DATA.subjects.filter(s => DATA.subjectMeta[s]?.parent === root)];
        let wsData = [];
        
        // Titre du Pôle (Ligne 1)
        wsData.push([{ v: `PÔLE : ${root.toUpperCase()}`, s: { font: { bold: true, sz: 14 } } }]);
        wsData.push([]); 

        subjectsInPole.forEach(sub => {
            const meta = DATA.subjectMeta[sub];
            if (!meta) return;
            const isLabo = (meta.code === 'LAB' && meta.parent);
            
            let profs = [];
            if (isLabo) profs = DATA.teachers.map((t, i) => ({...t, idx: i})).filter(t => t.subject === meta.parent);
            else profs = getRepartitionTeachers(sub);
            if (profs.length === 0 && isLabo) return;

            // --- 1. PRÉPARATION DES COLONNES ---
            let colKeys = []; 
            let headerRow = [{ v: "Enseignant", s: headerStyle }];

            if (meta.mode === 'div') {
                DATA.structure.forEach(lvl => {
                    const prefix = getLevelPrefix(lvl.level);
                    for (let i = 0; i < lvl.div; i++) {
                        const cId = `${prefix}${String.fromCharCode(65 + i)}`;
                        const isActive = (meta.levels && meta.levels.includes(lvl.level));
                        const hasHours = getHoursForClassSubject(cId, lvl.level, sub) > 0;
                        
                        if (hasHours || isActive) {
                            headerRow.push({ v: DATA.classNames[cId] || cId, s: headerStyle });
                            
                            // ⬇️ C'EST ICI QUE C'ÉTAIT CORRIGÉ : Ajout de 'lvl: lvl.level'
                            colKeys.push({id: cId, type: 'class', lvl: lvl.level}); 
                        }
                    }
                });
            } else if (meta.mode === 'level') {
                DATA.structure.forEach(lvl => {
                    headerRow.push({ v: lvl.level, s: headerStyle });
                    colKeys.push({id: lvl.level, type: 'level'}); // Ici le niveau est l'ID
                });
            } else if (meta.mode === 'etab') {
                headerRow.push({ v: "Global", s: headerStyle });
                colKeys.push({id: 'ETAB', type: 'etab'});
            }

            if (colKeys.length === 0) return;

            // Colonnes Totaux
            headerRow.push(
                { v: "Total Matière", s: headerStyle },
                { v: "Service Global", s: headerStyle },
                { v: "Service Dû", s: headerStyle },
                { v: "Solde", s: headerStyle }
            );

            // Titre Matière
            wsData.push([{ v: `Matière : ${sub}`, s: { font: { bold: true, color: { rgb: "2F75B5" } } } }]);
            wsData.push(headerRow);
            
            // --- 2. LIGNE BESOIN (Cible) ---
            if (!isLabo) {
                let needRow = [{ v: "BESOIN (Cible)", s: needStyle }];
                
                colKeys.forEach(col => {
                    let besoin = 0;
                    // Maintenant 'col.lvl' existe bien, donc le calcul fonctionne !
                    if(col.type === 'class') besoin = getHoursForClassSubject(col.id, col.lvl, sub);
                    else if(col.type === 'level') besoin = (meta.volLevel && meta.volLevel[col.id]) || 0;
                    else if(col.type === 'etab') besoin = meta.etab || 0;
                    
                    // On force un Nombre (t:'n') pour que les formules Excel marchent
                    needRow.push({ v: besoin > 0 ? besoin : "", t: 'n', s: needStyle });
                });
                
                // Cellules vides de fin de ligne (pour le style)
                needRow.push({v:"", s:needStyle}, {v:"", s:needStyle}, {v:"", s:needStyle}, {v:"", s:needStyle});
                wsData.push(needRow);
            }

            // --- 3. LIGNES PROFS ---
            profs.forEach(p => {
                const currentRowNum = wsData.length + 1; // Index Excel (1-based)
                
                let row = [{ v: p.name, s: baseStyle }];

                colKeys.forEach(col => {
                    let val = 0;
                    if (isLabo) val = p.decharge || 0; 
                    else val = getServiceHours(p.idx, sub, col.id);
                    row.push({ v: val > 0 ? val : "", t: 'n', s: baseStyle });
                });

                // FORMULE SOMME
                const startChar = getExcelAlpha(1); // "B"
                const endChar = getExcelAlpha(colKeys.length); 
                const formulaTotal = `SUM(${startChar}${currentRowNum}:${endChar}${currentRowNum})`;
                
                row.push({ t: 'n', f: formulaTotal, s: { ...baseStyle, font: { bold: true } } });

                // Services & Solde
                const serviceGlobal = getGlobalTeacherService(p.idx);
                const serviceDu = getServiceDu(p);
                
                row.push({ v: serviceGlobal, t: 'n', s: baseStyle });
                row.push({ v: serviceDu, t: 'n', s: baseStyle });
                
                // Formule Solde
                const colGlobalChar = getExcelAlpha(colKeys.length + 2);
                const colDuChar = getExcelAlpha(colKeys.length + 3);
                const formulaSolde = `${colGlobalChar}${currentRowNum}-${colDuChar}${currentRowNum}`;
                
                row.push({ t: 'n', f: formulaSolde, s: { ...baseStyle, font: { bold: true } } });

                wsData.push(row);
            });

            // --- 4. LIGNE RELIQUAT ---
            if (!isLabo) {
                const currentRowNum = wsData.length + 1;
                const needRowNum = currentRowNum - profs.length - 1; // On remonte chercher la ligne Besoin

                let relRow = [{ v: "RELIQUAT", s: relStyle }];
                
                colKeys.forEach((col, idx) => {
                    const colChar = getExcelAlpha(idx + 1);
                    const profStartRow = needRowNum + 1;
                    const profEndRow = currentRowNum - 1;
                    
                    // Formule : = Besoin - SOMME(Profs)
                    let formulaRel = "";
                    if (profStartRow > profEndRow) {
                        // Cas sans profs : Reliquat = Besoin
                        formulaRel = `${colChar}${needRowNum}`;
                    } else {
                        formulaRel = `${colChar}${needRowNum}-SUM(${colChar}${profStartRow}:${colChar}${profEndRow})`;
                    }
                    
                    relRow.push({ t: 'n', f: formulaRel, s: baseStyle });
                });
                
                relRow.push({v:"", s:baseStyle}, {v:"", s:baseStyle}, {v:"", s:baseStyle}, {v:"", s:baseStyle});
                wsData.push(relRow);
            }

            wsData.push([]); 
            wsData.push([]); 
        });

        // Création de la feuille
        if (wsData.length > 2) {
            const ws = XLSX.utils.aoa_to_sheet([]);
            XLSX.utils.sheet_add_aoa(ws, wsData, { origin: "A1" });

            // Largeurs colonnes
            let maxColCount = 0;
            wsData.forEach(r => { if(r.length > maxColCount) maxColCount = r.length; });
            let wscols = [];
            for(let i=0; i<maxColCount; i++) wscols.push({wch: 12});
            wscols[0] = {wch: 25};
            ws['!cols'] = wscols;

            XLSX.utils.book_append_sheet(wb, ws, cleanSheetName(root));
        }
    });

    const dateStr = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
    XLSX.writeFile(wb, `DHG_Repartition_Matieres_PRO_${dateStr}.xlsx`);
}

function exportRepartitionMatierePDF() {
    const { jsPDF } = window.jspdf;
    // Format Paysage obligatoire vu la largeur des tableaux
    const doc = new jsPDF({ orientation: 'landscape', format: 'a4' });
    
    const margin = 14;
    let cursorY = 20;
    const pageWidth = doc.internal.pageSize.width;

    // Fonction En-tête (répétée sur chaque page si besoin)
    const printHeader = (title) => {
        doc.setFillColor(44, 62, 80);
        doc.rect(0, 0, pageWidth, 15, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(`VERS UN TRM - RÉPARTITION : ${title.toUpperCase()}`, margin, 10);
        doc.text(`Année ${DATA.config.year}`, pageWidth - margin, 10, { align: 'right' });
        cursorY = 25;
    };

    const roots = DATA.subjects.filter(s => !DATA.subjectMeta[s]?.parent).sort();
    let isFirstPage = true;

    roots.forEach(root => {
        const subjectsInPole = [root, ...DATA.subjects.filter(s => DATA.subjectMeta[s]?.parent === root)];
        
        // Vérifier s'il y a du contenu à afficher pour ce pôle
        // (Pour éviter de créer une page vide si le pôle est vide)
        let hasContent = subjectsInPole.some(sub => {
             const meta = DATA.subjectMeta[sub];
             // Logique simplifiée : si la matière existe, on suppose qu'il faut l'afficher
             return !!meta; 
        });

        if (!hasContent) return;

        // GESTION DU SAUT DE PAGE ENTRE PÔLES
        if (!isFirstPage) {
            doc.addPage();
            cursorY = 20;
        }
        isFirstPage = false;

        // Impression du Titre du Pôle (Haut de page)
        printHeader(root);

        // Boucle sur les matières du pôle
        subjectsInPole.forEach(sub => {
            const meta = DATA.subjectMeta[sub];
            if (!meta) return;

            const isLabo = (meta.code === 'LAB' && meta.parent);
            let profs = [];
            if (isLabo) profs = DATA.teachers.map((t, i) => ({...t, idx: i})).filter(t => t.subject === meta.parent);
            else profs = getRepartitionTeachers(sub);

            if (profs.length === 0 && isLabo) return;

            // --- Préparation des colonnes pour le PDF ---
            let pdfColumns = [{ header: 'Enseignant', dataKey: 'name' }];
            let colKeys = [];

            if (meta.mode === 'div') {
                DATA.structure.forEach(lvl => {
                    const prefix = getLevelPrefix(lvl.level);
                    for (let i = 0; i < lvl.div; i++) {
                        const cId = `${prefix}${String.fromCharCode(65 + i)}`;
                        const isActive = (meta.levels && meta.levels.includes(lvl.level));
                        const hasHours = getHoursForClassSubject(cId, lvl.level, sub) > 0;
                        if (hasHours || isActive) {
                            pdfColumns.push({ header: DATA.classNames[cId] || cId, dataKey: cId });
                            colKeys.push({id: cId, lvl: lvl.level, type: 'class'});
                        }
                    }
                });
            } else if (meta.mode === 'level') {
                DATA.structure.forEach(lvl => {
                    pdfColumns.push({ header: lvl.level, dataKey: lvl.level });
                    colKeys.push({id: lvl.level, lvl: lvl.level, type: 'level'});
                });
            } else if (meta.mode === 'etab') {
                pdfColumns.push({ header: 'Global', dataKey: 'ETAB' });
                colKeys.push({id: 'ETAB', type: 'etab'});
            }

            if (colKeys.length === 0) return;

            // Colonnes de totaux
            pdfColumns.push(
                { header: 'Tot.', dataKey: 'total' },
                { header: 'Svc.', dataKey: 'global' },
                { header: 'Dû', dataKey: 'due' }
            );

            // --- Préparation des données (Lignes) ---
            let pdfRows = [];
            profs.forEach(p => {
                let row = { name: p.name };
                let rowTotal = 0;

                colKeys.forEach(col => {
                    let val = 0;
                    if (isLabo) val = p.decharge || 0;
                    else val = getServiceHours(p.idx, sub, col.id);
                    if (val > 0) rowTotal += parseFloat(val);
                    row[col.id] = val > 0 ? val : "";
                });
                if (!isLabo) rowTotal = getSubjectServiceTotal(p.idx, sub, colKeys);

                const serviceGlobal = getGlobalTeacherService(p.idx);
                const serviceDu = getServiceDu(p);

                row.total = rowTotal.toFixed(1);
                row.global = serviceGlobal.toFixed(1);
                row.due = serviceDu.toFixed(1);
                
                // Info de style pour la ligne
                row._style_global = { textColor: serviceGlobal >= serviceDu ? [39, 174, 96] : [192, 57, 43], fontStyle: 'bold' };
                row._style_due = { textColor: [142, 68, 173] }; // Violet pour le dû
                
                pdfRows.push(row);
            });

            // Ligne Reliquat
            if (!isLabo) {
                let relRow = { name: "RELIQUAT" };
                colKeys.forEach(col => {
                    let assignedInCol = 0;
                    profs.forEach(p => {
                         assignedInCol += getServiceHours(p.idx, sub, col.id);
                    });
                    
                    let besoin = 0;
                    if(col.type === 'class') besoin = getHoursForClassSubject(col.id, col.lvl, sub);
                    else if(col.type === 'level') besoin = (meta.volLevel && meta.volLevel[col.id]) || 0;
                    else if(col.type === 'etab') besoin = meta.etab || 0;

                    const diff = besoin - assignedInCol;
                    relRow[col.id] = Math.abs(diff) < 0.01 ? "OK" : diff.toFixed(1);
                    
                    // Style conditionnel cellule
                    relRow[`_style_${col.id}`] = { 
                        textColor: Math.abs(diff) < 0.01 ? [39, 174, 96] : (diff > 0 ? [192, 57, 43] : [230, 126, 34]),
                        fontStyle: 'bold'
                    };
                });
                // Styles vides pour les totaux sur la ligne reliquat
                relRow.total = ""; relRow.global = ""; relRow.due = "";
                pdfRows.push(relRow);
            }

            // --- Génération du Tableau PDF ---
            
            // Titre de la matière
            doc.setFontSize(11);
            doc.setTextColor(52, 152, 219);
            doc.text(`${sub} (${isLabo ? 'Labo' : meta.mode})`, margin, cursorY + 5);
            
            doc.autoTable({
                startY: cursorY + 7,
                columns: pdfColumns,
                body: pdfRows,
                theme: 'grid',
                styles: { fontSize: 8, cellPadding: 1, textColor: 50, halign: 'center' },
                headStyles: { fillColor: [52, 73, 94], textColor: 255, fontStyle: 'bold' },
                columnStyles: { name: { halign: 'left', fontStyle: 'bold', cellWidth: 35 } },
                
                // Application des styles conditionnels
                didParseCell: function(data) {
                    if (data.section === 'body') {
                        const rowRaw = data.row.raw;
                        
                        // Style Colonne Totale Global Prof
                        if (data.column.dataKey === 'global' && rowRaw._style_global) {
                            data.cell.styles.textColor = rowRaw._style_global.textColor;
                            data.cell.styles.fontStyle = rowRaw._style_global.fontStyle;
                        }
                        // Style Colonne Dû
                        if (data.column.dataKey === 'due' && rowRaw._style_due) {
                            data.cell.styles.textColor = rowRaw._style_due.textColor;
                        }
                        // Style Cellules Reliquat
                        const styleMeta = rowRaw[`_style_${data.column.dataKey}`];
                        if (styleMeta) {
                            data.cell.styles.textColor = styleMeta.textColor;
                            data.cell.styles.fontStyle = styleMeta.fontStyle;
                        }
                        // Fond rouge pour la ligne Reliquat
                        if (rowRaw.name === "RELIQUAT" && data.column.dataKey === 'name') {
                             data.cell.styles.fontStyle = 'italic';
                             data.cell.styles.textColor = [192, 57, 43];
                        }
                    }
                },
                margin: { left: margin, right: margin }
            });

            cursorY = doc.lastAutoTable.finalY + 10;
            
            // Si on arrive en bas de page, on saute
            if (cursorY > doc.internal.pageSize.height - 20) {
                doc.addPage();
                cursorY = 20;
            }
        });
    });

    const dateStr = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
    doc.save(`Repartition_Matiere_Par_Pole_${dateStr}.pdf`);
}

function generateRepartitionProfsPDF() {
    const { jsPDF } = window.jspdf;
    // Force paysage (Landscape) pour avoir de la place, format A4
    const doc = new jsPDF({ orientation: 'landscape', format: 'a4' });
    
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 14;
    let cursorY = 20;

    // --- EN-TÊTE DU DOCUMENT ---
    const addHeader = () => {
        doc.setFillColor(44, 62, 80); // Couleur Primary
        doc.rect(0, 0, pageWidth, 15, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(`VERS UN TRM - RÉPARTITION PAR ENSEIGNANT`, margin, 10);
        doc.text(`Année ${DATA.config.year}`, pageWidth - margin, 10, { align: 'right' });
        cursorY = 25;
    };
    addHeader();

    // 1. Regroupement des données (Idem que l'affichage écran)
    const consolidated = {};
    DATA.teachers.forEach((t, idx) => {
        const cleanName = t.name.trim();
        if(!consolidated[cleanName]) {
            consolidated[cleanName] = { name: cleanName, indices: [], data: [] };
        }
        consolidated[cleanName].indices.push(idx);
        consolidated[cleanName].data.push(t);
    });

    // Tri alphabétique
    const groups = Object.values(consolidated).sort((a, b) => a.name.localeCompare(b.name));

    // 2. Boucle sur chaque professeur
    groups.forEach(group => {
        // --- Calculs (Copie de la logique écran) ---
        let totalServiceFait = 0;
        let totalDu = 0;
        let rows = [];

        // Matière principale
        let mainSub = group.data[0].subject;
        group.data.forEach(t => {
            const meta = DATA.subjectMeta[t.subject];
            const metaMain = DATA.subjectMeta[mainSub];
            if(DATA.subjects.some(s => DATA.subjectMeta[s]?.parent === t.subject)) mainSub = t.subject;
            if(metaMain?.parent === t.subject) mainSub = t.subject;
        });

        // Traitement des lignes
        group.data.forEach((t, i) => {
            const realIdx = group.indices[i];
            const csd = parseFloat(t.csd || 0);
            const dech = (parseFloat(t.decharge || 0) + parseFloat(t.dech_ext || 0));
            totalDu += (t.ors - (t.csd_sub ? 0 : csd)); // CSD interne : heures toujours dues dans l'établissement

            let levelsPaid = new Set();
            const relevantKeys = Object.keys(DATA.assignments).filter(k => parseInt(k.split('_')[1]) === realIdx);

            relevantKeys.forEach(key => {
                const parts = key.split('_');
                const assign = DATA.assignments[key];
                const entityId = parts.slice(0, parts.length - 1).join('_');
                const meta = DATA.subjectMeta[t.subject];
                
                let parentLevelName = null;
                const structLvlExact = DATA.structure.find(l => l.level === entityId);
                if (structLvlExact) parentLevelName = structLvlExact.level;
                else {
                    const structLvlPrefix = DATA.structure.find(l => entityId.startsWith(getLevelPrefix(l.level)));
                    if (structLvlPrefix) parentLevelName = structLvlPrefix.level;
                }

                let h = parseFloat(assign.quota) || 0;
                if(assign.quota == null && parentLevelName) h = getHoursForClassSubject(entityId, parentLevelName, t.subject);

                if(h > 0) {
                    let label = DATA.classNames[entityId] || entityId;
                    let typeBadge = "Cl.";
                    if (entityId === 'ETAB') { label = "Forfait Etab"; typeBadge = "Etab"; }
                    else if (structLvlExact) { typeBadge = "Niv"; }

                    let effectiveHours = h;
                    let isIncluded = false;

                    if (meta && meta.mode === 'level' && parentLevelName) {
                        if (levelsPaid.has(parentLevelName)) { effectiveHours = 0; isIncluded = true; }
                        else { levelsPaid.add(parentLevelName); effectiveHours = h; }
                    }

                    totalServiceFait += effectiveHours;
                    
                    let rowLabel = label;
                    if(t.subject !== mainSub) rowLabel += ` (${t.subject})`;

                    // Ajout au tableau PDF
                    rows.push({
                        col1: rowLabel,
                        col2: effectiveHours > 0 ? h.toFixed(1) : "(Incl.)",
                        col3: typeBadge,
                        isIncluded: isIncluded,
                        isDech: false
                    });
                }
            });

            Object.entries(getGuestServices(realIdx)).forEach(([sub, g]) => {
                if (g.total <= 0) return;
                totalServiceFait += g.total;
                rows.push({ col1: sub, col2: g.total.toFixed(1), col3: Object.keys(g.cells).length ? "Cl." : "Forf.", isIncluded: false, isDech: false });
            });

            if(dech > 0) {
                totalServiceFait += dech;
                rows.push({ col1: "Décharges / Autres", col2: dech.toFixed(1), col3: "Div.", isDech: true });
            }
        });

        // Calcul du solde et couleur
        const solde = totalServiceFait - totalDu;
        const isOk = solde >= -0.1;
        const colorHex = isOk ? "#1f7a45" : "#a1281c"; // Vert ou Rouge
        const colorRGB = isOk ? [39, 174, 96] : [192, 57, 43];

        // --- RENDU SUR LE PDF ---

        // 1. Vérification de l'espace restant pour éviter de couper une carte
        // Estimation hauteur : Header (10) + Table (approx 7 par ligne) + Padding
        const estimatedHeight = 15 + (rows.length * 7) + 10;
        
        if (cursorY + estimatedHeight > pageHeight - 10) {
            doc.addPage();
            addHeader(); // Remettre l'en-tête sur la nouvelle page
        }

        // 2. Dessin du cadre "Carte"
        const cardStartY = cursorY;
        
        // Barre de couleur à gauche
        doc.setFillColor(colorRGB[0], colorRGB[1], colorRGB[2]);
        doc.rect(margin, cardStartY, 2, 8, 'F'); // Petite barre colorée visuelle

        // Titre Professeur
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(44, 62, 80);
        doc.text(`${group.name} - ${mainSub}`, margin + 4, cardStartY + 6);

        // Indicateur Solde (à droite)
        doc.setFontSize(10);
        doc.text(`Fait: ${totalServiceFait.toFixed(2)}h / Dû: ${totalDu.toFixed(1)}h`, pageWidth - margin - 30, cardStartY + 6, { align: 'right' });
        
        // Badge Solde
        doc.setFillColor(colorRGB[0], colorRGB[1], colorRGB[2]);
        doc.roundedRect(pageWidth - margin - 25, cardStartY + 1, 25, 7, 2, 2, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.text(`${solde > 0 ? '+' : ''}${solde.toFixed(2)}`, pageWidth - margin - 12.5, cardStartY + 5.5, { align: 'center' });

        cursorY += 10;

        // 3. Tableau des services (s'il y a des lignes)
        if (rows.length > 0) {
            doc.autoTable({
                startY: cursorY,
                head: [['Support / Classe', 'Heures', 'Type']],
                body: rows.map(r => [r.col1, r.col2, r.col3]),
                theme: 'grid',
                styles: { fontSize: 9, cellPadding: 1, textColor: 50 },
                headStyles: { fillColor: [236, 240, 241], textColor: 50, fontStyle: 'bold', lineWidth: 0.1, lineColor: 200 },
                columnStyles: {
                    0: { cellWidth: 'auto' },
                    1: { cellWidth: 20, halign: 'center', fontStyle: 'bold' },
                    2: { cellWidth: 15, halign: 'center', textColor: 100 }
                },
                didParseCell: function(data) {
                    // Style conditionnel (lignes grisées si incluses, etc.)
                    const rowRaw = rows[data.row.index];
                    if (data.section === 'body' && rowRaw) {
                        if (rowRaw.isIncluded) {
                            data.cell.styles.textColor = [150, 150, 150];
                            data.cell.styles.fillColor = [248, 249, 250];
                        }
                        if (rowRaw.isDech) {
                            data.cell.styles.textColor = [142, 68, 173]; // Violet pour décharges
                            data.cell.styles.fillColor = [244, 236, 247];
                        }
                    }
                },
                margin: { left: margin + 4, right: margin } // Indentation légère sous le titre
            });

            cursorY = doc.lastAutoTable.finalY + 8; // Espace après le tableau
        } else {
            // Cas sans service
            doc.setFont("helvetica", "italic");
            doc.setFontSize(9);
            doc.setTextColor(150);
            doc.text("(Aucun service saisi)", margin + 4, cursorY + 5);
            cursorY += 15;
        }
        
        // Ligne de séparation légère entre les profs (optionnel)
        doc.setDrawColor(230, 230, 230);
        doc.line(margin, cursorY - 4, pageWidth - margin, cursorY - 4);

    });

    // Finalisation
    const dateStr = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
    doc.save(`Repartition_Service_Enseignants_${dateStr}.pdf`);
}

// Fonction appelée quand on clique sur "Télécharger" dans le pop-up
function confirmGlobalExport() {
    // Récupère les choix du menu
    const orientation = expConfig.orientation; // 'portrait' ou 'landscape'
    const format = expConfig.format;           // 'a3' ou 'a4'
    const forceOnePage = document.getElementById('chk-force-one-page').checked;
    
    // Ferme le menu
    document.getElementById('export-overlay').style.display = 'none';

    // Lance le bon export selon la section
    if (pendingExportSection === 'equipes') {
        exportTeamsGridPDF(orientation, format, forceOnePage);
    } else {
        const dateStr = new Date().toLocaleDateString('fr-FR');
        const filename = `DHG - ${pendingExportTitle} - ${dateStr}`;
        generateProPDF(pendingExportSection, pendingExportTitle, filename, orientation, format);
    }
}

// Nouvelle version de generateProPDF qui accepte le format et l'orientation
function generateProPDF(section, title, filename, customOrientation, customFormat) {
    const { jsPDF } = window.jspdf;
    
    // Si pas de choix (ex: appel direct), valeurs par défaut
    const orient = customOrientation || 'landscape';
    const fmt = customFormat || 'a4';

    const doc = new jsPDF({ orientation: orient, format: fmt });
    
    const pageWidth = doc.internal.pageSize.width;
    const margin = 14;

    // Ajustement de la taille de police de base selon le format pour remplir l'espace
    // A3 permet d'écrire plus gros ou d'avoir plus de colonnes
    let baseFontSize = (fmt === 'a3') ? 11 : 9;
    let headerFontSize = (fmt === 'a3') ? 11 : 9;

    // --- EN-TÊTE ---
    const addHeader = (data) => {
        doc.setTextColor(44, 62, 80);
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text(title.toUpperCase(), margin, 20); 
        
        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(100); 
        doc.text(`Rentrée ${DATA.config.year} - ${DATA.config.year+1}`, pageWidth - margin, 20, { align: 'right' });
        
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, 25, pageWidth - margin, 25);
    };

    // --- VENTILATION (PILOTAGE) ---
    if (section === 'pilotage') {
        const needs = calculateNeeds();
        const rows = [];
        
        // (Logique de récupération des données identique...)
        const getStats = (sub) => {
            const profs = DATA.teachers.map((t, idx) => ({...t, idx: idx})).filter(t => t.subject === sub);
            const dechInt = profs.reduce((a,t)=>a+(t.decharge||0), 0);
            const dechExt = profs.reduce((a,t)=>a+(t.dech_ext||0), 0);
            const hp = profs.reduce((a,t)=> a + (t.ors - (t.csd||0) - (t.dech_ext||0)), 0) + getCsdReceived(sub);
            // HSA : celles des profs de la discipline (hors CSD interne sortant) + celles reçues via CSD interne
            const hsa = profs.reduce((a,t)=> a + ((t.csd_sub && t.csd_sub !== sub) ? 0 : (t.hsa||0)), 0)
                + (DATA.teachers || []).reduce((a,t)=> a + ((t.csd_sub === sub && t.subject !== sub && (t.csd||0) > 0) ? (t.hsa||0) : 0), 0);
            const bes = (needs[sub] || 0) + dechInt;
            const app = hp + hsa;
            return { bes, app, hp, hsa, profs };
        };

        const roots = DATA.subjects.filter(s => !DATA.subjectMeta[s]?.parent).sort();
        
        roots.forEach(r => {
            const rStats = getStats(r);
            const kids = DATA.subjects.filter(s => DATA.subjectMeta[s]?.parent === r);
            
            if (kids.length > 0) {
                let poleBes = rStats.bes, poleApp = rStats.app, poleHP = rStats.hp, poleHSA = rStats.hsa;
                const kidsData = kids.map(k => {
                    const kStats = getStats(k);
                    poleBes += kStats.bes; poleApp += kStats.app; poleHP += kStats.hp; poleHSA += kStats.hsa;
                    return { name: k, stats: kStats };
                });
                const soldePole = poleApp - poleBes;

                rows.push({
                    col1: `PÔLE ${r.toUpperCase()}`,
                    col2: poleBes.toFixed(1), col3: poleApp.toFixed(1), col4: poleHP.toFixed(1), col5: poleHSA.toFixed(1), col6: soldePole.toFixed(1),
                    _style: { fillColor: [69, 90, 100], fontStyle: 'bold', textColor: 255 } // Gris Anthracite
                });

                addSubjectRows(rows, r, rStats, true);
                kidsData.forEach(kd => addSubjectRows(rows, kd.name, kd.stats, true));

            } else {
                // Matière Solo : Style "En-tête" aussi
                rows.push({
                    col1: r,
                    col2: rStats.bes.toFixed(1), col3: rStats.app.toFixed(1), col4: rStats.hp.toFixed(1), col5: rStats.hsa.toFixed(1), col6: (rStats.app - rStats.bes).toFixed(1),
                    _style: { fillColor: [69, 90, 100], fontStyle: 'bold', textColor: 255 } // Gris Anthracite
                });
                
                // Profs de la matière solo
                rStats.profs.forEach(p => addProfRow(rows, p, false));
            }
        });

        function addSubjectRows(targetArray, name, stats, indent) {
            // Pour les sous-matières dans un pôle
            if(stats.bes === 0 && stats.app === 0) return;
            const solde = stats.app - stats.bes;
            const label = indent ? `   ${name}` : name; 

            targetArray.push({
                col1: label,
                col2: stats.bes.toFixed(1), col3: stats.app.toFixed(1), col4: stats.hp.toFixed(1), col5: stats.hsa.toFixed(1), col6: solde.toFixed(1),
                _style: { fillColor: [245, 245, 245], fontStyle: 'bold', textColor: 0 } // Gris très clair
            });
            stats.profs.forEach(p => addProfRow(targetArray, p, true));
        }

        function addProfRow(targetArray, p, indent) {
            const realContrib = (p.ors - (p.csd||0) - (p.dech_ext||0)) + p.hsa;
            let info = ""; 
            if(p.bmp>0) info += `BMP ${p.bmp}h `;
            if(p.csd>0) info += `(Dont ${p.csd}h CSD${p.csd_sub ? ' → ' + p.csd_sub : ' ext.'}) `;
            if(p.decharge>0) info += `(Dont ${p.decharge}h DGH) `;
            
            const profLabel = indent ? `      ${p.name} (${p.status})` : `   ${p.name} (${p.status})`;

            targetArray.push({
                col1: profLabel,
                col2: '', col3: '', 
                col4: `${p.ors} ${info}`, 
                col5: p.hsa, 
                col6: realContrib.toFixed(1),
                _style: { fillColor: [255, 255, 255], fontStyle: 'normal', textColor: 50 }
            });
        }

        doc.autoTable({
            head: [['Discipline / Enseignant', 'Besoin', 'Apport', 'HP', 'HSA', 'Solde']],
            body: rows.map(r => [r.col1, r.col2, r.col3, r.col4, r.col5, r.col6]),
            startY: 35,
            theme: 'grid',
            headStyles: { fillColor: [52, 152, 219], textColor: 255, fontStyle: 'bold', halign: 'center', fontSize: headerFontSize },
            styles: { fontSize: baseFontSize, cellPadding: 1.5, valign: 'middle', halign: 'center', lineColor: [200,200,200], lineWidth: 0.1 },
            columnStyles: { 0: { halign: 'left', cellWidth: 'auto' } },
            didParseCell: function(data) {
                const rowObj = rows[data.row.index];
                if (data.section === 'body' && rowObj && rowObj._style) {
                    data.cell.styles.fillColor = rowObj._style.fillColor;
                    data.cell.styles.fontStyle = rowObj._style.fontStyle;
                    data.cell.styles.textColor = rowObj._style.textColor;
                }
            },
            didDrawPage: addHeader,
            margin: { top: 35, bottom: 20, left: margin, right: margin }
        });
    }

    // --- AUTRES (BILAN, PROFS, ETC.) ---
    else {
        let sourceElem = null;
        if (section === 'professeurs') sourceElem = document.getElementById('rh-table-list'); 
        else if (section === 'recap') sourceElem = document.getElementById('recap-table');
        else if (section === 'ventilation') sourceElem = document.querySelector('.grid-table');
        else if (section === 'structure') sourceElem = document.getElementById('structure-table');
        else if (section === 'matieres') sourceElem = document.getElementById('subjects-table');

        if (!sourceElem && section !== 'dashboard') { uiAlert("Rien à exporter."); return; }

        if (section === 'dashboard') {
             // (Code dashboard inchangé...)
             addHeader();
             doc.save(`${filename}.pdf`);
             return;
        }

        // Nettoyage avant export
        const cleanT = cleanTableForExport(sourceElem);
        
        doc.autoTable({
            html: cleanT,
            startY: 35,
            theme: 'grid',
            headStyles: { fillColor: [52, 152, 219], textColor: 255, fontStyle: 'bold', halign: 'center', fontSize: headerFontSize },
            styles: { fontSize: baseFontSize, textColor: 50, valign: 'middle', halign: 'center', cellPadding: 1 },
            
            // Gestion des couleurs pour le BILAN
            didParseCell: function(data) {
                if(section === 'recap' && data.section === 'body') {
                    const rowRaw = data.row.raw;
                    // Si la ligne a la classe "row-header" (notre gris anthracite)
                    if(rowRaw.classList && rowRaw.classList.contains('row-header')) {
                         data.cell.styles.fillColor = [69, 90, 100]; // Gris Anthracite
                         data.cell.styles.textColor = 255;
                         data.cell.styles.fontStyle = 'bold';
                    }
                }
            },
            
            didDrawPage: addHeader,
            margin: { top: 35, bottom: 20, left: margin, right: margin }
        });
    }

    doc.save(`${filename}.pdf`);
}

function cleanTableForExport(original) {
    if (!original) return null;
    const clone = original.cloneNode(true);

    // 1. Suppression Colonne Code
    const codeHeader = clone.querySelector('.col-code-header');
    if(codeHeader) codeHeader.remove();
    clone.querySelectorAll('.col-code').forEach(el => el.remove());

    // 2. Aplatissement des Inputs
    clone.querySelectorAll('.td-class').forEach(td => {
        const btn = td.querySelector('.class-name-btn');
        const name = btn ? btn.innerText : td.innerText;
        td.innerHTML = '';
        td.innerText = name.trim();
        td.style.fontWeight = 'bold';
        td.style.textAlign = 'center'; 
    });

    clone.querySelectorAll('.vertical-stack').forEach(stack => {
        const inputs = stack.querySelectorAll('input');
        if(inputs.length === 2) {
            const base = parseFloat(inputs[0].value || 0);
            const marge = parseFloat(inputs[1].value || 0);
            const span = document.createElement('span');
            span.innerText = marge > 0 ? `${base} + ${marge}` : base;
            span.style.whiteSpace = 'nowrap';
            stack.parentNode.replaceChild(span, stack);
        }
    });

    clone.querySelectorAll('input').forEach(input => {
        const span = document.createElement('span');
        span.innerText = input.value !== "" ? input.value : "";
        input.parentNode.replaceChild(span, input);
    });

    clone.querySelectorAll('select').forEach(select => {
        const span = document.createElement('span');
        span.innerText = select.options[select.selectedIndex]?.text || "";
        select.parentNode.replaceChild(span, select);
    });

    // 3. Nettoyage Interface
    clone.querySelectorAll('button, .del-badge, .btn, label, input[type=checkbox]').forEach(el => el.remove());

    // 4. Nettoyage En-têtes
    clone.querySelectorAll('th').forEach(th => {
        const text = th.innerText.trim().replace(/\s+/g, ' '); 
        th.innerHTML = text;
        th.style.width = 'auto';
        th.style.height = 'auto';
    });
    
    // 5. Suppression Colonne Actions
    const headers = clone.querySelectorAll('th');
    let actionIndex = -1;
    headers.forEach((th, idx) => {
        if(th.innerText.includes('Act') || th.innerText.includes('Suppr') || th.innerText.includes('Actions') || th.innerText.includes('Action')) actionIndex = idx;
    });
    
    if (actionIndex > -1) {
        headers[actionIndex].remove();
        clone.querySelectorAll('tbody tr').forEach(tr => {
            if(tr.cells.length > actionIndex) tr.deleteCell(actionIndex);
        });
    }

    // --- 6. OPTIMISATION ET NETTOYAGE DES ICONES ---
    clone.querySelectorAll('td').forEach(el => {
        // Suppression flèches
        if(el.innerText.includes('↳')) {
            el.innerText = el.innerText.replace(/↳/g, '').trim();
        }
        
        // AJOUT : Suppression de l'icône BOÎTE/POLE (📦) pour le PDF
        if(el.innerText.includes('📦')) {
            el.innerText = el.innerText.replace(/📦/g, '').trim();
        }
        
        // Nettoyage général
        el.innerHTML = el.innerText.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
        
        // Compactage visuel
        el.style.paddingLeft = '2px';
        el.style.textAlign = 'left';
    });

    return clone;
}

function renderTeams() {
    const t = document.getElementById('teams-table');
    if (!t) return;
    t.innerHTML = '';
    
    // Modification de la légende (inchangé)
    const legendContainer = t.closest('.card').querySelector('.card-header div[style*="font-style:italic"]');
    if (legendContainer) {
        legendContainer.innerHTML = `
            <span style="display:flex; align-items:center;"><span style="width:12px; height:12px; background:#1f7a45; margin-right:4px;"></span>Classe</span>
            <span style="display:flex; align-items:center; margin-left:10px;"><span style="width:12px; height:12px; background:#1f5f9a; margin-right:4px;"></span>Partage de classe</span>
            <span style="margin-left:10px;">👑 Clic Droit = Prof Principal</span>
            <span style="color:#a1281c; font-weight:bold; margin-left:10px;">Rouge = Prof manquant</span>
        `;
    }

    // Construction du Header (inchangé)
    let headerHTML = '<thead><tr><th style="min-width:220px; text-align:left; padding-left:10px;">Matière / Enseignant</th>';
    DATA.structure.forEach(lvl => {
        const prefix = getLevelPrefix(lvl.level);
        for(let i=0; i<lvl.div; i++) {
            const defId = `${prefix}${String.fromCharCode(65+i)}`;
            const displayName = DATA.classNames[defId] || defId;
            headerHTML += `<th style="width:45px; font-size:0.8rem;">${escHtml(displayName)}</th>`;
        }
    });
    headerHTML += '</tr></thead>';
    t.innerHTML = headerHTML;
    if (typeof renderPPSummaryTable === 'function') renderPPSummaryTable();
    
    const body = document.createElement('tbody');
    const roots = DATA.subjects.filter(s => !DATA.subjectMeta[s]?.parent).sort();
    const organized = [];
    
    // Organisation hiérarchique
    roots.forEach(r => { 
        organized.push({name: r, isChild: false}); 
        DATA.subjects.filter(s => DATA.subjectMeta[s]?.parent === r).forEach(c => organized.push({name: c, isChild: true, parent: r})); 
    });

    organized.forEach(subjItem => {
        const sub = subjItem.name;
        const meta = DATA.subjectMeta[sub] || {};
        let isSubjectVisible = false;

        // Vérification de visibilité (inchangé)
        DATA.structure.forEach(lvl => {
            const prefix = getLevelPrefix(lvl.level);
            for(let i=0; i<lvl.div; i++) {
                const cId = `${prefix}${String.fromCharCode(65+i)}`;
                if (getHoursForClassSubject(cId, lvl.level, sub) > 0) isSubjectVisible = true;
            }
        });
        
        if (!isSubjectVisible) return;

        // Titre de la section Matière
        body.innerHTML += `<tr class="team-subject-row"><td colspan="100%">${escHtml(sub)}</td></tr>`;

        // Titulaires et professeurs associés
        const profs = getRepartitionTeachers(sub);

        profs.forEach(p => {
            // Affichage distinctif pour les invités
            let displayName = escHtml(p.name);
            if (p.subject !== sub) {
                displayName += ` <span style="font-size:0.75rem; color:#a3520f; font-weight:normal;">(${escHtml(p.subject)})</span>`;
            }

            let rowHTML = `<tr><td class="team-teacher-label" title="${escHtml(p.name)}">${displayName}</td>`;
            
            // Génération des cellules (Logique inchangée)
            DATA.structure.forEach(lvl => {
                const prefix = getLevelPrefix(lvl.level);
                for(let i=0; i<lvl.div; i++) {
                    const cId = `${prefix}${String.fromCharCode(65+i)}`;
                    const assign = getServiceAssign(p.idx, sub, cId);
                    const hours = getHoursForClassSubject(cId, lvl.level, sub);
                    
                    let cellClass = "cell-assign";
                    let content = "";
                    
                    if (hours <= 0) {
                        cellClass += " cell-disabled";
                    } else if (assign) {
                        cellClass += assign.mode === 'GROUP' ? " mode-group" : " mode-class";
                        content = assign.mode === 'GROUP' ? "👥" : "✅";
                        if(assign.isPP) cellClass += " is-pp";
                    } else {
                        cellClass += " missing-teacher";
                    }
                    
                    const actions = hours > 0 ? `onclick="toggleTeamAssign(${jsArg(cId)}, ${escHtml(p.idx)}, ${jsArg(sub)})" ${p.subject === sub ? `oncontextmenu="toggleTeamPP(event, ${jsArg(cId)}, ${escHtml(p.idx)})"` : ''}` : "";
                    rowHTML += `<td><div class="${escHtml(cellClass)}" ${actions}>${escHtml(content)}</div></td>`;
                }
            });
            rowHTML += `</tr>`;
            body.innerHTML += rowHTML;
        });

        // Cas vide (inchangé)
        if(profs.length === 0) {
            let rowHTML = `<tr><td class="team-teacher-label" style="font-style:italic; color:#5f6b6c;">(Aucun enseignant)</td>`;
            DATA.structure.forEach(lvl => {
                const prefix = getLevelPrefix(lvl.level);
                for(let i=0; i<lvl.div; i++) {
                    const cId = `${prefix}${String.fromCharCode(65+i)}`;
                    if (getHoursForClassSubject(cId, lvl.level, sub) <= 0) rowHTML += `<td><div class="cell-assign cell-disabled"></div></td>`;
                    else rowHTML += `<td><div class="cell-assign missing-teacher"></div></td>`;
                }
            });
            body.innerHTML += rowHTML + `</tr>`;
        }
    });
    t.appendChild(body);
}

function toggleTeamAssign(cId, tIdx, sub = DATA.teachers[tIdx].subject) {
    const isPrimary = DATA.teachers[tIdx].subject === sub;
    if (getServiceAssign(tIdx, sub, cId)) {
        if (isPrimary) delete DATA.assignments[`${cId}_${tIdx}`]; // retire aussi le rôle de PP
        setServiceHours(tIdx, sub, cId, 0);
    } else {
        const lvlName = DATA.structure.find(l => cId.startsWith(getLevelPrefix(l.level)))?.level;
        setServiceHours(tIdx, sub, cId, getHoursForClassSubject(cId, lvlName, sub));
    }
    saveData();
    renderTeams();
}

// Clic Droit : Prof Principal
function toggleTeamPP(e, cId, tIdx) {
    e.preventDefault(); // Bloque le menu contextuel du navigateur
    if(!DATA.assignments) DATA.assignments = {};
    const key = `${cId}_${tIdx}`;
    
    // Si la case est vide, le clic droit l'active en "Classe entière" direct
    if(!DATA.assignments[key]) DATA.assignments[key] = { mode: 'CLASS', isPP: false };
    
    DATA.assignments[key].isPP = !DATA.assignments[key].isPP;
    saveData();
    renderTeams();
}

function exportTeamsListsPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    let pageAdded = false;

    DATA.structure.forEach(lvl => {
        const prefix = lvl.level.replace(/[^0-9]/g, '') || lvl.level.charAt(0);
        for(let i=0; i<lvl.div; i++) {
            const cId = `${prefix}${String.fromCharCode(65+i)}`;
            const displayName = DATA.classNames[cId] || cId;
            
            if(pageAdded) doc.addPage();
            pageAdded = true;

            // Titre Classe
            doc.setFillColor(44, 62, 80);
            doc.rect(0, 0, pageWidth, 25, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(16);
            doc.setFont("helvetica", "bold");
            doc.text(`ÉQUIPE PÉDAGOGIQUE - ${displayName}`, pageWidth/2, 16, { align: 'center' });

            let ppName = "Non désigné";
            for(const [key, val] of Object.entries(DATA.assignments)) {
                if(key.startsWith(cId+'_') && val.isPP) {
                    const idx = parseInt(key.split('_')[1]);
                    const teacher = DATA.teachers[idx];
                    if(teacher) {
                        const sub = teacher.subject;
                        const meta = DATA.subjectMeta[sub] || {};
                        let isActive = false;
                        if (meta.mode === 'div') {
                             const ov = DATA.classOverrides[cId] && DATA.classOverrides[cId][sub];
                             const cfg = DATA.levelConfig[lvl.level] && DATA.levelConfig[lvl.level][sub];
                             if( ((ov||cfg).base||0) + ((ov||cfg).marge||0) > 0 ) isActive = true;
                        } else if (meta.mode === 'level') {
                             if( (meta.volLevel && meta.volLevel[lvl.level] > 0) ) isActive = true;
                        }
                        if(isActive) ppName = teacher.name;
                    }
                }
            }

            doc.setFontSize(11);
            doc.text(`Professeur Principal : ${ppName}`, pageWidth/2, 23, { align: 'center' });

            const tableBody = [];
             const roots = DATA.subjects.filter(s => !DATA.subjectMeta[s]?.parent).sort();
             const organized = [];
             roots.forEach(r => { 
                organized.push(r); 
                DATA.subjects.filter(s => DATA.subjectMeta[s]?.parent === r).forEach(c => organized.push(c)); 
             });

             organized.forEach(sub => {
                 const meta = DATA.subjectMeta[sub] || {};
                 let hours = 0;
                 if (meta.mode === 'etab') return;

                 if (meta.mode === 'div') {
                     const ov = DATA.classOverrides[cId] && DATA.classOverrides[cId][sub];
                     const cfg = DATA.levelConfig[lvl.level] && DATA.levelConfig[lvl.level][sub];
                     if(ov || cfg) hours = ((ov||cfg).base||0) + ((ov||cfg).marge||0);
                 } else if (meta.mode === 'level') {
                     hours = (meta.volLevel && meta.volLevel[lvl.level]) || 0;
                 }
                 
                 if (hours <= 0) return; 

                 const assignedProfs = [];
                 DATA.teachers.forEach((t, idx) => {
                     if(t.subject === sub) {
                         const key = `${cId}_${idx}`;
                         if(DATA.assignments[key] && DATA.assignments[key].mode) {
                             let name = t.name;
                             // MODIFICATION ICI : Terme "Partage"
                             if(DATA.assignments[key].mode === 'GROUP') name += " (Partage)";
                             if(DATA.assignments[key].isPP) name += " (PP)";
                             assignedProfs.push(name);
                         }
                     }
                 });

                 if(assignedProfs.length > 0) {
                     tableBody.push([sub, assignedProfs.join(', ')]);
                 }
             });

            doc.autoTable({
                head: [['Matière', 'Enseignant(s)']],
                body: tableBody,
                startY: 35,
                theme: 'grid',
                headStyles: { fillColor: [52, 152, 219] },
                columnStyles: { 0: { fontStyle: 'bold', width: 60 } }
            });
        }
    });
    doc.save(`Equipes_Pedagogiques_${DATA.config.year}.pdf`);
}

// Variables d'état pour l'export
let expConfig = {
    orientation: 'landscape', // 'portrait' ou 'landscape'
    format: 'a3'              // 'a4' ou 'a3'
};

function openExportModal() {
    document.getElementById('export-overlay').style.display = 'flex';
    // On remet les valeurs par défaut visuellement
    setExportParam('orientation', 'landscape');
    setExportParam('format', 'a3');
}

function setExportParam(type, value) {
    // Mise à jour de la config
    expConfig[type] = value;
    
    // Mise à jour visuelle (Classe .selected)
    if (type === 'orientation') {
        document.getElementById('tile-orient-portrait').classList.toggle('selected', value === 'portrait');
        document.getElementById('tile-orient-landscape').classList.toggle('selected', value === 'landscape');
    } else if (type === 'format') {
        document.getElementById('tile-format-a4').classList.toggle('selected', value === 'a4');
        document.getElementById('tile-format-a3').classList.toggle('selected', value === 'a3');
    }
}

function confirmTeamExport() {
    const forceOnePage = document.getElementById('chk-force-one-page').checked;
    exportTeamsGridPDF(expConfig.orientation, expConfig.format, forceOnePage);
    document.getElementById('export-overlay').style.display = 'none';
}

function exportTeamsGridPDF(orientation, format, forceOnePage) {
    const { jsPDF } = window.jspdf;
    
    const doc = new jsPDF({ 
        orientation: orientation, 
        format: format 
    });
    
    const dateStr = new Date().toLocaleDateString('fr-FR');
    const pageWidth = doc.internal.pageSize.width;
    const margin = 14;

    // --- 1. EN-TÊTE ---
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("ÉQUIPES PÉDAGOGIQUES", margin, 15);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Version du ${dateStr}`, margin, 20);
    
    doc.setFontSize(9);
    doc.setTextColor(100);
    
    const legendX = orientation === 'landscape' ? pageWidth - margin : margin;
    const legendAlign = orientation === 'landscape' ? 'right' : 'left';
    const legendY = orientation === 'landscape' ? 15 : 25;
    
    // MODIFICATION DE LA LÉGENDE ICI
    doc.text("Légende : Vert = Classe | Bleu = Partage de classe | (PP) = Prof. Principal", legendX, legendY, { align: legendAlign });
    doc.setTextColor(0);

    let baseFontSize = 8;
    let cellPadding = 1;
    
    if (forceOnePage) {
        baseFontSize = 7;
        cellPadding = 0.8;
        if (orientation === 'portrait' && format === 'a4') {
            baseFontSize = 5;
            cellPadding = 0.5;
        } else if (format === 'a4' || orientation === 'portrait') {
            baseFontSize = 6;
        }
    } else {
        if (format === 'a3' && orientation === 'landscape') {
            baseFontSize = 10;
        }
    }

    const columns = [
        { header: 'Discipline / Enseignant', dataKey: 'libelle' }
    ];
    
    const classKeys = [];
    DATA.structure.forEach(lvl => {
        const prefix = lvl.level.replace(/[^0-9]/g, '') || lvl.level.charAt(0);
        for(let i=0; i<lvl.div; i++) {
            const cId = `${prefix}${String.fromCharCode(65+i)}`;
            const cName = DATA.classNames[cId] || cId;
            columns.push({ header: cName, dataKey: cId });
            classKeys.push(cId);
        }
    });

    const colNameWidth = (format === 'a3' && orientation === 'landscape') ? 80 : 50;
    const availableWidth = pageWidth - (margin * 2) - colNameWidth;
    const nbClasses = classKeys.length;
    const colClassWidth = nbClasses > 0 ? (availableWidth / nbClasses) : 20;

    let customColStyles = { 
        0: { cellWidth: colNameWidth, halign: 'left' } 
    };
    for(let i=1; i <= nbClasses; i++) {
        customColStyles[i] = { cellWidth: colClassWidth, halign: 'center' };
    }

    const rows = [];
    const roots = DATA.subjects.filter(s => !DATA.subjectMeta[s]?.parent).sort();
    const organized = [];
    roots.forEach(r => { 
        organized.push({name: r, isChild: false}); 
        DATA.subjects.filter(s => DATA.subjectMeta[s]?.parent === r).forEach(c => organized.push({name: c, isChild: true, parent: r})); 
    });

    organized.forEach(subjItem => {
        const sub = subjItem.name;
        let isVisible = false;
        const meta = DATA.subjectMeta[sub] || {};
        if (meta.mode !== 'etab') {
            DATA.structure.forEach(lvl => {
                 const prefix = lvl.level.replace(/[^0-9]/g, '') || lvl.level.charAt(0);
                 for(let i=0; i<lvl.div; i++) {
                    const cId = `${prefix}${String.fromCharCode(65+i)}`;
                    if (DATA.levelConfig[lvl.level] && DATA.levelConfig[lvl.level][sub] && DATA.levelConfig[lvl.level][sub].base > 0) isVisible = true;
                    if (DATA.classOverrides[cId] && DATA.classOverrides[cId][sub] && DATA.classOverrides[cId][sub].base > 0) isVisible = true;
                    if (meta.mode === 'level' && meta.volLevel && meta.volLevel[lvl.level] > 0) isVisible = true;
                 }
            });
        }
        if (!isVisible) return;

        rows.push({ libelle: sub, isSubjectRow: true });

        const profs = getRepartitionTeachers(sub).filter(p => p.subject === sub || (getGuestServices(p.idx)[sub]?.total || 0) > 0);
        profs.forEach(p => {
            const pRow = { libelle: p.name, isSubjectRow: false };
            classKeys.forEach(cId => {
                const assign = getServiceAssign(p.idx, sub, cId);
                if (assign) {
                    let txt = "";
                    if (assign.mode === 'CLASS') txt = "X";
                    // MODIFICATION ICI : Abréviation "Ptg" pour "Partage"
                    if (assign.mode === 'GROUP') txt = "Ptg";
                    if (assign.isPP) txt += " PP";
                    pRow[cId] = txt;
                    pRow[`_style_${cId}`] = {
                        fillColor: assign.mode === 'CLASS' ? [39, 174, 96] : [52, 152, 219],
                        textColor: 255,
                        fontStyle: assign.isPP ? 'bold' : 'normal'
                    };
                }
            });
            rows.push(pRow);
        });
    });

    doc.autoTable({
        columns: columns,
        body: rows,
        startY: orientation === 'landscape' ? 25 : 30,
        theme: 'grid',
        styles: { 
            fontSize: baseFontSize,
            cellPadding: cellPadding,
            valign: 'middle', 
            lineWidth: 0.1,
            lineColor: [200, 200, 200],
            overflow: 'linebreak'
        },
        headStyles: {
            fillColor: [44, 62, 80],
            textColor: 255,
            fontStyle: 'bold',
            halign: 'center',
            fontSize: baseFontSize + 1
        },
        columnStyles: customColStyles,
        didParseCell: function(data) {
            if (data.row.raw.isSubjectRow) {
                data.cell.styles.fillColor = [230, 230, 250];
                data.cell.styles.fontStyle = 'bold';
                data.cell.styles.textColor = [0, 0, 0];
                if(data.column.index > 0) data.cell.text = "";
            }
            if (!data.row.raw.isSubjectRow && data.column.dataKey !== 'libelle') {
                const styleMeta = data.row.raw[`_style_${data.column.dataKey}`];
                if (styleMeta) {
                    data.cell.styles.fillColor = styleMeta.fillColor;
                    data.cell.styles.textColor = styleMeta.textColor;
                    data.cell.styles.fontStyle = styleMeta.fontStyle;
                }
            }
        }
    });

    doc.save(`Equipes_Pedagogiques_${format.toUpperCase()}_${orientation}.pdf`);
}

// --- FONCTION DE MISE À JOUR DES COMPTEURS (WIDGET & GLOBALS) ---
function updateGridCounter() {
    if (!DATA) return;

    // --- 1. CALCUL GLOBAL ÉTABLISSEMENT ---
    let totalConsoEtab = 0;
    
    // A. Ajout des EDS (Le forfait global)
    if (DATA.type !== 'college' && DATA.eds) {
        ['premiere', 'terminale'].forEach(lvl => {
            if (DATA.eds[lvl]) {
                DATA.eds[lvl].forEach(e => {
                    const vol = parseFloat(e.hPerGroup) || (lvl === 'premiere' ? 4 : 6);
                    totalConsoEtab += (parseFloat(e.groups) || 0) * vol;
                });
            }
        });
    }

    // B. Ajout du Tronc Commun (On ignore les matières EDS ici)
    DATA.structure.forEach(lvl => {
        const prefix = getLevelPrefix(lvl.level);
        for(let i=0; i<lvl.div; i++) {
            const cId = `${prefix}${String.fromCharCode(65+i)}`;
            DATA.subjects.forEach(s => {
                const meta = DATA.subjectMeta[s];
                // CORRECTIF : On saute si c'est un EDS
                if (meta && meta.isEds) return; 

                if (meta && meta.mode === 'div') {
                    const cfg = (DATA.classOverrides && DATA.classOverrides[cId] && DATA.classOverrides[cId][s]) 
                                ? DATA.classOverrides[cId][s] 
                                : DATA.levelConfig[lvl.level][s];
                    if (cfg) totalConsoEtab += ((cfg.base||0) + (cfg.marge||0)) * (cfg.coef||1);
                }
            });
        }
        DATA.subjects.forEach(s => {
             const meta = DATA.subjectMeta[s];
             // CORRECTIF : On saute si c'est un EDS
             if (meta && meta.isEds) return;

             if (meta && meta.mode === 'level' && meta.volLevel && meta.volLevel[lvl.level]) {
                 totalConsoEtab += parseFloat(meta.volLevel[lvl.level] || 0);
             }
        });
    });

    // C. Ajout décharges et forfaits Etab
    DATA.subjects.forEach(s => { 
        if(DATA.subjectMeta[s] && DATA.subjectMeta[s].mode === 'etab') 
            totalConsoEtab += parseFloat(DATA.subjectMeta[s].etab || 0); 
    });
    DATA.teachers.forEach(t => { totalConsoEtab += parseFloat(t.decharge || 0); });

    // Mise à jour des Widgets
    const dotationEtab = DATA.config.total || 0;
    const soldeEtab = dotationEtab - totalConsoEtab;
    const etabValEl = document.getElementById('kpi-etab-val');
    if (etabValEl) {
        etabValEl.innerText = `${totalConsoEtab.toFixed(1)} / ${dotationEtab.toFixed(1)} h`;
        updateKpiTag('kpi-etab-diff', soldeEtab);
    }
    
    // (Le reste de la fonction pour le Widget Niveau reste identique...)
    const activeTab = document.querySelector('#grid-tabs .tab.active');
    const levelRow = document.getElementById('kpi-level-row');
    if (!activeTab || activeTab.classList.contains('global-tab')) {
        if (levelRow) levelRow.style.display = 'none';
    } else {
        if (levelRow) levelRow.style.display = 'flex';
        const levelName = activeTab.innerText;
        const lvlObj = DATA.structure.find(l => l.level === levelName);
        if (lvlObj) {
            const dotationNiveau = (lvlObj.div * lvlObj.target); 
            const grilleTotalEl = document.getElementById('total-final-grille');
            const consoNiveau = grilleTotalEl ? parseFloat(grilleTotalEl.innerText) : 0;
            const soldeNiveau = dotationNiveau - consoNiveau;
            const lvlValEl = document.getElementById('kpi-lvl-val');
            if (lvlValEl) {
                lvlValEl.innerText = `${consoNiveau.toFixed(1)} / ${dotationNiveau.toFixed(1)} h`;
                updateKpiTag('kpi-lvl-diff', soldeNiveau);
            }
        }
    }
}

// Petit helper pour la couleur du badge (Correctif inclus)
function updateKpiTag(id, val) {
    const el = document.getElementById(id);
    if(!el) return;
    const sign = val > 0 ? "+" : "";
    el.innerText = `${sign}${val.toFixed(1)}`;
    el.className = 'kpi-tag'; 
    if(Math.abs(val) < 0.1) el.classList.add('bg-nul');
    else if(val > 0) el.classList.add('bg-pos');
    else el.classList.add('bg-neg');
}


function changeTab(el, idx) {
    document.querySelectorAll('#grid-tabs .tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    window.lastActiveGridTab = idx;
    if(idx === -1) renderGlobalGrid();
    else renderLevelGrid(idx);
    
    // AJOUT ICI : Mettre à jour le compteur (Etab + Niveau actif)
    updateGridCounter();
}

/* --- GESTION AVANCÉE DES DÉCHARGES --- */
let currentDechIdx = -1;

function openDechargeMenu(idx) {
    currentDechIdx = idx;
    const t = DATA.teachers[idx];
    
    // On remplit les champs du pop-up avec les valeurs actuelles du prof
    document.getElementById('dech-teacher-name').innerText = t.name;
    document.getElementById('input-dech-int').value = t.decharge || 0;
    document.getElementById('input-dech-ext').value = t.dech_ext || 0;
    
    // Affichage du pop-up
    document.getElementById('dech-overlay').style.display = 'flex';
    document.getElementById('input-dech-int').focus();
}

function saveDechargeDetails() {
    if (currentDechIdx === -1) return;
    
    const valInt = parseFloat(document.getElementById('input-dech-int').value) || 0;
    const valExt = parseFloat(document.getElementById('input-dech-ext').value) || 0;
    
    const t = DATA.teachers[currentDechIdx];
    
    // Vérification de cohérence avant modification
    if ((valInt + valExt) > t.ors) {
        uiAlert("Attention : Le total des décharges dépasse l'ORS du professeur !");
        return;
    }
    
    // On applique les modifications seulement maintenant
    t.decharge = valInt;
    t.dech_ext = valExt;
    
    // Sauvegarde et mise à jour de l'interface
    saveData();
    
    // Fermeture du pop-up AVANT les rafraîchissements lourds pour éviter les blocages visuels
    document.getElementById('dech-overlay').style.display = 'none';
    
    // Mise à jour des tableaux
    renderRH();
    if (document.getElementById('pilotage').classList.contains('active')) renderRHDisc();
    calculateRecap();
    
    currentDechIdx = -1;
}

async function setBMP(idx) {
    const t = DATA.teachers[idx];
    const current = t.bmp || 0;
    
    const val = (await uiPrompt(`Gérer BMP / CSR pour ${t.name}.\n\nSaisissez le volume horaire de ce bloc.\n(Cela remplacera automatiquement la valeur de l'ORS).`, current));
    
    if (val !== null) {
        const hours = parseFloat(val);
        if (isNaN(hours) || hours < 0) return (await uiAlert("Valeur invalide"));
        
        t.bmp = hours;
        
        // Logique métier : Si c'est un BMP, l'ORS devient égal au volume du BMP
        if (hours > 0) {
            t.ors = hours;
            t.status = "BMP/CSR"; // On met à jour le statut automatiquement
        } else {
            // Si on remet à 0, on repasse en Certifié par défaut (à ajuster manuellement si besoin)
            if(t.status === "BMP/CSR") t.status = "Certifié";
        }

        saveData();
        
        // Rafraîchissement intelligent selon la page active
        if (document.getElementById('pilotage').classList.contains('active')) {
            renderRHDisc();
        } else {
            renderRH();
        }
        calculateRecap();
    }
}

/* --- EXPORT PPTX POUR CA (VERSION NETTOYÉE - SANS EDS DANS LES GRILLES) --- */
function generateCAPres() {
    let pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_16x9'; 
    
    const colors = {
        primary: "2C3E50", secondary: "3498DB", accent: "E67E22",
        tableHeader: "34495E", tableRowAlt: "F4F6F6", success: "27AE60",
        danger: "C0392B", poleHeader: "455A64", text: "2C3E50",
        white: "FFFFFF", black: "000000", border: "BDC3C7"
    };

    const headerStyles = { fill: colors.tableHeader, color: colors.white, bold: true, halign: 'center', valign:'middle' };
    const stdBorder = { pt: 0.5, color: colors.border };
    const chunkArray = (arr, size) => Array.from({ length: Math.ceil(arr.length / size) }, (v, i) => arr.slice(i * size, i * size + size));
    const addFooter = (slide, text) => {
        slide.addText(text, { x: 0.5, y: 5.3, fontSize: 8, color: "95A5A6" });
        slide.addText(`DHG ${DATA.config.year}`, { x: 9, y: 5.3, w:0.5, fontSize: 8, color: "95A5A6", align:'right' });
    };

    // --- SLIDE 1 : COUVERTURE ---
    let s1 = pptx.addSlide();
    s1.background = { color: "ECF0F1" };
    s1.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.6, h: '100%', fill: colors.primary });
    s1.addText("CONSEIL D'ADMINISTRATION", { x: 1.2, y: 1.8, w: '80%', fontSize: 20, bold: true, color: colors.secondary, spc:2 });
    s1.addText("PRÉPARATION DE LA RENTRÉE", { x: 1.2, y: 2.4, w: '80%', fontSize: 36, bold: true, color: colors.primary });
    s1.addText(`PROJET DE RÉPARTITION DE LA DHG`, { x: 1.2, y: 3.2, w: '80%', fontSize: 16, bold: true, color: colors.accent });
    s1.addText(`Année Scolaire ${DATA.config.year} - ${DATA.config.year + 1}`, { x: 1.2, y: 4.0, w: '80%', fontSize: 16, color: "7F8C8D", italic:true });

    // --- SLIDE 2 : STRUCTURE & DOTATION ---
    let s2 = pptx.addSlide();
    s2.addText("1. Structure & Moyens", { x: 0.5, y: 0.3, fontSize: 18, bold: true, color: colors.primary });
    s2.addShape(pptx.ShapeType.line, { x:0.5, y:0.7, w:9, h:0, line:{color:colors.accent, width:2} });

    let structHeaders = [
        { text: "Niveau", options: { ...headerStyles, fill: colors.secondary, w: 1.1 } },
        { text: "Eff.", options: { ...headerStyles, fill: colors.secondary, w: 0.7 } },
        { text: "Div.", options: { ...headerStyles, fill: colors.secondary, w: 0.6 } },
        { text: "E/D", options: { ...headerStyles, fill: colors.secondary, w: 0.7 } },
        { text: "H/Div", options: { ...headerStyles, fill: colors.secondary, w: 0.8 } },
        { text: "Dotation", options: { ...headerStyles, fill: colors.primary, w: 1.1 } }
    ];

    let structRows = [];
    let totEleves = 0, totDiv = 0, totDot = 0;

    DATA.structure.forEach(lvl => {
        const div = parseFloat(lvl.div) || 0;
        const target = parseFloat(lvl.target) || 0;
        let need = div * target;

        structRows.push([
            { text: lvl.level, options: { bold: true, align: 'left', border: stdBorder } },
            { text: lvl.students.toString(), options: { border: stdBorder } },
            { text: div.toString(), options: { border: stdBorder } },
            { text: div > 0 ? (lvl.students/div).toFixed(1) : "-", options: { border: stdBorder } },
            { text: target.toFixed(1), options: { border: stdBorder, fill: "F4F6F6" } },
            { text: need.toFixed(1), options: { bold: true, color: colors.primary, border: stdBorder } }
        ]);

        totEleves += lvl.students; 
        totDiv += div; 
        totDot += need;
    });

    const supp = DATA.additionalMeans ? parseFloat(DATA.additionalMeans.total || 0) : 0;
    if(supp > 0) {
        structRows.push([
            { text: "Moyens Supplémentaires", options: { colspan: 5, align: 'right', italic: true, color: "8D6E63", fill: colors.white, border: stdBorder } }, 
            { text: "+ " + supp.toFixed(1), options: { bold: true, color: colors.accent, fill: colors.white, border: stdBorder, align: 'center' } }
        ]);
        totDot += supp;
    }
    
    structRows.push([
        { text: "TOTAL", options: { fill: "D5D8DC", bold: true, border: stdBorder } }, 
        { text: totEleves.toString(), options: { fill: "D5D8DC", bold: true, border: stdBorder } }, 
        { text: totDiv.toString(), options: { fill: "D5D8DC", bold: true, border: stdBorder } }, 
        { text: totDiv>0?(totEleves/totDiv).toFixed(1):"-", options: { fill: "D5D8DC", bold: true, border: stdBorder } }, 
        { text: "-", options: { fill: "D5D8DC", bold: true, border: stdBorder } }, 
        { text: totDot.toFixed(1), options: { fill: "D5D8DC", bold: true, color: colors.primary, border: stdBorder } }
    ]);
    
    s2.addTable([structHeaders, ...structRows], { x: 0.5, y: 1.2, w: 5.0, fontSize: 10, rowH: 0.35, align:'center', valign:'middle', fill: { color: colors.tableRowAlt } });

    const dhgTotale = parseFloat(DATA.config.total || 0);
    const hp = parseFloat(DATA.config.hp || 0);
    const hsa = parseFloat(DATA.config.hsa || 0);
    const percentHSA = dhgTotale > 0 ? ((hsa / dhgTotale) * 100).toFixed(1) : 0;
    
    // Remplacement par des cartes KPI Premium
    s2.addShape(pptx.ShapeType.rect, { x: 5.8, y: 1.2, w: 3.7, h: 1.0, fill: "F2F4F4", line: {color: colors.primary, width: 1.5} });
    s2.addText("DOTATION GLOBALE (DHG)", { x: 5.9, y: 1.3, w: 3.5, fontSize: 10, bold: true, color: colors.primary });
    s2.addText(`${dhgTotale.toFixed(1)} h`, { x: 5.9, y: 1.6, w: 3.5, fontSize: 22, bold: true, color: colors.primary });

    s2.addShape(pptx.ShapeType.rect, { x: 5.8, y: 2.4, w: 3.7, h: 1.0, fill: "EBF5FB", line: {color: colors.secondary, width: 1} });
    s2.addText("DONT HEURES POSTES (HP)", { x: 5.9, y: 2.5, w: 3.5, fontSize: 10, bold: true, color: colors.secondary });
    s2.addText(`${hp.toFixed(1)} h`, { x: 5.9, y: 2.8, w: 3.5, fontSize: 20, bold: true, color: colors.secondary });

    s2.addShape(pptx.ShapeType.rect, { x: 5.8, y: 3.6, w: 3.7, h: 1.0, fill: "FEF5E7", line: {color: colors.accent, width: 1} });
    s2.addText(`DONT HSA (${percentHSA}%)`, { x: 5.9, y: 3.7, w: 3.5, fontSize: 10, bold: true, color: colors.accent });
    s2.addText(`${hsa.toFixed(1)} h`, { x: 5.9, y: 4.0, w: 3.5, fontSize: 20, bold: true, color: colors.accent });

    addFooter(s2, "Structure prévisionnelle");

    // --- SLIDE 3 : [NOUVEAU] BUDGET PRÉVISIONNEL ---
    let sBudget = pptx.addSlide();
    sBudget.addText("2. Estimation Budgétaire (HSA & Pactes)", { x: 0.5, y: 0.3, fontSize: 18, bold: true, color: colors.primary });
    sBudget.addShape(pptx.ShapeType.line, { x:0.5, y:0.7, w:9, h:0, line:{color:colors.success, width:2} });
    
    // Calcul des coûts
    let costHSA = 0, costPacte = 0;
    DATA.teachers.forEach(p => {
        const hsa = parseFloat(p.hsa) || 0;
        const pacte = parseInt(p.pacte) || 0;
        const status = (p.status || "").toLowerCase();
        if (hsa > 0) {
            costHSA += hsa * (status.includes('agrégé') || status.includes('agrege') ? 1800 : 1400);
        }
        costPacte += pacte * 1250;
    });

    sBudget.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.5, w: 2.8, h: 2.5, fill: "F9EBEA", line: {color: colors.danger, width: 1.5} });
    sBudget.addText("ENVELOPPE HSA", { x: 0.6, y: 1.7, w: 2.6, fontSize: 12, bold: true, color: colors.danger, align: 'center' });
    sBudget.addText(`${costHSA.toLocaleString('fr-FR')} €`, { x: 0.6, y: 2.3, w: 2.6, fontSize: 26, bold: true, color: colors.danger, align: 'center' });
    sBudget.addText("Tarifs indicatifs moyens :\n1400€ Certifié / 1800€ Agrégé", { x: 0.6, y: 3.2, w: 2.6, fontSize: 8, color: "7F8C8D", align: 'center' });

    sBudget.addShape(pptx.ShapeType.rect, { x: 3.6, y: 1.5, w: 2.8, h: 2.5, fill: "EBF5FB", line: {color: colors.secondary, width: 1.5} });
    sBudget.addText("ENVELOPPE PACTE", { x: 3.7, y: 1.7, w: 2.6, fontSize: 12, bold: true, color: colors.secondary, align: 'center' });
    sBudget.addText(`${costPacte.toLocaleString('fr-FR')} €`, { x: 3.7, y: 2.3, w: 2.6, fontSize: 26, bold: true, color: colors.secondary, align: 'center' });
    sBudget.addText("Base de 1250€\npar brique affectée", { x: 3.7, y: 3.2, w: 2.6, fontSize: 9, color: "7F8C8D", align: 'center' });

    sBudget.addShape(pptx.ShapeType.rect, { x: 6.7, y: 1.5, w: 2.8, h: 2.5, fill: "EAF2F8", line: {color: colors.primary, width: 2} });
    sBudget.addText("TOTAL BUDGET", { x: 6.8, y: 1.7, w: 2.6, fontSize: 14, bold: true, color: colors.primary, align: 'center' });
    sBudget.addText(`${(costHSA + costPacte).toLocaleString('fr-FR')} €`, { x: 6.8, y: 2.3, w: 2.6, fontSize: 28, bold: true, color: colors.success, align: 'center' });
    sBudget.addText("Moyens annuels totaux\nestimés pour l'établissement", { x: 6.8, y: 3.2, w: 2.6, fontSize: 9, color: "7F8C8D", align: 'center' });

    addFooter(sBudget, "Éléments de cadrage financier");

    // --- SLIDE 4 : [NOUVEAU] DIAGNOSTIC DE COUVERTURE ---
    let sDiag = pptx.addSlide();
    sDiag.addText("3. Diagnostic Adéquation Offre / Besoin", { x: 0.5, y: 0.3, fontSize: 18, bold: true, color: colors.primary });
    sDiag.addShape(pptx.ShapeType.line, { x:0.5, y:0.7, w:9, h:0, line:{color:colors.accent, width:2} });

    // Calcul couverture
    const needs = (typeof calculateNeeds === 'function') ? calculateNeeds() : {};
    let res = {}; 
    DATA.subjects.forEach(s => { res[s] = { cost: 0, dechInt: 0 }; }); 
    DATA.teachers.forEach(p => {
        if (!p.subject) return;
        if (!res[p.subject]) res[p.subject] = { cost: 0, dechInt: 0 };
        const isInternalCsd = (p.csd||0) > 0 && p.csd_sub && p.csd_sub !== p.subject;
        res[p.subject].cost += (p.ors - (p.csd||0) - (p.dech_ext||0)) + (isInternalCsd ? 0 : (p.hsa||0));
        res[p.subject].dechInt += parseFloat(p.decharge || 0);
        // CSD interne : heures données + HSA du professeur créditées à la discipline receveuse
        if (isInternalCsd) {
            if (!res[p.csd_sub]) res[p.csd_sub] = { cost: 0, dechInt: 0 };
            res[p.csd_sub].cost += parseFloat(p.csd) + (p.hsa||0);
        }
    });

    let deficits = [], balances = [], surpluses = [];
    DATA.subjects.forEach(s => {
        const stats = res[s] || { cost: 0, dechInt: 0 };
        const structNeed = needs[s] || 0;
        const totalNeed = structNeed + stats.dechInt;
        const apport = stats.cost;
        const ecart = apport - totalNeed;
        
        if (totalNeed > 0 || apport > 0) {
            if (ecart < 0) deficits.push(`${s} (${ecart.toFixed(1)}h)`);
            else if (ecart > 0) surpluses.push(`${s} (+${ecart.toFixed(1)}h)`);
            else balances.push(s);
        }
    });

    sDiag.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.2, w: 2.8, h: 3.5, fill: "FDEDEC", line: {color: colors.danger, width: 1} });
    sDiag.addText("🔴 DÉFICIT / HEURES VACANTES", { x: 0.6, y: 1.4, w: 2.6, fontSize: 10, bold: true, color: colors.danger });
    sDiag.addText(deficits.slice(0, 8).join('\n') || "Aucune matière", { x: 0.6, y: 1.8, w: 2.6, fontSize: 9, color: colors.black });

    sDiag.addShape(pptx.ShapeType.rect, { x: 3.6, y: 1.2, w: 2.8, h: 3.5, fill: "EAFAF1", line: {color: colors.success, width: 1} });
    sDiag.addText("🟢 EXCENT / SOUS-SERVICE", { x: 3.7, y: 1.4, w: 2.6, fontSize: 10, bold: true, color: colors.success });
    sDiag.addText(surpluses.slice(0, 8).join('\n') || "Aucune matière", { x: 3.7, y: 1.8, w: 2.6, fontSize: 9, color: colors.black });

    sDiag.addShape(pptx.ShapeType.rect, { x: 6.7, y: 1.2, w: 2.8, h: 3.5, fill: "F2F4F4", line: {color: colors.primary, width: 1} });
    sDiag.addText("🎯 ÉQUILIBRE PARFAIT", { x: 6.8, y: 1.4, w: 2.6, fontSize: 10, bold: true, color: colors.primary });
    sDiag.addText(balances.slice(0, 8).join('\n') || "Aucune matière", { x: 6.8, y: 1.8, w: 2.6, fontSize: 9, color: colors.black });

    addFooter(sDiag, "Bilan de couverture des besoins");

    // --- SLIDE 5 : DÉTAIL EDS ---
    const levelsEDS = [{ key: 'premiere', label: 'PREMIÈRE' }, { key: 'terminale', label: 'TERMINALE' }];
    levelsEDS.forEach(lvl => {
        if (DATA.eds && DATA.eds[lvl.key] && DATA.eds[lvl.key].length > 0) {
            const chunks = chunkArray(DATA.eds[lvl.key], 8);
            chunks.forEach((chunk, idx) => {
                let sEds = pptx.addSlide();
                sEds.addText(`4. Spécialités (EDS) : Niveau ${lvl.label}${chunks.length > 1 ? ` (${idx + 1}/${chunks.length})` : ""}`, { x: 0.5, y: 0.3, fontSize: 18, bold: true, color: colors.secondary });
                sEds.addShape(pptx.ShapeType.line, { x:0.5, y:0.7, w:9, h:0, line:{color:colors.secondary, width:2} });
                let edsRows = chunk.map(e => {
                    const vol = parseFloat(e.hPerGroup) || (lvl.key === 'premiere' ? 4 : 6);
                    return [{ text: e.name, options: { align: 'left', bold: true, border: stdBorder } }, { text: e.students.toString(), options: { border: stdBorder } }, { text: e.groups.toString(), options: { border: stdBorder } }, { text: vol.toFixed(1) + " h", options: { border: stdBorder } }, { text: (e.groups * vol).toFixed(1) + " h", options: { bold: true, fill: "EBF5FB", border: stdBorder } }];
                });
                sEds.addTable([[{ text: "Spécialité", options: { ...headerStyles, w: 3.5 } }, { text: "Élèves", options: { ...headerStyles, w: 1.0 } }, { text: "Gr.", options: { ...headerStyles, w: 1.0 } }, { text: "H/Gr.", options: { ...headerStyles, w: 1.0 } }, { text: "Total", options: { ...headerStyles, w: 1.5, fill: colors.primary } }], ...edsRows], { x: 0.5, y: 1.0, w: 9, fontSize: 11, valign: 'middle', align: 'center' });
                addFooter(sEds, `Détail EDS ${lvl.label}`);
            });
        }
    });

    // --- SLIDE 6 : GRILLES PAR NIVEAU ---
    const LIMIT_GRID = 11;
    DATA.structure.forEach(lvl => {
        let allGridRows = [];
        DATA.subjects.forEach(s => {
            const meta = DATA.subjectMeta[s];
            if (meta.isEds) return;
            let base = 0, marge = 0, coef = 1, display = false, labelHoraire = "";
            if(meta.mode === 'div' && meta.levels && meta.levels.includes(lvl.level)) {
                const cfg = DATA.levelConfig[lvl.level][s];
                if(cfg && (cfg.base > 0 || cfg.marge > 0)) {
                    base = cfg.base; marge = cfg.marge; coef = cfg.coef || 1;
                    labelHoraire = base.toFixed(1) + " h"; display = true;
                }
            } else if(meta.mode === 'level') {
                const vol = meta.volLevel ? parseFloat(meta.volLevel[lvl.level] || 0) : 0;
                if(vol > 0) { labelHoraire = "(Forfait)"; base = vol; display = true; }
            }
            if(display) {
                allGridRows.push([{ text: s, options: { align: 'left', bold: true } }, labelHoraire, marge > 0 ? marge.toFixed(1) + " h" : "-", { text: ((base + marge) * coef).toFixed(1) + " h", options: { bold: true, fill: "EAF2F8", color: colors.primary } }]);
            }
        });
        if(allGridRows.length > 0) {
            const chunks = chunkArray(allGridRows, LIMIT_GRID);
            chunks.forEach((chunk, idx) => {
                let sLvl = pptx.addSlide();
                sLvl.addText(`5. Grille Horaire : Niveau ${lvl.level}${chunks.length > 1 ? ` (${idx+1}/${chunks.length})` : ""}`, { x: 0.5, y: 0.3, fontSize: 18, bold: true, color: colors.primary });
                sLvl.addShape(pptx.ShapeType.line, { x:0.5, y:0.5, w:9, h:0, line:{color:colors.secondary, width:2} });
                sLvl.addTable([[{ text: "Discipline", options: { ...headerStyles, fill: colors.primary, w: 3.5 } }, { text: "Horaire Élève", options: { ...headerStyles, fill: colors.secondary, w: 2.0 } }, { text: "Autonomie", options: { ...headerStyles, fill: colors.accent, w: 2.0 } }, { text: "Total Prof", options: { ...headerStyles, fill: colors.tableHeader, w: 2.0 } }], ...chunk], { x: 0.25, y: 0.65, w: 9.5, fontSize: 10, rowH: 0.35, border: stdBorder, align: 'center', valign: 'middle' });
                addFooter(sLvl, `Grille ${lvl.level}`);
            });
        }
    });

    // --- SLIDE 7 : SYNTHÈSE GLOBALE ---
    const LIMIT_GLOBAL = 14; 
    let colW = (9.5 - 2.5) / (DATA.structure.length + 1);
    let globHeaders = [{ text: "Discipline", options: { ...headerStyles, fill: colors.primary, w: 2.5 } }];
    DATA.structure.forEach(l => globHeaders.push({ text: l.level, options: { ...headerStyles, fill: colors.secondary, w: colW } }));
    globHeaders.push({ text: "TOT", options: { ...headerStyles, fill: colors.tableHeader, w: colW } });

    let allGlobRows = [];
    DATA.subjects.forEach(s => {
        let rowData = [], grandTotal = 0, visible = false;
        rowData.push({ text: s, options: { align: 'left', bold: true, fill: "F2F3F4", fontSize: 8 } });
        DATA.structure.forEach(lvl => {
            let h = 0; const meta = DATA.subjectMeta[s];
            if(meta.mode === 'div') { const cfg = DATA.levelConfig[lvl.level][s]; if(cfg) h = ((cfg.base||0) + (cfg.marge||0)) * (cfg.coef||1) * lvl.div; }
            else if(meta.mode === 'level') { h = meta.volLevel ? parseFloat(meta.volLevel[lvl.level] || 0) : 0; }
            if(h > 0) visible = true; grandTotal += h; rowData.push({ text: h > 0 ? h.toFixed(1) : "-", options: { fontSize: 8, color: h>0?colors.black:"CCCCCC" } });
        });
        if(DATA.subjectMeta[s].mode === 'etab') { grandTotal += parseFloat(DATA.subjectMeta[s].etab || 0); visible = true; }
        rowData.push({ text: grandTotal.toFixed(1), options: { bold: true, fill: "EAFAF1", color: colors.success, fontSize: 8 } });
        if(visible) allGlobRows.push(rowData);
    });
    chunkArray(allGlobRows, LIMIT_GLOBAL).forEach((chunk, idx) => {
        let sGlobal = pptx.addSlide();
        sGlobal.addText(`6. Synthèse Globale${allGlobRows.length > LIMIT_GLOBAL ? ` (${idx+1})` : ""}`, { x: 0.5, y: 0.3, fontSize: 18, bold: true, color: colors.primary });
        sGlobal.addShape(pptx.ShapeType.line, { x:0.5, y:0.6, w:9, h:0, line:{color:colors.tableHeader, width:2} });
        sGlobal.addTable([globHeaders, ...chunk], { x: 0.25, y: 0.75, w: 9.5, rowH: 0.3, border: { pt: 0.25, color: "CCCCCC" }, align: 'center', valign: 'middle' });
        addFooter(sGlobal, "Vue d'ensemble");
    });

    // --- SLIDE 8 : VOTE CA ---
    let sVote = pptx.addSlide();
    sVote.background = { color: "FDFEFE" };
    sVote.addText("VOTE DU CONSEIL D'ADMINISTRATION", { x: 0.5, y: 0.3, fontSize: 18, bold: true, color: colors.primary });
    sVote.addShape(pptx.ShapeType.line, { x:0.5, y:0.6, w:9, h:0, line:{color:colors.primary, width:2} });
    sVote.addShape(pptx.ShapeType.rect, { x: 0.5, y: 0.8, w: 9, h: 3.2, fill: "FFF8E1", line: {color: colors.accent, dashType:'dash'} });
    sVote.addText("Résultat officiel du scrutin :", { x: 0.8, y: 1.0, fontSize: 14, bold: true, color: colors.primary });
    
    let boxY = 1.6, boxH = 1.0;
    sVote.addShape(pptx.ShapeType.rect, { x: 0.8, y: boxY, w: 2.3, h: boxH, fill: "EAFAF1", line: {color: colors.success, width: 1.5} });
    sVote.addText("POUR", { x: 0.8, y: boxY + 0.1, w: 2.3, fontSize: 12, bold: true, color: colors.success, align:'center' });
    
    sVote.addShape(pptx.ShapeType.rect, { x: 3.8, y: boxY, w: 2.3, h: boxH, fill: "FDEDEC", line: {color: colors.danger, width: 1.5} });
    sVote.addText("CONTRE", { x: 3.8, y: boxY + 0.1, w: 2.3, fontSize: 12, bold: true, color: colors.danger, align:'center' });
    
    sVote.addShape(pptx.ShapeType.rect, { x: 6.8, y: boxY, w: 2.3, h: boxH, fill: "F2F4F4", line: {color: colors.primary, width: 1.5} });
    sVote.addText("ABSTENTIONS", { x: 6.8, y: boxY + 0.1, w: 2.3, fontSize: 12, bold: true, color: colors.primary, align:'center' });

    pptx.writeFile({ fileName: `DHG_CA_${DATA.config.year}.pptx` });
}
let currentEdsLevel = ''; // Pour savoir si on est en 1ere ou Term
let tempSelectedEds = new Set();

const EDS_REFERENTIEL = [
    // --- ENSEIGNEMENTS DE SPÉCIALITÉ GÉNÉRAUX ---
    { name: "Mathématiques", cat: "Gen" },
    { name: "Physique-Chimie", cat: "Gen" },
    { name: "SVT", cat: "Gen" },
    { name: "HGGSP", cat: "Gen" },
    { name: "SES", cat: "Gen" },
    { name: "HLP", cat: "Gen" },
    { name: "LLCE Anglais", cat: "Gen" },
    { name: "LLCE Espagnol", cat: "Gen" },
    { name: "LLCE Allemand", cat: "Gen" },
    { name: "LLCE Italien", cat: "Gen" },
    { name: "NSI", cat: "Gen" },
    { name: "SI (Sciences de l'Ingénieur)", cat: "Gen" },
    { name: "AMC (Anglais Monde Contemp.)", cat: "Gen" },
    { name: "EPPCS (Sport)", cat: "Gen" },
    
    // --- PÔLE ARTS (Indépendants) ---
    { name: "Spé Arts Plastiques (Arts)", cat: "Gen" },
    { name: "Spé Musique (Arts)", cat: "Gen" },
    { name: "Spé Théâtre (Arts)", cat: "Gen" },
    { name: "Spé Cinéma-Audiovisuel (Arts)", cat: "Gen" },
    { name: "Spé Danse (Arts)", cat: "Gen" },
    { name: "Spé Histoire des Arts (Arts)", cat: "Gen" },
    { name: "Spé Arts du Cirque (Arts)", cat: "Gen" },

    // --- FILIÈRE STI2D : PREMIÈRE ---
    { name: "STI2D - Innovation Technologique (IT)", cat: "Tech" },
    { name: "STI2D - Ingénierie et dév. durable (I2D)", cat: "Tech" },
    { name: "STI2D - Phys.-Chimie et Maths (PCM)", cat: "Tech" },

    // --- FILIÈRE STI2D : TERMINALE ---
    { name: "Physique-Chimie et Mathématiques (STI2D)", cat: "Tech" },
    { name: "2I2D - Arch. et Construction (AC)", cat: "Tech" },
    { name: "2I2D - Énergie et Environnement (EE)", cat: "Tech" },
    { name: "2I2D - Innovation Tech. et Éco-conception (ITEC)", cat: "Tech" },
    { name: "2I2D - Systèmes d'Info. et Numérique (SIN)", cat: "Tech" },

    // --- FILIÈRE STMG ---
    { name: "STMG - Gestion et Finance", cat: "Tech" },
    { name: "STMG - Mercatique (Marketing)", cat: "Tech" },
    { name: "STMG - Ressources Humaines et Comm.", cat: "Tech" },
    { name: "STMG - Systèmes d'Information de Gestion", cat: "Tech" },

    // --- AUTRES FILIÈRES TECHNO ---
    { name: "ST2S - Sciences et tech. sanitaires et sociales", cat: "Tech" },
    { name: "ST2S - Biologie et physiopathologie humaines", cat: "Tech" },
    { name: "STL - Biotechnologies", cat: "Tech" },
    { name: "STL - Sciences phys. et chim. en labo", cat: "Tech" },
    { name: "STD2A - Analyse et méthodes en design", cat: "Tech" },
    { name: "STD2A - Conception et création en design", cat: "Tech" },
    { name: "STHR - Hôtellerie et Restauration", cat: "Tech" },
    { name: "STAV - Aménagement / Production / Transformation", cat: "Tech" },
    { name: "S2TMD - Musique / Danse / Théâtre", cat: "Tech" }
];

function addEDS(level) {
    // Sécurité : on s'assure que la structure existe au moment du clic
    if (!DATA.eds) DATA.eds = { premiere: [], terminale: [] };
    if (!DATA.eds[level]) DATA.eds[level] = [];

    currentEdsLevel = level;
    tempSelectedEds.clear();
    
    const container = document.getElementById('eds-tiles-container');
    const title = document.getElementById('eds-selector-title');
    
    if (!container || !title) return;

    title.innerText = `Choisir les EDS : ${level === 'premiere' ? 'Première' : 'Terminale'}`;
    container.innerHTML = '';

    const existing = DATA.eds[level].map(e => e.name || "");

    // Génération des tuiles avec FILTRAGE CORRIGÉ
    EDS_REFERENTIEL.forEach(eds => {
        // --- LOGIQUE DE FILTRAGE STI2D / 2I2D ---
        
        // 1. En Première : On cache les spés de Terminale (celles commençant par 2I2D ou contenant (STI2D))
        if (level === 'premiere' && (eds.name.startsWith("2I2D") || eds.name.includes("(STI2D)"))) {
            return;
        }
        
        // 2. En Terminale : On cache les 3 spés obligatoires de Première (celles commençant par STI2D -)
        if (level === 'terminale' && eds.name.startsWith("STI2D - ")) {
            return;
        }

        // Affichage si pas déjà sélectionné
        if (!existing.includes(eds.name)) {
            const tile = document.createElement('div');
            tile.className = 'eds-tile';
            tile.innerText = eds.name;
            tile.onclick = () => {
                tile.classList.toggle('selected');
                if(tile.classList.contains('selected')) tempSelectedEds.add(eds.name);
                else tempSelectedEds.delete(eds.name);
            };
            container.appendChild(tile);
        }
    });

    const overlay = document.getElementById('eds-selector-overlay');
    if (overlay) {
        overlay.style.display = 'flex';
        document.getElementById('btn-validate-eds').onclick = confirmEdsSelection;
    }
}

function confirmEdsSelection() {
    tempSelectedEds.forEach(name => {
        // 1. Ajout dans la liste de gestion des EDS (Tableau du bas)
        if (!DATA.eds[currentEdsLevel].some(e => e.name === name)) {
            DATA.eds[currentEdsLevel].push({ 
                name: name, 
                students: 0, 
                groups: 0, 
                hPerGroup: (currentEdsLevel === 'premiere' ? 4 : 6) 
            });
        }

        // 2. Gestion de la Matière (Tableau principal)
        if (!DATA.subjects.includes(name)) {
            // Cas A : La matière n'existe pas, on la crée proprement
            DATA.subjects.push(name);
            DATA.subjectMeta[name] = { 
                mode: 'level', 
                levels: [currentEdsLevel === 'premiere' ? '1ère' : 'Terminale'],
                etab: 0, 
                volLevel: {}, 
                parent: "Spécialités",
                code: "EDS",
                isEds: true // C'est ce flag qui cache la colonne
            };
        } else {
            // Cas B : La matière EXISTE DÉJÀ (Saisie manuelle avant)
            // ==> ON FORCE LA CONVERSION EN EDS
            if (!DATA.subjectMeta[name]) DATA.subjectMeta[name] = {};
            
            DATA.subjectMeta[name].isEds = true; // On force le masquage de la colonne
            DATA.subjectMeta[name].mode = 'level'; // On force le mode "Niveau"
            DATA.subjectMeta[name].parent = "Spécialités"; // On la range dans le bon pôle
            
            // On s'assure que le niveau actuel est bien activé pour cette matière
            const lvlLabel = currentEdsLevel === 'premiere' ? '1ère' : 'Terminale';
            if (!DATA.subjectMeta[name].levels) DATA.subjectMeta[name].levels = [];
            if (!DATA.subjectMeta[name].levels.includes(lvlLabel)) {
                DATA.subjectMeta[name].levels.push(lvlLabel);
            }
        }
    });
    
    saveData();
    syncEdsToVentilation(); // Synchronise les heures
    renderEDS();
    closeEdsSelector();
    
    // Rafraîchit les écrans pour faire disparaître instantanément la colonne en trop
    if(typeof renderSubjectsConfig === 'function') renderSubjectsConfig();
    if(typeof renderGridSystem === 'function') renderGridSystem();
}

function closeEdsSelector() {
    document.getElementById('eds-selector-overlay').style.display = 'none';
}

function renderEDS() {
    const levels = ['premiere', 'terminale'];
    let globalTotal = 0;

    levels.forEach(lvl => {
        const tbody = document.getElementById(`eds-full-${lvl === 'premiere' ? '1ere' : 'term'}`);
        if(!tbody) return;
        tbody.innerHTML = '';
        let levelTotal = 0;

        // 1. Filtrage et Tri Alphabétique
        const genItems = DATA.eds[lvl]
            .filter(e => {
                const ref = EDS_REFERENTIEL.find(r => r.name === e.name);
                return !ref || ref.cat === 'Gen';
            })
            .sort((a, b) => a.name.localeCompare(b.name)); // Tri alphabétique

        const techItems = DATA.eds[lvl]
            .filter(e => {
                const ref = EDS_REFERENTIEL.find(r => r.name === e.name);
                return ref && ref.cat !== 'Gen';
            })
            .sort((a, b) => a.name.localeCompare(b.name)); // Tri alphabétique

        const renderItems = (items, label) => {
            if(items.length === 0) return;
            tbody.innerHTML += `<tr><td colspan="7" class="eds-cat-header">${escHtml(label)}</td></tr>`;
            
            items.forEach(item => {
                const globalIdx = DATA.eds[lvl].indexOf(item);
                if(item.hPerGroup === undefined) item.hPerGroup = (lvl === 'premiere' ? 4 : 6);
                
                const ratioE_G = item.groups > 0 ? (item.students / item.groups).toFixed(1) : 0;
                const totalHours = item.groups * item.hPerGroup;
                levelTotal += totalHours;

                const costPerStudent = item.students > 0 ? (totalHours / item.students).toFixed(3) : 0;
                const ratioClass = ratioE_G > 35 ? 'text-danger' : (ratioE_G < 15 ? 'text-warning' : 'text-success');

                tbody.innerHTML += `
                    <tr>
                        <td style="text-align:left; font-weight:bold; font-size:0.9rem;">
                            <span class="badge-cat">${label.includes('GÉN') ? 'GEN' : 'TECH'}</span>${escHtml(item.name)}
                        </td>
                        <td><input type="number" value="${escHtml(item.students)}" class="input-inline-eds" onchange="updEDS(${jsArg(lvl)}, ${escHtml(globalIdx)}, 'students', this.value)"></td>
                        <td><input type="number" value="${escHtml(item.groups)}" class="input-inline-eds" style="border-color:var(--secondary)" onchange="updEDS(${jsArg(lvl)}, ${escHtml(globalIdx)}, 'groups', this.value)"></td>
                        <td><input type="number" value="${escHtml(item.hPerGroup)}" class="input-inline-eds" style="border-color:var(--accent)" onchange="updEDS(${jsArg(lvl)}, ${escHtml(globalIdx)}, 'hPerGroup', this.value)"></td>
                        <td class="${escHtml(ratioClass)}" style="font-weight:bold; font-size:1.1rem;">${escHtml(ratioE_G)}</td>
                        <td><span class="cost-badge">${escHtml(costPerStudent)} h/él.</span></td>
                        <td><button onclick="delEDS(${jsArg(lvl)}, ${escHtml(globalIdx)})" style="border:none; background:none; color:#a1281c; cursor:pointer; font-size:1.2rem;">×</button></td>
                    </tr>
                `;
            });
        };

        renderItems(genItems, "EDS GÉNÉRAUX");
        renderItems(techItems, "EDS TECHNOLOGIQUES");

        document.getElementById(`total-eds-${lvl === 'premiere' ? '1ere' : 'term'}`).innerText = levelTotal.toFixed(1);
        globalTotal += levelTotal;
    });

    if(document.getElementById('total-eds-global')) 
        document.getElementById('total-eds-global').innerText = globalTotal.toFixed(1) + " h";
}

// FONCTION DE BASCULEMENT (Transfert)
async function transferEDS(from, to) {
    if(DATA.eds[from].length === 0) return (await uiAlert("Rien à transférer !"));
    if(!(await uiConfirm(`Voulez-vous copier la structure des EDS de ${from} vers ${to} ?\n(Les effectifs seront remis à 0, mais les groupes et noms seront conservés)`))) return;

    DATA.eds[from].forEach(source => {
        // On vérifie si l'EDS n'existe pas déjà dans la cible
        if(!DATA.eds[to].some(e => e.name === source.name)) {
            DATA.eds[to].push({
                name: source.name,
                students: 0,
                groups: source.groups,
                hPerGroup: (to === 'terminale' ? 6 : 4) // Ajustement automatique du volume
            });
        }
    });
    saveData();
    renderEDS();
    (await uiAlert("✅ Structure transférée ! Pensez à ajuster les effectifs et les volumes horaires."));
}

function updEDS(lvl, idx, field, val) {
    DATA.eds[lvl][idx][field] = parseFloat(val) || 0;
    
    // Synchroniser les volumes vers la ventilation
    syncEdsToVentilation();
    
    saveData();
    renderEDS();
    calculateRecap();
}

async function delEDS(lvl, idx) {
    if((await uiConfirm("Supprimer cet enseignement de spécialité ?"))) {
        // On retire l'élément du tableau correspondant (1ere ou Term)
        DATA.eds[lvl].splice(idx, 1);
        
        // Sauvegarde et mise à jour de l'interface
        saveData();
        renderEDS();
        
        // On met à jour le bilan global pour refléter la suppression des heures
        calculateRecap();
    }
}

function syncEdsToVentilation() {
    const levels = ['premiere', 'terminale'];
    levels.forEach(lvlKey => {
        const realLevelName = DATA.structure.find(l => 
            lvlKey === 'premiere' ? (l.level.includes("1") || l.level.includes("Prem")) : (l.level.includes("Term") || l.level.includes("Tle"))
        )?.level;

        if (realLevelName && DATA.eds[lvlKey]) {
            DATA.eds[lvlKey].forEach(eds => {
                const totalHours = (eds.groups || 0) * (eds.hPerGroup || (lvlKey === 'premiere' ? 4 : 6));
                if (DATA.subjectMeta[eds.name]) {
                    if (!DATA.subjectMeta[eds.name].volLevel) DATA.subjectMeta[eds.name].volLevel = {};
                    DATA.subjectMeta[eds.name].volLevel[realLevelName] = totalHours;
                }
            });
        }
    });
}
// Changez 'profs' par 'matieres'
let currentRepartitionView = 'matieres'; 

function switchRepartitionView(view) {
    currentRepartitionView = view;
    // Mise à jour visuelle des boutons
    document.getElementById('btn-view-repart-prof').classList.toggle('active', view === 'profs');
    document.getElementById('btn-view-repart-mat').classList.toggle('active', view === 'matieres');
    renderRepartition();
}

// Récapitulatif permanent : CSD, HSA et fiches qui ne correspondent plus aux heures de la grille
function renderServiceRecap() {
    const el = document.getElementById('service-recap');
    if (!el || !DATA) return;
    const num = v => parseFloat(v) || 0;
    const fmt = v => v.toFixed(2).replace(/\.?0+$/, '').replace('.', ',') + ' h';
    const profs = DATA.teachers.map((t, idx) => ({ ...t, idx })).filter(t => !isHorsDHG(t));
    const byHours = key => profs.filter(t => num(t[key]) > 0).sort((a, b) => num(b[key]) - num(a[key]) || a.name.localeCompare(b.name));
    const sum = (list, key) => list.reduce((a, t) => a + num(t[key]), 0);

    const table = (title, list, key, headers, extra) => `<div class="recap-bloc">
        <h4>${title} <span>${list.length} enseignant${list.length > 1 ? 's' : ''}, ${fmt(sum(list, key))}</span></h4>
        ${list.length ? `<table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>
        ${list.map(t => `<tr><td>${escHtml(t.name)}</td><td>${escHtml(t.subject)}</td><td><b>${fmt(num(t[key]))}</b></td><td>${extra(t)}</td></tr>`).join('')}
        </tbody></table>` : '<p>Aucun.</p>'}</div>`;

    const csd = byHours('csd'), hsa = byHours('hsa');
    // Écart entre la fiche (ORS - CSD - décharges + HSA) et les heures réellement attribuées
    const ecarts = profs.map(t => ({ t, load: getGlobalTeacherService(t.idx), due: getServiceDu(t) - num(t.decharge) - num(t.dech_ext) + num(t.hsa) }))
        .filter(x => Math.abs(x.load - x.due) > 0.05);

    // Équilibre entre la dotation notifiée et les moyens utilisés (CSD externes et décharges rectorales hors DGH)
    const besoins = Object.values(calculateNeeds()).reduce((a, b) => a + num(b), 0);
    const hpUse = profs.reduce((a, t) => a + getServiceDu(t) - num(t.dech_ext), 0), hsaUse = sum(profs, 'hsa');
    const reste = besoins - hpUse - hsaUse;
    const ligne = (nom, dispo, use) => `<tr><td>${nom}</td><td>${fmt(dispo)}</td><td>${fmt(use)}</td><td class="${dispo - use < -0.05 ? 'recap-alerte' : ''}"><b>${fmt(dispo - use).replace('-', '−')}</b></td></tr>`;
    const cfg = DATA.config || {}, dHp = num(cfg.hp), dHsa = num(cfg.hsa);
    const equilibre = dHp + dHsa > 0 ? `<div class="recap-bloc recap-large"><h4>⚖️ Équilibre HP / HSA <span>${reste > 0.05 ? fmt(reste) + ' restent à attribuer' : 'tous les besoins sont attribués'}</span></h4>
        <table><thead><tr><th></th><th>Dotation</th><th>Utilisé</th><th>Solde</th></tr></thead><tbody>${ligne('HP', dHp, hpUse)}${ligne('HSA', dHsa, hsaUse)}${ligne('Total', dHp + dHsa, hpUse + hsaUse)}</tbody></table>
        <label class="recap-taux">Part de HSA dans la dotation : <input type="number" min="0" max="100" step="0.01" value="${escHtml(cfg.hsaPct ?? Math.round(dHsa / (dHp + dHsa) * 10000) / 100)}" onchange="setHsaPct(this.value)"> %</label></div>` : '';

    el.innerHTML = equilibre + table('🚗 Partent en CSD', csd, 'csd', ['Enseignant', 'Discipline', 'CSD', 'Destination'],
            t => t.csd_sub ? 'Interne : ' + escHtml(t.csd_sub) : 'Autre établissement')
        + table('⏱️ Heures supplémentaires (HSA)', hsa, 'hsa', ['Enseignant', 'Discipline', 'HSA', 'Service en classe'],
            t => fmt(getGlobalTeacherService(t.idx)) + (num(t.decharge) + num(t.dech_ext) > 0 ? ` + ${fmt(num(t.decharge) + num(t.dech_ext))} de décharge` : '') + (num(t.hsa) > 2 ? ' <span class="recap-alerte">plus de 2 HSA</span>' : ''))
        + (ecarts.length ? `<div class="recap-bloc recap-ecarts"><h4>⚠️ Fiches à ajuster <span>HSA ou CSD ne correspondent plus à la grille</span></h4><ul>
        ${ecarts.map(x => `<li><b>${escHtml(x.t.name)}</b> : ${fmt(x.load)} attribuées, ${fmt(x.due)} d'après sa fiche (${x.load > x.due ? '+' : '−'}${fmt(Math.abs(x.load - x.due))})</li>`).join('')}</ul>
        <button class="btn btn-primary btn-sm" onclick="ajusterFiches()" title="HSA et CSD externe recalculés d'après les heures de la grille">Aligner les HSA et les CSD sur la grille</button></div>` : '');
}

// Répartit la dotation entre HP et HSA selon un taux de HSA, à la demi-heure près
function setHsaPct(val) {
    const pct = parseFloat(String(val).replace(',', '.'));
    const cfg = DATA.config, total = parseFloat(cfg.total) || (parseFloat(cfg.hp) || 0) + (parseFloat(cfg.hsa) || 0);
    if (isNaN(pct) || pct < 0 || pct > 100 || total <= 0) return renderServiceRecap();
    cfg.hsaPct = pct;
    cfg.hsa = Math.round(total * pct / 100 * 2) / 2;
    cfg.hp = total - cfg.hsa;
    const hpEl = document.getElementById('global-hp'), hsaEl = document.getElementById('global-hsa');
    if (hpEl) hpEl.value = cfg.hp;
    if (hsaEl) hsaEl.value = cfg.hsa;
    saveData();
    calculateRecap();
    renderServiceRecap();
}

// Aligne les fiches sur la grille : au-delà du service dû = HSA, en deçà = CSD externe
function ajusterFiches() {
    DATA.teachers.forEach((t, i) => {
        if (isHorsDHG(t)) return;
        const num = v => parseFloat(v) || 0, load = getGlobalTeacherService(i);
        const due = num(t.ors) - num(t.decharge) - num(t.dech_ext);
        if (Math.abs(load - (due - (t.csd_sub ? 0 : num(t.csd)) + num(t.hsa))) <= 0.05) return;
        if (t.csd_sub && load < due) return; // complément interne : à régler à la main
        t.hsa = Math.max(0, load - due);
        if (!t.csd_sub) { t.csd = Math.max(0, due - load); t.csdAuto = t.csd; }
        // Les HSA d'une autre matière ne peuvent pas dépasser celles du professeur
        let libre = t.hsa;
        Object.values(t.extraHours || {}).forEach(ex => {
            const total = extraTotal(ex);
            ex.hsa = Math.min(num(ex.hsa), libre);
            ex.hp = total - ex.hsa;
            libre -= ex.hsa;
        });
    });
    saveData();
    renderRepartition();
    calculateRecap();
}

function renderRepartition() {
    renderServiceRecap();
    const container = document.getElementById('repartition-content');
    if (!container) return;
    container.innerHTML = '';

    if (currentRepartitionView === 'profs') {
        renderRepartitionProfs(container);
    } else {
        renderRepartitionMatieres(container);
    }
}
// --- VUE PAR ENSEIGNANT (CORRIGÉE V7 : Dédoublonnage Strict Classes vs Niveau) ---
function renderRepartitionProfs(container) {
    // 1. Regroupement par Enseignant
    const consolidated = {};

    DATA.teachers.forEach((t, idx) => {
        const cleanName = t.name.trim();
        if(!consolidated[cleanName]) {
            consolidated[cleanName] = { name: cleanName, indices: [], data: [] };
        }
        consolidated[cleanName].indices.push(idx);
        consolidated[cleanName].data.push(t);
    });

    // 2. Génération de l'affichage
    Object.values(consolidated)
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach(group => {
            let totalServiceFait = 0;
            let totalDu = 0;
            let rows = [];

            // A. Matière principale
            let mainSub = group.data[0].subject;
            group.data.forEach(t => {
                const meta = DATA.subjectMeta[t.subject];
                const metaMain = DATA.subjectMeta[mainSub];
                if(DATA.subjects.some(s => DATA.subjectMeta[s]?.parent === t.subject)) mainSub = t.subject;
                if(metaMain?.parent === t.subject) mainSub = t.subject;
            });

            // B. Parcours des lignes RH
            group.data.forEach((t, i) => {
                const realIdx = group.indices[i];
                const csd = parseFloat(t.csd || 0);
                const dech = (parseFloat(t.decharge || 0) + parseFloat(t.dech_ext || 0));
                totalDu += (t.ors - (t.csd_sub ? 0 : csd)); // CSD interne : heures toujours dues dans l'établissement

                // --- SET ANTI-DOUBLON ---
                let levelsPaid = new Set();

                // C. Récupération et TRI des affectations
                // On veut traiter les colonnes "Niveau" (ex: 4ème) AVANT les classes (ex: 4A)
                const relevantKeys = Object.keys(DATA.assignments).filter(key => {
                    return parseInt(key.split('_')[1]) === realIdx;
                });

                const sortedKeys = relevantKeys.sort((a, b) => {
                    const idA = a.split('_')[0];
                    const idB = b.split('_')[0];
                    // Est-ce une colonne Niveau ? (Exact match dans structure)
                    const isLvlA = DATA.structure.some(l => l.level === idA) || idA === 'ETAB';
                    const isLvlB = DATA.structure.some(l => l.level === idB) || idB === 'ETAB';
                    return isLvlB - isLvlA; // True (1) avant False (0)
                });

                sortedKeys.forEach(key => {
                    const parts = key.split('_');
                    const assign = DATA.assignments[key];
                    const entityId = parts.slice(0, parts.length - 1).join('_'); // ex: "4A" ou "4ème"
                    const meta = DATA.subjectMeta[t.subject];
                    
                    // 1. Identification du Niveau Parent (CRUCIAL)
                    let parentLevelName = null;
                    
                    // Cas 1: C'est une colonne niveau (ex: entityId = "4ème")
                    const structLvlExact = DATA.structure.find(l => l.level === entityId);
                    if (structLvlExact) {
                        parentLevelName = structLvlExact.level;
                    } 
                    // Cas 2: C'est une classe (ex: entityId = "4A"), on cherche son parent
                    else {
                        const structLvlPrefix = DATA.structure.find(l => entityId.startsWith(getLevelPrefix(l.level)));
                        if (structLvlPrefix) parentLevelName = structLvlPrefix.level;
                    }

                    // 2. Calcul des heures
                    let h = 0;
                    if(assign.quota !== undefined && assign.quota !== null) {
                        h = parseFloat(assign.quota);
                    } else {
                        // Fallback
                        if(parentLevelName) h = getHoursForClassSubject(entityId, parentLevelName, t.subject);
                    }

                    if(h > 0) {
                        let label = DATA.classNames[entityId] || entityId;
                        let typeBadge = "Cl.";
                        if (entityId === 'ETAB') { label = "Forfait Global"; typeBadge = "Etab"; }
                        else if (structLvlExact) { typeBadge = "Niv"; }

                        // --- LOGIQUE DE DÉDOUBLONNAGE ---
                        let effectiveHours = h;
                        let isIncluded = false;

                        // Si la matière est en mode "Forfait Niveau" (ex: LCE, Chorale)
                        if (meta && meta.mode === 'level' && parentLevelName) {
                            
                            // Si ce niveau a déjà été payé pour ce prof sur cette matière
                            if (levelsPaid.has(parentLevelName)) {
                                effectiveHours = 0;
                                isIncluded = true;
                            } else {
                                // Premier passage (grâce au tri, c'est souvent la colonne Niveau)
                                levelsPaid.add(parentLevelName);
                                effectiveHours = h;
                            }
                        }
                        // --------------------------------

                        totalServiceFait += effectiveHours;

                        // Cosmétique
                        if(typeBadge === "Cl." && assign.mode === 'GROUP') typeBadge = "Ptg";
                        const labelSub = (t.subject !== mainSub) ? `<br><small style="color:#a3520f; font-weight:bold;">${escHtml(t.subject)}</small>` : '';
                        
                        let displayHours = effectiveHours > 0 ? h.toFixed(1) + "h" : `<span style="color:#6b7273; font-size:0.8rem;">(Incl.)</span>`;
                        let styleCell = "";
                        
                        if (isIncluded) styleCell = "background:#f4f6f6; color:#5f6b6c; border:1px dashed #6b7273;";
                        else if (typeBadge === "Niv" || typeBadge === "Etab") styleCell = "background:#fffcf5; border-bottom:2px solid #f1c40f;";

                        rows.push({
                            isDech: false,
                            isMain: (t.subject === mainSub),
                            isIncluded: isIncluded,
                            html: `<td style="${escHtml(styleCell)}"><b>${escHtml(label)}</b>${labelSub}<br>${displayHours} <small style="color:#5f6b6c;">(${escHtml(typeBadge)})</small></td>`
                        });
                    }
                });

                // Heures dans d'autres matières (Chorale, Latin...)
                Object.entries(getGuestServices(realIdx)).forEach(([sub, g]) => {
                    if (g.total <= 0) return;
                    totalServiceFait += g.total;
                    const classes = Object.keys(g.cells).map(c => DATA.classNames[c] || c).join(', ');
                    rows.push({
                        isDech: false,
                        html: `<td style="background:#fffcf5; border-bottom:2px solid #f1c40f;"><b>${escHtml(sub)}</b><br>${g.total.toFixed(1)}h${classes ? ` <small style="color:#5f6b6c;">(${escHtml(classes)})</small>` : ''}</td>`
                    });
                });

                // Décharges
                if(dech > 0) {
                    totalServiceFait += dech;
                    rows.push({ isDech: true, html: `<td style="color:#6c2f86; background:#f4ecf7;"><i>Décharges</i><br>${dech.toFixed(1)}h</td>` });
                }
            });

            // Tri final pour l'affichage (Inclus à la fin)
            rows.sort((a, b) => {
                if (a.isDech) return 1; if (b.isDech) return -1;
                if (a.isIncluded && !b.isIncluded) return 1;
                if (!a.isIncluded && b.isIncluded) return -1;
                return 0;
            });

            const solde = totalServiceFait - totalDu;
            const isOk = solde >= -0.1;
            const color = isOk ? '#1f7a45' : '#a1281c';
            const bg = isOk ? '#e8f8f5' : '#fdedec';

            container.innerHTML += `
            <div class="card" style="border-left: 5px solid ${escHtml(color)}; margin-bottom: 10px; padding: 15px;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <h4 style="margin:0; color:#2c3e50;">
                        ${escHtml(group.name)} 
                        <span style="font-weight:normal; font-size:0.9rem; color:#4f5b5c; margin-left:5px;">
                            ${escHtml(mainSub)} ${group.data.length > 1 ? '(+ Options)' : ''}
                        </span>
                    </h4>
                    <div style="text-align:right;">
                        <span style="font-weight:800; font-size:1.1rem; color:#2c3e50;">
                            ${totalServiceFait.toFixed(2)} <span style="font-size:0.9rem; color:#5f6b6c; font-weight:normal;">/ ${totalDu.toFixed(1)} h</span>
                        </span>
                        <span style="margin-left:10px; padding:2px 8px; border-radius:4px; background:${escHtml(bg)}; color:${escHtml(color)}; font-weight:bold; font-size:0.9rem;">
                            ${solde > 0 ? '+' : ''}${solde.toFixed(2)}
                        </span>
                    </div>
                </div>
                <div style="margin-top:12px; overflow-x:auto;">
                    <table style="font-size:0.85rem; width:auto;">
                        <tr style="background:#f8f9fa; border-radius:4px;">
                            ${rows.length > 0 ? rows.map(r => r.html).join('') : '<td style="font-style:italic; color:#a1281c; padding:5px; font-weight:bold;">⚠️ Aucun service saisi</td>'}
                        </tr>
                    </table>
                </div>
            </div>`;
        });
}

function renderRepartitionMatieres(container) {
    container.innerHTML = '';
    
    // Correction préventive des données
    checkAndFixData();

    // On récupère les matières racines (Pôles)
    const roots = DATA.subjects.filter(s => !DATA.subjectMeta[s]?.parent).sort();

    roots.forEach(root => {
        const subjectsInPole = [root, ...DATA.subjects.filter(s => DATA.subjectMeta[s]?.parent === root)];
        
        // Création de la carte du Pôle
        let poleHTML = `<div class="card" style="overflow-x:auto; margin-bottom:30px; border-top: 4px solid #455a64;">
                        <h3 style="color:#455a64; margin-bottom:20px;">📦 Pôle ${escHtml(root.toUpperCase())}</h3>`;

        subjectsInPole.forEach(sub => {
            const meta = DATA.subjectMeta[sub];
            if (!meta) return;
            
            // --- 1. DÉTECTION DU TYPE DE MATIÈRE (LABO ?) ---
            const isLabo = (meta.code === 'LAB' && meta.parent);

            // --- 2. RÉCUPÉRATION DES PROFS (Mise à jour Co-intervention) ---
            let profs = [];
            
            if (isLabo) {
                // CAS LABO : On prend les profs de la matière PARENTE
                profs = DATA.teachers
                    .map((t, i) => ({...t, idx: i}))
                    .filter(t => t.subject === meta.parent);
            } else {
                // CAS STANDARD : Titulaires + Invités (Co-intervention)
                
                profs = getRepartitionTeachers(sub);
            }

            // Si aucun prof concerné, on n'affiche pas le tableau
            if (profs.length === 0 && isLabo) return;

            // --- 3. DÉFINITION DES COLONNES (Classes/Niveaux) ---
            let columns = [];
            if (meta.mode === 'div') {
                DATA.structure.forEach(lvl => {
                    const prefix = getLevelPrefix(lvl.level);
                    for (let i = 0; i < lvl.div; i++) {
                        const cId = `${prefix}${String.fromCharCode(65 + i)}`;
                        // On affiche la colonne si :
                        // 1. Le niveau est coché dans les paramètres
                        // 2. OU s'il y a des heures saisies (override)
                        const isActive = (meta.levels && meta.levels.includes(lvl.level));
                        const hasHours = getHoursForClassSubject(cId, lvl.level, sub) > 0;
                        
                        if (hasHours || isActive) {
                            columns.push({ 
                                id: cId, 
                                name: DATA.classNames[cId] || cId, 
                                lvl: lvl.level, 
                                type: 'class' 
                            });
                        }
                    }
                });
            } else if (meta.mode === 'level') {
                DATA.structure.forEach(lvl => columns.push({ id: lvl.level, name: lvl.level, lvl: lvl.level, type: 'level' }));
            } else if (meta.mode === 'etab') {
                columns.push({ id: 'ETAB', name: 'Forfait Global', lvl: 'Etab', type: 'etab' });
            }

            if (columns.length === 0) return;

            // --- 4. CONSTRUCTION DU HEADER DU TABLEAU ---
            let tableHTML = `<h4 style="color:var(--secondary); margin-bottom:10px; padding-left:5px;">
                                ${escHtml(sub)} <small style="color:#5f6b6c; font-weight:normal; font-size:0.7rem;">(${isLabo ? 'Décharge / Heure de Vaisselle' : (meta.mode === 'div' ? 'Par Classe' : 'Forfait')})</small>
                             </h4>
                             <table style="width:100%; font-size:0.8rem; border-collapse:collapse; margin-bottom:25px;">
                             <thead>
                                <tr style="background:#455a64; color:white;">
                                    <th style="text-align:left; border:1px solid #ddd; padding:8px; width:180px;">Enseignant</th>
                                    ${columns.map(col => `<th style="border:1px solid #ddd; padding:8px;">${escHtml(col.name)}</th>`).join('')}
                                    <th style="border:1px solid #6b7273; padding:8px; width:65px; background:#d6eaf8; color:#1f5f9a; font-weight:bold;">Tot. Mat.</th>
                                    <th style="border:1px solid #6b7273; padding:8px; width:65px; background:#d5f5e3; color:#1f7a45; font-weight:bold;">Tot. Serv.</th>
                                    <th style="border:1px solid #6b7273; padding:8px; width:65px; background:#ebdef0; color:#6c2f86; font-weight:bold;">Svc. Du</th>
                                </tr>`;
            
            // Ligne de Besoin (Masquée pour les Labos car c'est du bonus enseignant)
            if (!isLabo) {
                 tableHTML += `<tr style="background:#fffbe6; font-size:0.75rem;">
                                    <td style="text-align:right; font-weight:bold; border:1px solid #ddd; padding:6px;">Besoin (h)</td>
                                    ${columns.map(col => {
                                        let val = 0;
                                        if(col.type === 'class') val = getHoursForClassSubject(col.id, col.lvl, sub);
                                        else if(col.type === 'level') val = (meta.volLevel && meta.volLevel[col.id]) || 0;
                                        else if(col.type === 'etab') val = meta.etab || 0;
                                        return `<td style="border:1px solid #ddd; padding:6px; font-weight:bold;">${val.toFixed(1)}</td>`;
                                    }).join('')}
                                    <td colspan="3" style="border:1px solid #ddd; background:#fff9c4;"></td>
                                </tr>`;
            }
            tableHTML += `</thead><tbody>`;

            // --- 5. LIGNES ENSEIGNANTS ---
            profs.forEach(p => {
                let rowTotal = 0;
                const serviceDu = getServiceDu(p);
                const serviceGlobal = getGlobalTeacherService(p.idx);
                let glbColor = serviceGlobal >= serviceDu ? "#1f7a45" : "#a1281c";

                // Affichage du nom + Discipline d'origine si différente
                let displayName = escHtml(p.name);
                if (p.subject !== sub) {
                    displayName += ` <span style="font-size:0.7rem; color:#a3520f; font-weight:normal;">(${escHtml(p.subject)})</span>`;
                }

                tableHTML += `<tr>
                    <td style="text-align:left; font-weight:bold; border:1px solid #ddd; padding:8px; background:#fafafa;">${displayName}</td>`;
                
                // CELLULES DE SAISIE
                tableHTML += columns.map(col => {
                    let val = 0;
                    let action = "";
                    
                    if (isLabo) {
                        // CAS LABO : On lit/écrit directement p.decharge
                        val = p.decharge || 0;
                        action = `onchange="updateDechargeFromGrid(${escHtml(p.idx)}, this.value, this)"`;
                    } else {
                        // CAS NORMAL : lecture et écriture communes à tous les onglets
                        val = getServiceHours(p.idx, sub, col.id);
                        const call = `updateCoTeaching(${jsArg(sub)}, ${jsArg(col.id)}, ${escHtml(p.idx)}, this.value, this)`;
                        action = `data-col="${escHtml(col.id)}" onchange="${call}" oninput="${call}"`;
                    }
                    
                    if (val > 0) rowTotal += parseFloat(val);

                    return `<td style="border:1px solid #ddd; padding:4px; background:${val > 0 ? '#e3f2fd' : 'white'};">
                                <input type="number" step="0.5" value="${escHtml(val === 0 ? '' : val)}" 
                                       placeholder="0"
                                       style="width:62px; padding:6px 2px; text-align:center; border:1px solid ${val > 0 ? '#90caf9' : '#eee'}; font-weight:${val > 0 ? 'bold' : 'normal'};"
                                       ${action}>
                            </td>`;
                }).join('');
                    
                if (!isLabo) rowTotal = getSubjectServiceTotal(p.idx, sub, columns);

                // Cellules Totaux de fin de ligne
                tableHTML += `<td data-tot-mat style="border:1px solid #ddd; padding:8px; font-weight:bold; background:#e8f0fe; color:var(--primary); text-align:center;">${rowTotal.toFixed(1)}</td>
                              <td data-tot-serv="${escHtml(p.idx)}" style="border:1px solid #ddd; padding:8px; font-weight:bold; color:${escHtml(glbColor)}; text-align:center;">${serviceGlobal.toFixed(1)}</td>
                              <td style="border:1px solid #ddd; padding:8px; font-weight:bold; background:#f4ecf7; color:#6c2f86; text-align:center;">${serviceDu.toFixed(1)}</td>
                </tr>`;
            });
            
            // --- 6. RELIQUAT (Uniquement si pas Labo) ---
            if (!isLabo) {
                tableHTML += `<tr style="background:#fdedec;">
                    <td style="text-align:right; font-style:italic; border:1px solid #ddd; padding:8px; color:#a1281c; font-weight:bold;">Reliquat</td>
                    ${columns.map(col => {
                        const assignedInCol = profs.reduce((a, p) => a + getServiceHours(p.idx, sub, col.id), 0);
                        let besoin = 0;
                        if(col.type === 'class') besoin = getHoursForClassSubject(col.id, col.lvl, sub);
                        else if(col.type === 'level') besoin = (meta.volLevel && meta.volLevel[col.id]) || 0;
                        else if(col.type === 'etab') besoin = meta.etab || 0;

                        const { text, color } = formatReliquat(besoin - assignedInCol);

                        return `<td data-reliquat="${escHtml(col.id)}" data-besoin="${escHtml(besoin)}" style="border:1px solid #ddd; padding:4px; font-weight:bold; color:${escHtml(color)}; text-align:center;">${escHtml(text)}</td>`;
                    }).join('')}
                    <td colspan="3" style="border:1px solid #ddd; background:#fdedec;"></td>
                </tr>`;
            }

            tableHTML += `</tbody></table>`;
            poleHTML += tableHTML;
        });
        
        container.innerHTML += poleHTML + `</div>`;
    });
}

/**
 * FONCTION DE CORRECTION AUTOMATIQUE DE LA STRUCTURE
 * Gère l'UNSS et les Labos (SVT/PC uniquement)
 */
function checkAndFixData() {
    if (!DATA) return;

    // 1. Lier UNSS à EPS
    if (DATA.subjects.includes("UNSS")) {
        if (!DATA.subjectMeta["UNSS"]) DATA.subjectMeta["UNSS"] = {};
        DATA.subjectMeta["UNSS"].parent = "EPS";
        DATA.subjectMeta["UNSS"].mode = "etab"; 
    }

    // 2. Créer les matières "Laboratoire" UNIQUEMENT pour SVT et Physique
    // On retire "Techno" de la liste
    const scienceSubjects = ["SVT", "Phys-Chi", "Sciences", "S. V. T.", "PHYSIQUE-CHIMIE"];
    
    scienceSubjects.forEach(sc => {
        // On cherche si la matière existe
        const parentExists = DATA.subjects.find(s => s.toUpperCase() === sc.toUpperCase() && !DATA.subjectMeta[s]?.parent);
        
        if (parentExists) {
            const laboName = `Labo ${parentExists}`; // Ex: "Labo SVT"
            
            // On crée le Labo seulement s'il n'existe pas
            if (!DATA.subjects.includes(laboName)) {
                DATA.subjects.push(laboName);
                DATA.subjectMeta[laboName] = {
                    mode: 'etab',       
                    parent: parentExists,
                    code: 'LAB',
                    etab: 0             
                };
            } else {
                // S'il existe, on force le mode 'etab' et le code 'LAB'
                if(DATA.subjectMeta[laboName]) {
                    DATA.subjectMeta[laboName].parent = parentExists;
                    DATA.subjectMeta[laboName].mode = 'etab';
                    DATA.subjectMeta[laboName].code = 'LAB';
                }
            }
        }
    });
    
    // Nettoyage éventuel : Si un "Labo Techno" traîne d'une version précédente, on pourrait le supprimer ici,
    // mais par sécurité on le laisse juste inactif ou on le supprime manuellement via le menu Matières.

    saveData();
}

/**
 * Met à jour la décharge d'un enseignant depuis la grille "Labo"
 */
function updateDechargeFromGrid(tIdx, val, inputElement) {
    const teacher = DATA.teachers[tIdx];
    if (teacher) {
        teacher.decharge = parseFloat(val) || 0;
        saveData();
        renderServiceRecap();
        
        // Mise à jour visuelle des totaux de la ligne
        if (inputElement) {
             const row = inputElement.closest('tr');
             // On met à jour la cellule "Tot. Serv." (avant-dernière) et "Tot. Mat."
             // Note : Pour une décharge, le "Tot. Mat." est égal à la décharge elle-même
             if(row) {
                 const cells = row.cells;
                 const totMatCell = cells[cells.length - 3];
                 const totServCell = cells[cells.length - 2];
                 const svcDuCell = cells[cells.length - 1];
                 
                 // Tot. Mat = La décharge
                 totMatCell.innerText = teacher.decharge.toFixed(1);
                 
                 // Tot. Serv = Recalcul global
                 const newGlobal = getGlobalTeacherService(tIdx);
                 totServCell.innerText = newGlobal.toFixed(1);
                 
                 // Couleurs
                 const target = parseFloat(svcDuCell.innerText) || 0;
                 totServCell.style.color = newGlobal >= target ? "#1f7a45" : "#a1281c";
             }
        }
    }
}

/**
 * CALCULE LE SERVICE RÉEL (FACE À ÉLÈVES) D'UN ENSEIGNANT
 * Prend en compte les heures de co-enseignement saisies manuellement
 */
function getTeacherLiveService(teacherIdx) {
    const teacher = DATA.teachers[teacherIdx];
    if (!teacher) return 0;

    let totalService = 0;
    
    // On parcourt toutes les clés d'affectations (format: "ClasseID_ProfIndex")
    Object.keys(DATA.assignments).forEach(key => {
        const [cId, tIdx] = key.split('_');
        
        if (parseInt(tIdx) === teacherIdx) {
            const assign = DATA.assignments[key];
            
            // Si une répartition manuelle (quota) existe, on l'utilise
            if (assign.quota !== undefined && assign.quota !== null) {
                totalService += parseFloat(assign.quota);
            } else {
                // Sinon, on récupère la valeur par défaut de la grille horaire
                const levelObj = DATA.structure.find(l => cId.startsWith(getLevelPrefix(l.level)));
                if (levelObj) {
                    totalService += getHoursForClassSubject(cId, levelObj.level, teacher.subject);
                }
            }
        }
    });
    return totalService;
}

// ------------------------------------------------------------------------------------------------
// ACCÈS COMMUN AUX HEURES DE SERVICE (Répartition, Équipes, Ventilation, exports)
// - Discipline du professeur : DATA.assignments["<classe|niveau|ETAB>_<index>"].quota
// - Autre matière (Chorale, Latin...) : teacher.extraHours[matière] = { hp, hsa, cells: { "<classe>": h } }
//   ou, tant que rien n'est saisi à la main, le marqueur DATA.assignments["<classe>|<matière>"] du dispatch.
// Une clé "<classe>_<index>" ne dit pas la matière : elle ne doit jamais servir pour une autre discipline.
// ------------------------------------------------------------------------------------------------
function extraTotal(ex) {
    return ex ? (parseFloat(ex.hp) || 0) + (parseFloat(ex.hsa) || 0) : 0;
}

// Total saisi en Ventilation sans détail : s'il couvre exactement tout le besoin de la matière, le détail s'en déduit
function getFullNeedCells(sub, total, data = DATA) {
    const meta = data.subjectMeta?.[sub];
    const cells = {};
    if (meta?.mode === 'level') {
        data.structure.forEach(l => { const h = parseFloat(meta.volLevel?.[l.level]) || 0; if (h > 0) cells[l.level] = h; });
    }
    const sum = Object.values(cells).reduce((a, h) => a + h, 0);
    return sum > 0 && Math.abs(sum - total) < 0.01 ? cells : {};
}

// Heures d'autres matières confiées à un professeur : { matière: { total, cells } }
function getGuestServices(tIdx, data = DATA) {
    const t = (data.teachers || [])[tIdx];
    const out = {};
    if (!t) return out;
    Object.keys(t.extraHours || {}).forEach(sub => {
        if (sub === t.subject) return;
        const ex = t.extraHours[sub], total = extraTotal(ex);
        out[sub] = { total, cells: { ...(ex.cells || getFullNeedCells(sub, total, data)) } };
    });
    Object.keys(data.assignments || {}).forEach(k => {
        if (data.assignments[k] !== t.name || !k.includes('|') || k.endsWith('|PP')) return;
        const [cId, sub] = k.split('|');
        if (sub === t.subject || (t.extraHours && t.extraHours[sub])) return;
        // Professeur scindé en plusieurs lignes : les heures reviennent à la ligne de la matière
        if (data.teachers.some(o => o.name === t.name && o.subject === sub)) return;
        const lvl = data.structure.find(l => cId.startsWith(getLevelPrefix(l.level)));
        const cfg = data.classOverrides?.[cId]?.[sub] || (lvl && data.levelConfig?.[lvl.level]?.[sub]);
        const h = cfg ? ((parseFloat(cfg.base) || 0) + (parseFloat(cfg.marge) || 0)) * (parseFloat(cfg.coef) || 1) : 0;
        if (h <= 0) return;
        if (!out[sub]) out[sub] = { total: 0, cells: {} };
        out[sub].cells[cId] = h;
        out[sub].total += h;
    });
    return out;
}

function getGuestTotal(tIdx, data = DATA) {
    return Object.values(getGuestServices(tIdx, data)).reduce((a, g) => a + g.total, 0);
}

// Affectation { mode, quota, isPP } d'un professeur pour une matière et une colonne, ou null
function getServiceAssign(tIdx, sub, colId) {
    const t = DATA.teachers[tIdx];
    if (!t) return null;
    if (t.subject === sub) return DATA.assignments[`${colId}_${tIdx}`] || null;
    const g = getGuestServices(tIdx)[sub];
    if (!g) return null;
    const h = DATA.subjectMeta[sub]?.mode === 'etab' ? g.total : (parseFloat(g.cells[colId]) || 0);
    return h > 0 ? { mode: 'CLASS', quota: h, isPP: false } : null;
}

function getServiceHours(tIdx, sub, colId) {
    return parseFloat(getServiceAssign(tIdx, sub, colId)?.quota) || 0;
}

function getSubjectServiceTotal(tIdx, sub, columns) {
    const t = DATA.teachers[tIdx];
    if (t && t.subject !== sub) return getGuestServices(tIdx)[sub]?.total || 0;
    return columns.reduce((a, col) => a + getServiceHours(tIdx, sub, col.id), 0);
}

// Titulaires de la matière + professeurs d'autres disciplines qui y interviennent
function getRepartitionTeachers(sub) {
    const linked = DATA.subjectMeta[sub]?.linkedSubjects || [];
    return DATA.teachers
        .map((t, i) => ({ ...t, idx: i }))
        .filter(t => t.subject === sub || linked.includes(t.subject)
            || (Array.isArray(t.extraSubjects) && t.extraSubjects.includes(sub))
            || (t.csd_sub === sub && (parseFloat(t.csd) || 0) > 0)
            || (getGuestServices(t.idx)[sub]?.total || 0) > 0)
        .sort((a, b) => a.name.localeCompare(b.name));
}

function setServiceHours(tIdx, sub, colId, val) {
    const t = DATA.teachers[tIdx];
    if (!t) return;
    const hours = Math.max(0, parseFloat(val) || 0);

    if (t.subject === sub) {
        const key = `${colId}_${tIdx}`;
        const current = DATA.assignments[key];
        if (hours > 0) {
            if (current) current.quota = hours;
            else DATA.assignments[key] = { mode: 'CLASS', quota: hours, isPP: false };
        } else if (current && current.isPP) current.quota = 0; // vider la case ne retire pas le rôle de PP
        else delete DATA.assignments[key];
        syncClassHolder(colId, sub);
        return;
    }

    const isEtab = DATA.subjectMeta[sub]?.mode === 'etab';
    const guest = getGuestServices(tIdx)[sub] || { total: 0, cells: {} };
    const cells = isEtab ? null : guest.cells;
    const sumCells = () => Object.values(cells).reduce((a, h) => a + (parseFloat(h) || 0), 0);
    let free = 0; // heures du total pas encore détaillées par classe ou niveau
    if (cells) {
        free = Math.max(0, guest.total - sumCells() - Math.max(0, hours - (parseFloat(cells[colId]) || 0)));
        if (hours > 0) cells[colId] = hours;
        else delete cells[colId];
    }
    const total = cells ? sumCells() + free : hours;
    const oldHsa = parseFloat(t.extraHours?.[sub]?.hsa) || 0;

    // La saisie manuelle prend le relais du marqueur posé par le dispatch
    Object.keys(DATA.assignments).forEach(k => {
        if (DATA.assignments[k] === t.name && k.endsWith('|' + sub)) delete DATA.assignments[k];
    });
    if (!t.extraHours) t.extraHours = {};
    if (total > 0) {
        const hsa = Math.min(oldHsa, total);
        t.extraHours[sub] = { hp: total - hsa, hsa };
        if (cells) t.extraHours[sub].cells = cells;
    } else delete t.extraHours[sub];
    if (!Array.isArray(t.extraSubjects)) t.extraSubjects = [];
    if (!t.extraSubjects.includes(sub)) t.extraSubjects.push(sub);
}

// Après une saisie manuelle : mode Classe/Partage et marqueur "<classe>|<matière>" lu par la Ventilation
function syncClassHolder(cId, sub) {
    const holders = DATA.teachers.map((t, i) => i)
        .filter(i => DATA.teachers[i].subject === sub && DATA.assignments[`${cId}_${i}`]);
    holders.forEach(i => { DATA.assignments[`${cId}_${i}`].mode = holders.length > 1 ? 'GROUP' : 'CLASS'; });
    if (DATA.subjectMeta[sub]?.mode !== 'div') return;
    const marker = `${cId}|${sub}`;
    const active = holders.filter(i => getServiceHours(i, sub, cId) > 0);
    if (active.length === 1) DATA.assignments[marker] = DATA.teachers[active[0]].name;
    else if (DATA.teachers.some(t => t.subject === sub && t.name === DATA.assignments[marker])) delete DATA.assignments[marker];
}

function getServiceDu(t) {
    return (parseFloat(t.ors) || 0) - (t.csd_sub ? 0 : (parseFloat(t.csd) || 0)); // CSD interne : heures toujours dues dans l'établissement
}

// Saisie dans la grille « Répartition de Services » : enregistre puis met à jour les totaux affichés
function updateCoTeaching(sub, colId, tIdx, val, inputElement) {
    setServiceHours(tIdx, sub, colId, val);
    saveData();
    if (!inputElement) return;

    const hours = getServiceHours(tIdx, sub, colId);
    inputElement.style.borderColor = hours > 0 ? '#90caf9' : '#eee';
    inputElement.style.fontWeight = hours > 0 ? 'bold' : 'normal';
    inputElement.parentElement.style.background = hours > 0 ? '#e3f2fd' : 'white';

    const row = inputElement.closest('tr');
    const columns = [...row.querySelectorAll('input[data-col]')].map(i => ({ id: i.dataset.col }));
    row.querySelector('[data-tot-mat]').innerText = getSubjectServiceTotal(tIdx, sub, columns).toFixed(1);
    refreshServiceTotals(tIdx);
    renderServiceRecap();

    const cell = [...inputElement.closest('table').querySelectorAll('[data-reliquat]')].find(c => c.dataset.reliquat === colId);
    if (cell) {
        const assigned = getRepartitionTeachers(sub).reduce((a, t) => a + getServiceHours(t.idx, sub, colId), 0);
        const rel = formatReliquat(parseFloat(cell.dataset.besoin) - assigned);
        cell.innerText = rel.text;
        cell.style.color = rel.color;
    }
}

// Un professeur peut figurer dans plusieurs tableaux : son total de service est rafraîchi partout
function refreshServiceTotals(tIdx) {
    const total = getGlobalTeacherService(tIdx);
    document.querySelectorAll(`#repartition-content [data-tot-serv="${tIdx}"]`).forEach(c => {
        c.innerText = total.toFixed(1);
        c.style.color = total >= getServiceDu(DATA.teachers[tIdx]) ? "#1f7a45" : "#a1281c";
    });
}

// Vert si couvert, rouge s'il manque des heures, orange s'il y en a trop
function formatReliquat(diff) {
    if (Math.abs(diff) < 0.01) return { text: 'OK', color: '#1f7a45' };
    return { text: diff.toFixed(1), color: diff > 0 ? '#a1281c' : '#a3520f' };
}

/**
 * RÉCUPÈRE LE PRÉFIXE DU NIVEAU (ex: "6" pour "6ème")
 */
function getLevelPrefix(levelName) {
    return levelName.replace(/[^0-9]/g, '') || levelName.charAt(0);
}

// Helper pour récupérer l'horaire d'une classe (gère les overrides)
function getHoursForClassSubject(cId, levelName, subject) {
    const meta = DATA.subjectMeta[subject];
    if (!meta || meta.mode === 'etab') return 0;
    if (meta.mode === 'level') return (meta.volLevel && meta.volLevel[levelName]) || 0;
    
    const cfg = (DATA.classOverrides && DATA.classOverrides[cId] && DATA.classOverrides[cId][subject]) 
                ? DATA.classOverrides[cId][subject] 
                : (DATA.levelConfig[levelName] ? DATA.levelConfig[levelName][subject] : null);
    
    return cfg ? ((cfg.base || 0) + (cfg.marge || 0)) * (cfg.coef || 1) : 0;
}
/**
 * Calcule la somme de TOUTES les heures assignées à un prof
 * (Toutes matières et toutes classes confondues)
 */
function getGlobalTeacherService(tIdx) {
    let total = 0;
    Object.keys(DATA.assignments).forEach(key => {
        // La clé est sous forme "ClasseID_ProfIndex"
        // On vérifie si la clé termine par "_IndexDuProf"
        if (key.endsWith('_' + tIdx)) {
            total += parseFloat(DATA.assignments[key].quota) || 0;
        }
    });
    return total + getGuestTotal(tIdx);
}

let currentSubjectForLinking = ""; // Variable globale temporaire

function openLinkedSubjectsModal(subjectName) {
    currentSubjectForLinking = subjectName;
    const container = document.getElementById('linked-subjects-list');
    const title = document.getElementById('linked-modal-target-name');
    const overlay = document.getElementById('linked-subjects-overlay');
    
    // Titre
    title.innerText = subjectName;
    container.innerHTML = '';
    
    // Récupération des données existantes
    const m = DATA.subjectMeta[subjectName];
    const linkedList = m.linkedSubjects || [];

    // Génération des cases à cocher (Toutes les matières sauf elle-même)
    const sortedSubjects = [...DATA.subjects].sort();
    
    sortedSubjects.forEach(s => {
        if (s !== subjectName) {
            const isChecked = linkedList.includes(s);
            const safeS = s.replace(/'/g, "\\'");
            
            // Création de l'élément visuel
            const item = document.createElement('label');
            item.style.cssText = `
                display:flex; align-items:center; gap:8px; 
                padding:8px; background:white; border:1px solid #eee; 
                border-radius:4px; cursor:pointer; transition:0.1s;
            `;
            // Effet hover
            item.onmouseover = () => item.style.background = "#ebf5fb";
            item.onmouseout = () => item.style.background = "white";

            item.innerHTML = `
                <input type="checkbox" 
                       ${isChecked ? 'checked' : ''} 
                       onchange="toggleLinkedSubjectInModal(${jsArg(s)})"
                       style="width:16px; height:16px; cursor:pointer;">
                <span style="font-size:0.9rem; color:#2c3e50; font-weight:500;">${escHtml(s)}</span>
            `;
            container.appendChild(item);
        }
    });

    // Affichage
    overlay.style.display = 'flex';
}

function toggleLinkedSubjectInModal(linkedSubject) {
    if (!currentSubjectForLinking) return;
    const m = DATA.subjectMeta[currentSubjectForLinking];
    
    if (!m.linkedSubjects) m.linkedSubjects = [];
    
    const idx = m.linkedSubjects.indexOf(linkedSubject);
    if (idx > -1) {
        m.linkedSubjects.splice(idx, 1);
    } else {
        m.linkedSubjects.push(linkedSubject);
    }
    
    saveData();
    // On ne recharge pas la page ici pour garder la fluidité dans la modale
}

function closeLinkedSubjectsModal() {
    document.getElementById('linked-subjects-overlay').style.display = 'none';
    currentSubjectForLinking = "";
    
    // On recharge la liste des matières pour mettre à jour les compteurs sur les boutons
    renderSubjectsConfig();
}

function sanitizeLegacyData() {
    if (!DATA.eds) return;

    // 1. Dictionnaire des synonymes courants (Minuscule sans accent -> Nom Officiel EDS)
    // Cela permet de faire le lien entre "Maths" (saisi main) et "Mathématiques" (EDS)
    const aliases = {
        "maths": "Mathématiques",
        "math": "Mathématiques",
        "mathematiques": "Mathématiques",
        "ses": "Sciences Économiques et Sociales",
        "eco": "Sciences Économiques et Sociales",
        "nsi": "Numérique et Sciences Informatiques",
        "si": "Sciences de l'Ingénieur",
        "svt": "Sciences de la Vie et de la Terre",
        "bio": "Sciences de la Vie et de la Terre",
        "llce": "LLCE Anglais", // ou autre langue selon votre menu
        "amc": "LLCE Anglais Monde Contempo.",
        "hlp": "Humanités, Littérature et Philosophie",
        "hggsp": "Histoire-Géo, Géopolitique & SP",
        "hgg": "Histoire-Géo, Géopolitique & SP",
        "geopo": "Histoire-Géo, Géopolitique & SP",
        "physique": "Physique-Chimie",
        "pc": "Physique-Chimie"
    };

    // Fonction pour nettoyer une chaine (minuscule, sans accent, sans espace inutile)
    const cleanStr = (str) => str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

    console.log("Nettoyage intelligent des doublons EDS...");

    // On parcourt TOUTES les matières existantes du tableau
    DATA.subjects.forEach(subjectName => {
        const cleanName = cleanStr(subjectName);
        
        // On vérifie si cette matière correspond à un EDS actif (via Nom Exact ou Alias)
        ['premiere', 'terminale'].forEach(level => {
            if (DATA.eds[level]) {
                DATA.eds[level].forEach(edsItem => {
                    const cleanEdsName = cleanStr(edsItem.name);
                    
                    // Est-ce que ça matche ?
                    // 1. Nom exact nettoyé (ex: "mathematiques" == "mathematiques")
                    // 2. Via l'alias (ex: "maths" -> "mathematiques" == "mathematiques")
                    const isMatch = (cleanName === cleanEdsName) || 
                                    (aliases[cleanName] === edsItem.name);

                    if (isMatch) {
                        // BINGO ! C'est un doublon. On cache la matière manuelle.
                        if (!DATA.subjectMeta[subjectName]) DATA.subjectMeta[subjectName] = {};
                        
                        // On applique les tags pour la masquer de la grille
                        DATA.subjectMeta[subjectName].isEds = true;
                        DATA.subjectMeta[subjectName].mode = 'level';
                        DATA.subjectMeta[subjectName].parent = "Spécialités";
                        
                        console.log(`Doublon détecté et corrigé : "${subjectName}" est lié à l'EDS "${edsItem.name}"`);
                    }
                });
            }
        });
    });
}

/**
 * ============================================================================
 * MOTEUR D'EXPORT EDT MONOPOSTE MULTI-PAGES
 * ============================================================================
 */

// 1. Initialise et affiche l'Étape 1 de l'assistant (Catalogue exhaustif des matières)
function openEdtModal() {
    const container = document.getElementById('edt-groups-container');
    container.innerHTML = '';

    // Gestion du retour d'affichage des pages
    document.getElementById('edt-page-2').style.display = 'none';
    document.getElementById('edt-page-1').style.display = 'flex';

    if (!DATA.subjects || DATA.subjects.length === 0) {
        container.innerHTML = "<p style='color:var(--danger); font-size:0.9rem; grid-column:1/-1;'>⚠️ Aucun catalogue de matières disponible.</p>";
        document.getElementById('edt-modal-overlay').style.display = 'flex';
        return;
    }

    // Tri alphabétique pour le confort de lecture
    const sortedSubjects = [...DATA.subjects].sort((a, b) => a.localeCompare(b, 'fr'));

    sortedSubjects.forEach(sub => {
        const safeSub = sub.replace(/'/g, "\\'");
        
        // Pré-cochage automatisé de confort si la matière possède déjà une affectation en groupe
        let hasGroups = false;
        if (DATA.assignments) {
            Object.keys(DATA.assignments).forEach(key => {
                const parts = key.split('_');
                const tIdx = parseInt(parts[parts.length - 1]);
                if (DATA.assignments[key].mode === 'GROUP' && DATA.teachers[tIdx]?.subject === sub) {
                    hasGroups = true;
                }
            });
        }

        const label = document.createElement('label');
        label.style.cssText = "display:flex; align-items:center; gap:8px; padding:8px; background:white; border:1px solid #ccc; border-radius:6px; cursor:pointer;";
        label.innerHTML = `
            <input type="checkbox" class="edt-sub-chk" value="${escHtml(sub)}" ${hasGroups ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--secondary);">
            <span style="font-size:0.9rem; color:#2c3e50; font-weight:500;">${escHtml(sub)}</span>
        `;
        container.appendChild(label);
    });

    document.getElementById('edt-modal-overlay').style.display = 'flex';
}

// 2. Commute vers l'Étape 2 : Répartiteur granulaire de volumes horaires
function goToEdtPage2() {
    const checkedSubjects = Array.from(document.querySelectorAll('.edt-sub-chk:checked')).map(cb => cb.value);
    const p1 = document.getElementById('edt-page-1');
    const p2 = document.getElementById('edt-page-2');
    const container = document.getElementById('edt-page-2-container');
    container.innerHTML = '';

    const allPrefixes = getAllUniquePrefixes();
    const targetCourses = [];

    // Extraction des classes concernées par les matières sélectionnées
    DATA.structure.forEach((lvl, lvlIdx) => {
        const prefix = allPrefixes[lvlIdx];
        checkedSubjects.forEach(sub => {
            const meta = DATA.subjectMeta[sub] || {};
            if (meta.mode === 'div') {
                for (let i = 0; i < lvl.div; i++) {
                    const cId = `${prefix}${String.fromCharCode(65 + i)}`;
                    const totalHours = getHoursForClassSubject(cId, lvl.level, sub);
                    if (totalHours > 0) {
                        targetCourses.push({ entityId: cId, className: DATA.classNames[cId] || cId, subject: sub, totalHours: totalHours });
                    }
                }
            }
        });
    });

    if (targetCourses.length === 0) {
        container.innerHTML = "<p style='color:#4f5b5c; font-style:italic; text-align:center; padding:20px;'>Aucun service détecté pour ces matières. Vous pouvez générer ou revenir en arrière.</p>";
    } else {
        const coursesByClass = {};
        targetCourses.forEach(c => {
            if (!coursesByClass[c.className]) coursesByClass[c.className] = [];
            coursesByClass[c.className].push(c);
        });

        Object.keys(coursesByClass).sort().forEach(className => {
            const classBox = document.createElement('div');
            classBox.style.cssText = "background:white; border:1px solid #e2e8f0; border-radius:8px; padding:15px; margin-bottom:15px; box-shadow:0 1px 3px rgba(0,0,0,0.05);";
            
            let html = `<h4 style="margin:0 0 15px 0; color:var(--primary); font-size:1.05rem; border-bottom:2px solid #edf2f7; padding-bottom:8px;">🏫 Division : ${escHtml(className)}</h4>`;
            
            coursesByClass[className].forEach(course => {
                html += `<div style="margin-bottom:15px;">
                    <div style="font-weight:600; color:var(--secondary); font-size:0.95rem; margin-bottom:10px;">📚 ${escHtml(course.subject)} <span style="font-weight:400; font-size:0.85rem; color:#4f5b5c;">(Total : ${escHtml(course.totalHours)}h)</span></div>
                    <div style="display:flex; flex-direction:column; gap:10px; padding-left:5px;">`;

                const meta = DATA.subjectMeta[course.subject] || {};
                const assignedProfs = DATA.teachers.map((t, idx) => ({ ...t, idx })).filter(t => {
                    return getServiceAssign(t.idx, course.subject, course.entityId);
                });

                assignedProfs.sort((a, b) => a.idx - b.idx);

                // Fonction utilitaire interne pour dessiner les 4 inputs (Réutilisable prof/vacant)
                const renderInputs = (profName, profId, quota, mode, profIndex) => {
                    // Pré-répartition intelligente selon l'état de la grille
                    let dEnt = 0, dP1 = 0, dP2 = 0, dCo = 0;
                    if (mode === 'GROUP') {
                        if (profIndex === 0) dP1 = quota;
                        else if (profIndex === 1) dP2 = quota;
                        else dEnt = quota;
                    } else {
                        dEnt = quota;
                    }

                    const bgConfig = profId === 'VACANT' ? 'background:#fff5f5; border:1px dashed #feb2b2;' : 'background:#f8fafc; border:1px solid #edf2f7;';
                    const titleColor = profId === 'VACANT' ? 'color:#c53030;' : 'color:#334155;';

                    return `
                    <div class="edt-teacher-config" data-entity="${escHtml(course.entityId)}" data-subject="${escHtml(course.subject)}" data-prof="${escHtml(profId)}" style="${escHtml(bgConfig)} padding:10px; border-radius:6px;">
                        <div style="font-weight:600; ${escHtml(titleColor)} margin-bottom:10px; display:flex; justify-content:space-between; font-size:0.9rem;">
                            <span>${escHtml(profId === 'VACANT' ? '⚠️ Besoin Vacant' : '👨‍🏫 ' + profName)}</span>
                            <span style="font-size:0.8rem; opacity:0.8;">Quota à répartir : ${escHtml(quota)}h</span>
                        </div>
                        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; font-size:0.8rem;">
                            <label style="display:flex; flex-direction:column; gap:4px; color:#475569; font-weight:500;">
                                Cl. Entière (h)
                                <input type="number" class="val-ent" step="0.5" min="0" value="${escHtml(dEnt)}" style="padding:5px; border:1px solid #cbd5e1; border-radius:4px; width:100%;">
                            </label>
                            <label style="display:flex; flex-direction:column; gap:4px; color:#475569; font-weight:500;">
                                Groupe P1 (h)
                                <input type="number" class="val-p1" step="0.5" min="0" value="${escHtml(dP1)}" style="padding:5px; border:1px solid #cbd5e1; border-radius:4px; width:100%;">
                            </label>
                            <label style="display:flex; flex-direction:column; gap:4px; color:#475569; font-weight:500;">
                                Groupe P2 (h)
                                <input type="number" class="val-p2" step="0.5" min="0" value="${escHtml(dP2)}" style="padding:5px; border:1px solid #cbd5e1; border-radius:4px; width:100%;">
                            </label>
                            <label style="display:flex; flex-direction:column; gap:4px; color:#475569; font-weight:500;">
                                Co-interv. (h)
                                <input type="number" class="val-co" step="0.5" min="0" value="${escHtml(dCo)}" style="padding:5px; border:1px solid #cbd5e1; border-radius:4px; width:100%;">
                            </label>
                        </div>
                    </div>`;
                };

                if (assignedProfs.length > 0) {
                    assignedProfs.forEach((prof, idx) => {
                        const assign = getServiceAssign(prof.idx, course.subject, course.entityId);
                        const quota = parseFloat(assign.quota) || course.totalHours;
                        html += renderInputs(prof.name, prof.idx, quota, assign.mode, idx);
                    });
                } else {
                    html += renderInputs("Vacant", "VACANT", course.totalHours, "ENTIERE", 0);
                }

                html += `</div></div>`;
            });
            classBox.innerHTML = html;
            container.appendChild(classBox);
        });
    }

    p1.style.display = 'none';
    p2.style.display = 'flex';
}

// 6. Générateur final du fichier d'import pour EDT (Version Multi-Volumes)
function generateEdtExport() {
    const splitMode = document.querySelector('input[name="edt-split"]:checked').value;
    const edtHeaders = [
        "Durée", "Jour et heure", "Fréquence", "État", "Nb. Places", "Nb. Jours", 
        "Répartition", "Professeur", "Matière", "Modalité d'élection", "Classe", 
        "Semaine d'application", "Effectif", "Nb. élèves", "Salle", "Récréation", 
        "Alternances", "Modalités", "Co-Enseignement", "Pondération", "STSWEB", 
        "Effectif variable", "Famille", "Permanence", "Personnel", "Matériel"
    ];
    let wsData = [edtHeaders];

    const coursesToExport = [];
    const allPrefixes = getAllUniquePrefixes();

    // 1. Collecte structurelle
    DATA.structure.forEach((lvl, lvlIdx) => {
        const prefix = allPrefixes[lvlIdx];
        DATA.subjects.forEach(sub => {
            const meta = DATA.subjectMeta[sub] || {};
            if (meta.mode === 'div') {
                for (let i = 0; i < lvl.div; i++) {
                    const cId = `${prefix}${String.fromCharCode(65 + i)}`;
                    const totalHours = getHoursForClassSubject(cId, lvl.level, sub);
                    if (totalHours > 0) coursesToExport.push({ entityId: cId, entityType: 'class', subject: sub, totalHours: totalHours });
                }
            } else if (meta.mode === 'level') {
                const totalHours = (meta.volLevel && meta.volLevel[lvl.level]) || 0;
                if (totalHours > 0) coursesToExport.push({ entityId: lvl.level, entityType: 'level', subject: sub, totalHours: totalHours });
            }
        });
    });
    
    DATA.subjects.forEach(sub => {
        const meta = DATA.subjectMeta[sub] || {};
        if (meta.mode === 'etab' && parseFloat(meta.etab) > 0) {
            coursesToExport.push({ entityId: 'ETAB', entityType: 'etab', subject: sub, totalHours: parseFloat(meta.etab) });
        }
    });

    // 2. Traitement et application des volumes
    coursesToExport.forEach(item => {
        const meta = DATA.subjectMeta[item.subject] || {};
        const assignedProfs = DATA.teachers.map((t, idx) => ({ ...t, idx })).filter(t => {
            return getServiceAssign(t.idx, item.subject, item.entityId);
        });

        assignedProfs.sort((a, b) => a.idx - b.idx);
        let baseClassName = (item.entityType === 'class') ? (DATA.classNames[item.entityId] || item.entityId) : (item.entityType === 'etab' ? "Forfait" : item.entityId);

        // Processus interne d'extraction et d'écriture des lignes
        const processProfData = (profName, profId, defaultQuota, assignMode, index) => {
            // Lecture des 4 champs dans le DOM
            const configRow = document.querySelector(`.edt-teacher-config[data-entity="${escHtml(item.entityId)}"][data-subject="${escHtml(item.subject)}"][data-prof="${escHtml(profId)}"]`);
            
            let volumes = [];
            
            if (configRow) {
                // L'utilisateur a configuré cette matière via la modale
                volumes.push({ hours: parseFloat(configRow.querySelector('.val-ent').value) || 0, className: baseClassName });
                volumes.push({ hours: parseFloat(configRow.querySelector('.val-p1').value) || 0, className: `${baseClassName}P1` });
                volumes.push({ hours: parseFloat(configRow.querySelector('.val-p2').value) || 0, className: `${baseClassName}P2` });
                volumes.push({ hours: parseFloat(configRow.querySelector('.val-co').value) || 0, className: baseClassName }); // Co-intervention reste sur la classe de base
            } else {
                // Matière non cochée à l'étape 1 : Fallback automatique
                if (assignMode === 'GROUP' && item.entityType === 'class') {
                    if (index === 0) volumes.push({ hours: defaultQuota, className: `${baseClassName}P1` });
                    else if (index === 1) volumes.push({ hours: defaultQuota, className: `${baseClassName}P2` });
                    else volumes.push({ hours: defaultQuota, className: baseClassName });
                } else {
                    volumes.push({ hours: defaultQuota, className: baseClassName });
                }
            }

            // Génération des lignes Excel pour chaque volume strictement supérieur à 0
            volumes.forEach(vol => {
                if (vol.hours > 0) {
                    const chunks = getEdtChunks(vol.hours, splitMode);
                    chunks.forEach(chunk => {
                        const row = new Array(edtHeaders.length).fill("");
                        row[0] = chunk.duree;
                        row[1] = "Non placé";
                        row[2] = chunk.freq;
                        row[7] = profId === 'VACANT' ? "" : profName;
                        row[8] = item.subject;
                        row[9] = "O - Obligatoire";
                        row[10] = vol.className;
                        wsData.push(row);
                    });
                }
            });
        };

        if (assignedProfs.length > 0) {
            assignedProfs.forEach((profEntry, index) => {
                const assign = getServiceAssign(profEntry.idx, item.subject, item.entityId);
                let quota = parseFloat(assign.quota) || item.totalHours;
                processProfData(profEntry.name, profEntry.idx, quota, assign.mode, index);
            });
        } else {
            processProfData("", "VACANT", item.totalHours, "ENTIERE", 0);
        }
    });

    // 3. Écriture Fichier
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    ws['!cols'] = [{wch: 8}, {wch: 10}, {wch: 5}, {wch: 5}, {wch: 5}, {wch: 5}, {wch: 5}, {wch: 25}, {wch: 25}, {wch: 15}, {wch: 10}];

    XLSX.utils.book_append_sheet(wb, ws, "Import_EDT");
    const dateStr = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
    XLSX.writeFile(wb, `DHG_Export_EDT_${dateStr}.xlsx`);

    document.getElementById('edt-modal-overlay').style.display = 'none';
}

// --- SEUILS DE DÉDOUBLELEMENT ---
function getThresholdLimit(levelName, type) {
    const lvl = levelName.toLowerCase();
    if (type === 'college') return 28;
    if (type === 'lgt') {
        if (lvl.includes('2nde') || lvl.includes('seconde')) return 30;
        return 35;
    }
    return 30; // default for lp
}

// --- COMPARAISON DE SCENARIOS ---
// Les scénarios sont synchronisés dans DATA._scenarios pour voyager avec le fichier .data
function syncScenarios(scenarios) {
    localStorage.setItem('DHG_Scenarios', JSON.stringify(scenarios));
    if (DATA) { DATA._scenarios = scenarios; saveData(); }
}

function getScenarios() {
    try {
        return JSON.parse(localStorage.getItem('DHG_Scenarios') || '[]');
    } catch (e) {
        return [];
    }
}

function getBaselineScenarioId() {
    return localStorage.getItem('DHG_Baseline_Scenario_ID') || null;
}

// --- DÉTECTION DES POSTES INCOMPLETS (SOUS-SERVICE) ---
function countIncompletePosts(sData) {
    const dataObj = sData ? sData.data : DATA;
    if (!dataObj || !dataObj.teachers) return { count: 0, totalHours: 0 };
    
    let incompleteCount = 0;
    let totalMissingHours = 0;
    
    dataObj.teachers.forEach((p, tIdx) => {
        const csd = parseFloat(p.csd || 0);
        const dechInt = parseFloat(p.decharge || 0);
        const dechExt = parseFloat(p.dech_ext || 0);
        const ors = parseFloat(p.ors || 0);
        
        // Obligation réglementaire dans l'établissement
        const expectedORS = ors - (p.csd_sub ? 0 : csd) - dechExt - dechInt; // CSD interne : heures toujours dues dans l'établissement
        
        let assignedORS = 0;
        const assignments = dataObj.assignments || {};
        Object.keys(assignments).forEach(key => {
            if (key.endsWith('_' + tIdx)) {
                assignedORS += parseFloat(assignments[key].quota) || 0;
            }
        });
        
        assignedORS += getGuestTotal(tIdx, dataObj);
        
        if (assignedORS < expectedORS) {
            incompleteCount++;
            totalMissingHours += (expectedORS - assignedORS);
        }
    });
    
    return { count: incompleteCount, totalHours: totalMissingHours };
}

// --- ALGORITHME DE CALCUL DU SCORE DE QUALITÉ (SUR 100) ---
function calculateQualityScore(sData) {
    if (!sData) return 0;
    
    // 1. Part des HSA (30 pts)
    const totalDHG = parseFloat(sData.config ? sData.config.total : sData.dhg) || 1;
    const hsa = parseFloat(sData.config ? sData.config.hsa : (sData.data ? sData.data.config.hsa : 0)) || 0;
    const hsaPercent = (hsa / totalDHG) * 100;
    let scoreHSA = 0;
    if (hsaPercent <= 10) scoreHSA = 30;
    else if (hsaPercent >= 30) scoreHSA = 0;
    else scoreHSA = 30 - ((hsaPercent - 10) * 1.5);
    
    // 2. Taux d'encadrement moyen (E/D) (30 pts)
    let totalStudents = 0, totalDiv = 0;
    const structureObj = sData.structure || (sData.data ? sData.data.structure : []);
    structureObj.forEach(lvl => {
        totalStudents += parseInt(lvl.students) || 0;
        totalDiv += parseInt(lvl.div) || 0;
    });
    const avgED = totalDiv > 0 ? (totalStudents / totalDiv) : 30;
    let scoreED = 0;
    if (avgED <= 24) scoreED = 30;
    else if (avgED >= 30) scoreED = 0;
    else scoreED = 30 - ((avgED - 24) * 5);
    
    // 3. Marge de sécurité (Solde) (20 pts)
    let scoreMarge = 0;
    const currentMarge = sData.marge !== undefined ? sData.marge : 0;
    if (currentMarge >= 0) scoreMarge = 20;
    else if (currentMarge <= -15) scoreMarge = 0;
    else scoreMarge = 20 - (Math.abs(currentMarge) * 1.33);
    
    // 4. Couverture disciplinaire (20 pts)
    let scoreDeficits = 20;
    if (currentMarge < 0) {
        scoreDeficits = Math.max(0, 20 - (Math.abs(currentMarge) * 2));
    }
    
    // 5. PÉNALITÉ : Postes incomplets (déduction de 5 pts par poste)
    const incObj = countIncompletePosts(sData);
    const penaltyInc = Math.min(20, incObj.count * 5);
    
    const finalScore = Math.round(scoreHSA + scoreED + scoreMarge + scoreDeficits - penaltyInc);
    return Math.min(100, Math.max(0, finalScore));
}

async function saveCurrentScenario() {
    const name = (await uiPrompt("Nom du scénario ? (ex: Scénario A - Marge 3ème)"));
    if (!name) return;
    const notes = (await uiPrompt("Notes stratégiques / Commentaires ? (Optionnel)", ""));
    
    const scenarios = getScenarios();
    const currentConso = parseFloat(document.getElementById('dash-conso')?.innerText) || 0;
    const currentMarge = parseFloat(document.getElementById('dash-solde')?.innerText) || 0;
    const currentTotalDiv = DATA.structure.reduce((acc, curr) => acc + (curr.div || 0), 0);
    const hsaPercent = document.getElementById('global-hsa-percent-display')?.innerText || "0%";
    
    const scenario = {
        id: Date.now(),
        name: name,
        notes: notes || "",
        dhg: DATA.config.total,
        divisions: currentTotalDiv,
        conso: currentConso,
        hsaPercent: hsaPercent,
        marge: currentMarge,
        date: new Date().toLocaleDateString('fr-FR'),
        data: JSON.parse(JSON.stringify(DATA))
    };
    delete scenario.data._scenarios;

    scenario.score = calculateQualityScore(scenario);
    
    scenarios.push(scenario);
    syncScenarios(scenarios);
    renderScenariosTable();
}

function duplicateScenario(id) {
    const scenarios = getScenarios();
    const found = scenarios.find(s => s.id === id);
    if (!found) return;
    
    const clone = JSON.parse(JSON.stringify(found));
    clone.id = Date.now();
    clone.name = found.name + " (Copie)";
    clone.date = new Date().toLocaleDateString('fr-FR');
    
    scenarios.push(clone);
    syncScenarios(scenarios);
    renderScenariosTable();
}

function setBaselineScenario(id) {
    const currentBaseline = getBaselineScenarioId();
    if (currentBaseline == id) {
        localStorage.removeItem('DHG_Baseline_Scenario_ID');
    } else {
        localStorage.setItem('DHG_Baseline_Scenario_ID', id);
    }
    renderScenariosTable();
}

async function deleteScenario(id) {
    if (!(await uiConfirm("Supprimer ce scénario ?"))) return;
    let scenarios = getScenarios();
    scenarios = scenarios.filter(s => s.id !== id);
    syncScenarios(scenarios);
    
    const baselineId = getBaselineScenarioId();
    if (baselineId == id) {
        localStorage.removeItem('DHG_Baseline_Scenario_ID');
    }
    
    renderScenariosTable();
}

async function loadScenario(id) {
    if (!(await uiConfirm("Attention : Charger ce scénario remplacera vos données actuelles. Continuer ?"))) return;
    const scenarios = getScenarios();
    const found = scenarios.find(s => s.id === id);
    if (found) {
        DATA = JSON.parse(JSON.stringify(found.data));
        DATA._scenarios = scenarios;
        saveData();
        updateAllAfterStateChange();
        (await uiAlert("✅ Scénario chargé !"));
    }
}

async function clearScenarios() {
    if (!(await uiConfirm("Voulez-vous réinitialiser tous les scénarios comparatifs ?"))) return;
    localStorage.removeItem('DHG_Scenarios');
    if (DATA) { delete DATA._scenarios; saveData(); }
    localStorage.removeItem('DHG_Baseline_Scenario_ID');
    renderScenariosTable();
}

let scenariosChartInstance = null;

function drawScenariosChart() {
    const canvas = document.getElementById('scenariosChart');
    if (!canvas) return;
    
    const scenarios = getScenarios();
    if (scenarios.length === 0) {
        if (scenariosChartInstance) scenariosChartInstance.destroy();
        return;
    }
    
    const labels = scenarios.map(s => s.name);
    const dataMarges = scenarios.map(s => s.marge);
    const colors = scenarios.map(s => s.marge >= 0 ? '#1f7a45' : '#a1281c');
    
    if (scenariosChartInstance) {
        scenariosChartInstance.destroy();
    }
    
    scenariosChartInstance = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Marge / Solde de DHG (heures)',
                data: dataMarges,
                backgroundColor: colors,
                borderColor: colors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function generateAutoScenarios() {
    if (!DATA || !DATA.structure) return;
    const totalDhg = parseFloat(DATA.config?.total || 0);
    const totalDiv = DATA.structure.reduce((a, l) => a + (parseInt(l.div) || 0), 0);
    const needs = typeof calculateNeeds === 'function' ? calculateNeeds() : {};
    const currentConso = Object.values(needs).reduce((a, b) => a + (parseFloat(b) || 0), 0);

    // Calcul du besoin strict planchers
    let floorConso = 0;
    DATA.structure.forEach(l => {
        const div = parseInt(l.div) || 0;
        DATA.subjects.forEach(s => {
            const m = DATA.subjectMeta?.[s];
            if (!m || m.isEds || m.mode !== 'div') return;
            if (m.levels && !m.levels.includes(l.level)) return;
            floorConso += div * (typeof getFloorHours === 'function' ? getFloorHours(l.level, s) : 0);
        });
    });

    const hpTotal = (DATA.teachers || []).filter(t => !isHorsDHG(t)).reduce((a, t) => a + Math.max(0, (parseFloat(t.ors) || 0) - (parseFloat(t.csd) || 0) - (parseFloat(t.dech_ext) || 0)), 0);
    const hsaTotal = (DATA.teachers || []).filter(t => !isHorsDHG(t)).reduce((a, t) => a + (parseFloat(t.hsa) || 0), 0);
    const baseData = JSON.parse(JSON.stringify(DATA));

    const autoList = [
        {
            id: Date.now() + 1,
            name: "1. Strict Planchers (Économie)",
            note: "Horaires planchers officiels sans marge d'autonomie",
            totalDhg, div: totalDiv, conso: floorConso || currentConso * 0.9,
            marge: totalDhg - (floorConso || currentConso * 0.9),
            hp: hpTotal, hsa: 0,
            hsaRatio: 0,
            data: baseData
        },
        {
            id: Date.now() + 2,
            name: "2. Équilibre Actuel",
            note: "Configuration actuelle de votre établissement",
            totalDhg, div: totalDiv, conso: currentConso,
            marge: totalDhg - currentConso,
            hp: hpTotal, hsa: hsaTotal,
            hsaRatio: totalDhg > 0 ? (hsaTotal / totalDhg) * 100 : 0,
            data: baseData
        },
        {
            id: Date.now() + 3,
            name: "3. Sauvegarde Postes (+Autonomie)",
            note: "Mobilise la marge disponible en dédoublements / maintien de poste",
            totalDhg, div: totalDiv, conso: Math.max(currentConso, totalDhg),
            marge: totalDhg - Math.max(currentConso, totalDhg),
            hp: Math.max(hpTotal, totalDhg - hsaTotal), hsa: hsaTotal,
            hsaRatio: totalDhg > 0 ? (hsaTotal / totalDhg) * 100 : 0,
            data: baseData
        }
    ];

    const existing = typeof getScenarios === 'function' ? getScenarios() : [];
    const merged = [...existing, ...autoList];
    try { localStorage.setItem('DHG_Scenarios_V9', JSON.stringify(merged)); } catch (_) {}
    if (typeof setBaselineScenario === 'function') setBaselineScenario(autoList[1].id);
    renderScenariosTable();
}

function renderScenariosTable() {
    const tbody = document.getElementById('scenarios-comparison-body');
    if (!tbody) return;
    
    const scenarios = getScenarios();
    if (scenarios.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="color:var(--text-muted); font-style:italic;">Aucun scénario enregistré pour le moment.</td></tr>`;
        if (scenariosChartInstance) scenariosChartInstance.destroy();
        return;
    }
    
    const baselineId = getBaselineScenarioId();
    const baseline = scenarios.find(s => s.id == baselineId);
    
    tbody.innerHTML = scenarios.map(s => {
        const isBaseline = s.id == baselineId;
        let statusHTML = `<button class="btn btn-sm btn-outline" style="font-size:0.75rem; padding:2px 6px;" onclick="setBaselineScenario(${escHtml(s.id)})">📌 Réf.</button>`;
        if (isBaseline) {
            statusHTML = `<span style="background:var(--success); color:white; padding:2px 8px; border-radius:10px; font-size:0.75rem; font-weight:bold;">👑 Référence</span>`;
        }
        
        const score = calculateQualityScore(s);
        let scoreHTML = ``;
        if (score >= 80) {
            scoreHTML = `<span style="background:rgba(39, 174, 96, 0.1); color:var(--success); padding:4px 8px; border-radius:4px; font-weight:bold; font-size:0.85rem;">${escHtml(score)} / 100</span>`;
        } else if (score >= 50) {
            scoreHTML = `<span style="background:rgba(230, 126, 34, 0.1); color:var(--accent); padding:4px 8px; border-radius:4px; font-weight:bold; font-size:0.85rem;">${escHtml(score)} / 100</span>`;
        } else {
            scoreHTML = `<span style="background:rgba(192, 57, 43, 0.1); color:var(--danger); padding:4px 8px; border-radius:4px; font-weight:bold; font-size:0.85rem;">${escHtml(score)} / 100</span>`;
        }
        
        let deltaMargeText = "";
        if (baseline && !isBaseline) {
            const diff = s.marge - baseline.marge;
            deltaMargeText = ` <small style="color:${diff >= 0 ? 'var(--success)' : 'var(--danger)'}; font-weight:bold;">(${diff >= 0 ? '+' : ''}${diff.toFixed(1)}h)</small>`;
        }
        
        let margeColor = s.marge >= 0 ? 'var(--success)' : 'var(--danger)';
        
        // Calculer les postes non complets pour affichage mémo
        const incObj = countIncompletePosts(s);
        const incHTML = incObj.count > 0 ? `<div style="font-size:0.8rem; color:var(--danger); margin-top:2px; font-weight:bold;">⚠️ ${escHtml(incObj.count)} poste(s) incomplet(s) (-${incObj.totalHours.toFixed(1)}h)</div>` : "";
        
        return `<tr>
            <td style="text-align:left;">
                <strong>${escHtml(s.name)}</strong>
                ${s.notes ? `<div style="font-size:0.8rem; color:var(--text-muted); margin-top:2px;">📝 ${escHtml(s.notes)}</div>` : ""}
                ${incHTML}
            </td>
            <td>${statusHTML}</td>
            <td>${scoreHTML}</td>
            <td>${s.dhg.toFixed(1)} h</td>
            <td>${escHtml(s.divisions)} cls</td>
            <td>${s.conso.toFixed(1)} h</td>
            <td>${escHtml(s.hsaPercent)}</td>
            <td style="color:${escHtml(margeColor)}; font-weight:bold;">
                ${s.marge.toFixed(1)} h
                ${deltaMargeText}
            </td>
            <td>
                <div style="display:flex; gap:4px; justify-content:center; flex-wrap:wrap;">
                    <button class="btn btn-sm btn-success" onclick="loadScenario(${escHtml(s.id)})" title="Charger">🔄 Charger</button>
                    <button class="btn btn-sm btn-purple" onclick="duplicateScenario(${escHtml(s.id)})" title="Dupliquer">💾 Cloner</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteScenario(${escHtml(s.id)})" title="Supprimer">🗑️</button>
                </div>
            </td>
        </tr>`;
    }).join('');
    
    setTimeout(drawScenariosChart, 100);
}

// --- EXPORT PDF CA ---
function exportScenariosPDF() {
    const scenarios = getScenarios();
    if (scenarios.length === 0) return uiAlert("Aucun scénario à exporter.");
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', format: 'a4' });
    const pageWidth = doc.internal.pageSize.width;
    
    doc.setFillColor(44, 62, 80);
    doc.rect(0, 0, pageWidth, 25, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("NOTE DE SYNTHÈSE DES SCÉNARIOS - CONSEIL D'ADMINISTRATION", pageWidth/2, 16, { align: 'center' });
    
    const baselineId = getBaselineScenarioId();
    const rows = scenarios.map(s => {
        const isBaseline = s.id == baselineId;
        const score = calculateQualityScore(s);
        const incObj = countIncompletePosts(s);
        const incText = incObj.count > 0 ? `${incObj.count} poste(s) (${incObj.totalHours.toFixed(1)}h)` : "Aucun";
        return [
            s.name + (isBaseline ? " (Référence)" : ""),
            score + " / 100",
            incText,
            s.dhg.toFixed(1) + " h",
            s.divisions + " cls",
            s.conso.toFixed(1) + " h",
            s.hsaPercent,
            s.marge.toFixed(1) + " h",
            s.notes || "-"
        ];
    });
    
    doc.autoTable({
        startY: 35,
        head: [['Nom du Scénario', 'Indice Qualité', 'Postes Incomplets', 'DHG', 'Classes', 'Consommation', 'Part HSA', 'Solde / Marge', 'Commentaires']],
        body: rows,
        theme: 'striped',
        headStyles: { fillColor: [44, 62, 80] },
        styles: { fontSize: 8.5 }
    });
    
    doc.save(`Note_Synthese_Scenarios_CA.pdf`);
}

// --- VISUALISATION CÔTE À CÔTE ---
function openComparisonModal() {
    const scenarios = getScenarios();
    if (scenarios.length < 2) {
        return uiAlert("Veuillez enregistrer au moins 2 scénarios pour pouvoir les comparer.");
    }
    
    const selectA = document.getElementById('compare-select-a');
    const selectB = document.getElementById('compare-select-b');
    
    if (!selectA || !selectB) return;
    
    selectA.innerHTML = '';
    selectB.innerHTML = '';
    
    scenarios.forEach((s, idx) => {
        selectA.add(new Option(s.name, s.id));
        selectB.add(new Option(s.name, s.id));
    });
    
    selectB.selectedIndex = 1;
    
    document.getElementById('comparison-modal-overlay').style.display = 'flex';
    renderComparisonResult();
}

function closeComparisonModal() {
    document.getElementById('comparison-modal-overlay').style.display = 'none';
}

function renderComparisonResult() {
    const selectA = document.getElementById('compare-select-a');
    const selectB = document.getElementById('compare-select-b');
    const body = document.getElementById('comparison-result-body');
    
    if (!selectA || !selectB || !body) return;
    
    const scenarios = getScenarios();
    const sA = scenarios.find(s => s.id == selectA.value);
    const sB = scenarios.find(s => s.id == selectB.value);
    
    if (!sA || !sB) return;
    
    document.getElementById('compare-name-a').innerText = sA.name;
    document.getElementById('compare-name-b').innerText = sB.name;
    
    const scoreA = calculateQualityScore(sA);
    const scoreB = calculateQualityScore(sB);
    const incA = countIncompletePosts(sA);
    const incB = countIncompletePosts(sB);
    
    const metrics = [
        { label: "Indice de Qualité Pédagogique", valA: scoreA, valB: scoreB, unit: " / 100", dec: 0 },
        { label: "Postes non complets (sous-services)", valA: incA.count, valB: incB.count, unit: " poste(s)", dec: 0 },
        { label: "Volume de sous-service global", valA: incA.totalHours, valB: incB.totalHours, unit: " h", dec: 1 },
        { label: "Dotation globale (DHG)", valA: sA.dhg, valB: sB.dhg, unit: " h", dec: 1 },
        { label: "Divisions (Classes)", valA: sA.divisions, valB: sB.divisions, unit: " classes", dec: 0 },
        { label: "Consommation horaire", valA: sA.conso, valB: sB.conso, unit: " h", dec: 1 },
        { label: "Solde / Marge de sécurité", valA: sA.marge, valB: sB.marge, unit: " h", dec: 1 }
    ];
    
    body.innerHTML = metrics.map(m => {
        const diff = m.valB - m.valA;
        let diffHTML = "";
        if (diff > 0) {
            diffHTML = `<span style="color:var(--success); font-weight:bold;">+${diff.toFixed(m.dec)}${escHtml(m.unit)}</span>`;
        } else if (diff < 0) {
            diffHTML = `<span style="color:var(--danger); font-weight:bold;">${diff.toFixed(m.dec)}${escHtml(m.unit)}</span>`;
        } else {
            diffHTML = `<span style="color:var(--text-muted); font-weight:bold;">0</span>`;
        }
        
        return `<tr>
            <td style="text-align:left;"><strong>${escHtml(m.label)}</strong></td>
            <td>${m.valA.toFixed(m.dec)}${escHtml(m.unit)}</td>
            <td>${m.valB.toFixed(m.dec)}${escHtml(m.unit)}</td>
            <td>${diffHTML}</td>
        </tr>`;
    }).join('');
}
// --- GÉNÉRATEUR DE STRUCTURE INITIALE AUTO ---
async function autoInitializeStructure() {
    if (!(await uiConfirm("Voulez-vous écraser la structure actuelle et la générer automatiquement à partir de vos effectifs d'élèves ?"))) return;
    
    let updated = false;
    for (const lvl of DATA.structure) {
        const val = (await uiPrompt(`Saisissez l'effectif d'élèves total estimé pour le niveau : ${lvl.level}`, lvl.students || 0));
        if (val !== null) {
            const students = parseInt(val) || 0;
            const threshold = getThresholdLimit(lvl.level, DATA.type);
            const divisions = Math.ceil(students / threshold);
            
            lvl.students = students;
            lvl.div = divisions;
            updated = true;
        }
    }
    
    if (updated) {
        generateClasses(false);
        saveData();
        updateAllAfterStateChange();
        (await uiAlert("✅ Structure initiale générée automatiquement avec succès !"));
    }
}

// --- SUIVI DES PROFESSEURS PRINCIPAUX (PP & ISOE) ---
function renderPPSummaryTable() {
    const tbody = document.getElementById('pp-summary-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    const ppMap = {};
    
    // Initialise les classes
    DATA.structure.forEach(lvl => {
        const prefix = getLevelPrefix(lvl.level);
        for(let i=0; i<lvl.div; i++) {
            const cId = `${prefix}${String.fromCharCode(65+i)}`;
            ppMap[cId] = [];
        }
    });
    
    // Parcourt les assignments pour trouver les PP
    if (DATA.assignments) {
        Object.keys(DATA.assignments).forEach(key => {
            if (DATA.assignments[key].isPP) {
                const parts = key.split('_');
                const cId = parts[0];
                const tIdx = parseInt(parts[1]);
                const teacher = DATA.teachers[tIdx];
                if (teacher && ppMap[cId] !== undefined) {
                    ppMap[cId].push(teacher.name);
                }
            }
        });
    }
    
    const classes = Object.keys(ppMap).sort();
    if (classes.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="color:var(--text-muted); font-style:italic;">Aucune classe configurée dans la structure.</td></tr>`;
        return;
    }
    
    tbody.innerHTML = classes.map(cId => {
        const pps = ppMap[cId];
        const displayName = DATA.classNames[cId] || cId;
        
        let pp1 = pps[0] || '<span style="color:var(--danger); font-style:italic;">Non désigné</span>';
        let pp2 = pps[1] || '<span style="color:var(--text-muted); font-style:italic;">-</span>';
        
        let statusHTML = '';
        if (pps.length === 0) {
            statusHTML = `<span style="background:rgba(192, 57, 43, 0.1); color:var(--danger); padding:4px 8px; border-radius:4px; font-size:0.8rem; font-weight:bold;">⚠️ Pas de Professeur Principal</span>`;
        } else if (pps.length > 2) {
            statusHTML = `<span style="background:rgba(230, 126, 34, 0.1); color:var(--accent); padding:4px 8px; border-radius:4px; font-size:0.8rem; font-weight:bold;">⚠️ Plus de 2 PP</span>`;
        } else {
            statusHTML = `<span style="background:rgba(39, 174, 96, 0.1); color:var(--success); padding:4px 8px; border-radius:4px; font-size:0.8rem; font-weight:bold;">✅ Conforme</span>`;
        }
        
        return `<tr>
            <td style="text-align:left;"><strong>${escHtml(displayName)}</strong></td>
            <td>${pp1}</td>
            <td>${pp2}</td>
            <td>${statusHTML}</td>
        </tr>`;
    }).join('');
}

// --- GÉNÉRATEUR DE FICHE DE SERVICE INDIVIDUELLE PDF ---
function exportTeacherServicePDF(tIdx) {
    const p = DATA.teachers[tIdx];
    if (!p) return uiAlert("Enseignant introuvable.");
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    
    // Titre Document
    doc.setFillColor(44, 62, 80);
    doc.rect(0, 0, pageWidth, 25, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("FICHE DE SERVICE PRÉVISIONNELLE - RENTRÉE " + (DATA.config.year || new Date().getFullYear()), pageWidth/2, 16, { align: 'center' });
    
    // Infos Enseignant
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    
    let y = 35;
    doc.text(`Enseignant : ${p.name}`, 15, y);
    doc.text(`Discipline : ${p.subject}`, 120, y);
    y += 7;
    doc.text(`Statut : ${p.status || "Non précisé"}`, 15, y);
    
    const expected = p.ors + p.hsa - p.csd - p.decharge - p.dech_ext;
    const pond = getTeacherWeighting(tIdx);
    const assigned = getGlobalTeacherService(tIdx) + pond;
    
    y += 12;
    // Cadre Récapitulatif Heures
    doc.setFillColor(248, 249, 250);
    doc.rect(15, y, pageWidth - 30, 25, 'F');
    doc.setDrawColor(220, 224, 230);
    doc.rect(15, y, pageWidth - 30, 25, 'D');
    
    doc.setFont("helvetica", "bold");
    doc.text("RÉSUMÉ DU SERVICE :", 20, y + 6);
    doc.setFont("helvetica", "normal");
    doc.text(`ORS : ${p.ors.toFixed(1)}h  |  HSA : ${p.hsa.toFixed(1)}h  |  Décharge : ${p.decharge.toFixed(1)}h  |  Pondération : ${pond.toFixed(1)}h`, 20, y + 14);
    doc.text(`Total Attendu : ${expected.toFixed(1)}h  |  Total Assigné (Pond. incluse) : ${assigned.toFixed(1)}h`, 20, y + 21);
    
    y += 35;
    
    // Tableau des heures assignées
    const relevantAssignments = [];
    Object.keys(DATA.assignments).forEach(key => {
        if (key.endsWith('_' + tIdx)) {
            const entityId = key.substring(0, key.lastIndexOf('_'));
            const assign = DATA.assignments[key];
            const displayName = DATA.classNames[entityId] || entityId;
            relevantAssignments.push([
                displayName,
                p.subject,
                assign.mode === 'CLASS' ? 'Classe Entière' : 'Groupe',
                (parseFloat(assign.quota) || 0).toFixed(1) + ' h'
            ]);
        }
    });
    
    Object.entries(getGuestServices(tIdx)).forEach(([sub, g]) => {
        if (g.total <= 0) return;
        const classes = Object.keys(g.cells).map(c => DATA.classNames[c] || c).join(', ');
        relevantAssignments.push([classes || 'Forfait', sub, classes ? 'Classe Entière' : 'Forfait', g.total.toFixed(1) + ' h']);
    });

    if (pond > 0) {
        relevantAssignments.push([
            "Cycle Terminal",
            "Pondération réglementaire 1.1",
            "-",
            pond.toFixed(1) + " h"
        ]);
    }
    
    doc.setFont("helvetica", "bold");
    doc.text("DÉTAIL DES ENSEIGNEMENTS AFFECTÉS :", 15, y);
    y += 5;
    
    doc.autoTable({
        startY: y,
        head: [['Classe / Division', 'Discipline', 'Modalité', 'Volume Hebdo']],
        body: relevantAssignments,
        theme: 'striped',
        headStyles: { fillColor: [44, 62, 80] },
        styles: { fontSize: 9 }
    });
    
    // Signatures
    let finalY = doc.previousAutoTable.finalY + 30;
    if (finalY > doc.internal.pageSize.height - 40) {
        doc.addPage();
        finalY = 30;
    }
    
    doc.setFont("helvetica", "italic");
    doc.text("Pour accord,", 15, finalY);
    doc.text("Pour l'établissement,", 120, finalY);
    
    finalY += 15;
    doc.setFont("helvetica", "normal");
    doc.text("Signature de l'enseignant", 15, finalY);
    doc.text("Signature du Chef d'Établissement", 120, finalY);
    
    doc.save(`Fiche_Service_${p.name.replace(/\s+/g, '_')}.pdf`);
}

// ------------------------------------------------------------------------------------------------
// DIAGNOSTIC DE COUVERTURE (Tableau de bord)
// ------------------------------------------------------------------------------------------------
document.addEventListener('change', (e) => {
    const target = e.target;
    if (target && target.closest && target.closest('#repartition-content') && target.tagName === 'INPUT') {
        setTimeout(() => {
            if (typeof renderRHDisc === 'function') renderRHDisc();
            if (typeof calculateRecap === 'function') calculateRecap();
        }, 50);
    }
});

function renderDiagnosticTable() {
    const tBody = document.getElementById('diagnostic-coverage-body');
    if (!tBody || !DATA) return;

    const needs = (typeof calculateNeeds === 'function') ? calculateNeeds() : {};
    const apports = (typeof calculateDynamicApports === 'function') ? calculateDynamicApports() : {};

    let html = '';
    DATA.subjects.forEach(s => {
        const dechInt = (DATA.teachers || []).filter(t => t.subject === s)
            .reduce((a, t) => a + (parseFloat(t.decharge) || 0), 0);
        const besoin = (needs[s] || 0) + dechInt;
        const ressource = apports[s] ? apports[s].total : 0;
        if (besoin <= 0 && ressource <= 0) return;

        const ecart = ressource - besoin;
        let badge, color;
        if (Math.abs(ecart) < 0.3) { badge = '✔️ Équilibré'; color = 'var(--success)'; }
        else if (ecart < 0) { badge = '⚠️ Sous-doté'; color = 'var(--danger)'; }
        else { badge = 'ℹ️ Sur-doté'; color = 'var(--secondary)'; }

        const csdIn = (typeof getCsdReceived === 'function') ? getCsdReceived(s) : 0;
        const csdInfo = csdIn > 0 ? ` <small style="color:var(--text-muted);">(dont ${escHtml(csdIn)}h CSD reçu)</small>` : '';

        html += `<tr>
            <td style="text-align:left; font-weight:600;">${escHtml(s)}</td>
            <td>${besoin.toFixed(1)} h</td>
            <td>${ressource.toFixed(1)} h${csdInfo}</td>
            <td style="font-weight:bold; color:${ecart < 0 ? 'var(--danger)' : 'var(--success)'};">${escHtml((ecart >= 0 ? '+' : '') + ecart.toFixed(1))} h</td>
            <td style="font-weight:600; color:${escHtml(color)};">${badge}</td>
        </tr>`;
    });

    tBody.innerHTML = html || `<tr><td colspan="5" style="color:var(--text-muted); font-style:italic;">Aucune donnée : renseignez la structure et les professeurs.</td></tr>`;
}

// ------------------------------------------------------------------------------------------------
// ESTIMATION D'OCCUPATION DES SALLES SPÉCIALISÉES (Tableau de bord)
// ------------------------------------------------------------------------------------------------
function calculateRoomsOccupancy() {
    const tBody = document.getElementById('rooms-occupancy-body');
    if (!tBody || !DATA) return;

    const ROOM_MAP = {
        'SVT': 'Sciences', 'Phys-Chi': 'Sciences', 'SVT (TC)': 'Sciences', 'Phys-Chi (TC)': 'Sciences',
        'Techno': 'Technologie', 'EPS': 'EPS (Gymnase / Plateaux)',
        'Arts Plast.': 'Arts Plastiques', 'Education Musicale': 'Musique'
    };
    const TARGET_HOURS_PER_ROOM = 30;

    const needs = (typeof calculateNeeds === 'function') ? calculateNeeds() : {};
    const byRoom = {};
    DATA.subjects.forEach(s => {
        const room = ROOM_MAP[s];
        if (room) byRoom[room] = (byRoom[room] || 0) + (needs[s] || 0);
    });

    let html = '';
    Object.keys(byRoom).forEach(room => {
        const hours = byRoom[room];
        if (hours <= 0) return;
        const roomsNeeded = Math.ceil(hours / TARGET_HOURS_PER_ROOM);
        const occRate = roomsNeeded > 0 ? Math.round(hours / (roomsNeeded * TARGET_HOURS_PER_ROOM) * 100) : 0;
        let diag = '✔️ Confortable', color = 'var(--success)';
        if (occRate > 90) { diag = '🔴 Saturé'; color = 'var(--danger)'; }
        else if (occRate > 75) { diag = '🟠 Tendu'; color = 'var(--accent)'; }

        html += `<tr>
            <td style="text-align:left; font-weight:600;">${escHtml(room)}</td>
            <td>${hours.toFixed(1)} h / semaine</td>
            <td>${escHtml(roomsNeeded)} salle(s) <small style="color:var(--text-muted);">(${escHtml(occRate)}% d'occupation)</small></td>
            <td style="font-weight:600; color:${escHtml(color)};">${escHtml(diag)}</td>
        </tr>`;
    });

    tBody.innerHTML = html || `<tr><td colspan="4" style="color:var(--text-muted); font-style:italic;">Aucune matière à salle spécialisée détectée dans la grille.</td></tr>`;
}

// ------------------------------------------------------------------------------------------------
// PONDÉRATION D'UN ENSEIGNANT
// Heures majorées issues des coefficients de la grille (ex: cycle terminal ×1,1) :
// pour chaque affectation, quota × (coef − 1) dans la discipline du professeur.
// ------------------------------------------------------------------------------------------------
function getTeacherWeighting(tIdx) {
    const t = DATA.teachers[tIdx];
    if (!t || !DATA.assignments) return 0;
    let pond = 0;
    Object.keys(DATA.assignments).forEach(key => {
        if (!key.endsWith('_' + tIdx)) return;
        const quota = parseFloat(DATA.assignments[key].quota) || 0;
        if (quota <= 0) return;
        const classId = key.slice(0, key.length - String(tIdx).length - 1);
        const lvl = DATA.structure.find(l => classId.startsWith(getLevelPrefix(l.level)));
        if (!lvl) return;
        const cfg = DATA.levelConfig[lvl.level] ? DATA.levelConfig[lvl.level][t.subject] : null;
        const coef = cfg ? (parseFloat(cfg.coef) || 1.0) : 1.0;
        pond += quota * (coef - 1);
    });
    return pond;
}

// ------------------------------------------------------------------------------------------------
// ESTIMATION BUDGÉTAIRE (Tableau de bord)
// ------------------------------------------------------------------------------------------------
function calculateBudget() {
    const elHsa = document.getElementById('budget-hsa-cost');
    const elPacte = document.getElementById('budget-pacte-cost');
    const elTotal = document.getElementById('budget-total-cost');
    if (!elHsa || !DATA) return;

    let costHSA = 0, costPacte = 0;
    (DATA.teachers || []).forEach(p => {
        const hsa = parseFloat(p.hsa) || 0;
        const pacte = parseInt(p.pacte) || 0;
        const status = (p.status || "").toLowerCase();
        if (hsa > 0) costHSA += hsa * (status.includes('agrégé') || status.includes('agrege') ? 1800 : 1400);
        costPacte += pacte * 1250;
    });

    elHsa.innerText = costHSA.toLocaleString('fr-FR');
    if (elPacte) elPacte.innerText = costPacte.toLocaleString('fr-FR');
    if (elTotal) elTotal.innerText = (costHSA + costPacte).toLocaleString('fr-FR');
}

// ------------------------------------------------------------------------------------------------
// SIMULATEUR DE STRESS TEST BUDGÉTAIRE (Tableau de bord)
// ------------------------------------------------------------------------------------------------
function toggleStressTestMode(mode) {
    const gHours = document.getElementById('stress-test-hours-group');
    const gClass = document.getElementById('stress-test-class-group');
    if (gHours) gHours.style.display = mode === 'class' ? 'none' : 'flex';
    if (gClass) gClass.style.display = mode === 'class' ? 'flex' : 'none';
    runStressTest();
}

function runStressTest() {
    const elResult = document.getElementById('stress-test-result');
    const elReco = document.getElementById('stress-test-recommendations');
    if (!elResult || !DATA) return;

    // Peupler le sélecteur de niveau si nécessaire
    const lvlSelect = document.getElementById('stress-test-level');
    if (lvlSelect && lvlSelect.options.length !== DATA.structure.length) {
        const prev = lvlSelect.value;
        lvlSelect.innerHTML = DATA.structure.map(l => `<option value="${escHtml(l.level)}">${escHtml(l.level)}</option>`).join('');
        if (prev) lvlSelect.value = prev;
    }

    // Solde actuel : dotation (structure + moyens supp.) − consommation
    const suppTotal = DATA.additionalMeans ? (parseFloat(DATA.additionalMeans.total) || 0) : 0;
    const dotation = DATA.structure.reduce((a, l) => a + (l.div || 0) * (l.target || 0), 0) + suppTotal;
    const conso = parseFloat(document.getElementById('dash-conso')?.innerText) || 0;
    const baseSolde = dotation - conso;

    const mode = document.getElementById('stress-test-mode')?.value || 'hours';
    let delta = 0;
    if (mode === 'class') {
        const lvlName = lvlSelect ? lvlSelect.value : null;
        const lvl = DATA.structure.find(l => l.level === lvlName) || DATA.structure[0];
        const action = document.getElementById('stress-test-action')?.value || 'remove';
        delta = (action === 'add' ? 1 : -1) * (lvl ? (parseFloat(lvl.target) || 0) : 0);
    } else {
        delta = parseFloat(document.getElementById('stress-test-input')?.value) || 0;
    }

    const newSolde = baseSolde + delta;
    elResult.innerText = newSolde.toFixed(1) + " h";
    elResult.style.color = newSolde >= 0 ? 'var(--success)' : 'var(--danger)';

    if (elReco) {
        let reco;
        if (newSolde >= 0) {
            reco = `✅ <strong>Marge positive de ${newSolde.toFixed(1)} h</strong> : la dotation couvre les besoins. Marge de manœuvre pour renforcer les groupes, réduire le taux de HSA ou abonder les dispositifs (AP, Devoirs Faits).`;
        } else if (newSolde > -10) {
            reco = `⚠️ <strong>Déficit modéré (${newSolde.toFixed(1)} h)</strong> : envisager un ajustement des heures de marge/autonomie, une légère hausse des HSA ou la mutualisation de groupes à faible effectif.`;
        } else {
            reco = `🔴 <strong>Déficit important (${newSolde.toFixed(1)} h)</strong> : une révision de la structure est nécessaire (fusion de divisions, réduction des dédoublements, arbitrage sur les options). À présenter en CA avec scénarios comparés.`;
        }
        elReco.innerHTML = reco;
    }
}

// ================================================================================================
// MOTEUR DE PROPOSITION AUTOMATIQUE DE SCÉNARIOS
// Analyse la DHG courante, détecte les points d'amélioration, et génère des scénarios
// justifiés chiffre à l'appui. Règles : réallocations concrètes uniquement (pas d'enveloppe
// flottante), heures pleines (pas de nouvelle barrette d'1h30), marge maintenue entre 2 et 4h.
// ================================================================================================

const MARGE_MIN = 2, MARGE_MAX = 4, MARGE_CIBLE = 3;

// --- Diagnostic chiffré de la répartition courante ---
function analyseDhgPourSuggestions(d) {
    d = d || DATA;
    const diag = { fractionalSlots: [], margeParNiveau: {}, niveauxSansMarge: [],
                   tensions: [], margeStructure: 0, dotation: 0, besoins: 0 };

    // Marges par niveau + créneaux fractionnaires (barrettes d'1h30 du modèle "4 classes = 5 groupes")
    d.structure.forEach(lvl => {
        let margeNiveau = 0;
        Object.keys(d.levelConfig[lvl.level] || {}).forEach(s => {
            const meta = d.subjectMeta[s];
            if (!meta || meta.mode !== 'div' || !(meta.levels||[]).includes(lvl.level)) return;
            const cfg = d.levelConfig[lvl.level][s];
            const m = parseFloat(cfg.marge) || 0;
            if (m <= 0) return;
            const hours = m * lvl.div;
            margeNiveau += hours;
            if (Math.abs(hours - Math.round(hours)) > 0.01) {
                diag.fractionalSlots.push({ lvl: lvl.level, subject: s, marge: m, hours: hours, div: lvl.div });
            }
        });
        diag.margeParNiveau[lvl.level] = margeNiveau;
        if (margeNiveau < 0.01) diag.niveauxSansMarge.push(lvl.level);
        diag.edParNiveau = diag.edParNiveau || {};
        diag.edParNiveau[lvl.level] = lvl.div > 0 ? (lvl.students || 0) / lvl.div : 0;
    });

    // Tensions disciplinaires : besoin (structure + décharges int.) vs apport (profs, CSD compris)
    const needs = calculateNeeds();
    const apports = calculateDynamicApports();
    d.subjects.forEach(s => {
        const meta = d.subjectMeta[s];
        // Seules les disciplines en mode division, sans lien parent/enfant (les pôles
        // type EPS/UNSS ou Français/Latin s'équilibrent entre eux), sont analysées.
        if (!meta || meta.mode !== 'div' || meta.parent) return;
        if (d.subjects.some(o => d.subjectMeta[o] && d.subjectMeta[o].parent === s)) return;
        const dechInt = (d.teachers||[]).filter(t=>t.subject===s).reduce((a,t)=>a+(parseFloat(t.decharge)||0),0);
        const besoin = (needs[s]||0) + dechInt;
        const apport = apports[s] ? apports[s].total : 0;
        if (besoin > 0 || apport > 0) diag.tensions.push({ subject: s, besoin, apport, ecart: apport - besoin });
    });
    diag.tensions.sort((a,b) => a.ecart - b.ecart);

    // Marge de structure : dotation (cibles par division + moyens supp.) − besoins totaux
    diag.dotation = d.structure.reduce((a,l)=>a+(l.div||0)*(l.target||0),0)
                  + (d.additionalMeans ? (parseFloat(d.additionalMeans.total)||0) : 0);
    diag.besoins = Object.values(needs).reduce((a,b)=>a+b,0);
    diag.margeStructure = diag.dotation - diag.besoins;

    return diag;
}

// Ajoute des heures PLEINES à un niveau, réparties sur des disciplines cibles.
// wholePerDiv : +1h/division si le budget le permet, sinon barrettes d'1h pleine de niveau (marge += 1/div).
function _allouerHeuresPleines(d, lvlName, pool, targets, journal) {
    const lvl = d.structure.find(l => l.level === lvlName);
    if (!lvl || lvl.div <= 0) return pool;
    for (const s of targets) {
        if (pool < 1) break;
        const cfg = d.levelConfig[lvlName] && d.levelConfig[lvlName][s];
        const meta = d.subjectMeta[s];
        if (!cfg || !meta || meta.mode !== 'div' || !(meta.levels||[]).includes(lvlName)) continue;
        if (pool >= lvl.div) {           // +1h pleine par division
            cfg.marge = (parseFloat(cfg.marge)||0) + 1;
            pool -= lvl.div;
            journal.push(`+1h/division de ${s} en ${lvlName} (+${lvl.div}h)`);
        } else {                          // barrettes d'1h pleine à l'échelle du niveau
            const n = Math.floor(pool);
            if (n >= 1) {
                cfg.marge = (parseFloat(cfg.marge)||0) + n / lvl.div;
                pool -= n;
                journal.push(`+${n}h de ${s} en barrette de niveau ${lvlName}`);
            }
        }
    }
    return pool;
}

// --- Générateurs de scénarios (chacun : condition d'application + mutation + justification) ---
const SCENARIO_GENERATORS = [
    {
        id: 'edt',
        applicable: diag => diag.fractionalSlots.length > 0,
        build: (diag) => {
            const parNiveau = {};
            diag.fractionalSlots.forEach(f => { (parNiveau[f.lvl] = parNiveau[f.lvl] || []).push(f); });
            const journal = [];
            const mutate = (d) => {
                let resteGlobal = 0;
                const targets = [...new Set(diag.tensions.filter(t => t.ecart < 0).map(t => t.subject)
                    .concat(["Français", "Maths", "LV1 Anglais"]))];
                Object.keys(parNiveau).forEach(lvlName => {
                    let pool = 0;
                    parNiveau[lvlName].forEach(f => {
                        d.levelConfig[lvlName][f.subject].marge = 0;
                        pool += f.hours;
                    });
                    // Priorité aux disciplines les plus en tension présentes sur ce niveau, puis Français/Maths
                    resteGlobal += _allouerHeuresPleines(d, lvlName, pool, targets, journal);
                });
                // Les restes de chaque niveau sont mutualisés puis replacés en heures pleines
                if (resteGlobal >= 1) {
                    for (const lvl of d.structure) {
                        if (resteGlobal < 1) break;
                        resteGlobal = _allouerHeuresPleines(d, lvl.level, resteGlobal, targets, journal);
                    }
                }
                if (resteGlobal > 0.01) journal.push(`${resteGlobal.toFixed(1)}h rendues à la marge de structure`);
            };
            const detail = Object.keys(parNiveau).map(l =>
                `${l} : ` + parNiveau[l].map(f => `${f.subject} ${f.hours.toFixed(1)}h`).join(', ')).join(' ; ');
            return {
                name: "🤖 EDT allégé — suppression des barrettes fractionnaires",
                notes: `Diagnostic : créneaux non entiers détectés (modèle « 4 classes = 5 groupes ») → ${detail}. ` +
                       `Ces barrettes d'1h30 contraignent l'EDT de toutes les autres disciplines. ` +
                       `Proposition : réallocation en HEURES PLEINES → ${'${JOURNAL}'}. Coût global nul.`,
                mutate, journal
            };
        }
    },
    {
        id: 'reequilibrage',
        applicable: diag => diag.niveauxSansMarge.length > 0 &&
            Object.values(diag.margeParNiveau).some(v => v >= 3 + MARGE_MIN),
        build: (diag) => {
            const receveur = diag.niveauxSansMarge[0];
            const donneur = Object.keys(diag.margeParNiveau)
                .filter(l => l !== receveur)
                .sort((a,b) => diag.margeParNiveau[b] - diag.margeParNiveau[a])[0];
            const dispo = diag.margeParNiveau[donneur];
            const transfert = Math.min(3, Math.floor(dispo - MARGE_MIN));
            const journal = [];
            const mutate = (d) => {
                const lvlD = d.structure.find(l => l.level === donneur);
                // Retirer 'transfert' heures sur la plus grosse marge du niveau donneur
                let aRetirer = transfert;
                const cfgs = Object.entries(d.levelConfig[donneur])
                    .filter(([s,c]) => (parseFloat(c.marge)||0) > 0 &&
                            d.subjectMeta[s] && d.subjectMeta[s].mode === 'div')
                    .sort((a,b) => (b[1].marge||0) - (a[1].marge||0));
                for (const [s, cfg] of cfgs) {
                    if (aRetirer <= 0) break;
                    const prendre = Math.min(aRetirer, Math.floor(cfg.marge * lvlD.div));
                    if (prendre >= 1) {
                        cfg.marge = +(cfg.marge - prendre / lvlD.div).toFixed(4);
                        aRetirer -= prendre;
                        journal.push(`−${prendre}h d'AP ${s} en ${donneur}`);
                    }
                }
                const injecte = transfert - aRetirer;
                const reste = _allouerHeuresPleines(d, receveur, injecte, ["Français", "Maths"], journal);
                if (reste > 0.01) journal.push(`${reste.toFixed(1)}h non placées`);
            };
            return {
                name: `🤖 Rééquilibrage — marge pour le niveau ${receveur}`,
                notes: `Diagnostic : le niveau ${receveur} ne dispose d'AUCUNE heure de marge, tandis que ` +
                       `${donneur} en concentre ${dispo.toFixed(1)}h. ` +
                       `Proposition : transfert de ${transfert}h en heures pleines → ${'${JOURNAL}'}. Coût global nul.`,
                mutate, journal
            };
        }
    },
    {
        id: 'reliquat',
        applicable: diag => diag.margeStructure > MARGE_MAX || diag.margeStructure < MARGE_MIN,
        build: (diag) => {
            const exces = diag.margeStructure > MARGE_MAX;
            const volume = Math.round(Math.abs(diag.margeStructure - MARGE_CIBLE));
            const journal = [];
            const mutate = (d) => {
                if (exces) {
                    // Répartir l'excédent vers les disciplines les plus en tension, par niveau le plus chargé
                    const cible = diag.tensions.filter(t => t.ecart < 0).map(t => t.subject)
                        .concat(["Français", "Maths"]);
                    let pool = volume;
                    for (const lvl of d.structure) {
                        if (pool < 1) break;
                        pool = _allouerHeuresPleines(d, lvl.level, pool, [...new Set(cible)], journal);
                    }
                } else {
                    // Dégager des heures : réduire les plus grosses marges (jamais sous zéro)
                    let aRetirer = volume;
                    for (const lvl of d.structure) {
                        if (aRetirer <= 0) break;
                        const cfgs = Object.entries(d.levelConfig[lvl.level])
                            .filter(([s,c]) => (parseFloat(c.marge)||0) * lvl.div >= 1)
                            .sort((a,b) => (b[1].marge||0) - (a[1].marge||0));
                        for (const [s, cfg] of cfgs) {
                            if (aRetirer <= 0) break;
                            const prendre = Math.min(aRetirer, Math.floor(cfg.marge * lvl.div));
                            cfg.marge = +(cfg.marge - prendre / lvl.div).toFixed(4);
                            aRetirer -= prendre;
                            journal.push(`−${prendre}h d'AP ${s} en ${lvl.level}`);
                        }
                    }
                }
            };
            return {
                name: exces ? "🤖 Réinvestir le reliquat excédentaire" : "🤖 Reconstituer la marge de sécurité",
                notes: `Diagnostic : la marge de structure est de ${diag.margeStructure.toFixed(1)}h, hors de la ` +
                       `bande de pilotage ${MARGE_MIN}–${MARGE_MAX}h. ` +
                       (exces ? `Des heures dues aux élèves restent non réparties. ` : `La répartition est trop tendue. `) +
                       `Proposition : ${exces ? 'réinvestissement' : 'récupération'} de ${volume}h → ${'${JOURNAL}'}.`,
                mutate, journal
            };
        }
    },
    {
        id: 'tensions',
        applicable: diag => diag.tensions.length > 0 && diag.tensions[0].ecart <= -2 &&
                            diag.tensions[diag.tensions.length-1].ecart >= 2,
        build: (diag) => {
            const deficit = diag.tensions[0];
            const surplus = diag.tensions[diag.tensions.length-1];
            const volume = Math.min(3, Math.floor(Math.min(-deficit.ecart, surplus.ecart)));
            const journal = [];
            const mutate = (d) => {
                let aDeplacer = volume;
                for (const lvl of d.structure) {
                    if (aDeplacer <= 0) break;
                    const cSur = d.levelConfig[lvl.level][surplus.subject];
                    const cDef = d.levelConfig[lvl.level][deficit.subject];
                    if (!cSur || !cDef) continue;
                    const prendre = Math.min(aDeplacer, Math.floor((parseFloat(cSur.marge)||0) * lvl.div));
                    if (prendre >= 1) {
                        cSur.marge = +((cSur.marge||0) - prendre / lvl.div).toFixed(4);
                        cDef.marge = +((cDef.marge||0) + prendre / lvl.div).toFixed(4);
                        aDeplacer -= prendre;
                        journal.push(`${prendre}h de ${surplus.subject} vers ${deficit.subject} en ${lvl.level}`);
                    }
                }
            };
            return {
                name: `🤖 Résorber la tension en ${deficit.subject}`,
                notes: `Diagnostic : ${deficit.subject} est sous-couvert de ${Math.abs(deficit.ecart).toFixed(1)}h ` +
                       `(besoin ${deficit.besoin.toFixed(1)}h / apport ${deficit.apport.toFixed(1)}h) alors que ` +
                       `${surplus.subject} est excédentaire de ${surplus.ecart.toFixed(1)}h. ` +
                       `Proposition : déplacement de ${volume}h de marge → ${'${JOURNAL}'}. ` +
                       `À croiser avec les compétences réelles des enseignants (complément de service interne possible).`,
                mutate, journal
            };
        }
    }
];

SCENARIO_GENERATORS.push({
    id: 'lv1-anglais',
    applicable: diag => {
        // Niveaux où la LV1 anglais est active mais sans aucun groupe (marge < 1h),
        // avec un effectif par division chargé (≥ 26) et un donneur de marge disponible.
        return DATA.structure.some(lvl => {
            const s = DATA.subjects.find(x => /anglais/i.test(x));
            if (!s) return false;
            const meta = DATA.subjectMeta[s];
            const cfg = DATA.levelConfig[lvl.level] && DATA.levelConfig[lvl.level][s];
            if (!cfg || !meta || meta.mode !== 'div' || !(meta.levels||[]).includes(lvl.level)) return false;
            return (parseFloat(cfg.marge)||0) * lvl.div < 1
                && (diag.edParNiveau[lvl.level]||0) >= 26
                && (diag.margeParNiveau[lvl.level]||0) >= 3 + MARGE_MIN;
        });
    },
    build: (diag) => {
        const sujet = DATA.subjects.find(x => /anglais/i.test(x));
        const cibles = DATA.structure.filter(lvl => {
            const cfg = DATA.levelConfig[lvl.level] && DATA.levelConfig[lvl.level][sujet];
            return cfg && (parseFloat(cfg.marge)||0) * lvl.div < 1
                && (diag.edParNiveau[lvl.level]||0) >= 26
                && (diag.margeParNiveau[lvl.level]||0) >= 3 + MARGE_MIN;
        });
        const journal = [];
        const mutate = (d) => {
            cibles.forEach(lvlRef => {
                const lvl = d.structure.find(l => l.level === lvlRef.level);
                // Financement : la plus grosse marge du niveau (hors anglais), en heures pleines
                let budget = Math.min(3, Math.floor(diag.margeParNiveau[lvl.level] - MARGE_MIN));
                const cfgs = Object.entries(d.levelConfig[lvl.level])
                    .filter(([sub,c]) => sub !== sujet && (parseFloat(c.marge)||0) * lvl.div >= 1 &&
                            d.subjectMeta[sub] && d.subjectMeta[sub].mode === 'div')
                    .sort((a,b) => (b[1].marge||0) - (a[1].marge||0));
                let pris = 0;
                for (const [sub, cfg] of cfgs) {
                    if (pris >= budget) break;
                    const prendre = Math.min(budget - pris, Math.floor(cfg.marge * lvl.div));
                    if (prendre >= 1) {
                        cfg.marge = +(cfg.marge - prendre / lvl.div).toFixed(4);
                        pris += prendre;
                        journal.push(`−${prendre}h d'AP ${sub} en ${lvl.level}`);
                    }
                }
                if (pris >= 1) _allouerHeuresPleines(d, lvl.level, pris, [sujet], journal);
            });
        };
        const detail = cibles.map(l =>
            `${l.level} (E/D ${(diag.edParNiveau[l.level]||0).toFixed(1)}, aucun groupe d'anglais)`).join(', ');
        return {
            name: "🤖 Groupes de besoins en LV1 anglais",
            notes: `Diagnostic : ${detail} — des divisions chargées suivent l'anglais en classe entière, ` +
                   `alors que l'hétérogénéité en langue vivante est forte dès l'entrée au collège. ` +
                   `Proposition : création de groupes de besoins en heures pleines → ${'${JOURNAL}'}. ` +
                   `Coût global nul, aucune barrette d'1h30.`,
            mutate, journal
        };
    }
});

// --- Point d'entrée : bouton "Proposer (auto)" du comparateur ---
function proposeScenariosAuto() {
    if (!DATA) return;
    const diag = analyseDhgPourSuggestions();
    const existants = getScenarios();
    const dataRef = JSON.parse(JSON.stringify(DATA));
    delete dataRef._scenarios;

    let crees = 0, resume = [];
    SCENARIO_GENERATORS.forEach(gen => {
        if (!gen.applicable(diag)) return;
        const prop = gen.build(diag);
        if (existants.some(s => s.name === prop.name)) return; // pas de doublon

        // Application sur une copie, mesure par les fonctions de l'app elle-même
        const snapshot = JSON.parse(JSON.stringify(dataRef));
        const sauvegarde = DATA;
        DATA = snapshot;
        try {
            prop.mutate(DATA);
            calculateRecap();
        } finally {
            var conso = parseFloat(document.getElementById('dash-conso')?.innerText) || 0;
            var marge = parseFloat(document.getElementById('dash-solde')?.innerText) || 0;
            DATA = sauvegarde;
        }
        calculateRecap(); // restaure l'affichage sur les données réelles

        const scenario = {
            id: Date.now() + crees,
            name: prop.name,
            notes: prop.notes.replace('${JOURNAL}', prop.journal.join(' ; ') || 'aucun mouvement possible'),
            dhg: DATA.config.total,
            divisions: DATA.structure.reduce((a,l)=>a+(l.div||0),0),
            conso: conso,
            hsaPercent: document.getElementById('global-hsa-percent-display')?.innerText || "0%",
            marge: marge,
            date: new Date().toLocaleDateString('fr-FR'),
            data: snapshot
        };
        delete scenario.data._scenarios;
        scenario.score = calculateQualityScore(scenario);
        existants.push(scenario);
        crees++;
        resume.push("• " + prop.name.replace('🤖 ', '') + "\n  " + (prop.journal.join(' ; ') || '—'));
    });

    if (crees > 0) {
        syncScenarios(existants);
        renderScenariosTable();
        uiAlert(`🤖 ${crees} scénario(s) proposé(s) d'après l'analyse de votre répartition :\n\n${resume.join('\n\n')}\n\nLes justifications détaillées sont dans les notes de chaque scénario.`);
    } else {
        const pts = [];
        if (diag.fractionalSlots.length === 0) pts.push("aucune barrette fractionnaire");
        if (diag.niveauxSansMarge.length === 0) pts.push("tous les niveaux ont de la marge");
        if (diag.margeStructure >= MARGE_MIN && diag.margeStructure <= MARGE_MAX) pts.push(`marge de structure saine (${diag.margeStructure.toFixed(1)}h)`);
        uiAlert("🤖 Aucune nouvelle proposition : " + (pts.join(', ') || "les scénarios proposés existent déjà") + ".");
    }
}
