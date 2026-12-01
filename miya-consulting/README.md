# Site MIYA Consulting

Site statique (HTML, CSS et JavaScript, sans dépendance) prêt à être hébergé sur **Netlify**.

## Les pages

| Fichier | Rôle |
|---|---|
| `index.html` | Accueil : les deux offres, la méthode, l'exclusivité par zone, la FAQ |
| `sites-internet.html` | Offre site internet à 35 €/mois + formulaire de demande |
| `contact.html` | Toutes les façons de vous joindre + formulaire de contact |
| `candidature.html` | Page **réservée aux prospects TikTok** (formulaire en 4 étapes) |
| `mentions-legales.html` | Mentions légales et confidentialité |
| `config.js` | **Seul fichier à modifier** : email, WhatsApp, Calendly, Google Sheet |
| `site.js` | Menu mobile, liens de contact, envoi des formulaires |
| `form.js` | Formulaire en 4 étapes de la page TikTok |
| `styles.css` | Design (bleu nuit et or) |
| `google-sheet/Code.gs` | Script à coller dans Google Sheets pour enregistrer les prospects |

## Mise en ligne sur Netlify (5 min)

1. Sur [app.netlify.com](https://app.netlify.com) : **Add new site → Import an existing project** → GitHub → ce dépôt.
2. Réglages : **Base directory** `miya-consulting`, **Build command** vide, **Publish directory** `miya-consulting`.
3. **Deploy**.
4. **Site configuration → Forms → Enable form detection**, puis relance un déploiement.
5. **Forms → Form notifications → Add notification → Email notification** : mets ton email pour être prévenu à chaque prospect.

## Où retrouver tes prospects pour les rappeler

Le site a 3 formulaires : `qualification` (page TikTok), `site-internet` et `contact`.

**1. Netlify (automatique)**
Chaque réponse est enregistrée dans **Netlify → Forms**. Tu peux les consulter et les exporter en CSV.
Avec la notification email (étape 5 ci-dessus), tu reçois chaque prospect dans ta boîte mail dès qu'il valide.

**2. Google Sheet (recommandé pour suivre tes rappels)**
Chaque prospect est ajouté en une ligne, avec une colonne **Statut** (À rappeler, Rappelé – pas joint, RDV pris, Client, Pas intéressé) et une colonne **Notes**.

1. Crée un Google Sheet vide.
2. **Extensions → Apps Script**, colle le contenu de `google-sheet/Code.gs`, enregistre.
3. **Déployer → Nouveau déploiement → Application Web** : « Exécuter en tant que : Moi », « Qui a accès : Tout le monde ».
4. Copie l'URL qui finit par `/exec` et colle-la dans `config.js` (ligne `googleSheetUrl`).
5. Remets le site en ligne (un `git push` suffit si Netlify est relié à GitHub).

## À personnaliser dans `config.js`

- `email` : ton email affiché sur le site.
- `whatsappNumero` : ton numéro au format `33612345678`. Les boutons WhatsApp apparaissent dès qu'il est rempli.
- `calendlyUrl` : ton lien de prise de rendez-vous. Sans lien, « Réserver un appel » mène au formulaire de contact.
- `googleSheetUrl` : voir ci-dessus.

## Lien à mettre dans ta bio TikTok

```
https://ton-site.fr/tiktok
```

Ce lien court (défini dans `netlify.toml`) envoie vers `candidature.html` et marque la source `tiktok` dans chaque réponse.

Pour d'autres réseaux, ajoute `?utm_source=` au lien, par exemple `candidature.html?utm_source=instagram`.
