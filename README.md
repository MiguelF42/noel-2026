# Cadeau de Noël

Page statique pour choisir un cadeau parmi trois. HTML, CSS et JavaScript, sans compilation.

## Voir le site en local

Ouvrir `index.html` dans un navigateur.

## Publier sur GitHub Pages

1. Créer sur GitHub un dépôt **vide** dédié (par exemple `noel-2026`). Avec une offre gratuite, il doit être public.
2. Depuis ce dossier :

   ```sh
   git init -b main
   git add .
   git status        # le dossier activites/ ne doit PAS apparaître
   git commit -m "Site cadeau de Noël"
   git remote add origin git@github.com:<votre-compte>/noel-2026.git
   git push -u origin main
   ```

3. Sur GitHub : **Settings → Pages → Deploy from a branch**, branche `main`, dossier `/ (root)`.
4. Après une à deux minutes, le site est à l'adresse `https://<votre-compte>.github.io/noel-2026/`.

Le dossier `activites/` ne doit jamais être publié : les pages enregistrées contiennent des données de compte.

## Modifier

| Quoi | Où |
| --- | --- |
| Textes et photos | `index.html` |
| Couleurs et mise en page | `css/style.css` (variables en tête de fichier) |
| Destinataire du SMS, WhatsApp ou e-mail | `js/config.js` (facultatif, visible publiquement) |

Les photos appartiennent à leurs auteurs et établissements respectifs. Le site est destiné à un usage familial.
