(function () {
  var CONFIG = window.MIYA_CONFIG || {};
  var SEUIL = Number(CONFIG.seuilQualification) || 3;

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var form = document.getElementById("qf");
  if (!form) return;

  // ---------- Liste des départements ----------
  var DEPARTEMENTS = "01 Ain|02 Aisne|03 Allier|04 Alpes-de-Haute-Provence|05 Hautes-Alpes|06 Alpes-Maritimes|07 Ardèche|08 Ardennes|09 Ariège|10 Aube|11 Aude|12 Aveyron|13 Bouches-du-Rhône|14 Calvados|15 Cantal|16 Charente|17 Charente-Maritime|18 Cher|19 Corrèze|2A Corse-du-Sud|2B Haute-Corse|21 Côte-d'Or|22 Côtes-d'Armor|23 Creuse|24 Dordogne|25 Doubs|26 Drôme|27 Eure|28 Eure-et-Loir|29 Finistère|30 Gard|31 Haute-Garonne|32 Gers|33 Gironde|34 Hérault|35 Ille-et-Vilaine|36 Indre|37 Indre-et-Loire|38 Isère|39 Jura|40 Landes|41 Loir-et-Cher|42 Loire|43 Haute-Loire|44 Loire-Atlantique|45 Loiret|46 Lot|47 Lot-et-Garonne|48 Lozère|49 Maine-et-Loire|50 Manche|51 Marne|52 Haute-Marne|53 Mayenne|54 Meurthe-et-Moselle|55 Meuse|56 Morbihan|57 Moselle|58 Nièvre|59 Nord|60 Oise|61 Orne|62 Pas-de-Calais|63 Puy-de-Dôme|64 Pyrénées-Atlantiques|65 Hautes-Pyrénées|66 Pyrénées-Orientales|67 Bas-Rhin|68 Haut-Rhin|69 Rhône|70 Haute-Saône|71 Saône-et-Loire|72 Sarthe|73 Savoie|74 Haute-Savoie|75 Paris|76 Seine-Maritime|77 Seine-et-Marne|78 Yvelines|79 Deux-Sèvres|80 Somme|81 Tarn|82 Tarn-et-Garonne|83 Var|84 Vaucluse|85 Vendée|86 Vienne|87 Haute-Vienne|88 Vosges|89 Yonne|90 Territoire de Belfort|91 Essonne|92 Hauts-de-Seine|93 Seine-Saint-Denis|94 Val-de-Marne|95 Val-d'Oise|971 Guadeloupe|972 Martinique|973 Guyane|974 La Réunion|976 Mayotte".split("|");
  var select = form.elements["departement"];
  DEPARTEMENTS.forEach(function (d) {
    var sp = d.indexOf(" ");
    var opt = document.createElement("option");
    opt.value = d.slice(0, sp) + " · " + d.slice(sp + 1);
    opt.textContent = d.slice(0, sp) + " — " + d.slice(sp + 1);
    select.appendChild(opt);
  });

  var steps = Array.prototype.slice.call(form.querySelectorAll(".step"));
  var total = steps.length;
  var current = 0;

  var btnNext = document.getElementById("qf-next");
  var btnBack = document.getElementById("qf-back");
  var bar = document.getElementById("qf-progress");
  var count = document.getElementById("qf-count");
  var recap = document.getElementById("qf-recap");
  var errorBox = document.getElementById("qf-error");

  // Source du trafic (ex : ?utm_source=tiktok dans le lien en bio)
  var params = new URLSearchParams(window.location.search);
  var ref = "direct";
  try { if (document.referrer) ref = new URL(document.referrer).hostname; } catch (e) {}
  form.elements["source"].value = params.get("utm_source") || params.get("source") || ref;

  function showError(msg) { errorBox.textContent = msg; errorBox.classList.add("show"); }
  function clearError() { errorBox.textContent = ""; errorBox.classList.remove("show"); }
  function isLast() { return current === total - 1; }
  function hasRadios(i) { return !!steps[i].querySelector('input[type="radio"]'); }

  function checkedValue(name) {
    var r = form.querySelector('input[name="' + name + '"]:checked');
    return r ? r.value : "";
  }

  // Choix "Autre" : un champ apparaît pour écrire son métier
  var autreField = document.getElementById("autre-field");
  var autreInput = form.elements["metier_autre"];
  function autreChoisi() {
    var r = form.querySelector('input[name="metier"]:checked');
    return !!(r && r.hasAttribute("data-autre"));
  }
  function metierLabel() {
    return autreChoisi() ? (autreInput.value.trim() || "Autre") : checkedValue("metier");
  }
  function syncAutre() {
    var on = autreChoisi();
    if (autreField) autreField.hidden = !on;
    if (autreInput) autreInput.required = on;
  }

  // Petit rappel "Couvreur · 69" en haut de la carte
  function renderRecap() {
    recap.textContent = "";
    var items = [metierLabel(), select.value ? select.value.split(" · ")[0] : ""];
    items.forEach(function (t) {
      if (!t) return;
      var s = document.createElement("span");
      s.textContent = t;
      recap.appendChild(s);
    });
  }

  function render() {
    steps.forEach(function (s, i) { s.classList.toggle("active", i === current); });
    bar.style.width = Math.round(((current + 1) / total) * 100) + "%";
    count.textContent = "Étape " + (current + 1) + " sur " + total;
    btnBack.hidden = current === 0;
    // Les questions à choix avancent toutes seules : le bouton n'apparaît que pour les autres étapes
    btnNext.hidden = hasRadios(current) && !(current === 0 && autreChoisi());
    btnNext.textContent = isLast() ? "Vérifier ma zone" : "Continuer";
    btnNext.classList.toggle("btn-gold", isLast());
    renderRecap();
    clearError();
  }

  function validateStep() {
    var step = steps[current];
    if (hasRadios(current) && !step.querySelector('input[type="radio"]:checked')) {
      showError("Choisis une réponse pour continuer.");
      return false;
    }
    var fields = step.querySelectorAll("input:not([type=radio]), select");
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (!f.checkValidity() || (f === autreInput && f.required && !f.value.trim())) {
        if (f.type === "checkbox") showError("Coche la case pour qu'on puisse te rappeler.");
        else if (f.tagName === "SELECT") showError("Choisis ton département.");
        else if (f === autreInput) showError("Écris ton métier pour continuer.");
        else if (f.type === "email") showError("Ton adresse email ne semble pas valide.");
        else if (f.type === "tel") showError("Ton numéro de téléphone ne semble pas valide.");
        else showError("Merci de remplir tous les champs.");
        if (f.type !== "checkbox") f.focus();
        return false;
      }
    }
    return true;
  }

  function goTo(i) {
    current = Math.max(0, Math.min(total - 1, i));
    render();
  }

  function next() {
    if (!validateStep()) return;
    if (isLast()) submit();
    else goTo(current + 1);
  }

  form.addEventListener("change", function (e) {
    if (e.target.name === "metier") {
      syncAutre();
      if (autreChoisi()) {
        clearError();
        render();
        autreInput.focus();
        return;
      }
    }
    if (e.target.type === "radio" || (e.target === select && select.value)) {
      clearError();
      renderRecap();
      setTimeout(function () { if (!isLast()) goTo(current + 1); }, 260);
    }
  });
  form.addEventListener("input", function (e) {
    clearError();
    if (e.target === autreInput) renderRecap();
  });
  form.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target === autreInput) { e.preventDefault(); next(); }
  });
  form.addEventListener("submit", function (e) { e.preventDefault(); next(); });
  btnNext.addEventListener("click", next);
  btnBack.addEventListener("click", function () { goTo(current - 1); });

  // Score = somme des points des réponses ; max = somme des meilleurs points de chaque question
  function computeScore() {
    var score = 0, max = 0, groups = {};
    form.querySelectorAll('input[type="radio"]').forEach(function (r) {
      var pts = Number(r.getAttribute("data-points")) || 0;
      groups[r.name] = Math.max(groups[r.name] || 0, pts);
      if (r.checked) score += pts;
    });
    Object.keys(groups).forEach(function (k) { max += groups[k]; });
    return { score: score, max: max };
  }

  function submit() {
    var s = computeScore();
    var qualifie = s.score >= SEUIL;
    form.elements["score"].value = s.score + " / " + s.max;
    form.elements["statut"].value = qualifie ? "QUALIFIÉ" : "Non qualifié";

    btnNext.disabled = true;
    btnNext.textContent = "Envoi…";

    var data = new URLSearchParams(new FormData(form)).toString();

    // En mode aperçu, rien n'est envoyé (utile pour tester le parcours)
    var envoi = CONFIG.modeApercu
      ? Promise.resolve({ ok: true })
      : fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: data
        });

    envoi
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        try {
          sessionStorage.setItem("miya_lead", JSON.stringify({
            prenom: form.elements["prenom"].value,
            email: form.elements["email"].value,
            metier: metierLabel(),
            departement: select.value
          }));
        } catch (err) { /* stockage indisponible : pas grave */ }
        window.location.href = qualifie ? "rendez-vous.html" : "merci.html";
      })
      .catch(function () {
        btnNext.disabled = false;
        btnNext.textContent = "Réessayer";
        showError("Oups, l'envoi n'a pas fonctionné. Vérifie ta connexion et réessaie.");
      });
  }

  render();
})();
