(function () {
  var CONFIG = window.MIYA_CONFIG || {};
  var SEUIL = Number(CONFIG.seuilQualification) || 4;

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var form = document.getElementById("qf");
  if (!form) return;

  var steps = Array.prototype.slice.call(form.querySelectorAll(".step"));
  var total = steps.length;
  var current = 0;

  var btnNext = document.getElementById("qf-next");
  var btnBack = document.getElementById("qf-back");
  var bar = document.getElementById("qf-progress");
  var count = document.getElementById("qf-count");
  var errorBox = document.getElementById("qf-error");

  // Source du trafic (ex : ?utm_source=tiktok dans le lien en bio)
  var params = new URLSearchParams(window.location.search);
  var ref = "direct";
  try { if (document.referrer) ref = new URL(document.referrer).hostname; } catch (e) {}
  form.elements["source"].value = params.get("utm_source") || params.get("source") || ref;

  function showError(msg) { errorBox.textContent = msg; errorBox.classList.add("show"); }
  function clearError() { errorBox.textContent = ""; errorBox.classList.remove("show"); }
  function isLast() { return current === total - 1; }

  function render() {
    steps.forEach(function (s, i) { s.classList.toggle("active", i === current); });
    bar.style.width = Math.round(((current + 1) / total) * 100) + "%";
    count.textContent = "Étape " + (current + 1) + " sur " + total;
    btnBack.hidden = current === 0;
    // Les questions à choix avancent toutes seules : le bouton n'apparaît qu'à la dernière étape
    btnNext.hidden = !isLast();
    clearError();
  }

  function validateStep() {
    var step = steps[current];
    if (step.querySelector('input[type="radio"]') && !step.querySelector('input[type="radio"]:checked')) {
      showError("Choisis une réponse pour continuer.");
      return false;
    }
    var fields = step.querySelectorAll("input:not([type=radio])");
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (!f.checkValidity()) {
        if (f.type === "checkbox") showError("Coche la case pour qu'on puisse te rappeler.");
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
    if (e.target.type === "radio") {
      clearError();
      setTimeout(function () { if (!isLast()) goTo(current + 1); }, 260);
    }
  });
  form.addEventListener("input", clearError);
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
            email: form.elements["email"].value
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
