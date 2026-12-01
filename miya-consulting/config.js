/* ============================================================
   CONFIGURATION — c'est le seul fichier à modifier
   ============================================================ */
window.MIYA_CONFIG = {
  // Ton email de contact (affiché sur le site)
  email: "yanischarfeddine@gmail.com",

  // Ton numéro WhatsApp au format international, sans le + ni les espaces
  // (ex : 33612345678 pour 06 12 34 56 78).
  // Tant qu'il reste à 33600000000, les boutons WhatsApp sont masqués.
  whatsappNumero: "33600000000",

  // Ton lien Calendly (ou Cal.com) pour les boutons « Réserver un appel ».
  // Tant qu'il n'est pas rempli, ces boutons mènent au formulaire de contact.
  calendlyUrl: "",

  // Adresse du Google Sheet qui enregistre tes prospects (voir README, partie « Google Sheet »).
  googleSheetUrl: "https://script.google.com/macros/s/AKfycbyq56ehRoEdEp4SOEJx8ERP8RSx-gyxpeKWz5d7ldB9Dw2BiKCDiaU5LYAbJbb2jqSN/exec",

  // true seulement si le site est hébergé sur Netlify (enregistre aussi les prospects dans Netlify Forms).
  // Sur Vercel, laisse false : les prospects vont dans le Google Sheet.
  netlifyForms: false
};
