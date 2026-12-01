(function () {
  var CONFIG = window.MIYA_CONFIG || {};
  var SEUIL = Number(CONFIG.seuilQualification) || 7;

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
  form.elements["source"].value =
    params.get("utm_source") || params.get("source") || (document.referrer ? new URL(document.referrer).hostname : "direct");

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.classList.add("show");
  }
  function clearError() {
    errorBox.textContent = "";
    errorBox.classList.remove("show");
  }

  function isLast() { return current === total - 1; }

  function render() {
    steps.forEach(function (s, i) { s.classList.toggle("active", i === current); });
    bar.style.width = Math.round((current / (total - 1)) * 100) + "%";
    count.textContent = "Question " + (current + 1) + " / " + total;
    btnBack.hidden = current === 0;
    btnNext.textContent = isLast() ? "Envoyer ma candidature" : "Continuer →";
    btnNext.className = isLast() ? "btn btn-gold" : "btn btn-navy";
    clearError();
  }

  function validateStep() {
    var step = steps[current];
    var radios = step.querySelectorAll('input[type="radio"]');
    if (radios.length && !step.querySelector('input[type="radio"]:checked')) {
      showError("Choisis une réponse pour continuer.");
      return false;
    }
    var fields = step.querySelectorAll("input:not([type=radio]), textarea");
    for (var i = 0; i < fields.length; i++) {
      if (!fields[i].checkValidity()) {
        var f = fields[i];
        if (f.type === "checkbox") showError("Merci d'accepter d'être recontacté pour envoyer ta candidature.");
        else if (f.type === "email") showError("Ton adresse email ne semble pas valide.");
        else if (f.type === "tel") showError("Ton numéro de téléphone ne semble pas valide.");
        else showError("Merci de remplir tous les champs obligatoires.");
        f.focus();
        return false;
      }
    }
    return true;
  }

  function goTo(i) {
    current = Math.max(0, Math.min(total - 1, i));
    render();
    var first = steps[current].querySelector("textarea, input:not([type=radio]):not([type=hidden])");
    if (first && window.matchMedia("(min-width: 681px)").matches) first.focus({ preventScroll: true });
  }

  function next() {
    if (!validateStep()) return;
    if (isLast()) submit();
    else goTo(current + 1);
  }

  // Avance automatiquement quand on clique sur une réponse
  form.addEventListener("change", function (e) {
    if (e.target.type === "radio") {
      clearError();
      setTimeout(function () { if (!isLast()) goTo(current + 1); }, 280);
    }
  });

  // Raccourcis clavier A, B, C… sur les questions à choix
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" && e.target.type !== "radio") return;
    if (tag === "textarea") return;
    var rect = form.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    var key = e.key.toUpperCase();
    var span = steps[current].querySelector('.choice span[data-key="' + key + '"]');
    if (span) {
      var input = span.previousElementSibling;
      input.checked = true;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (e.key === "Enter" && tag !== "button") {
      e.preventDefault();
      next();
    }
  });

  form.addEventListener("input", clearError);
  btnNext.addEventListener("click", next);
  btnBack.addEventListener("click", function () { goTo(current - 1); });
  form.addEventListener("submit", function (e) { e.preventDefault(); next(); });

  function computeScore() {
    var score = 0;
    form.querySelectorAll('input[type="radio"]:checked').forEach(function (r) {
      score += Number(r.getAttribute("data-points")) || 0;
    });
    return score;
  }

  function submit() {
    var score = computeScore();
    var qualifie = score >= SEUIL;
    form.elements["score"].value = score + " / 12";
    form.elements["statut"].value = qualifie ? "QUALIFIÉ" : "Non qualifié";

    btnNext.disabled = true;
    btnNext.textContent = "Envoi en cours…";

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
            nom: form.elements["nom"].value,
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
