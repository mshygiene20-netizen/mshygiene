# MS Hygiène — Site web officiel

Site vitrine de la société **MS Hygiène** (nettoyage professionnel, désinfection et entretien à Alger et environs). Site statique en HTML/CSS/JavaScript vanilla — aucune dépendance, aucun build nécessaire.

## Pages & sections

- **Accueil** — présentation, chiffres clés animés, badges de confiance
- **Services** — bureaux, industrie, désinfection, domicile, vitrerie, fin de chantier
- **À propos** — histoire, valeurs et processus en 4 étapes
- **Formules & tarifs** — 3 offres avec bascule Mensuel / Annuel (−20 %)
- **Simulateur de devis** — estimation instantanée (surface, type de lieu, fréquence, options) pré-remplissant le formulaire de contact
- **Réalisations** — galerie filtrable par catégorie
- **Témoignages** — carrousel auto avec navigation et swipe
- **FAQ** — accordéon animé
- **Contact** — formulaire validé (téléphone algérien), référence de demande générée, bouton WhatsApp flottant

## Lancer le site

Ouvrir simplement `index.html` dans un navigateur, ou servir le dossier :

```bash
# Python
python3 -m http.server 8000
# puis http://localhost:8000

# ou Node.js
npx serve .
```

## Structure

```
index.html            # Page unique du site
assets/
  css/style.css       # Design system (responsive, animations)
  js/main.js          # Interactions (calculateur, filtres, carrousel, formulaire)
  images/             # Photos (hero, équipe, industriel, résidentiel)
```

## Personnalisation rapide

Les coordonnées ci-dessous sont des **exemples à remplacer par les vraies informations** de l’entreprise (rechercher dans `index.html`) :

- Téléphone / WhatsApp : `0550 12 34 56` (`+213550123456`)
- E-mail : `contact@mshygiene.dz`
- Adresse : Rue des Frères Bouadou, Hydra — Alger
- Tarifs affichés et grille du simulateur dans `assets/js/main.js` (`computeQuote`) et `index.html`

## Déploiement

Le site peut être hébergé tel quel sur n’importe quel hébergeur statique : GitHub Pages, Netlify, Vercel, ou un serveur classique.
