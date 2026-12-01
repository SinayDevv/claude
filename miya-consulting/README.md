# MIYA Consulting — Landing page + formulaire de qualification

Site statique (HTML/CSS/JS, aucune dépendance) prêt à être hébergé sur **Netlify**.

## Contenu

| Fichier | Rôle |
|---|---|
| `index.html` | Landing page + formulaire de qualification en 5 étapes |
| `rendez-vous.html` | Page des prospects **qualifiés** → réservation Calendly |
| `merci.html` | Page des prospects **non qualifiés** → remerciement |
| `mentions-legales.html` | Mentions légales / RGPD (à compléter) |
| `config.js` | **Seul fichier à modifier** : lien Calendly, seuil de score, lien TikTok |
| `form.js` | Logique du formulaire (étapes, score, envoi) |
| `styles.css` | Design (bleu nuit et or) |

## Mise en ligne sur Netlify (5 min)

1. Va sur [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project** → GitHub → choisis ce dépôt.
2. Réglages de build :
   - **Base directory** : `miya-consulting`
   - **Build command** : *(vide)*
   - **Publish directory** : `miya-consulting`
3. Clique sur **Deploy**.
4. Dans **Site configuration → Forms**, clique sur **Enable form detection**, puis relance un déploiement (*Deploys → Trigger deploy*).
5. Dans **Forms → qualification → Form notifications**, ajoute une **notification par email** pour recevoir chaque nouveau prospect.

> Option sans GitHub : glisse-dépose le dossier `miya-consulting` sur [app.netlify.com/drop](https://app.netlify.com/drop).

## À personnaliser

1. **`config.js`** : remplace `calendlyUrl` et `tiktokUrl` par tes liens.
2. **`mentions-legales.html`** : complète les passages surlignés (SIRET, adresse, email).
3. **Textes** : tout se modifie directement dans `index.html`.

## Le score de qualification

Les 5 étapes : **métier**, **département**, **chiffre d'affaires annuel**, **chantiers en plus par mois**, **coordonnées**.
Chaque réponse rapporte des points (attribut `data-points` dans `index.html`), sur 6 au maximum :

| Question | Points |
|---|---|
| Métier, département | 0 (servent à vérifier la zone) |
| CA annuel | > 300 k€ = 3, 100–300 k€ = 2, < 100 k€ = 1 |
| Chantiers en plus / mois | > 5 = 3, 3–5 = 2, 1–2 = 1, aucun = 0 |

- Score **≥ 3** (réglable dans `config.js`) → **QUALIFIÉ** → page de prise de rendez-vous
- Sinon → **Non qualifié** → page de remerciement

Le score et le statut sont enregistrés avec chaque réponse dans Netlify Forms.

## Suivre d'où viennent tes prospects

Ajoute `?utm_source=` à ton lien, par exemple dans ta bio TikTok :

```
https://ton-site.netlify.app/?utm_source=tiktok
```

La valeur apparaît dans le champ **source** de chaque réponse.
