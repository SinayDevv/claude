# Site MIYA Consulting

Site statique (HTML, CSS et JavaScript, sans dépendance) prêt à être hébergé sur **Vercel** (ou Netlify).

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

## Mise en ligne sur Vercel (5 min)

1. Sur [vercel.com](https://vercel.com) : **Sign up → Continue with GitHub**.
2. **Add New… → Project** → importe le dépôt `sinaydevv/claude`.
3. Réglages :
   - **Root Directory** : `miya-consulting` (bouton *Edit*)
   - **Framework Preset** : *Other*
   - Pas de commande de build
4. **Deploy** : tu obtiens un lien `https://xxxx.vercel.app`.
5. Le site est sur la branche `claude/epic-thompson-8lklzs` : dans **Settings → Environments → Production → Branch Tracking**,
   mets cette branche (ou fusionne-la dans `main`), puis redéploie.
6. Nom de domaine : **Settings → Domains → Add**, puis copie chez ton vendeur de domaine les réglages DNS que Vercel affiche.

Le lien court `/tiktok` est défini dans `vercel.json`.

> Sur Netlify : mets `netlifyForms: true` dans `config.js` pour enregistrer aussi les prospects dans Netlify Forms
> (Base directory et Publish directory : `miya-consulting`, puis *Forms → Enable form detection*).

## Où retrouver tes prospects pour les rappeler

Le site a 3 formulaires : `qualification` (page TikTok), `site-internet` et `contact`.
Chaque prospect est envoyé dans ton **Google Sheet** (onglet « Prospects ») et tu reçois un **email d'alerte**.

- Colonne **Statut** : À rappeler, Rappelé – pas joint, RDV pris, Client, Pas intéressé.
- Colonne **Notes** : libre.

Le script est dans `google-sheet/Code.gs`. S'il faut le refaire : Google Sheet → **Extensions → Apps Script** → coller le code →
exécuter `installer` → **Déployer → Application Web** (Exécuter en tant que : Moi, Qui a accès : **Tout le monde**) →
copier l'URL `/exec` dans `config.js` (`googleSheetUrl`).
Après chaque modification du script : **Gérer les déploiements → ✏️ → Version : Nouvelle version → Déployer**.

## À personnaliser dans `config.js`

- `email` : ton email affiché sur le site.
- `whatsappNumero` : ton numéro au format `33612345678`. Les boutons WhatsApp apparaissent dès qu'il est rempli.
- `calendlyUrl` : ton lien de prise de rendez-vous. Sans lien, « Réserver un appel » mène au formulaire de contact.
- `googleSheetUrl` : voir ci-dessus.
- `netlifyForms` : `false` sur Vercel, `true` sur Netlify.

## Lien à mettre dans ta bio TikTok

```
https://ton-site.fr/tiktok
```

Ce lien court (défini dans `vercel.json` et `netlify.toml`) envoie vers `candidature.html` et marque la source `tiktok` dans chaque réponse.

Pour d'autres réseaux, ajoute `?utm_source=` au lien, par exemple `candidature.html?utm_source=instagram`.
