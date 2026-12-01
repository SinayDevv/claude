# MIYA Consulting — Landing page + formulaire de qualification

Site statique (HTML/CSS/JS, aucune dépendance) prêt à être hébergé sur **Netlify**.

## Contenu

| Fichier | Rôle |
|---|---|
| `index.html` | Page d'accueil MIYA Consulting : présentation de l'offre |
| `candidature.html` | Page **réservée aux prospects TikTok** + formulaire en 4 étapes |
| `mentions-legales.html` | Mentions légales / RGPD (à compléter) |
| `config.js` | **Seul fichier à modifier** : numéro WhatsApp |
| `form.js` | Logique du formulaire (étapes, envoi, confirmation) |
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

1. **`config.js`** : mets ton numéro WhatsApp (le bouton apparaît alors sur la confirmation).
2. **`mentions-legales.html`** : complète les passages surlignés (SIRET, adresse, email).
3. **Textes** : tout se modifie directement dans `index.html`.

## Le formulaire

4 étapes, au plus simple :

1. **Ton métier ?** : 10 métiers + « Autre » (un champ apparaît pour l'écrire)
2. **Tu interviens où ?** : département ou ville
3. **Ta boîte** : nom de la société, prénom, nom
4. **On te rappelle sur quel numéro ?** : téléphone, puis bouton « Vérifier ma zone »

Après l'envoi, la personne voit « C'est noté, [prénom] » avec son numéro, un bouton WhatsApp
et des liens vers la page d'accueil. Chaque réponse arrive dans **Netlify → Forms → qualification**.

## Lien à mettre dans ta bio TikTok

```
https://ton-site.fr/tiktok
```

Ce lien court (défini dans `netlify.toml`) envoie vers `candidature.html` et marque la source `tiktok` dans chaque réponse.
Le reste du trafic arrive sur la page d'accueil `index.html`, dont les boutons mènent aussi au formulaire (source `site`).

## Suivre d'autres sources

Pour d'autres réseaux, ajoute `?utm_source=` au lien du formulaire, par exemple pour Instagram :

```
https://ton-site.fr/candidature.html?utm_source=instagram
```

La valeur apparaît dans le champ **source** de chaque réponse.
