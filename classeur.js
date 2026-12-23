/* Classeur Excel interconnecté (collège) : TRMD ← Besoins et Enseignants ← grilles par discipline.
 * Une valeur n'est écrite qu'à un seul endroit ; tout le reste est en formules.
 * Les onglets « TRMD » et « Besoins » reprennent la présentation de la fiche de préparation de rentrée. */
(function () {
  "use strict";
  const PLANCHER = 26; // heures réglementaires par division de collège

  // Ordre, abréviation (Besoins) et libellé (TRMD) des disciplines
  const DISCIPLINES = [
    ["ULIS", "ULIS", "ULIS"], ["Français", "FR", "L0201 & L0202 LETTRES"], ["LV2 Allemand", "ALL", "L0421 ALLEMAND"],
    ["LV1 Anglais", "ANG", "L0422 ANGLAIS"], ["LV2 Italien", "ITAL", "L0429 ITALIEN"], ["LV2 Espagnol", "ESP", "L0426 ESPAGNOL"],
    ["Hist-Géo", "H-G", "L1000 HISTOIRE-GEOGRAPHIE"], ["Maths", "Maths", "L1300 MATHEMATIQUES"], ["Techno", "TECH", "L1400 TECHNOLOGIE"],
    ["Phys-Chi", "Phys", "L1500 PHYSIQUE CHIMIE"], ["SVT", "SVT", "L1600 SVT"], ["Education Musicale", "EM", "L1700 EDUCATION MUSICALE"],
    ["Arts Plast.", "AP", "L1800 ARTS PLASTIQUES"], ["EPS", "EPS", "L1900 EPS"], ["LCA Latin", "LAT", "LATIN"]
  ];
  const ORDRE_BESOINS = ["Maths", "Phys-Chi", "SVT", "Hist-Géo", "Français", "LCA Latin", "Education Musicale", "Arts Plast.", "Techno", "LV1 Anglais", "LV2 Allemand", "LV2 Espagnol", "LV2 Italien", "EPS"];
  const infos = s => DISCIPLINES.find(d => d[0] === s) || [s, s, s.toUpperCase()];
  const rang = (liste, s) => { const i = liste.indexOf(s); return i < 0 ? 999 : i; };

  // ---------- Styles ----------
  const trait = { style: "thin", color: { rgb: "9AA0B5" } };
  const bord = { top: trait, bottom: trait, left: trait, right: trait };
  const st = (fond, texte, o = {}) => ({
    font: { name: "Arial", sz: o.sz || 10, bold: !!o.gras, italic: !!o.ital, color: { rgb: texte || "000000" } },
    ...(fond ? { fill: { fgColor: { rgb: fond } } } : {}),
    ...(o.nu ? {} : { border: bord }),
    alignment: { horizontal: o.h || "center", vertical: "center", wrapText: !o.ligne },
    ...(o.fmt ? { numFmt: o.fmt } : {})
  });
  const H = '0.00;-0.00;"-"', ECART = '0.00;[Red]-0.00;"-"', MANQUE = '[Red]0.00;-0.00;"-"';
  const VIDE = -987654321; // la bibliothèque n'écrit pas les cellules vides : repère retiré dans finaliser()
  const S = {
    titre: st(null, "161541", { gras: 1, sz: 14, h: "left", nu: 1, ligne: 1 }), note: st(null, "555B66", { sz: 9, ital: 1, h: "left", nu: 1, ligne: 1 }),
    saisie: st("FFFFFF", "0000FF"), saisieG: st("FFFFFF", "0000FF", { h: "left" }), calc: st("FFFFFF"), calcH: st("FFFFFF", null, { fmt: H }),
    nom: st("FFFFFF", null, { gras: 1, h: "left" }), texte: st("FFFFFF", null, { h: "left" }),
    rose: st("C2187A", "FFFFFF", { gras: 1 }), roseH: st("C2187A", "FFFFFF", { gras: 1, fmt: H }), violet: st("6B52C8", "FFFFFF", { gras: 1 }), violetG: st("6B52C8", "FFFFFF", { gras: 1, h: "left" }),
    bleu: st("2F5FD0", "FFFFFF"), bleuH: st("2F5FD0", "FFFFFF", { fmt: H }), ciel: st("1F78AD", "FFFFFF", { gras: 1, sz: 9 }), cielN: st("CFE8F6"),
    ital: st("FFFFFF", null, { ital: 1, sz: 9 }), mag: st("9C1FA0", "FFFFFF", { gras: 1, fmt: H }), rouge: st("B8354F", "FFFFFF", { fmt: H }),
    lib: st(null, null, { gras: 1, h: "right", nu: 1 }), cle: st("E6E1F9", null, { gras: 1, sz: 12, fmt: H }), cleSaisie: st("E6E1F9", "0000FF", { gras: 1, sz: 12, fmt: H }), jaune: st("FFF7A8", null, { gras: 1, fmt: H }),
    ecart: st("FFFFFF", null, { gras: 1, fmt: ECART }), manque: st("FFFFFF", null, { gras: 1, fmt: MANQUE }), vide: st("EDEFF6"), aide: st(null, "9AA0B5", { sz: 8, nu: 1, fmt: "0;;" }),
    entete: st("2C3E50", "FFFFFF", { gras: 1 }), besoin: st("EAFAF1", "196F3D", { ital: 1 }), reste: st("FFFFFF", null, { gras: 1, fmt: MANQUE }), resteT: st("FDEDEC", "C0392B", { gras: 1 })
  };

  // ---------- Écriture des feuilles ----------
  const A1 = (l, c) => XLSX.utils.encode_cell({ r: l - 1, c: c - 1 });
  const lien = (feuille, ref) => `'${feuille.replace(/'/g, "''")}'!${ref}`;
  const nb = v => parseFloat(v) || 0;

  class Feuille {
    constructor(nom) { this.nom = nom; this.c = {}; this.fusions = []; this.lmax = 1; this.cmax = 1; this.largeurs = []; this.hauteurs = {}; }
    // v : nombre, texte, "=formule" ou null (cellule vide mais mise en forme)
    set(l, c, v, s) {
      const cel = { s };
      if (typeof v === "string" && v[0] === "=") { cel.f = v.slice(1); cel.t = "n"; }
      else if (typeof v === "number") { cel.t = "n"; cel.v = v; }
      else if (v === null || v === undefined || v === "") cel.t = "z";
      else { cel.t = "s"; cel.v = String(v); }
      this.c[A1(l, c)] = cel;
      this.lmax = Math.max(this.lmax, l); this.cmax = Math.max(this.cmax, c);
      return this.ref(l, c);
    }
    ref(l, c) { return lien(this.nom, A1(l, c)); }
    fusion(l1, c1, l2, c2, v, s) {
      for (let l = l1; l <= l2; l++) for (let c = c1; c <= c2; c++) this.set(l, c, l === l1 && c === c1 ? v : null, s);
      this.fusions.push({ s: { r: l1 - 1, c: c1 - 1 }, e: { r: l2 - 1, c: c2 - 1 } });
    }
    ws() {
      const cellules = {};
      Object.keys(this.c).forEach(k => { cellules[k] = this.c[k].t === "z" ? { t: "n", v: VIDE, s: this.c[k].s } : this.c[k]; });
      const ws = { ...cellules, "!ref": `A1:${A1(this.lmax, this.cmax)}`, "!merges": this.fusions, "!cols": this.largeurs.map(w => ({ wch: w })), "!margins": { left: .4, right: .4, top: .5, bottom: .5, header: .3, footer: .3 } };
      ws["!rows"] = Array.from({ length: this.lmax }, (_, i) => this.hauteurs[i + 1] ? { hpt: this.hauteurs[i + 1] } : {});
      return ws;
    }
  }

  // Calcule les formules pour que les valeurs s'affichent même sans recalcul (aperçu, mode protégé)
  function calculer(feuilles) {
    const ERR = { erreur: true }, par = {}, encours = new Set();
    feuilles.forEach(f => { par[f.nom] = f.c; });
    const plat = a => a.flat(Infinity).filter(x => typeof x === "number");
    const test = (x, crit) => {
      const m = typeof crit === "string" && crit.match(/^(>=|<=|<>|>|<)(.*)$/);
      if (!m) return x === crit;
      const n = parseFloat(m[2]);
      if (typeof x !== "number") return false;
      return m[1] === ">" ? x > n : m[1] === "<" ? x < n : m[1] === ">=" ? x >= n : m[1] === "<=" ? x <= n : x !== n;
    };
    const tous = (p, i) => { for (let k = 0; k < p.length; k += 2) if (!test(p[k][i], p[k + 1])) return false; return true; };
    const F = {
      SUM: (...a) => plat(a).reduce((x, y) => x + y, 0), MAX: (...a) => Math.max(0, ...plat(a)),
      IF: (t, a, b) => (t ? a : b), IFERROR: (a, b) => (a === ERR || Number.isNaN(a) || a === Infinity ? b : a),
      COUNTIF: (r, c) => r.filter(x => test(x, c)).length, COUNTIFS: (...p) => p[0].filter((_, i) => tous(p, i)).length,
      SUMIFS: (r, ...p) => r.reduce((t, x, i) => t + (typeof x === "number" && tous(p, i) ? x : 0), 0),
      MATCH: (v, r) => { const i = r.indexOf(v); return i < 0 ? ERR : i + 1; }, INDEX: (r, i) => (i === ERR ? ERR : r[i - 1])
    };
    // Petit analyseur de formules : la page interdit l'évaluation de code (Content-Security-Policy)
    const evaluer = (texte, feuille) => {
      const jetons = texte.match(/"[^"]*"|(?:'(?:[^']|'')+'!)?\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?|[A-Z]+(?=\()|\d+(?:\.\d+)?|<>|<=|>=|[-+*\/=<>(),]/g) || [];
      let i = 0;
      const num = x => (x === undefined || x === "" ? 0 : x);
      const lireRef = j => {
        const m = j.match(/^(?:'((?:[^']|'')+)'!)?(.*)$/), f = m[1] ? m[1].replace(/''/g, "'") : feuille, p = m[2].replace(/\$/g, "");
        if (!p.includes(":")) { const x = val(f, p); return x === undefined ? 0 : x; }
        const d = XLSX.utils.decode_range(p), out = [];
        for (let r = d.s.r; r <= d.e.r; r++) for (let c = d.s.c; c <= d.e.c; c++) out.push(val(f, XLSX.utils.encode_cell({ r, c })));
        return out;
      };
      const atome = () => {
        const j = jetons[i++];
        if (j === undefined) throw new Error("Formule incomplète : " + texte);
        if (j === "-") return -num(atome());
        if (j === "+") return atome();
        if (j === "(") { const v = comparer(); i++; return v; }
        if (j[0] === '"') return j.slice(1, -1);
        if (/^\d/.test(j)) return parseFloat(j);
        if (jetons[i] === "(") {
          const args = []; i++;
          while (jetons[i] !== ")") { args.push(comparer()); if (jetons[i] === ",") i++; else if (jetons[i] === undefined) throw new Error("Formule incomplète : " + texte); }
          i++;
          if (!F[j]) throw new Error("Fonction inconnue : " + j);
          return F[j](...args);
        }
        return lireRef(j);
      };
      const calc = (a, op, b) => (a === ERR || b === ERR ? ERR : op === "*" ? num(a) * num(b) : op === "/" ? num(a) / num(b) : op === "+" ? num(a) + num(b) : num(a) - num(b));
      const produit = () => { let a = atome(); while (jetons[i] === "*" || jetons[i] === "/") { const op = jetons[i++]; a = calc(a, op, atome()); } return a; };
      const somme = () => { let a = produit(); while (jetons[i] === "+" || jetons[i] === "-") { const op = jetons[i++]; a = calc(a, op, produit()); } return a; };
      const comparer = () => {
        const a = somme(), op = jetons[i];
        if (!["=", "<>", "<", ">", "<=", ">="].includes(op)) return a;
        i++; const b = somme();
        return op === "=" ? a === b : op === "<>" ? a !== b : op === "<" ? a < b : op === ">" ? a > b : op === "<=" ? a <= b : a >= b;
      };
      const v = comparer();
      if (i < jetons.length) throw new Error("Formule non reconnue : " + texte);
      return v;
    };
    const val = (feuille, ref) => {
      const cel = par[feuille]?.[ref];
      if (!cel || cel.t === "z") return undefined;
      if (cel.f === undefined || cel.v !== undefined) return cel.v;
      const cle = feuille + "!" + ref;
      if (encours.has(cle)) throw new Error("Référence circulaire : " + cle);
      encours.add(cle);
      const v = evaluer(cel.f, feuille);
      encours.delete(cle);
      if (typeof v === "number" && Number.isFinite(v)) { cel.v = Math.round(v * 1e6) / 1e6; cel.t = "n"; }
      else { cel.v = typeof v === "string" ? v : ""; cel.t = "s"; cel.f = cel.f; }
      return cel.v;
    };
    feuilles.forEach(f => Object.keys(f.c).forEach(ref => val(f.nom, ref)));
  }

  // ---------- Construction ----------
  function construire() {
    const meta = s => DATA.subjectMeta[s] || {};
    const pere = s => (meta(s).parent && DATA.subjects.includes(meta(s).parent) ? meta(s).parent : s);
    const niveaux = DATA.structure.filter(l => nb(l.div) > 0);
    const classes = l => Array.from({ length: l.div }, (_, i) => getLevelPrefix(l.level) + String.fromCharCode(65 + i));
    const estLabo = s => meta(s).code === "LAB" && !!meta(s).parent;
    const estUlis = s => /ulis/i.test(s);
    const poles = DATA.subjects.filter(s => pere(s) === s);
    const profs = DATA.teachers.map((t, idx) => ({ ...t, idx })).filter(t => !isHorsDHG(t)).sort((a, b) => a.name.localeCompare(b.name, "fr"));

    // Feuilles par discipline : noms uniques, 31 caractères au plus
    const noms = new Set(["TRMD", "BESOINS", "ENSEIGNANTS", "CSD ET HSA"]);
    const nomFeuille = s => { const base = s.replace(/[\\/?*[\]:']/g, " ").slice(0, 28); let n = base, i = 2; while (noms.has(n.toUpperCase())) n = `${base} ${i++}`; noms.add(n.toUpperCase()); return n; };

    const TR = new Feuille("TRMD"), BE = new Feuille("Besoins"), EN = new Feuille("Enseignants"), RE = new Feuille("CSD et HSA");
    const ligneProf = {}; profs.forEach((p, i) => { ligneProf[p.idx] = 5 + i; });
    const enDeb = 5, enFin = 4 + Math.max(1, profs.length);
    const plageEN = c => lien("Enseignants", `$${c}$${enDeb}:$${c}$${enFin}`);

    // Colonnes de « Besoins » : matières par classe ou par niveau
    const colonnes = DATA.subjects.filter(s => meta(s).mode !== "etab" && !meta(s).isEds
      && niveaux.some(l => meta(s).mode === "level" ? nb(meta(s).volLevel?.[l.level]) > 0 : classes(l).some(c => getHoursForClassSubject(c, l.level, s) > 0)))
      .sort((a, b) => rang(ORDRE_BESOINS, a) - rang(ORDRE_BESOINS, b));
    const forfaits = DATA.subjects.filter(s => meta(s).mode === "etab" && !estUlis(s) && nb(meta(s).etab) > 0);
    // Un forfait sans colonne de rattachement (discipline sans horaire par classe) reçoit la sienne
    forfaits.forEach(s => { if (!colonnes.includes(pere(s))) colonnes.push(pere(s)); });
    const colB = {}; colonnes.forEach((s, i) => { colB[s] = 4 + i; });
    const colTot = 4 + colonnes.length;
    const L = i => 3 + 5 * i; // première ligne du niveau i

    // ----- Grilles par discipline -----
    const besoinRef = {};   // [matière][niveau] = { deb, fin } plage de la ligne Besoin
    const forfaitRef = {};  // [matière] = cellule du besoin forfaitaire
    const totaux = {};      // [idx prof] = cellules « Total matière »
    const grilles = [];
    poles.slice().sort((a, b) => rang(DISCIPLINES.map(d => d[0]), a) - rang(DISCIPLINES.map(d => d[0]), b)).forEach(pole => {
      const matieres = [pole, ...DATA.subjects.filter(s => s !== pole && pere(s) === pole)]
        .filter(s => colonnes.includes(s) && meta(s).mode !== "etab" || nb(meta(s).etab) > 0 && meta(s).mode === "etab" || getRepartitionTeachers(s).some(t => getSubjectServiceTotal(t.idx, s, []) > 0 || nb(t.ors) > 0));
      if (!matieres.length) return;
      const f = new Feuille(nomFeuille(pole)); grilles.push(f);
      f.set(1, 1, infos(pole)[2], S.titre);
      f.set(2, 1, "En bleu : heures attribuées, modifiables. Les totaux, l'onglet Enseignants et le TRMD suivent.", S.note);
      let l = 4, largeur = 1;
      matieres.forEach(s => {
        const m = meta(s), labo = estLabo(s);
        const cols = [];
        if (m.mode === "etab") cols.push({ id: "ETAB", titre: "Global" });
        else if (m.mode === "level") niveaux.forEach((n, i) => cols.push({ id: n.level, titre: n.level, i }));
        else niveaux.forEach((n, i) => { if (colB[s] && classes(n).some(c => getHoursForClassSubject(c, n.level, s) > 0 || DATA.teachers.some((_, k) => getServiceHours(k, s, c) > 0))) classes(n).forEach(c => cols.push({ id: c, titre: DATA.classNames?.[c] || c, i, niveau: n })); });
        const liste = labo ? DATA.teachers.map((t, idx) => ({ ...t, idx })).filter(t => t.subject === m.parent) : getRepartitionTeachers(s);
        const presents = liste.filter(t => ligneProf[t.idx]);
        if (!cols.length) return;
        const n = cols.length, cT = n + 2;
        largeur = Math.max(largeur, cT + 3);
        f.set(l, 1, labo ? `${s} (décharge)` : s, S.titre); l++;
        ["Enseignant", ...cols.map(c => c.titre), "Total matière", "Service total", "À faire en classe", "Solde"].forEach((t, i) => f.set(l, i + 1, t, S.entete)); l++;
        const lB = l;
        f.set(l, 1, "BESOIN", S.besoin);
        cols.forEach((c, i) => {
          let v = null;
          if (m.mode === "etab") v = nb(m.etab);
          else {
            const h = m.mode === "level" ? nb(m.volLevel?.[c.id]) : getHoursForClassSubject(c.id, c.niveau.level, s);
            if (h > 0) {
              // Horaire du niveau (onglet Besoins) + écart propre à la classe
              const std = horaire(s, niveaux[c.i]), ecart = Math.round((h - std.p - std.m) * 100) / 100;
              v = `=${BE.ref(L(c.i), colB[s])}+${BE.ref(L(c.i) + 1, colB[s])}${ecart ? (ecart > 0 ? "+" : "") + ecart : ""}`;
            }
          }
          const ref = f.set(l, i + 2, v, m.mode === "etab" ? { ...S.besoin, font: { ...S.besoin.font, color: { rgb: "0000FF" } } } : S.besoin);
          if (m.mode === "etab") forfaitRef[s] = ref;
          else { const b = (besoinRef[s] = besoinRef[s] || {}); if (!b[c.i]) b[c.i] = { deb: A1(l, i + 2) }; b[c.i].fin = A1(l, i + 2); b[c.i].f = f.nom; }
        });
        f.set(l, cT, `=SUM(${A1(l, 2)}:${A1(l, n + 1)})`, S.besoin);
        for (let k = 1; k <= 3; k++) f.set(l, cT + k, null, S.besoin);
        l++;
        const deb = l;
        presents.forEach(t => {
          const e = ligneProf[t.idx];
          f.set(l, 1, t.name + (t.subject !== s && !labo ? ` (${t.subject})` : ""), S.nom);
          let somme = 0;
          cols.forEach((c, i) => {
            if (labo) return f.set(l, i + 2, `=${EN.ref(e, 9)}`, S.calc);
            const h = getServiceHours(t.idx, s, c.id); somme += h;
            f.set(l, i + 2, h > 0 ? h : null, S.saisie);
          });
          const reste = labo ? 0 : Math.round((getSubjectServiceTotal(t.idx, s, cols) - somme) * 100) / 100; // heures non détaillées par classe
          const ref = f.set(l, cT, `=SUM(${A1(l, 2)}:${A1(l, n + 1)})${reste > 0 ? "+" + reste : ""}`, { ...S.calc, font: { ...S.calc.font, bold: true } });
          if (!labo) (totaux[t.idx] = totaux[t.idx] || []).push(ref);
          f.set(l, cT + 1, `=${EN.ref(e, 11)}`, S.calc); f.set(l, cT + 2, `=${EN.ref(e, 10)}`, S.calc);
          f.set(l, cT + 3, `=${A1(l, cT + 1)}-${A1(l, cT + 2)}`, S.ecart);
          l++;
        });
        f.set(l, 1, "RESTE À COUVRIR", S.resteT);
        for (let c = 2; c <= cT; c++) f.set(l, c, presents.length ? `=${A1(lB, c)}-SUM(${A1(deb, c)}:${A1(l - 1, c)})` : `=${A1(lB, c)}`, S.reste);
        l += 3;
      });
      f.largeurs = [30, ...Array(Math.max(0, largeur - 5)).fill(8), 11, 11, 11, 11]; f.lignesFigees = 0;
    });

    // Horaire de référence d'une matière à un niveau : p = plancher, m = marge
    function horaire(s, n) {
      if (meta(s).mode === "level") return { p: 0, m: nb(meta(s).volLevel?.[n.level]) };
      const cfg = DATA.levelConfig?.[n.level]?.[s] || {};
      if (nb(cfg.base) + nb(cfg.marge) > 0) return { p: nb(cfg.base), m: nb(cfg.marge) };
      const c = classes(n).find(x => getHoursForClassSubject(x, n.level, s) > 0); // matière ouverte dans certaines classes seulement
      const o = c && DATA.classOverrides?.[c]?.[s];
      return o ? { p: nb(o.base), m: nb(o.marge) } : { p: 0, m: 0 };
    }

    // ----- Besoins -----
    BE.set(1, 1, "DHG", S.rose); BE.fusion(1, 2, 1, 3, nb(DATA.config.total), { ...S.cleSaisie });
    BE.fusion(2, 1, 2, 2, "Dont autonomie", S.rose);
    BE.set(2, 3, "=" + niveaux.map((n, i) => `${Math.round((nb(n.target) - PLANCHER) * 100) / 100}*${A1(L(i) + 3, 3)}`).join("+"), S.rose);
    BE.fusion(1, 4, 1, colTot, "En bleu : valeurs modifiables. Elles alimentent les grilles par discipline puis le TRMD.", { ...S.note, alignment: { horizontal: "center", vertical: "center" } });
    colonnes.forEach(s => BE.set(2, colB[s], infos(s)[1], S.violet)); BE.set(2, colTot, "Totaux", S.violet);
    niveaux.forEach((n, i) => {
      const l = L(i);
      BE.fusion(l, 1, l + 4, 1, n.level.replace(/ème$/, "èmes"), S.violet);
      BE.fusion(l, 2, l, 3, "HORAIRES PLANCHER", S.bleu); BE.fusion(l + 1, 2, l + 1, 3, "CONSO MARGE AUTO", S.bleu);
      BE.set(l + 2, 2, "EFFECTIFS", S.bleu); BE.set(l + 2, 3, nb(n.students), S.saisie);
      BE.set(l + 3, 2, "DIVISIONS", S.bleu); BE.set(l + 3, 3, nb(n.div), S.calc);
      BE.fusion(l + 4, 2, l + 4, 3, "NB HEURES", S.rose);
      colonnes.forEach(s => {
        const c = colB[s], b = besoinRef[s]?.[i], std = b ? horaire(s, n) : null;
        const actif = std && std.p + std.m > 0;
        BE.set(l, c, actif && std.p ? std.p : null, actif ? S.saisie : S.vide);
        BE.set(l + 1, c, actif && std.m ? std.m : null, actif ? S.saisie : S.vide);
        BE.set(l + 2, c, actif ? `=SUM(${A1(l, c)}:${A1(l + 1, c)})` : null, actif ? S.ital : S.vide);
        BE.set(l + 3, c, actif ? `=COUNTIF(${lien(b.f, `${b.deb}:${b.fin}`)},">0")` : null, actif ? S.cielN : S.vide);
        BE.set(l + 4, c, actif ? `=SUM(${lien(b.f, `${b.deb}:${b.fin}`)})` : 0, S.roseH);
      });
      BE.fusion(l, colTot, l + 3, colTot, `=${PLANCHER}*${A1(l + 3, 3)}`, { ...S.calcH, font: { ...S.calcH.font, italic: true, bold: true } });
      BE.set(l + 4, colTot, `=SUM(${A1(l + 4, 4)}:${A1(l + 4, colTot - 1)})`, S.roseH);
    });
    const lS = L(niveaux.length) + 1; // lignes de synthèse
    const besoinsApp = calculateNeeds();
    const synth = [["Heures enseignement", 0], ["Conso. autonomie", 1], ["Autre conso. (forfaits)", 2], ["Dotations statutaires", 3], ["Consommation / discipline", 4]];
    synth.forEach(([t, k]) => BE.fusion(lS + k, 1, lS + k, 3, t, S.rose));
    const statutaire = s => estLabo(s) || /unss/i.test(s);
    colonnes.forEach(s => {
      const c = colB[s], act = niveaux.map((_, i) => i);
      BE.set(lS, c, "=" + act.map(i => `${A1(L(i), c)}*${A1(L(i) + 3, c)}`).join("+"), S.roseH);
      BE.set(lS + 1, c, "=" + act.map(i => A1(L(i) + 4, c)).join("+") + `-${A1(lS, c)}`, S.roseH);
      // Barrettes : groupes supplémentaires calculés par l'application, hors lignes par classe
      const parClasse = meta(s).mode === "div" ? niveaux.reduce((a, n) => a + (meta(s).levels?.includes(n.level) !== false ? classes(n).reduce((x, k) => x + getHoursForClassSubject(k, n.level, s), 0) : 0), 0) : besoinsApp[s];
      const barrettes = (DATA.barrettes || []).some(b => b.subject === s) ? Math.round(((besoinsApp[s] || 0) - parClasse) * 100) / 100 : 0;
      const lie = statut => forfaits.filter(x => pere(x) === s && statutaire(x) === statut && forfaitRef[x]).map(x => forfaitRef[x]);
      const autre = [...lie(false), ...(barrettes ? [String(barrettes)] : [])], stat = lie(true);
      BE.set(lS + 2, c, autre.length ? "=" + autre.join("+") : null, S.roseH);
      BE.set(lS + 3, c, stat.length ? "=" + stat.join("+") : null, S.roseH);
      BE.set(lS + 4, c, `=SUM(${A1(lS, c)}:${A1(lS + 3, c)})`, S.roseH);
    });
    for (let k = 0; k < 5; k++) BE.set(lS + k, colTot, `=SUM(${A1(lS + k, 4)}:${A1(lS + k, colTot - 1)})`, S.roseH);
    BE.fusion(lS + 6, 1, lS + 6, colTot - 1, `Autonomie réellement consommée : heures au-delà de ${PLANCHER} h par division, hors ULIS et dotations statutaires`, { ...S.texte, font: { ...S.texte.font, bold: true } });
    BE.set(lS + 6, colTot, `=${A1(lS + 4, colTot)}-${A1(lS + 3, colTot)}-(${niveaux.map((_, i) => A1(L(i), colTot)).join("+")})`, S.jaune);
    BE.largeurs = [11, 13, 8, ...colonnes.map(() => 7.5), 9]; BE.figer = "D3";

    // ----- Enseignants -----
    EN.set(1, 1, "Services des enseignants", S.titre);
    EN.set(2, 1, "En bleu : valeurs modifiables. HSA = heures attribuées au-delà du service à faire en classe (ORS - CSD - décharges).", S.note);
    ["Enseignant", "Discipline", "Support", "Ligne du TRMD", "ORS", "CSD externe", "Destination du CSD", "Décharge rectorale", "Décharge sur DGH", "À faire en classe", "Heures attribuées", "HSA", "Sous-service", "n° CSD", "n° HSA"].forEach((t, i) => EN.set(4, i + 1, t, S.entete));
    const support = t => (/bmp/i.test(t.status || "") ? "BMP" : /agr/i.test(t.status || "") ? "Agrégé" : "Certifié / PE");
    const libPole = s => infos(DATA.subjects.includes(s) ? pere(s) : s)[2];
    profs.forEach(t => {
      const l = ligneProf[t.idx], csdExt = t.csd_sub ? 0 : nb(t.csd);
      EN.set(l, 1, t.name, S.nom); EN.set(l, 2, t.subject, S.texte); EN.set(l, 3, support(t), S.texte); EN.set(l, 4, libPole(t.subject), S.texte);
      EN.set(l, 5, nb(t.ors), S.saisie); EN.set(l, 6, csdExt || null, S.saisie);
      EN.set(l, 7, t.csd_sub && nb(t.csd) ? `Interne : ${nb(t.csd)} h, ${t.csd_sub}` : csdExt ? "Autre établissement" : null, S.saisieG);
      EN.set(l, 8, nb(t.dech_ext) || null, S.saisie); EN.set(l, 9, nb(t.decharge) || null, S.saisie);
      EN.set(l, 10, `=E${l}-SUM(F${l},H${l},I${l})`, S.calcH);
      EN.set(l, 11, totaux[t.idx] ? "=" + totaux[t.idx].join("+") : 0, S.calcH);
      EN.set(l, 12, `=MAX(0,K${l}-J${l})`, S.calcH); EN.set(l, 13, `=MAX(0,J${l}-K${l})`, S.manque);
      EN.set(l, 14, `=IF(F${l}>0,COUNTIF(F$${enDeb}:F${l},">0"),0)`, S.aide); EN.set(l, 15, `=IF(L${l}>0,COUNTIF(L$${enDeb}:L${l},">0"),0)`, S.aide);
    });
    if (!profs.length) for (let c = 1; c <= 15; c++) EN.set(enDeb, c, null, S.calc);
    const lT = enFin + 1;
    for (let c = 1; c <= 13; c++) EN.set(lT, c, c === 1 ? "TOTAUX" : [5, 6, 8, 9, 10, 11, 12, 13].includes(c) ? `=SUM(${A1(enDeb, c)}:${A1(enFin, c)})` : null, c === 1 ? S.violetG : S.mag);
    EN.largeurs = [28, 19, 13, 29, 8, 9, 25, 11, 11, 10, 11, 8, 10, 6, 6]; EN.figer = "B5";

    // ----- CSD et HSA -----
    RE.set(1, 1, "Qui part en CSD, qui fait des HSA", S.titre);
    RE.set(2, 1, "Listes automatiques : elles se mettent à jour quand un service change.", S.note);
    const liste = (c0, titre, cN, cH, entetes, dernier) => {
      const m = plageEN(cN);
      RE.fusion(4, c0, 4, c0 + 4, titre, S.rose);
      ["N°", "Enseignant", "Discipline", ...entetes].forEach((t, i) => RE.set(5, c0 + i, t, S.entete));
      profs.forEach((_, i) => {
        const l = 6 + i, n = A1(l, c0), pos = `MATCH(${n},${m},0)`;
        const tire = col => `=IF(${n}="","",INDEX(${plageEN(col)},${pos}))`;
        RE.set(l, c0, `=IF(${i + 1}>MAX(${m}),"",${i + 1})`, S.calc);
        RE.set(l, c0 + 1, tire("A"), S.nom); RE.set(l, c0 + 2, tire("B"), S.texte); RE.set(l, c0 + 3, tire(cH), S.calcH);
        RE.set(l, c0 + 4, dernier(tire, l), S.texte);
      });
      const l = 6 + profs.length;
      RE.set(l, c0, null, S.mag); RE.set(l, c0 + 1, "TOTAL", S.mag); RE.set(l, c0 + 2, null, S.mag); RE.set(l, c0 + 3, `=${EN.ref(lT, cH === "F" ? 6 : 12)}`, S.mag); RE.set(l, c0 + 4, null, S.mag);
    };
    liste(1, "PARTENT EN CSD", "N", "F", ["CSD (h)", "Destination"], tire => tire("G"));
    liste(7, "HEURES SUPPLÉMENTAIRES (HSA)", "O", "L", ["HSA (h)", "Vigilance"], (_, l) => `=IF(${A1(l, 7)}="","",IF(${A1(l, 10)}>2,"Plus de 2 HSA",""))`);
    RE.largeurs = [5, 28, 19, 10, 22, 3, 5, 28, 19, 10, 18]; RE.figer = "A6";

    // ----- TRMD -----
    const lib = []; // lignes du TRMD : disciplines ayant un besoin ou un enseignant
    const ajouter = (libelle, pole) => { if (!lib.some(x => x.libelle === libelle)) lib.push({ libelle, pole }); };
    const aUnBesoin = p => colonnes.some(s => pere(s) === p) || (estUlis(p) && forfaitRef[p]);
    poles.filter(p => aUnBesoin(p) || profs.some(t => libPole(t.subject) === infos(p)[2])).forEach(p => ajouter(infos(p)[2], p));
    profs.forEach(t => ajouter(libPole(t.subject), null));
    const ordre = DISCIPLINES.map(d => d[2]); lib.sort((a, b) => rang(ordre, a.libelle) - rang(ordre, b.libelle));
    const t0 = 12, tF = t0 + lib.length - 1, tT = tF + 1;
    const lUlis = lib.findIndex(x => x.pole && estUlis(x.pole));
    const somNiv = (d, k = 0) => niveaux.slice(k).map((_, i) => BE.ref(L(i + k) + d, 3)).join("+");
    const T = (l, c, t, v, s) => { TR.set(l, c, t, S.lib); TR.set(l, c + 1, v, s); };
    T(1, 1, "DHG", `=${BE.ref(1, 2)}`, S.cle); T(1, 3, "DHG hors ULIS", "=B1-B2", S.cle); T(1, 5, "Dont auto.", `=${BE.ref(2, 3)}`, S.cle);
    TR.fusion(1, 13, 1, 15, "Année scolaire :", S.lib); TR.fusion(1, 16, 1, 18, `${DATA.config.year}-${nb(DATA.config.year) + 1}`, S.cle);
    T(2, 1, "Dont ULIS", lUlis < 0 ? 0 : `=C${t0 + lUlis}`, S.cle); T(2, 3, "Solde DHG", `=B1-S${tT}-T${tT}`, { ...S.cle, numFmt: ECART });
    T(4, 1, "HP", nb(DATA.config.hp), S.cleSaisie); T(4, 3, "HP utilisées", `=P${tT}`, S.cle); T(4, 5, "Solde HP", "=B4-D4", { ...S.cle, numFmt: ECART });
    T(6, 1, "H.S.A.", nb(DATA.config.hsa), S.cleSaisie); T(6, 3, "HSA utilisées", `=Q${tT}`, S.cle); T(6, 5, "Solde HSA", "=B6-D6", { ...S.cle, numFmt: ECART }); T(6, 7, "HSE possibles", "=MAX(0,D2)*36", S.cle);
    T(7, 1, "% HSA", "=IF(B1>0,B6/B1,0)", { ...S.jaune, numFmt: "0.0%" }); T(7, 3, "% HSA utilisé", "=IF(B1>0,D6/B1,0)", { ...S.jaune, numFmt: "0.0%" });
    T(4, 15, "IMP", null, S.cleSaisie); T(5, 15, "Solde IMP", `=P4-R${tT}`, S.cle);
    T(8, 1, "Prév. élèves", "=" + somNiv(2), { ...S.jaune, numFmt: "0" }); T(8, 3, "Nbre div.", "=" + somNiv(3), { ...S.jaune, numFmt: "0" }); T(8, 5, "Moy. él./div", "=IF(D8>0,B8/D8,0)", S.jaune);
    if (niveaux.length > 1) {
      T(8, 7, `Moy. él./div ${niveaux[0].level}`, `=IF(${BE.ref(L(0) + 3, 3)}>0,${BE.ref(L(0) + 2, 3)}/${BE.ref(L(0) + 3, 3)},0)`, S.jaune);
      T(8, 9, "Autres niveaux", `=(${somNiv(2, 1)})/(${somNiv(3, 1)})`, S.jaune);
    }
    TR.fusion(10, 1, 11, 2, "DISCIPLINE", S.ciel);
    [[3, "Besoins en enseignement"], [4, "Nb ens. certif. / PE"], [5, "Nb ens. agrégés"], [6, "Heures apportées en HP"], [7, "Excédent / déficit"], [15, "Moyens prov."], [16, "Apport final prévu en HP"], [17, "HSA prévues"], [18, "IMP"], [19, "Total"], [20, "Reste à couvrir"]].forEach(([c, t]) => TR.fusion(10, c, 11, c, t, S.ciel));
    TR.fusion(10, 8, 10, 11, "Excédent résorbé", S.ciel); TR.fusion(10, 12, 10, 14, "Déficit résorbé", S.ciel);
    ["Suppres.", "TP", "Décharge", "CSD", "Créations", "BMP", "CSR"].forEach((t, i) => TR.set(11, 8 + i, t, S.ciel));
    const P = { D: plageEN("D"), C: plageEN("C"), E: plageEN("E") };
    lib.forEach((x, i) => {
      const l = t0 + i;
      TR.fusion(l, 1, l, 2, x.libelle, S.violetG);
      const liens = x.pole ? (estUlis(x.pole) ? [forfaitRef[x.pole]].filter(Boolean) : colonnes.filter(s => pere(s) === x.pole).map(s => BE.ref(lS + 4, colB[s]))) : [];
      TR.set(l, 3, liens.length ? "=" + liens.join("+") : 0, S.mag);
      TR.set(l, 4, `=COUNTIFS(${P.D},$A${l},${P.C},"Certifié / PE",${P.E},">0")`, S.calc); TR.set(l, 5, `=COUNTIFS(${P.D},$A${l},${P.C},"Agrégé",${P.E},">0")`, S.calc);
      TR.set(l, 6, `=SUMIFS(${P.E},${P.D},$A${l},${P.C},"Certifié / PE")+SUMIFS(${P.E},${P.D},$A${l},${P.C},"Agrégé")`, S.calcH);
      TR.set(l, 7, `=F${l}-C${l}`, S.ecart);
      TR.set(l, 8, null, S.saisie); TR.set(l, 9, null, S.saisie);
      TR.set(l, 10, `=SUMIFS(${plageEN("H")},${P.D},$A${l})`, S.calcH); TR.set(l, 11, `=SUMIFS(${plageEN("F")},${P.D},$A${l})`, S.calcH);
      TR.set(l, 12, null, S.saisie); TR.set(l, 13, `=SUMIFS(${P.E},${P.D},$A${l},${P.C},"BMP")`, S.calcH); TR.set(l, 14, null, S.saisie); TR.set(l, 15, null, S.saisie);
      TR.set(l, 16, `=F${l}-H${l}-I${l}-J${l}-K${l}+L${l}+M${l}+N${l}+O${l}`, S.rouge);
      TR.set(l, 17, `=SUMIFS(${plageEN("L")},${P.D},$A${l})`, S.bleuH); TR.set(l, 18, null, S.saisie);
      TR.set(l, 19, `=SUM(P${l}:R${l})`, S.mag); TR.set(l, 20, `=C${l}-P${l}-Q${l}`, S.manque);
      TR.hauteurs[l] = 20;
    });
    TR.fusion(tT, 1, tT, 2, "TOTAUX", S.violetG);
    for (let c = 3; c <= 20; c++) TR.set(tT, c, `=SUM(${A1(t0, c)}:${A1(tF, c)})`, c === 4 || c === 5 ? { ...S.mag, numFmt: "0" } : S.mag);
    TR.hauteurs[tT] = 24; TR.hauteurs[10] = 28; TR.hauteurs[11] = 22; TR.hauteurs[8] = 28; TR.hauteurs[1] = 26; TR.hauteurs[2] = 24;
    ["En bleu : valeurs modifiables (suppressions, TP, créations, CSR, moyens provisoires, IMP). Le reste se calcule depuis les autres onglets.",
      "Solde DHG : dotation, moins le total prévu, moins les heures qui restent à couvrir.",
      "Reste à couvrir : positif s'il manque des heures ; négatif si la discipline a plus d'heures d'enseignants que de besoins."].forEach((t, i) => TR.set(tT + 2 + i, 1, t, S.note));
    TR.largeurs = [13, 18, 12, 11, 11, 11, 11, 10, 10, 10, 9, 10, 9, 8, 10, 11, 10, 8, 11, 11]; TR.figer = "C12";

    const feuilles = [TR, BE, EN, RE, ...grilles];
    calculer(feuilles);
    return feuilles;
  }

  // Mise en page (paysage, ajustée en largeur) et volets figés : absents de la bibliothèque, ajoutés au fichier
  function finaliser(wb, feuilles) {
    const zip = XLSX.CFB.read(new Uint8Array(XLSX.write(wb, { bookType: "xlsx", type: "array" })), { type: "array" });
    feuilles.forEach((f, i) => {
      const e = XLSX.CFB.find(zip, `/xl/worksheets/sheet${i + 1}.xml`);
      let x = new TextDecoder().decode(new Uint8Array(e.content));
      x = x.replace(/<sheetPr\b[^>]*\/>|<sheetPr\b[\s\S]*?<\/sheetPr>/, "").replace(/(<worksheet[^>]*>)/, '$1<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>');
      let vue = `<sheetView showGridLines="0" workbookViewId="0"${i === 0 ? ' tabSelected="1"' : ""}`;
      if (f.figer) {
        const d = XLSX.utils.decode_cell(f.figer), zone = d.c && d.r ? "bottomRight" : "bottomLeft";
        vue += `><pane${d.c ? ` xSplit="${d.c}"` : ""} ySplit="${d.r}" topLeftCell="${f.figer}" activePane="${zone}" state="frozen"/><selection pane="${zone}"/></sheetView>`;
      } else vue += "/>";
      x = x.replace(/<sheetViews>[\s\S]*?<\/sheetViews>/, `<sheetViews>${vue}</sheetViews>`);
      x = x.replace(new RegExp(`(<c [^>]*?)( t="n")?><v>${VIDE}</v></c>`, "g"), "$1/>");
      x = x.replace(/(<pageMargins[^>]*\/>)/, '$1<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>');
      e.content = new TextEncoder().encode(x); e.size = e.content.length;
    });
    return XLSX.CFB.write(zip, { fileType: "zip", type: "array", compression: true });
  }

  // ================================================================================================
  // CLASSEUR « VENTILATION » : gabarit du collège (vendor/modele-trm.xlsx) rempli avec les données
  // Onglets DGE, Structure, Répartition, TRM, Rep services ; mise en forme et formules du gabarit conservées.
  // ================================================================================================
  const NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  // Discipline : colonne « Répartition », ligne « TRM », colonnes « Rep services »
  const GABARIT = [
    ["LCA Latin", "D", 13, ["C"]], ["Français", "F", 14, ["D", "E", "F"]], ["LV2 Allemand", "H", 15, ["G"]], ["LV1 Anglais", "J", 16, ["H", "I", "J"]],
    ["LV2 Espagnol", "L", 17, ["K", "L"]], ["Hist-Géo", "N", 18, ["M", "N", "O"]], ["Maths", "P", 19, ["P", "Q", "R", "S"]], ["Techno", "R", 20, ["T"]],
    ["Phys-Chi", "T", 21, ["U", "V"]], ["SVT", "V", 22, ["W", "X"]], ["Education Musicale", "X", 23, ["Y"]], ["Arts Plast.", "Z", 24, ["Z"]], ["EPS", "AB", 25, ["AA", "AB", "AC"]]
  ];
  const rond = x => Math.round(x * 100) / 100;

  // Valeurs à écrire : { onglet: { cellule: nombre | texte | "=formule" } }. Lève une erreur si le gabarit est trop petit.
  function remplirGabarit() {
    const V = { DGE: {}, Structure: {}, "Répartition": {}, TRM: {}, "Rep services": {} };
    const R = V["Répartition"], T = V.TRM, P = V["Rep services"], meta = s => DATA.subjectMeta[s] || {};
    const niveaux = DATA.structure;
    if (niveaux.length !== 4 || niveaux.some(l => nb(l.div) > 4)) throw new Error("le modèle prévoit quatre niveaux et quatre divisions par niveau");
    const connues = GABARIT.map(g => g[0]), besoins = calculateNeeds();
    const racine = s => (connues.includes(s) ? s : connues.includes(meta(s).parent) ? meta(s).parent : null);
    const horsModele = DATA.subjects.filter(s => nb(besoins[s]) > 0 && !racine(s) && !/ulis/i.test(s) && !/unss/i.test(s));
    if (horsModele.length) throw new Error("disciplines absentes du modèle : " + horsModele.join(", "));

    V.DGE.C4 = nb(DATA.config.hp); V.DGE.C5 = nb(DATA.config.hsa);
    if (DATA.config.note) V.DGE.A15 = DATA.config.note;

    const lRep = [3, 11, 19, 27], lSer = [3, 9, 15, 21], classes = niveaux.map(l => Array.from({ length: nb(l.div) }, (_, i) => getLevelPrefix(l.level) + String.fromCharCode(65 + i)));
    niveaux.forEach((l, n) => {
      const eleves = nb(l.students), div = nb(l.div);
      V.Structure["B" + (8 + 3 * n)] = eleves; V.Structure["B" + (10 + 3 * n)] = eleves; V.Structure["C" + (10 + 3 * n)] = div;
      classes[n].forEach((c, i) => {
        R["B" + (lRep[n] + i)] = P["B" + (lSer[n] + i)] = DATA.classNames?.[c] || c;
        R["C" + (lRep[n] + i)] = Math.floor(eleves / div) + (i >= div - (eleves % div) ? 1 : 0); // effectif moyen, le total du niveau est exact
      });
    });

    // ----- Besoins par classe -----
    // Le modèle sépare l'heure en classe entière et l'heure en groupe, comptée deux fois (français 4e : 3,5 | 1 = 5,5 h).
    // Dans l'application, la marge est l'heure prof ajoutée : 4,5 + 1. En sciences et techno, elle finance un groupe de plus, en ligne « Autre ».
    const groupeEnPlus = s => ["Techno", "Phys-Chi", "SVT"].includes(racine(s));
    const horaire = (c, niv, s) => {
      const x = DATA.classOverrides?.[c]?.[s] || DATA.levelConfig[niv]?.[s] || {}, h = getHoursForClassSubject(c, niv, s), m = nb(x.marge), b = nb(x.base);
      if (!(m > 0) || !(b >= m) || nb(x.coef || 1) !== 1) return { plein: h, groupe: 0, autre: 0 };
      return groupeEnPlus(s) ? { plein: b, groupe: 0, autre: m } : { plein: b - m, groupe: m, autre: 0 };
    };
    const suivante = col => XLSX.utils.encode_col(XLSX.utils.decode_col(col) + 1);
    const autres = {}, partiel = {}; // partiel[matière][niveau] : ouverte dans une partie des classes, donc en ligne « Autre »
    DATA.subjects.forEach(s => {
      const g = GABARIT.find(x => x[0] === racine(s)); if (!g || !(nb(besoins[s]) > 0) || /unss/i.test(s)) return;
      const col = g[1], plus = (cel, h) => { if (h > 0) R[cel] = rond((R[cel] || 0) + h); };
      if (meta(s).mode === "etab") { autres[col] = (autres[col] || 0) + nb(meta(s).etab); return; }
      let ecrit = 0;
      niveaux.forEach((l, n) => {
        if (meta(s).mode === "level") { const h = nb(meta(s).volLevel?.[l.level]); plus(col + (lRep[n] + 5), h); ecrit += h; return; }
        const h = classes[n].map(c => (meta(s).levels && !meta(s).levels.includes(l.level) ? 0 : getHoursForClassSubject(c, l.level, s)));
        const actives = h.filter(x => x > 0).length;
        (partiel[s] = partiel[s] || {})[n] = actives > 0 && actives < h.length;
        h.forEach((x, i) => {
          if (partiel[s][n]) { plus(col + (lRep[n] + 5), x); return; }
          if (!(x > 0)) return;
          const d = horaire(classes[n][i], l.level, s);
          plus(col + (lRep[n] + i), d.plein); plus(suivante(col) + (lRep[n] + i), d.groupe); plus(col + (lRep[n] + 5), d.autre);
        });
        ecrit += h.reduce((a, b) => a + b, 0);
      });
      if (Math.abs(nb(besoins[s]) - ecrit) > 0.01) autres[col] = (autres[col] || 0) + nb(besoins[s]) - ecrit; // barrettes
    });
    Object.keys(autres).forEach(c => { R[c + 39] = rond(autres[c]); });
    const ulis = DATA.subjects.find(s => /ulis/i.test(s) && nb(besoins[s]) > 0), unss = DATA.subjects.find(s => /unss/i.test(s) && nb(besoins[s]) > 0);
    if (ulis) R.AD39 = nb(besoins[ulis]);
    if (unss) R.AB40 = nb(besoins[unss]);

    // ----- Moyens et services -----
    const cumul = {}, ajoute = (cle, x) => { if (x) cumul[cle] = rond((cumul[cle] || 0) + x); }, notes = {}, places = {};
    const note = (l, t) => { (notes[l] = notes[l] || []).push(t); };
    const court = t => t.name.split(" ").filter(m => m === m.toUpperCase()).slice(0, /^(BENOIST|LE|LA|DE|DU)\b/.test(t.name) ? 2 : 1).join(" ") || t.name;
    DATA.teachers.forEach((t, idx) => {
      const fait = getGlobalTeacherService(idx), ors = nb(t.ors);
      if (isHorsDHG(t) || (fait <= 0 && ors - nb(t.csd) <= 0)) return;
      const ara = nb(t.dech_ext), csd = t.csd_sub ? 0 : nb(t.csd), labo = nb(t.decharge);
      if (/ulis/i.test(t.subject)) { R.AD43 = (R.AD43 || 0) + 1; R.AD53 = (R.AD53 || 0) + ors; if (csd) ajoute("AD56", csd); return; }
      const autresMat = getGuestServices(idx);
      const latin = autresMat["LCA Latin"]?.total || 0, classique = t.subject === "LCA Latin" || latin > 0;
      const g = GABARIT.find(x => x[0] === (classique ? "LCA Latin" : racine(t.subject)));
      if (!g) throw new Error("discipline absente du modèle : " + t.subject);
      const [, col, lT, cols] = g;
      // Support : poste (agrégé, certifié, EPS) ou moyen provisoire
      const bmp = /bmp|csr/i.test(t.status || "") || ors <= 9;
      if (bmp) { ajoute(col + 58, ors - csd); }
      else {
        const max = g[0] === "EPS" ? (/agr/i.test(t.status || "") ? 17 : 20) : /agr/i.test(t.status || "") || ors === 15 ? 15 : 18;
        ajoute(col + (g[0] === "EPS" ? 50 : max === 15 ? 48 : 49), 1);
        if (max - ors > 0) { ajoute("TRM!N" + lT, max - ors); note(lT, `TP ${court(t)} ${rond(max - ors)}h`); }
        if (csd) { ajoute(col + 56, csd); note(lT, `CSD ${court(t)} ${csd}h`); }
      }
      if (ara) { ajoute("TRM!O" + lT, ara); note(lT, `ARA ${court(t)} ${ara}h`); }
      // Lettres classiques : le service fait en lettres modernes passe d'une ligne à l'autre
      const du = rond(ors - csd - ara);
      if (classique && t.subject !== "LCA Latin") {
        const lm = Math.max(0, du - latin);
        if (lm) { ajoute("D56", lm); ajoute("F57", lm); note(13, `CSD vers LM ${rond(lm)}h`); }
      }
      // Colonne du professeur
      const k = (places[g[0]] = (places[g[0]] || 0) + 1) - 1;
      if (k >= cols.length) throw new Error(`plus de ${cols.length} enseignants en ${g[0]}`);
      const c = cols[k], met = (l, h) => { if (h > 0) P[c + l] = rond((P[c + l] || 0) + h); };
      P[c + 2] = court(t);
      const place = (s, cId, h) => {
        const n = classes.findIndex(x => x.includes(cId)), nv = niveaux.findIndex(x => x.level === cId);
        if (n >= 0) {
          const d = horaire(cId, niveaux[n].level, s), enPlus = d.autre > 0 ? Math.max(0, h - d.plein) : 0;
          met(partiel[s]?.[n] ? lSer[n] + 4 : lSer[n] + classes[n].indexOf(cId), h - enPlus); met(lSer[n] + 4, enPlus);
        }
        else met(nv >= 0 ? lSer[nv] + 4 : 25, h);
      };
      Object.keys(DATA.assignments).forEach(key => {
        const cut = key.lastIndexOf("_"), q = nb(DATA.assignments[key]?.quota);
        if (cut > 0 && key.slice(cut + 1) === String(idx) && q > 0) place(t.subject, key.slice(0, cut), q);
      });
      Object.entries(autresMat).forEach(([s, x]) => {
        let detail = 0;
        Object.entries(x.cells).forEach(([cId, h]) => { place(s, cId, nb(h)); detail += nb(h); });
        met(25, rond(x.total - detail));
      });
      met(25, labo);
      const morceaux = [ors, ...[csd, ara].filter(Boolean)];
      P[c + 28] = morceaux.length > 1 ? "=" + morceaux.join("-") : ors;
    });
    // BMP à demander (heures d'un scénario encore sans professeur)
    const servi = DATA.teachers.reduce((x, t, i) => x + (isHorsDHG(t) ? 0 : getGlobalTeacherService(i) + nb(t.decharge)), 0), decouvert = Object.values(besoins).reduce((x, y) => x + nb(y), 0) - servi;
    if (decouvert > 0.05) Object.entries(DATA.bmpDemandes || {}).forEach(([s, x]) => {
      const g = GABARIT.find(y => y[0] === racine(s)); if (!g || !(nb(x) > 0)) return;
      ajoute(g[1] + 58, nb(x)); note(g[2], `BMP à demander ${rond(nb(x))}h`);
    });
    Object.entries(cumul).forEach(([cle, x]) => { const [a, b] = cle.split("!"); if (b) T[b] = x; else R[a] = x; });
    Object.entries(notes).forEach(([l, t]) => { T["P" + l] = t.join("\n"); });
    return V;
  }

  async function classeurVentilation() {
    const valeurs = remplirGabarit(), an = nb(DATA.config.year) || new Date().getFullYear();
    const rep = await fetch("vendor/modele-trm.xlsx?v=1");
    if (!rep.ok) throw new Error("modèle introuvable");
    const zip = XLSX.CFB.read(new Uint8Array(await rep.arrayBuffer()), { type: "array" });
    const lire = p => new TextDecoder().decode(new Uint8Array(XLSX.CFB.find(zip, p).content));
    const ecrire = (p, x) => { const e = XLSX.CFB.find(zip, p); e.content = new TextEncoder().encode(x); e.size = e.content.length; };
    // L'année n'est remplacée que dans les textes et les noms d'onglets, jamais dans une adresse de cellule (R26)
    const annee = x => x.replace(/2026 - /g, `${an} - `).replace(/(<t\b[^>]*>)([^<]*)/g, (m, balise, t) => balise + t.replace(/(Rentr\S*\s+)2026/g, `$1${an}`).replace(/\bR26\b/g, "R" + String(an).slice(2)));
    const noms = ["DGE", "Structure", "Répartition", "TRM", "Rep services"], feuilles = [];
    noms.forEach((nom, i) => {
      const doc = new DOMParser().parseFromString(annee(lire(`/xl/worksheets/sheet${i + 1}.xml`)), "application/xml");
      const donnees = doc.getElementsByTagNameNS(NS, "sheetData")[0], cellules = {}, el = (n, t) => { const e = doc.createElementNS(NS, n); if (t !== undefined) e.textContent = t; return e; };
      Array.from(donnees.getElementsByTagNameNS(NS, "c")).forEach(c => { cellules[c.getAttribute("r")] = c; });
      Object.entries(valeurs[nom]).forEach(([ref, v]) => {
        const c = cellules[ref];
        if (!c) throw new Error(`cellule ${ref} absente du modèle (${nom})`);
        while (c.firstChild) c.removeChild(c.firstChild);
        c.removeAttribute("t");
        if (typeof v === "number") c.appendChild(el("v", v));
        else if (v[0] === "=") c.appendChild(el("f", v.slice(1)));
        else { c.setAttribute("t", "inlineStr"); const is = el("is"), t = el("t", v); is.appendChild(t); c.appendChild(is); }
      });
      const f = { nom: `${an} - ${nom}`, c: {}, doc, cellules, el, chemin: `/xl/worksheets/sheet${i + 1}.xml` };
      Object.entries(cellules).forEach(([ref, c]) => {
        const fo = c.getElementsByTagNameNS(NS, "f")[0], va = c.getElementsByTagNameNS(NS, "v")[0];
        if (fo) f.c[ref] = { f: fo.textContent.replace(/^=/, ""), t: "n" };
        else if (va && (!c.getAttribute("t") || c.getAttribute("t") === "n")) f.c[ref] = { t: "n", v: parseFloat(va.textContent) };
      });
      feuilles.push(f);
    });
    calculer(feuilles);
    feuilles.forEach(f => {
      Object.entries(f.c).forEach(([ref, x]) => {
        if (x.f === undefined) return;
        const c = f.cellules[ref];
        Array.from(c.getElementsByTagNameNS(NS, "v")).forEach(v => c.removeChild(v));
        if (typeof x.v === "string") c.setAttribute("t", "str"); else c.removeAttribute("t");
        c.appendChild(f.el("v", x.v));
      });
      ecrire(f.chemin, new XMLSerializer().serializeToString(f.doc));
    });
    let livre = annee(lire("/xl/workbook.xml")).replace(/activeTab="\d+"/, 'activeTab="3"');
    livre = /<calcPr/.test(livre) ? livre.replace(/<calcPr[^>]*\/>/, '<calcPr calcId="124519" fullCalcOnLoad="1"/>') : livre.replace("</workbook>", '<calcPr calcId="124519" fullCalcOnLoad="1"/></workbook>');
    ecrire("/xl/workbook.xml", livre);
    const chaines = XLSX.CFB.find(zip, "/xl/sharedStrings.xml");
    if (chaines) ecrire("/xl/sharedStrings.xml", annee(lire("/xl/sharedStrings.xml")));
    return { octets: XLSX.CFB.write(zip, { fileType: "zip", type: "array", compression: true }), nom: `Ventilation_R${String(an).slice(2)}_${new Date().toLocaleDateString("fr-FR").replace(/\//g, "-")}.xlsx` };
  }

  function telecharger(octets, nom) {
    const url = URL.createObjectURL(new Blob([new Uint8Array(octets)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    const a = document.createElement("a");
    a.href = url; a.download = nom;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  window.exportClasseurDHG = async function () {
    try {
      const v = await classeurVentilation();
      telecharger(v.octets, v.nom);
    } catch (e) {
      console.warn("Modèle Ventilation non utilisable :", e);
      await uiAlert(`Le modèle « Ventilation » ne convient pas à ces données : ${e.message}.\n\nLe classeur général est exporté à la place.`);
      exportClasseurGeneral();
    }
  };

  function exportClasseurGeneral() {
    try {
      const feuilles = construire(), wb = XLSX.utils.book_new();
      feuilles.forEach(f => XLSX.utils.book_append_sheet(wb, f.ws(), f.nom));
      telecharger(finaliser(wb, feuilles), `DHG_TRMD_${DATA.config.year}_${new Date().toLocaleDateString("fr-FR").replace(/\//g, "-")}.xlsx`);
    } catch (e) {
      console.error(e);
      uiAlert("Le classeur n'a pas pu être créé : " + e.message);
    }
  }
})();
