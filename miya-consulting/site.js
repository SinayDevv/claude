/* Fonctions communes à toutes les pages : menu mobile, liens de contact,
   envoi des formulaires simples (contact, site internet) et copie vers Google Sheet. */
(function () {
  var CONFIG = window.MIYA_CONFIG || {};

  // Année du pied de page
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Email
  if (CONFIG.email) {
    document.querySelectorAll("[data-email]").forEach(function (a) {
      a.href = "mailto:" + CONFIG.email;
      if (!a.hasAttribute("data-keep-text")) a.textContent = CONFIG.email;
    });
  }

  // WhatsApp (masqué tant que le numéro n'est pas configuré)
  var wa = String(CONFIG.whatsappNumero || "").replace(/[^0-9]/g, "");
  var waOk = wa && wa !== "33600000000";
  document.querySelectorAll("[data-wa]").forEach(function (el) {
    if (waOk) {
      var msg = el.getAttribute("data-wa") || "Bonjour, je vous contacte depuis votre site.";
      el.href = "https://wa.me/" + wa + "?text=" + encodeURIComponent(msg);
    } else {
      (el.closest("[data-wa-block]") || el).hidden = true;
    }
  });

  // « Réserver un appel » : Calendly si configuré, sinon formulaire de contact
  document.querySelectorAll("[data-cal]").forEach(function (a) {
    if (CONFIG.calendlyUrl) { a.href = CONFIG.calendlyUrl; a.target = "_blank"; a.rel = "noopener"; }
    else { a.href = "contact.html#formulaire"; }
  });

  // Menu mobile
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  // Source du trafic (ex : ?utm_source=instagram)
  var params = new URLSearchParams(window.location.search);
  var ref = "direct";
  try { if (document.referrer) ref = new URL(document.referrer).hostname; } catch (e) {}
  var source = params.get("utm_source") || params.get("source") || ref;

  // Envoi d'un formulaire : Netlify Forms + copie dans Google Sheet si configuré
  window.MIYA_envoyer = function (form) {
    var data = new URLSearchParams(new FormData(form));
    if (CONFIG.modeApercu) return Promise.resolve({ ok: true });

    var envois = [];

    // 1. Google Sheet (marche chez n'importe quel hébergeur : Vercel, Netlify, Hostinger…)
    if (CONFIG.googleSheetUrl) {
      var copie = new URLSearchParams(data);
      copie.set("formulaire", form.getAttribute("name"));
      envois.push(fetch(CONFIG.googleSheetUrl, { method: "POST", mode: "no-cors", body: copie }));
    }

    // 2. Netlify Forms (seulement si le site est hébergé sur Netlify)
    if (CONFIG.netlifyForms) {
      envois.push(fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: data.toString()
      }).then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res; }));
    }

    if (!envois.length) return Promise.reject(new Error("Aucune destination configurée"));
    return Promise.all(envois);
  };

  // Formulaires simples (une seule étape)
  document.querySelectorAll("form[data-simple]").forEach(function (form) {
    var src = form.elements["source"];
    if (src) src.value = source;
    var err = form.querySelector(".form-error");
    var btn = form.querySelector('button[type="submit"]');
    var done = document.getElementById(form.getAttribute("data-simple"));

    form.addEventListener("input", function () { if (err) err.textContent = ""; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fields = form.querySelectorAll("input, select, textarea");
      for (var i = 0; i < fields.length; i++) {
        var f = fields[i];
        if (f.type === "hidden" || f.name === "bot-field") continue;
        if (!f.checkValidity() || (f.required && !f.value.trim())) {
          if (err) err.textContent = f.type === "tel" ? "Ce numéro ne semble pas valide." : f.type === "email" ? "Cet email ne semble pas valide." : "Merci de remplir les champs obligatoires.";
          f.focus();
          return;
        }
      }
      var label = btn.textContent;
      btn.disabled = true; btn.textContent = "Envoi…";
      window.MIYA_envoyer(form).then(function () {
        form.hidden = true;
        if (done) {
          var p = done.querySelector("[data-prenom]");
          var prenom = form.elements["prenom"] ? form.elements["prenom"].value.trim() : "";
          if (p && prenom) p.textContent = ", " + prenom.charAt(0).toUpperCase() + prenom.slice(1);
          done.hidden = false;
        }
      }).catch(function () {
        btn.disabled = false; btn.textContent = label;
        if (err) err.textContent = "L'envoi n'a pas fonctionné. Vérifiez votre connexion et réessayez.";
      });
    });
  });
})();
