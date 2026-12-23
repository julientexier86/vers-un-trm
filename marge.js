// ================================================================================================
// IDÉES POUR LA MARGE (Tableau de bord) : modalités de groupes en français, maths et anglais.
// Chaque choix est chiffré, puis financé dans cet ordre : CSD récupérés dans la discipline, HSA
// (2 au plus par professeur), et en dernier recours un BMP à demander. Rien n'est appliqué aux
// données courantes : le résultat est enregistré comme scénario.
// ================================================================================================
(function () {
  const nb = v => parseFloat(v) || 0, rond = x => Math.round(x * 100) / 100, copie = o => JSON.parse(JSON.stringify(o));
  const h = v => String(rond(v)).replace(".", ",") + " h";
  const MAX_HSA = 2;
  let choix = {}; // "Discipline|niveau" -> clé de modalité

  const disciplines = () => [/^fran[cç]ais$/i, /^math/i, /anglais/i]
    .map(r => DATA.subjects.find(s => r.test(s) && DATA.subjectMeta[s]?.mode === "div")).filter(Boolean);
  const court = s => (/anglais/i.test(s) ? "Anglais" : s);
  const classesDe = l => Array.from({ length: nb(l.div) }, (_, i) => getLevelPrefix(l.level) + String.fromCharCode(65 + i));
  const actif = (s, l) => nb(l.div) > 0 && (DATA.subjectMeta[s].levels || []).includes(l.level) && classesDe(l).some(c => getHoursForClassSubject(c, l.level, s) > 0);
  const profsDe = s => DATA.teachers.map((t, i) => i).filter(i => DATA.teachers[i].subject === s && !isHorsDHG(DATA.teachers[i]) && getGlobalTeacherService(i) > 0);
  const fourchette = (n, d) => { const a = Math.floor(n / d), b = Math.ceil(n / d); return a === b ? String(a) : `${a} ou ${b}`; };

  const ATELIERS = {
    "Français": { 6: "lecture à voix haute et compréhension", 5: "écriture courte et langue", 4: "lecture et écriture argumentée", 3: "rédaction et dictée du brevet" },
    "Maths": { 6: "calcul, fractions et problèmes", 5: "nombres relatifs et proportionnalité", 4: "calcul littéral et démonstration", 3: "problèmes et automatismes du brevet" },
    "Anglais": { 6: "prise de parole et prononciation", 5: "oral en continu et en interaction", 4: "débat et jeu théâtral", 3: "consolidation de l'oral avant le lycée" }
  };

  // Barrette : tout le niveau si la discipline a assez de professeurs en même temps, sinon par paires de classes (2 pour 3 groupes)
  function barrette(s, l) {
    const n = nb(l.div), profs = profsDe(s).length, el = nb(l.students);
    if (profs >= n + 1) return { cout: 1, parProf: 1, texte: `${n} classe${n > 1 ? "s" : ""} pour ${n + 1} groupes de ${fourchette(el, n + 1)} élèves, ${n + 1} professeurs en même temps` };
    const paires = Math.floor(n / 2), par = Math.round(el / n * 2 / 3), seule = n % 2;
    return { cout: paires + seule, parProf: paires + seule, texte: (paires ? `2 classes pour 3 groupes d'environ ${par} élèves, 3 professeurs en même temps` : "") + (seule ? `${paires ? " ; la classe restante est" : "Classe"} dédoublée` : "") };
  }

  function modalites(s, l) {
    const n = nb(l.div), b = barrette(s, l), demi = fourchette(nb(l.students), 2 * n), a = ATELIERS[court(s)]?.[parseInt(l.level)] || "élèves repérés par l'équipe";
    const soutien = parseInt(l.level) === 6 && court(s) !== "Anglais";
    return {
      a: { nom: soutien ? "Heure de soutien" : "Atelier ciblé", niveau: 1, texte: `Un groupe d'élèves repérés, 1 h par semaine : ${a}.${soutien ? " Soutien ou approfondissement, en plus de l'horaire de la classe." : ""}` },
      g1: { nom: "Barrette 1 h/semaine", niveau: b.cout, parProf: b.parProf, texte: b.texte + ", 1 h par semaine." },
      g2: { nom: "Barrette 2 h/semaine", niveau: 2 * b.cout, parProf: b.parProf, texte: b.texte + ", 2 h par semaine." },
      q: { nom: "Demi-classe, 1 semaine sur 2", classe: 0.5, texte: `Demi-groupes de ${demi} élèves, 1 h tous les quinze jours pour chaque classe.` },
      d: { nom: "Demi-classe chaque semaine", classe: 1, texte: `Demi-groupes de ${demi} élèves, 1 h par semaine pour chaque classe.` },
      c: { nom: "Co-enseignement", classe: 1, texte: "Deux professeurs dans la classe, 1 h par semaine : pas de salle en plus, pas de barrette." }
    };
  }
  const cout = (m, l) => (m.niveau || 0) + (m.classe || 0) * nb(l.div);

  function idees() {
    const [f, m, a] = disciplines(), niv = n => DATA.structure.find(l => parseInt(l.level) === n)?.level;
    const L = { 6: niv(6), 5: niv(5), 4: niv(4), 3: niv(3) };
    if (!f || !m || !a || !L[6] || !L[5] || !L[3]) return [];
    const jeu = liste => Object.fromEntries(liste.map(([s, n, k]) => [`${s}|${L[n]}`, k]));
    return [
      { nom: "Parler anglais en petits groupes", texte: "Groupes d'oral en 6e et en 5e, et un atelier en 3e.", choix: jeu([[a, 6, "g1"], [a, 5, "g1"], [a, 3, "a"]]) },
      { nom: "Un peu dans chaque discipline", texte: "Groupes d'anglais en 6e et en 5e, soutien de français en 6e, atelier de maths en 3e.", choix: jeu([[a, 6, "g1"], [a, 5, "g1"], [f, 6, "a"], [m, 3, "a"]]) },
      { nom: "Renforcer la 5e", texte: "Des groupes dans les trois disciplines, 1 h par semaine.", choix: jeu([[f, 5, "g1"], [m, 5, "g1"], [a, 5, "g1"]]) },
      { nom: "Bien entrer en 6e", texte: "Des groupes dans les trois disciplines, 1 h par semaine.", choix: jeu([[f, 6, "g1"], [m, 6, "g1"], [a, 6, "g1"]]) },
      { nom: "Cap sur le brevet", texte: "Un atelier par discipline en 3e, pour des élèves repérés.", choix: jeu([[f, 3, "a"], [m, 3, "a"], [a, 3, "a"]]) }
    ];
  }

  function bilan() {
    const p = DATA.teachers.filter(t => !isHorsDHG(t));
    const hp = p.reduce((x, t) => x + getServiceDu(t) - nb(t.dech_ext), 0), hsa = p.reduce((x, t) => x + nb(t.hsa), 0);
    const besoins = Object.values(calculateNeeds()).reduce((x, y) => x + nb(y), 0);
    // Les heures de BMP déjà prévues et encore sans professeur restent réservées sur les HP
    const attente = Math.max(0, Math.min(besoins - hp - hsa, Object.values(DATA.bmpDemandes || {}).reduce((x, y) => x + nb(y), 0)));
    return { besoins, hp: rond(nb(DATA.config.hp) - hp - attente), hsa: rond(nb(DATA.config.hsa) - hsa) };
  }

  // Calcule un plan complet sur une copie des données
  function planifier(sel) {
    const origine = DATA;
    DATA = copie(origine); delete DATA._scenarios;
    try {
      const avant = bilan(), unites = [], lignes = [], qui = {}, bmp = {}, echanges = [], alertes = [];
      disciplines().forEach(s => DATA.structure.forEach(l => {
        const cle = sel[`${s}|${l.level}`]; if (!cle || !actif(s, l)) return;
        const m = modalites(s, l)[cle]; if (!m) return;
        // Des classes tenues par le même professeur ne peuvent pas être alignées
        if (m.parProf) profsDe(s).forEach(i => {
          const siennes = classesDe(l).filter(c => getServiceHours(i, s, c) > 0);
          if (siennes.length > m.parProf) alertes.push({ nom: DATA.teachers[i].name, s, niveau: l.level, classes: siennes, max: m.parProf });
        });
        lignes.push({ s, niveau: l.level, nom: m.nom, texte: m.texte, cout: cout(m, l) });
        if (m.niveau) for (let i = 0; i < m.niveau; i++) unites.push({ s, cible: l.level, heures: 1, groupe: true });
        else classesDe(l).forEach(c => unites.push({ s, cible: c, heures: m.classe }));
        if (m.niveau) {
          const g = "Groupes " + court(s);
          if (!DATA.subjects.includes(g)) {
            DATA.subjects.push(g);
            DATA.subjectMeta[g] = { mode: "level", levels: DATA.structure.map(x => x.level), etab: 0, volLevel: {}, parent: s, code: "" };
            DATA.structure.forEach(x => { DATA.levelConfig[x.level][g] = { base: 0, marge: 0, coef: 1 }; });
          }
          const v = DATA.subjectMeta[g].volLevel; v[l.level] = nb(v[l.level]) + m.niveau;
        } else {
          const x = DATA.levelConfig[l.level][s]; x.marge = rond(nb(x.marge) + m.classe);
          classesDe(l).forEach(c => { const o = DATA.classOverrides?.[c]?.[s]; if (o) o.marge = rond(nb(o.marge) + m.classe); });
        }
      }));

      const note = (i, moyen, x) => { const k = `${i}|${moyen}`; qui[k] = rond((qui[k] || 0) + x); };
      let hsaEnPlus = 0;
      unites.forEach(u => {
        const profs = profsDe(u.s), sujet = u.groupe ? "Groupes " + court(u.s) : u.s;
        const place = i => setServiceHours(i, sujet, u.cible, getServiceHours(i, sujet, u.cible) + u.heures);
        // 1. Un collègue de la discipline qui part en CSD revient d'autant
        const retour = profs.filter(i => !DATA.teachers[i].csd_sub && nb(DATA.teachers[i].csd) >= u.heures).sort((x, y) => nb(DATA.teachers[y].csd) - nb(DATA.teachers[x].csd))[0];
        if (retour !== undefined) { const t = DATA.teachers[retour]; t.csd = rond(nb(t.csd) - u.heures); if (t.csdAuto !== undefined) t.csdAuto = Math.min(nb(t.csdAuto), t.csd); place(retour); note(retour, "csd", u.heures); return; }
        // 2. HSA, pour un service complet, en commençant par le professeur de la classe
        const libres = profs.filter(i => nb(DATA.teachers[i].ors) >= 15 && nb(DATA.teachers[i].hsa) + u.heures <= MAX_HSA)
          .sort((x, y) => (getServiceHours(y, u.s, u.cible) > 0) - (getServiceHours(x, u.s, u.cible) > 0) || nb(DATA.teachers[x].hsa) - nb(DATA.teachers[y].hsa));
        if (libres.length) { const t = DATA.teachers[libres[0]]; t.hsa = rond(nb(t.hsa) + u.heures); place(libres[0]); note(libres[0], "hsa", u.heures); hsaEnPlus += u.heures; return; }
        // 3. Sinon un BMP à demander
        bmp[u.s] = rond((bmp[u.s] || 0) + u.heures);
      });

      // Trop de HSA : une classe passe d'un collègue en HSA à un collègue en CSD de la même discipline (1 HSA devient 1 HP)
      for (let tour = 0; hsaEnPlus > 0 && bilan().hsa < -0.01 && tour < 12; tour++) {
        const manque = -bilan().hsa, dispo = bilan().hp - Object.values(bmp).reduce((x, y) => x + y, 0), pistes = [];
        DATA.teachers.forEach((d, i) => {
          if (isHorsDHG(d) || disciplines().includes(d.subject)) return;
          DATA.teachers.forEach((r, j) => {
            if (i === j || r.subject !== d.subject || r.csd_sub || isHorsDHG(r)) return;
            DATA.structure.forEach(l => classesDe(l).forEach(c => {
              const x = getServiceHours(i, d.subject, c);
              if (x > 0 && x <= nb(d.hsa) && x <= nb(r.csd) && x <= dispo + 0.01 && getServiceHours(j, d.subject, c) === 0) pistes.push({ i, j, c, x, s: d.subject, reste: Math.abs(manque - x), charge: nb(d.hsa) });
            }));
          });
        });
        if (!pistes.length) break;
        const e = pistes.sort((x, y) => y.charge - x.charge || x.reste - y.reste || y.c.localeCompare(x.c))[0], d = DATA.teachers[e.i], r = DATA.teachers[e.j];
        setServiceHours(e.i, e.s, e.c, 0); setServiceHours(e.j, e.s, e.c, e.x);
        d.hsa = rond(nb(d.hsa) - e.x); r.csd = rond(nb(r.csd) - e.x); if (r.csdAuto !== undefined) r.csdAuto = Math.min(nb(r.csdAuto), r.csd);
        echanges.push({ classe: e.c, s: e.s, de: d.name, a: r.name, x: e.x });
      }
      if (Object.keys(bmp).length) { DATA.bmpDemandes = DATA.bmpDemandes || {}; Object.entries(bmp).forEach(([s, x]) => { DATA.bmpDemandes[s] = rond(nb(DATA.bmpDemandes[s]) + x); }); }
      const apres = bilan();
      return {
        lignes, qui: Object.entries(qui).map(([k, x]) => { const [i, moyen] = k.split("|"); return { nom: DATA.teachers[i].name, s: DATA.teachers[i].subject, moyen, x }; }),
        bmp, echanges, alertes, cout: rond(apres.besoins - avant.besoins), hp: apres.hp, hsa: apres.hsa, besoins: apres.besoins, data: DATA
      };
    } finally { DATA = origine; }
  }

  const tient = p => p.hp >= -0.01 && p.hsa >= -0.01;
  const propre = sel => Object.fromEntries(Object.entries(sel).filter(([, k]) => k).sort());

  function resultat(p) {
    if (!p.lignes.length) return `<p class="marge-vide">Choisissez une idée ci-dessus ou une modalité dans le tableau : le coût et les services s'affichent ici.</p>`;
    const ok = tient(p), puces = [];
    p.qui.filter(q => q.moyen === "csd").forEach(q => puces.push(`<b>${escHtml(q.nom)}</b> assure ${h(q.x)} et part d'autant moins en CSD.`));
    p.qui.filter(q => q.moyen === "hsa").forEach(q => puces.push(`<b>${escHtml(q.nom)}</b> assure ${h(q.x)} en HSA.`));
    p.echanges.forEach(e => puces.push(`Pour rester dans l'enveloppe de HSA, la ${escHtml(e.classe)} passe de <b>${escHtml(e.de)}</b> à <b>${escHtml(e.a)}</b> en ${escHtml(e.s)} (${h(e.x)}).`));
    p.alertes.forEach(a => puces.push(`<b>À revoir pour l'emploi du temps :</b> ${escHtml(a.nom)} a ${a.classes.length > 1 ? "les " : "la "}${escHtml(a.classes.join(", "))} en ${escHtml(court(a.s).toLowerCase())}. Pour aligner les cours, il lui en faudrait ${a.max} au plus, donc échanger des classes entre collègues.`));
    Object.entries(p.bmp).forEach(([s, x]) => puces.push(`<b>${h(x)} de ${escHtml(court(s).toLowerCase())} sans professeur</b> : BMP à demander au rectorat. En dessous de quelques heures, il sera difficile à pourvoir.`));
    const etat = !ok ? "Dépasse la dotation" : Object.keys(p.bmp).length ? "Tient, avec un BMP à demander" : "Tient dans la marge";
    return `<div class="marge-chiffres"><div><span>Coût</span><b>${h(p.cout)}</b></div><div><span>Reste en HP</span><b class="${p.hp < 0 ? "recap-alerte" : ""}">${h(p.hp).replace("-", "−")}</b></div><div><span>Reste en HSA</span><b class="${p.hsa < 0 ? "recap-alerte" : ""}">${h(p.hsa).replace("-", "−")}</b></div><div class="marge-etat ${ok ? "" : "non"}">${etat}</div></div>
      <ul>${puces.map(x => `<li>${x}</li>`).join("")}</ul>
      <div class="marge-actions"><button type="button" class="btn btn-primary btn-sm" onclick="enregistrerIdeeMarge()">Enregistrer ce scénario</button><button type="button" class="btn btn-outline btn-sm" onclick="choisirIdeeMarge(-1)">Tout effacer</button></div>`;
  }

  function rendre() {
    const el = document.getElementById("idees-marge"); if (!el || !DATA?.structure || !DATA.config) return;
    const ds = disciplines(), b = bilan(); if (!ds.length) { el.style.display = "none"; return; }
    el.style.display = "";
    const total = rond(b.hp + b.hsa), actuel = JSON.stringify(propre(choix)), foyer = document.activeElement?.id;
    const cartes = idees().map((x, i) => {
      const p = planifier(x.choix), ok = tient(p), nBmp = Object.values(p.bmp).reduce((u, v) => u + v, 0);
      return `<button type="button" id="idee-${i}" class="marge-idee" aria-pressed="${JSON.stringify(propre(x.choix)) === actuel}" onclick="choisirIdeeMarge(${i})"><strong>${x.nom}</strong><span>${x.texte}</span><em class="${ok ? "" : "non"}">${h(p.cout)}${ok ? (nBmp ? `, dont ${h(nBmp)} en BMP` : ", sans BMP") : ", dépasse la dotation"}</em></button>`;
    }).join("");
    const lignes = DATA.structure.map(l => `<tr><th scope="row">${escHtml(l.level)}<small>${nb(l.div)} classes, ${fourchette(nb(l.students), Math.max(1, nb(l.div)))} élèves</small></th>${ds.map(s => {
      if (!actif(s, l)) return "<td>—</td>";
      const k = `${s}|${l.level}`, ms = modalites(s, l), deja = nb(DATA.levelConfig[l.level]?.[s]?.marge), g = nb(DATA.subjectMeta["Groupes " + court(s)]?.volLevel?.[l.level]);
      const id = "marge-" + ds.indexOf(s) + "-" + DATA.structure.indexOf(l);
      return `<td data-label="${escHtml(court(s))}"><small>${deja || g ? "Déjà : " + [deja ? h(deja) + " en groupe par classe" : "", g ? h(g) + " de groupes sur le niveau" : ""].filter(Boolean).join(", ") : "Aucun groupe prévu"}</small>
        <select id="${id}" aria-label="${escHtml(court(s) + " en " + l.level)}" onchange="choisirModaliteMarge(${jsArg(k)},this.value)"><option value="">Rien de plus</option>${Object.entries(ms).map(([c, m]) => `<option value="${c}"${choix[k] === c ? " selected" : ""}>${m.nom} : ${h(cout(m, l))}</option>`).join("")}</select>
        ${ms[choix[k]] ? `<p>${escHtml(ms[choix[k]].texte)}</p>` : ""}</td>`;
    }).join("")}</tr>`).join("");
    const cadre = DATA.structure.some(l => [5, 6].includes(parseInt(l.level))) ? `<p class="marge-note">En 6e et en 5e, les groupes de français et de maths sont possibles mais plus obligatoires, et une heure de soutien ou d'approfondissement peut s'ajouter en 6e (<a href="https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000053652601" target="_blank" rel="noopener">arrêté du 10 mars 2026</a>). Une barrette suppose des cours alignés dans l'emploi du temps.</p>` : "";
    el.innerHTML = `<div class="card-header"><h3>Idées pour la marge</h3></div>
      <p class="marge-intro">${total > 0.01 ? `Il reste <b>${h(total)}</b> : ${h(b.hp)} en HP et ${h(b.hsa)} en HSA.`.replace(/ -/g, " −") : "Il ne reste pas de marge : les idées ci-dessous dépasseraient la dotation."}${/hypoth/i.test(DATA.config.note || "") ? " La DGH est encore estimée : gardez une réserve jusqu'à la notification." : ""}</p>
      ${cartes ? `<div class="marge-idees">${cartes}</div>` : ""}
      <h4>Composer votre version</h4>
      <div class="marge-tableau"><table><thead><tr><th scope="col">Niveau</th>${ds.map(s => `<th scope="col">${escHtml(court(s))}</th>`).join("")}</tr></thead><tbody>${lignes}</tbody></table></div>
      <div class="marge-resultat" aria-live="polite">${resultat(planifier(choix))}</div>${cadre}`;
    if (foyer && el.querySelector("#" + CSS.escape(foyer))) el.querySelector("#" + CSS.escape(foyer)).focus({ preventScroll: true });
  }

  window.choisirIdeeMarge = i => { choix = i < 0 ? {} : { ...idees()[i].choix }; rendre(); };
  window.choisirModaliteMarge = (k, v) => { if (v) choix[k] = v; else delete choix[k]; rendre(); };
  window.enregistrerIdeeMarge = async () => {
    const p = planifier(choix); if (!p.lignes.length) return;
    const modele = idees().find(x => JSON.stringify(propre(x.choix)) === JSON.stringify(propre(choix)));
    const nom = await uiPrompt("Nom du scénario ?", "Marge - " + (modele ? modele.nom : "groupes " + [...new Set(p.lignes.map(x => court(x.s).toLowerCase()))].join(", ")));
    if (!nom) return;
    const parts = [...p.lignes.map(x => `${court(x.s)} ${x.niveau} : ${x.nom} (${h(x.cout)})`), ...p.qui.map(q => `${q.nom} ${h(q.x)} ${q.moyen === "csd" ? "de CSD en moins" : "en HSA"}`),
      ...p.echanges.map(e => `${e.classe} en ${e.s} de ${e.de} à ${e.a}`), ...p.alertes.map(a => `Classes à échanger pour aligner : ${a.nom} (${a.classes.join(", ")}, ${court(a.s).toLowerCase()})`), ...Object.entries(p.bmp).map(([s, x]) => `BMP à demander : ${h(x)} de ${court(s).toLowerCase()}`)];
    const sc = { id: Date.now(), name: nom, notes: parts.join(" ; ") + ".", dhg: nb(DATA.config.total), divisions: DATA.structure.reduce((x, l) => x + nb(l.div), 0), conso: p.besoins,
      hsaPercent: (nb(DATA.config.total) ? (nb(DATA.config.hsa) - p.hsa) / nb(DATA.config.total) * 100 : 0).toFixed(1) + "%", marge: rond(nb(DATA.config.total) - p.besoins), date: new Date().toLocaleDateString("fr-FR"), data: p.data };
    sc.score = calculateQualityScore(sc);
    syncScenarios([...getScenarios(), sc]); renderScenariosTable();
    uiAlert(`✅ « ${nom} » est enregistré dans le comparateur de scénarios. Votre version en cours n'a pas changé : utilisez « Charger » pour l'ouvrir.`);
  };
  window.renderIdeesMarge = rendre;
  window.planifierMarge = planifier;

  // Le panneau suit les chiffres du tableau de bord
  const recalcul = window.calculateRecap; let attente;
  window.calculateRecap = function () { const r = recalcul.apply(this, arguments); clearTimeout(attente); attente = setTimeout(() => { if (document.getElementById("dashboard")?.classList.contains("active")) rendre(); }, 60); return r; };
})();
