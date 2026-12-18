/* Fenêtres de dialogue de l'application (remplacent alert, confirm et prompt du navigateur).
 * uiAlert(message)                → Promise<void>
 * uiConfirm(message, options)     → Promise<boolean>   options : { ok, annuler, danger }
 * uiPrompt(message, défaut, opts) → Promise<string|null>
 * Accessibles : rôle alertdialog, focus piégé dans la fenêtre, Échap = annuler, Entrée = valider,
 * le focus revient à l'élément d'origine. Le texte est inséré comme texte (jamais comme HTML). */
(function () {
  "use strict";
  const STYLE = `
.uid-voile{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(22,21,65,.45)}
.uid-boite{background:#fff;color:#161541;width:min(460px,100%);max-height:calc(100vh - 32px);overflow:auto;border:2px solid #161541;border-radius:22px;box-shadow:4px 5px 0 #161541;padding:22px 22px 18px;font:15px/1.5 "Geist","Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,system-ui,sans-serif}
.uid-titre{margin:0 0 8px;font-size:17px;font-weight:800;letter-spacing:-.02em}
.uid-texte{margin:0;white-space:pre-line}
.uid-champ{display:block;width:100%;box-sizing:border-box;margin-top:12px;padding:9px 12px;font:inherit;color:#161541;background:#fff;border:2px solid #c3c8ec;border-radius:12px}
.uid-champ:focus{outline:none;border-color:#5b3df5;box-shadow:0 0 0 4px rgba(91,61,245,.18)}
.uid-boutons{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:18px}
.uid-bouton{font:inherit;font-weight:700;padding:8px 18px;border-radius:999px;border:2px solid #161541;background:#fff;color:#161541;cursor:pointer}
.uid-bouton:hover{background:#f1f3ff}
.uid-bouton.uid-ok{background:#5b3df5;color:#fff}
.uid-bouton.uid-ok:hover{background:#4528d6}
.uid-bouton.uid-danger{background:#b3261e;color:#fff}
.uid-bouton:focus-visible,.uid-champ:focus-visible{outline:3px solid #ee713a;outline-offset:2px}
@media print{.uid-voile{display:none}}`;
  let fileAttente = Promise.resolve();

  function injecterStyle() {
    if (document.getElementById("uid-style")) return;
    const s = document.createElement("style");
    s.id = "uid-style";
    s.textContent = STYLE;
    document.head.appendChild(s);
  }

  function ouvrir({ message, titre, champ, defaut, ok, annuler, danger }) {
    injecterStyle();
    return new Promise((resoudre) => {
      const origine = document.activeElement;
      const voile = document.createElement("div");
      voile.className = "uid-voile";
      const boite = document.createElement("div");
      boite.className = "uid-boite";
      boite.setAttribute("role", "alertdialog");
      boite.setAttribute("aria-modal", "true");
      const idTexte = "uid-t" + Math.random().toString(36).slice(2);
      boite.setAttribute("aria-describedby", idTexte);
      if (titre) {
        const h = document.createElement("h2");
        h.className = "uid-titre";
        h.id = idTexte + "-h";
        h.textContent = titre;
        boite.setAttribute("aria-labelledby", h.id);
        boite.appendChild(h);
      } else {
        boite.setAttribute("aria-label", "Message");
      }
      const p = document.createElement("p");
      p.className = "uid-texte";
      p.id = idTexte;
      p.textContent = String(message == null ? "" : message);
      boite.appendChild(p);
      let input = null;
      if (champ) {
        input = document.createElement("input");
        input.type = "text";
        input.className = "uid-champ";
        input.value = defaut == null ? "" : String(defaut);
        input.setAttribute("aria-labelledby", idTexte);
        boite.appendChild(input);
      }
      const barre = document.createElement("div");
      barre.className = "uid-boutons";
      let bAnnuler = null;
      if (annuler !== false) {
        bAnnuler = document.createElement("button");
        bAnnuler.type = "button";
        bAnnuler.className = "uid-bouton";
        bAnnuler.textContent = annuler || "Annuler";
        barre.appendChild(bAnnuler);
      }
      const bOk = document.createElement("button");
      bOk.type = "button";
      bOk.className = "uid-bouton " + (danger ? "uid-danger" : "uid-ok");
      bOk.textContent = ok || "OK";
      barre.appendChild(bOk);
      boite.appendChild(barre);
      voile.appendChild(boite);
      document.body.appendChild(voile);

      const fermer = (valeur) => {
        document.removeEventListener("keydown", clavier, true);
        voile.remove();
        if (origine && typeof origine.focus === "function" && document.contains(origine)) origine.focus();
        resoudre(valeur);
      };
      const valider = () => fermer(champ ? input.value : true);
      const renoncer = () => fermer(champ ? null : (annuler === false ? true : false));
      bOk.addEventListener("click", valider);
      if (bAnnuler) bAnnuler.addEventListener("click", renoncer);
      voile.addEventListener("mousedown", (e) => { if (e.target === voile && annuler !== false) renoncer(); });
      function clavier(e) {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); renoncer(); }
        else if (e.key === "Enter" && (e.target === input || e.target === bOk || !champ) && e.target !== bAnnuler) { e.preventDefault(); e.stopPropagation(); valider(); }
        else if (e.key === "Tab") {
          const f = [...boite.querySelectorAll("input,button")];
          const i = f.indexOf(document.activeElement);
          if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
        }
      }
      document.addEventListener("keydown", clavier, true);
      (input || (danger && bAnnuler) || bOk).focus();
      if (input) input.select();
    });
  }

  // Les fenêtres s'enchaînent : une seule à la fois, dans l'ordre des demandes.
  function enFile(options) {
    const suite = fileAttente.then(() => ouvrir(options));
    fileAttente = suite.catch(() => {});
    return suite;
  }

  window.uiAlert = (message, opts = {}) => enFile({ message, titre: opts.titre, ok: opts.ok || "OK", annuler: false }).then(() => undefined);
  window.uiConfirm = (message, opts = {}) => enFile({ message, titre: opts.titre, ok: opts.ok || "Confirmer", annuler: opts.annuler || "Annuler", danger: !!opts.danger });
  window.uiPrompt = (message, defaut = "", opts = {}) => enFile({ message, titre: opts.titre, champ: true, defaut, ok: opts.ok || "Valider", annuler: opts.annuler || "Annuler" });
})();
