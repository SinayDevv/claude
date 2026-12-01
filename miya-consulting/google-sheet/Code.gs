/**
 * MIYA Consulting : enregistre chaque prospect du site dans ce Google Sheet.
 *
 * Installation (une seule fois) :
 * 1. Crée un Google Sheet vide (ex : "Prospects MIYA").
 * 2. Menu Extensions > Apps Script, colle tout ce fichier à la place du code existant, enregistre.
 * 3. En haut, choisis la fonction "installer" puis clique sur Exécuter et accepte les autorisations
 *    (Google affiche un avertissement "application non validée" : clique sur Paramètres avancés > Accéder).
 * 4. Bouton Déployer > Nouveau déploiement > type "Application Web".
 *    - Exécuter en tant que : Moi
 *    - Qui a accès : Tout le monde
 * 5. Copie l'URL qui finit par /exec.
 * 6. Colle cette URL dans config.js, ligne googleSheetUrl, et remets le site en ligne.
 */

var ONGLET = "Prospects";
// Tu reçois aussi un email à chaque nouveau prospect (laisse "" pour désactiver)
var EMAIL_ALERTE = "yanischarfeddine@gmail.com";
var COLONNES = [
  "Date", "Formulaire", "Source", "Prénom", "Nom", "Entreprise", "Téléphone", "Email",
  "Métier", "Zone", "Sujet / site existant", "Message", "Statut", "Notes"
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var p = (e && e.parameter) || {};
    if (p["bot-field"]) return ok_(); // robot détecté : on ignore

    var feuille = feuille_();
    var metier = p.metier === "Autre" && p.metier_autre ? p.metier_autre : (p.metier || "");
    feuille.appendRow([
      new Date(),
      p.formulaire || p["form-name"] || "",
      p.source || "",
      p.prenom || "",
      p.nom || "",
      p.societe || "",
      "'" + (p.telephone || ""),           // l'apostrophe garde le 0 du début
      p.email || "",
      metier,
      p.zone || "",
      p.sujet || p.site_existant || "",
      p.message || "",
      "À rappeler",
      ""
    ]);
    alerte_(p, metier);
    return ok_();
  } finally {
    lock.releaseLock();
  }
}

function feuille_() {
  var classeur = SpreadsheetApp.getActiveSpreadsheet();
  var feuille = classeur.getSheetByName(ONGLET) || classeur.insertSheet(ONGLET);
  if (feuille.getLastRow() === 0) {
    feuille.appendRow(COLONNES);
    feuille.setFrozenRows(1);
    feuille.getRange(1, 1, 1, COLONNES.length).setFontWeight("bold").setBackground("#0B1B33").setFontColor("#FFFFFF");
    // Liste déroulante pour suivre tes rappels
    var statuts = SpreadsheetApp.newDataValidation()
      .requireValueInList(["À rappeler", "Rappelé – pas joint", "RDV pris", "Client", "Pas intéressé"], true)
      .build();
    feuille.getRange(2, COLONNES.indexOf("Statut") + 1, 1000, 1).setDataValidation(statuts);
  }
  return feuille;
}

function alerte_(p, metier) {
  if (!EMAIL_ALERTE) return;
  var nom = ((p.prenom || "") + " " + (p.nom || "")).trim() || "Sans nom";
  var lignes = [
    "Nouveau prospect sur le site MIYA",
    "",
    "Nom : " + nom,
    "Entreprise : " + (p.societe || "-"),
    "Téléphone : " + (p.telephone || "-"),
    "Email : " + (p.email || "-"),
    "Métier : " + (metier || "-"),
    "Zone : " + (p.zone || "-"),
    "Sujet : " + (p.sujet || p.site_existant || "-"),
    "Message : " + (p.message || "-"),
    "Formulaire : " + (p.formulaire || "-") + " · Source : " + (p.source || "-"),
    "",
    "Tableau : " + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  ];
  MailApp.sendEmail(EMAIL_ALERTE, "Nouveau prospect : " + nom + " (" + (metier || p.formulaire || "site") + ")", lignes.join("\n"));
}

/** Lance cette fonction une fois depuis l'éditeur (bouton Exécuter) pour créer les colonnes et autoriser l'accès. */
function installer() {
  feuille_();
}

function ok_() {
  return ContentService.createTextOutput("ok");
}
