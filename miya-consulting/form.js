(function () {
  var CONFIG = window.MIYA_CONFIG || {};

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
  var privacy = document.getElementById("qf-privacy");
  var errorBox = document.getElementById("qf-error");
  var autreField = document.getElementById("autre-field");
  var autreInput = form.elements["metier_autre"];

  // Source du trafic (le lien /tiktok ajoute ?utm_source=tiktok)
  var params = new URLSearchParams(window.location.search);
  var ref = "direct";
  try { if (document.referrer) ref = new URL(document.referrer).hostname; } catch (e) {}
  form.elements["source"].value = params.get("utm_source") || params.get("source") || ref;

  function showError(msg) { errorBox.textContent = msg; errorBox.classList.add("show"); }
  function clearError() { errorBox.textContent = ""; errorBox.classList.remove("show"); }
  function isLast() { return current === total - 1; }

  function autreChoisi() {
    var r = form.querySelector('input[name="metier"]:checked');
    return !!(r && r.hasAttribute("data-autre"));
  }

  function render() {
    steps.forEach(function (s, i) { s.classList.toggle("active", i === current); });
    bar.style.width = Math.round(((current + 1) / total) * 100) + "%";
    count.textContent = "Étape " + (current + 1) + " sur " + total;
    btnBack.hidden = current === 0;
    // Étape métier : on avance en touchant une réponse, sauf pour « Autre » où il faut écrire son métier
    btnNext.hidden = current === 0 && !autreChoisi();
    btnNext.textContent = isLast() ? "Vérifier ma zone" : "Suivant →";
    btnNext.classList.toggle("btn-gold", isLast());
    privacy.hidden = !isLast();
    clearError();
    var first = steps[current].querySelector('input[type="text"], input[type="tel"]');
    if (first && current > 0 && window.matchMedia("(pointer: fine)").matches) first.focus({ preventScroll: true });
  }

  function validateStep() {
    var step = steps[current];
    if (current === 0) {
      if (!step.querySelector('input[type="radio"]:checked')) { showError("Choisis ton métier pour continuer."); return false; }
      if (autreChoisi() && !autreInput.value.trim()) { showError("Écris ton métier pour continuer."); autreInput.focus(); return false; }
      return true;
    }
    var fields = step.querySelectorAll("input");
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (!f.checkValidity() || !f.value.trim()) {
        showError(f.type === "tel" ? "Ton numéro ne semble pas valide." : "Merci de remplir tous les champs.");
        f.focus();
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
    if (e.target.name !== "metier") return;
    clearError();
    var autre = autreChoisi();
    autreField.hidden = !autre;
    if (autre) { render(); autreInput.focus(); return; }
    setTimeout(function () { goTo(1); }, 250);
  });
  form.addEventListener("input", clearError);
  form.addEventListener("submit", function (e) { e.preventDefault(); next(); });
  btnBack.addEventListener("click", function () { goTo(current - 1); });

  function showDone() {
    var prenom = form.elements["prenom"].value.trim();
    prenom = prenom.charAt(0).toUpperCase() + prenom.slice(1);
    document.getElementById("done-title").textContent = "C'est noté, " + prenom + ".";
    document.getElementById("done-tel").textContent = form.elements["telephone"].value.trim();

    var wa = document.getElementById("done-wa");
    var num = String(CONFIG.whatsappNumero || "").replace(/[^0-9]/g, "");
    if (num && num.indexOf("33600000000") === -1) {
      var metier = autreChoisi() ? autreInput.value.trim() : form.querySelector('input[name="metier"]:checked').value;
      var msg = "Bonjour, je suis " + prenom + " (" + form.elements["societe"].value.trim() + "), " + metier + " à " + form.elements["zone"].value.trim() + ". Je viens de remplir le formulaire.";
      wa.href = "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
      wa.hidden = false;
    }

    document.getElementById("qf-wrap").hidden = true;
    document.getElementById("qf-done").hidden = false;
    document.getElementById("candidature").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function submit() {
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
        showDone();
      })
      .catch(function () {
        btnNext.disabled = false;
        btnNext.textContent = "Réessayer";
        showError("Oups, l'envoi n'a pas fonctionné. Vérifie ta connexion et réessaie.");
      });
  }

  render();
})();
