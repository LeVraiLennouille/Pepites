# Template de site multi-pages

Template de site vitrine en HTML, CSS et JavaScript. Les pages sont assemblées à partir de **composants** (balises personnalisées `<c-…>`), toute l'apparence (thème clair et sombre compris) est pilotée par des **variables CSS**, et tous les textes sont dans des **fichiers de traduction** par langue, et un script de build génère un site **statique** multilingue avec `<head>` complet (SEO, Open Graph, favicon, données structurées) et `sitemap.xml`.

Les textes sont en Lorem ipsum (sauf la section PÉPITE, rédigée en français et en anglais) et toutes les images viennent de `picsum.photos`, à remplacer par ton contenu.## Sommaire

1. [Démarrage rapide](#démarrage-rapide)
2. [Structure des fichiers](#structure-des-fichiers)
3. [Comment fonctionnent les composants](#comment-fonctionnent-les-composants)
4. [Configurer le site](#configurer-le-site)
5. [Multilingue](#multilingue)
6. [Détection de la langue du navigateur](#détection-de-la-langue-du-navigateur)
7. [Thème sombre](#thème-sombre)
8. [Générer le site (build)](#générer-le-site-build)
9. [Sitemap automatique (Jekyll / GitHub Pages)](#sitemap-automatique-jekyll--github-pages)
10. [Données structurées](#données-structurées)
11. [Catalogue des composants](#catalogue-des-composants)
12. [Guide de style](#guide-de-style)
13. [Formulaires](#formulaires)
14. [Personnaliser le design](#personnaliser-le-design)
15. [Ajouter une page](#ajouter-une-page)
16. [Créer un nouveau composant](#créer-un-nouveau-composant)
17. [Remplacer les images](#remplacer-les-images)
18. [Comportements JavaScript](#comportements-javascript)
19. [Publication](#publication)
20. [Limites à connaître](#limites-à-connaître)

## Démarrage rapide

**Pour développer** : place les fichiers dans un même dossier et ouvre `index.html` dans ton navigateur. Aucun serveur ni installation n'est nécessaire. Les composants, les traductions et le `<head>` sont assemblés directement par le navigateur. Pour voir une autre langue, ajoute `?lang=en` à l'adresse de la page.

**Pour publier** : lance le build avec [Node.js](https://nodejs.org) (version 16 ou plus récente) :

```bash
node build.js
```

Le dossier `dist/` contient alors le site final, dans toutes les langues, à déposer sur ton hébergement.

Une connexion internet est nécessaire pour afficher les images (`picsum.photos`) et les polices (Google Fonts).

## Structure des fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Accueil : héros, bandeau défilant, services, avis, logos clients, newsletter, appel à l'action |
| `services.html` | Services détaillés, étapes de travail, tarifs |
| `portfolio.html` | Bandeau de chiffres et réalisations avec filtres et lightbox |
| `a-propos.html` | Présentation, chiffres animés, valeurs, section PÉPITE (onglets et modale), frise, équipe, outils |
| `contact.html` | Formulaire de contact, coordonnées, FAQ |
| `mentions-legales.html`, `cgv.html`, `confidentialite.html` | Pages légales |
| `404.html` | Page d'erreur |
| `styleguide.html` | Guide de style : palette, typographie et tous les composants avec leurs variantes (voir [Guide de style](#guide-de-style)) |
| `site.config.js` | **Configuration du site** (sans texte) : URL, langues, menu, formulaires, SEO par page |
| `lang/fr.js`, `lang/en.js` | **Tous les textes** du site, un fichier par langue |
| `components.js` | Composants, traductions, expansion des balises `<c-…>`, `<head>` et données structurées |
| `script.js` | Comportements : menu, animations, compteurs, slider, filtres, lightbox, onglets, modales, formulaires, transitions |
| `style.css` | Variables, base, composants et règles responsive |
| `_config.yml` | Configuration Jekyll pour GitHub Pages (sitemap automatique). **Générée par `build.js`**, ne pas modifier à la main |
| `build.js` | Script de build : pages statiques par langue, `<head>`, `sitemap.xml`, `robots.txt` |
| `package.json` | Permet de lancer `npm run build` |

## Comment fonctionnent les composants

Une page contient des balises `<c-…>` à la place du HTML répété, et des clés de traduction `{{cle}}` à la place des textes. Les balises et les clés sont remplacées par leur contenu réel, soit dans le navigateur (développement), soit par `build.js` (publication).

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="style.css">
</head>
<body>
<c-layout>
  <c-page-header title="{{ma-page.titre}}" accent="{{ma-page.accent}}" text="{{ma-page.texte}}"></c-page-header>

  <c-section>
    <c-grid type="services">
      <c-service-card icon="🚀" title="{{ma-page.card.titre}}" text="{{ma-page.card.texte}}" label="{{ma-page.card.lien}}" href="services.html"></c-service-card>
    </c-grid>
  </c-section>
</c-layout>
<script src="site.config.js"></script>
<script src="lang/fr.js"></script>
<script src="lang/en.js"></script>
<script src="components.js"></script>
<script src="script.js"></script>
</body>
</html>
```

Règles à respecter :

- Toujours écrire la balise fermante : `<c-btn …></c-btn>`, jamais `<c-btn … />`.
- Les scripts se chargent dans cet ordre, en fin de `<body>`, après `</c-layout>` : `site.config.js`, un fichier `lang/xx.js` par langue, `components.js`, puis `script.js`.
- Les composants peuvent être imbriqués, y compris un composant dans un composant du même type (une grille dans une grille). Ceux qui acceptent du contenu à l'intérieur sont signalés « avec contenu » dans le catalogue.
- Un attribut sans valeur compte comme activé (par exemple `arrow`, `narrow`, `featured`, `required`).
- L'attribut `reveal` active l'animation d'apparition au scroll : `reveal=""` (sans délai) ou `reveal="1"` à `reveal="4"` (délai progressif).
- Le `<head>` des pages sources ne contient que le strict minimum. Le titre, la description, le favicon, les balises Open Graph et les données structurées sont générés.
- Dans les textes des fichiers de langue, évite le guillemet droit `"` : il casserait les attributs HTML. Utilise `«` `»` ou `’`.

## Configurer le site

`site.config.js` regroupe les données de structure de ton site, **sans aucun texte**. Une modification s'applique partout.

| Clé | Contenu |
| --- | --- |
| `url` | URL de production, sans slash final (liens canoniques, sitemap, données structurées) |
| `favicon` | Un emoji utilisé comme favicon |
| `themeColor`, `themeColorDark` | Couleur de la barre du navigateur sur mobile, en thème clair et en thème sombre |
| `ogImage` | Image de partage sur les réseaux sociaux (1200 × 630 recommandé) |
| `logo` | URL du logo, utilisée dans les données structurées |
| `sitemap` | `'jekyll'` (par défaut) : le sitemap est généré automatiquement par Jekyll sur GitHub Pages. `'build'` : `build.js` écrit lui-même `sitemap.xml` (voir [Sitemap automatique](#sitemap-automatique-jekyll--github-pages)) |
| `outDir` | Dossier de sortie du build : `'dist'` par défaut, ou `'docs'` pour GitHub Pages. Il est **vidé à chaque build** : ne mets rien d'autre dedans |
| `exclude` | Pages sources à ne pas publier dans `dist/` (par défaut : `styleguide.html`) |
| `business` | Informations de l'entreprise pour les données structurées `LocalBusiness` |
| `person` | Informations de la personne pour les données structurées `Person` |
| `defaultLang` | Langue par défaut, publiée à la racine du site |
| `languages` | Langues disponibles : `code: { label, locale }` |
| `nav` | Liens du menu : `['fichier.html', 'cle.de.traduction']` |
| `cta` | Bouton d'action du menu (le bouton plein, à droite) |
| `services` | Clés de traduction de la colonne « services » du footer |
| `legal` | Liens légaux du footer |
| `contact` | Lignes de la carte de contact : `[emoji, cleLibelle, cleTexte]` |
| `socials` | Réseaux affichés : `instagram`, `linkedin`, `facebook` |
| `form` | Envoi des formulaires : `endpoint` et `mailto` (voir [Formulaires](#formulaires)) |
| `pages` | Réglages de chaque page : `priority` (0 à 1, pour le sitemap), `noindex: true`, et `schema` (données structurées supplémentaires : `['LocalBusiness']` ou `['Person']`) |

Le lien actif du menu est détecté automatiquement d'après le nom du fichier de la page.

Les tracés SVG des icônes de réseaux sont dans `components.js` (constante `ICONS`).

## Multilingue

Tous les textes sont dans `lang/xx.js` (un fichier par langue). Chaque fichier contient les mêmes clés :

```js
"index.hero.badge": "Texte du badge",
"nav.contact": "Contact",
"seo.index.title": "Titre de la page d'accueil"
```

Les pages utilisent ces clés avec la syntaxe `{{cle}}`, dans les attributs comme dans le contenu : `<c-btn label="{{nav.contact}}">` ou `<p>{{about.p.1}}</p>`. Les clés `seo.<page>.title` et `seo.<page>.description` fournissent le titre et la description de chaque page.

Clés communes à toutes les pages :

| Préfixe | Usage |
| --- | --- |
| `site.*` | Nom du site, libellé d'accessibilité |
| `nav.*`, `footer.*`, `legal.*`, `contact.*` | Menu, footer, liens légaux, carte de contact |
| `form.*` | Messages des formulaires : champ requis, email invalide, envoi en cours, erreur d'envoi, objet du mail |
| `ui.*` | Libellés des boutons : fermer, retour en haut, précédent, suivant, sélecteur de langue, bascule du thème |
| `ui.langbanner.*` | Textes du bandeau de proposition de langue (voir plus bas) |
| `seo.*` | Titres et descriptions des pages |

**Résultat du build** : la langue par défaut est publiée à la racine (`dist/services.html`), les autres dans un dossier (`dist/en/services.html`). Chaque page reçoit des liens `hreflang` vers ses traductions, et le sitemap les référence.

**Sélecteur de langue** : il apparaît dans le menu dès que `languages` compte au moins deux langues, et renvoie vers la même page dans l'autre langue.

**Ajouter une langue** :

1. Copie `lang/en.js` en `lang/de.js` et traduis les valeurs, y compris les trois clés `ui.langbanner.*`, qui s'affichent dans cette langue aux visiteurs concernés.
2. Ajoute `de: { label: 'DE', locale: 'de_DE' }` dans `languages` de `site.config.js`.
3. Ajoute `<script src="lang/de.js"></script>` dans chaque page source, avant `components.js`.

Si une clé manque dans une langue, la clé elle-même s'affiche dans la page et `node build.js` la signale dans la console.

## Détection de la langue du navigateur

Quand la langue du navigateur d'un visiteur correspond à une autre langue du site que celle de la page affichée, un bandeau discret lui propose de passer dans sa langue. **Il n'y a aucune redirection automatique** : le visiteur reste maître de son choix.

- Le bandeau est rédigé dans la langue proposée : une page française affiche « This page is also available in English. » à un visiteur anglophone.
- Il comporte un bouton pour changer de langue et une croix pour le fermer.
- Le choix est mémorisé dans le navigateur (clé `lang-choice`) : fermer le bandeau, l'utiliser ou cliquer sur le sélecteur de langue du menu l'empêche de réapparaître.
- Un navigateur dont la langue n'est pas disponible sur le site ne voit aucun bandeau.
- Le bandeau fonctionne avec autant de langues que tu en déclares dans `languages`, à condition que chaque fichier `lang/xx.js` contienne les clés `ui.langbanner.text`, `ui.langbanner.switch` et `ui.langbanner.close`.

## Thème sombre

Le site propose un thème clair et un thème sombre :

- Au premier passage, il suit la préférence du système du visiteur (`prefers-color-scheme`).
- Le bouton ☀️ / 🌙 du menu bascule entre les deux. Le choix est mémorisé (clé `theme`) et s'applique à toutes les pages.
- Sur le site publié, un petit script placé dans le `<head>` applique le thème avant l'affichage : pas de flash de la mauvaise couleur.

Le thème repose sur des variables sémantiques de `style.css` :

| Variable | Usage |
| --- | --- |
| `--rgb-bg` | Fond de page |
| `--rgb-card` | Fond des cartes, champs, pastilles |
| `--rgb-surface` | Fond des sections alternées et bordures de cartes |
| `--rgb-text` | Couleur du texte |
| `--rgb-heading` | Titres et libellés colorés (vert foncé en clair, vert clair en sombre) |
| `--rgb-muted`, `--rgb-soft`, `--rgb-quote` | Textes secondaires |
| `--rgb-primary-light` | Décors, bordures et fonds doux |

Les valeurs du thème sombre sont dans le bloc `:root[data-theme="dark"]`, juste après `:root`. Pour changer l'ambiance sombre, modifie uniquement ce bloc. Les images de contenu sont légèrement atténuées en thème sombre (variable `--image-brightness`, 0,85 par défaut) pour ne pas éblouir sur fond sombre. Mets-la à `1` pour les désactiver. Le logo du menu, du pied de page et du loader ne sont pas atténués.

Les couleurs de marque (`--rgb-brand`, `--rgb-accent`) et le blanc des textes sur fonds colorés restent identiques dans les deux thèmes.

Pour forcer un thème sans bouton, retire `<button class="theme-toggle">` du composant `c-nav` dans `components.js` et fixe `data-theme` sur `<html>`.

## Générer le site (build)

```bash
node build.js
```

(ou `npm run build`). Le script crée le dossier de sortie (`dist/` par défaut, clé `outDir`) avec :

- **Les pages en HTML final**, une version par langue : composants et traductions déjà assemblés, le contenu s'affiche même sans JavaScript.
- **Un `<head>` complet** pour chaque page : `<title>`, description, lien canonique, liens `hreflang`, favicon, `theme-color`, balises Open Graph et Twitter, données structurées JSON-LD, et `noindex` si demandé.
- **Le sitemap**, selon la clé `sitemap` : soit une configuration Jekyll qui le génère au déploiement (par défaut), soit un `sitemap.xml` écrit par le build (voir [Sitemap automatique](#sitemap-automatique-jekyll--github-pages)).
- **`robots.txt`** : autorise l'indexation et pointe vers le sitemap.
- Les fichiers `style.css` et `script.js`.

Pense à renseigner `url` dans `site.config.js` avant de publier : c'est elle qui sert de base aux liens canoniques, au sitemap et aux données structurées.

Le titre d'une page est `titre | nom du site` (sauf pour l'accueil, qui affiche seulement le titre).

## Sitemap automatique (Jekyll / GitHub Pages)

GitHub Pages utilise Jekyll pour publier les sites. Le plugin `jekyll-sitemap`, pris en charge par GitHub Pages, génère alors `sitemap.xml` tout seul à chaque déploiement : il liste toutes les pages HTML du site, dans toutes les langues, sans que tu aies à y penser.

C'est le mode par défaut (`sitemap: 'jekyll'` dans `site.config.js`). À chaque `node build.js`, le build écrit la configuration Jekyll nécessaire :

- `_config.yml` à la racine du projet, pour publier directement les sources ;
- `<outDir>/_config.yml` dans le dossier de sortie, pour publier le site construit.

Les deux reprennent l'URL de `site.config.js` (clé `url`) : pour un site de projet GitHub comme `https://moncompte.github.io/mon-site`, le domaine devient `url` et le chemin `baseurl` automatiquement. Les pages `noindex` (comme la 404, déjà exclue par le plugin) sont retirées du sitemap.

### Trois façons de publier

**A. Publier directement les sources** (le plus simple)

1. Dépose tous les fichiers du template à la racine du dépôt.
2. Sur GitHub : *Settings* → *Pages* → *Deploy from a branch* → branche `main`, dossier `/ (root)`.
3. GitHub construit le site avec Jekyll et ajoute `sitemap.xml` et `robots.txt`.

Les pages sont alors assemblées par le navigateur (voir [Limites à connaître](#limites-à-connaître)), et seules les pages de la langue par défaut sont dans le sitemap. `_config.yml` exclut automatiquement `build.js`, `package.json`, `README.md` et `styleguide.html` du site publié.

**B. Publier le site construit** (recommandé : pages complètes, une version par langue)

1. Dans `site.config.js`, mets `outDir: 'docs'`.
2. Lance `node build.js` et envoie le dossier `docs/` sur GitHub avec le reste du projet.
3. Sur GitHub : *Settings* → *Pages* → *Deploy from a branch* → branche `main`, dossier `/docs`.
4. Jekyll traite le dossier `docs/` et ajoute `sitemap.xml` avec toutes les pages de toutes les langues.

**C. Générer le sitemap par le build** : avec `sitemap: 'build'`, `build.js` écrit lui-même `sitemap.xml` (avec les priorités et les alternatives de langue) et ajoute un fichier `.nojekyll` pour que GitHub Pages ne lance pas Jekyll. Utilise ce mode si tu publies ailleurs que sur GitHub Pages, ou avec une GitHub Action personnalisée.

### Ce que Jekyll ne fait pas

| Point | Détail |
| --- | --- |
| Priorités | `jekyll-sitemap` n'écrit pas de `<priority>` : la clé `priority` de `pages` n'est utilisée qu'avec `sitemap: 'build'`. |
| Alternatives de langue | Le sitemap Jekyll ne contient pas les liens `hreflang`. Ils restent présents dans le `<head>` de chaque page, ce que Google accepte de la même façon. |
| Date de mise à jour | `<lastmod>` reprend la date des fichiers au moment du déploiement, pas la date de ta dernière modification. |
| Dépôt avec GitHub Actions | Le plugin ne tourne que si GitHub Pages construit le site avec Jekyll (déploiement depuis une branche). Avec un workflow personnalisé sans Jekyll, utilise le mode `'build'`. |

Un fichier de page ne doit jamais commencer par `---` : Jekyll le traiterait comme un modèle et viderait les clés de traduction `{{cle}}`. Les pages du template n'en ont pas, donc Jekyll les copie sans les modifier.

### Vérifier

Après le déploiement, ouvre `https://ton-site/sitemap.xml` : toutes les pages publiées doivent y figurer. Déclare ensuite cette adresse dans la Google Search Console (*Sitemaps*). `robots.txt` la référence déjà.

## Données structurées

Le build ajoute dans le `<head>` de chaque page un bloc JSON-LD (données lisibles par les moteurs de recherche) :

- **Organization** et **WebSite** sur toutes les pages (nom, URL, logo, langue).
- **BreadcrumbList** (fil d'Ariane : accueil, puis la page) sur toutes les pages sauf l'accueil.
- **FAQPage** sur toute page contenant des `<c-faq-item>` : les questions et réponses sont reprises automatiquement. Aucune configuration n'est nécessaire.
- **LocalBusiness** (adresse, horaires, téléphone) sur les pages qui le demandent : par défaut l'accueil et la page contact.
- **Person** (nom, fonction, présentation) sur les pages qui le demandent : par défaut `a-propos.html`.

### LocalBusiness : apparaître dans les recherches locales

Renseigne la clé `business` de `site.config.js` :

```js
business: {
  type: 'ProfessionalService',
  telephone: '+33612345678',
  email: 'contact@exemple.fr',
  priceRange: '€€',
  address: { street: '1 rue de la Paix', postalCode: '08000', city: 'Charleville-Mézières', region: 'Grand Est', country: 'FR' },
  geo: { latitude: 49.77, longitude: 4.72 },
  hours: [
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '18:00' }
  ],
  areaServed: ['FR'],
  sameAs: ['https://www.instagram.com/mon-compte']
}
```

- `type` est un type de [schema.org](https://schema.org/LocalBusiness) : `ProfessionalService`, `LocalBusiness`, `Store`, `Restaurant`, etc.
- `geo` est facultatif : laisse `null` pour ne rien publier.
- Les noms de jours restent en anglais (`Monday`, `Tuesday`…), c'est le format attendu.
- Le nom (`site.name`) et la description (`business.description`) viennent des fichiers de langue.

### Person : une présentation personnelle

Renseigne la clé `person` (`name`, `image`, `sameAs`) et les clés `person.jobTitle` et `person.description` dans chaque `lang/xx.js`.

### Choisir les pages concernées

Dans `pages` de `site.config.js`, la propriété `schema` active ces blocs page par page :

```js
'a-propos.html': { priority: 0.7, schema: ['Person'] },
'contact.html': { priority: 0.7, schema: ['LocalBusiness'] }
```

**Important** : les données structurées doivent correspondre à ce qui est visible sur la page. Si tu renseignes une adresse ou des horaires ici, affiche les mêmes sur le site (dans la carte de contact par exemple), sinon Google peut ignorer ces données.

Les valeurs fournies (adresse « 1 rue Lorem », téléphone `+33000000000`, `contact@example.com`) sont des exemples : remplace-les avant de publier.

Pour vérifier le résultat, copie l'URL d'une page publiée dans l'outil « Test des résultats enrichis » de Google.

## Catalogue des composants

### Structure de page

| Composant | Attributs | Rôle |
| --- | --- | --- |
| `<c-layout>` | `loader="false"` pour retirer le loader | Enveloppe la page : loader, curseur, menu, `<main>`, footer, bouton « retour en haut » et lightbox (si la page contient des réalisations). Avec contenu. |
| `<c-section>` | `variant="pale"` ou `"dark"`, `narrow`, `id` | Section avec conteneur centré. `narrow` réduit la largeur (pages légales). Avec contenu. |
| `<c-grid>` | `type` : `services`, `process`, `portfolio`, `values`, `stats`, `pricing`, `team`, `contact`, `fields` | Grille responsive. Avec contenu. |
| `<c-row>` | `type` : `chips`, `filters`, `slider`, `actions` ; `reveal` | Rangée flexible. `slider` est une rangée défilante. Avec contenu. |
| `<c-wave>` | aucun | Séparateur ondulé. |
| `<c-tabs>` | aucun | Onglets accessibles. Avec contenu : des `<c-tab label="…">` qui contiennent le contenu de chaque panneau. |
| `<c-modal>` | `id`, `title` | Fenêtre modale, ouverte par un `<c-btn modal="id">`. Avec contenu. |

### En-têtes et appels à l'action

| Composant | Attributs | Rôle |
| --- | --- | --- |
| `<c-hero>` | `icon`, `badge`, `line1`, `highlight`, `line2`, `line3`, `text`, `primary`, `primary-href`, `secondary`, `secondary-href`, `n` | Grand héros de l'accueil avec image et décors. |
| `<c-page-header>` | `title`, `accent`, `after`, `text`, `size="full"`, `code` | En-tête de page. Le mot `accent` est coloré. Le contenu interne devient une rangée de boutons. |
| `<c-section-head>` | `label`, `title`, `accent`, `after`, `text`, `align` : `center` ou `tight` | Titre de section : étiquette, titre, description. |
| `<c-cta>` | `title`, `accent`, `after`, `text`, `label`, `href` | Bandeau d’appel à l’action coloré (couleur de marque). |
| `<c-newsletter>` | `title`, `accent`, `after`, `text`, `label`, `placeholder`, `submit`, `success` | Bandeau d'inscription avec champ email. |
| `<c-section-foot>` | `text` | Texte et bouton de fin de section. Avec contenu. |

### Contenu

| Composant | Attributs | Rôle |
| --- | --- | --- |
| `<c-btn>` | `label`, `href`, `variant` : `primary`, `secondary`, `outline` ; `size` : `sm`, `filter` ; `tag="button"`, `type`, `filter`, `modal`, `class`, `arrow`, `reveal` | Bouton ou lien-bouton. |
| `<c-service-card>` | `icon`, `title`, `text`, `label`, `href`, `size="lg"`, `action="button"`, `reveal` | Carte de service. `size="lg"` et `action="button"` donnent la version détaillée. |
| `<c-pricing-card>` | `name`, `price`, `period`, `text`, `features`, `label`, `href`, `featured`, `badge`, `currency`, `reveal` | Offre tarifaire. `features` est une liste séparée par `\|`. `featured` met l'offre en avant. |
| `<c-testimonial>` | `text`, `author`, `reveal` | Avis client avec étoiles. |
| `<c-team-card>` | `n`, `role`, `name`, `text`, `reveal` | Membre de l'équipe avec photo. |
| `<c-timeline>` | aucun | Frise chronologique verticale. Avec contenu : des `<c-timeline-item>`. |
| `<c-timeline-item>` | `year`, `title`, `text`, `reveal` | Étape de la frise. |
| `<c-faq>` | aucun | Accordéon de questions. Avec contenu : des `<c-faq-item>`. |
| `<c-faq-item>` | `question`, `answer`, `reveal` | Question repliable. Une seule reste ouverte à la fois. |
| `<c-logos>` | `n`, `count` | Rangée de logos clients (`count` images à partir de `n`). |
| `<c-process-step>` | `title`, `text`, `reveal` | Étape numérotée automatiquement. |
| `<c-value-card>` | `icon`, `title`, `text`, `reveal` | Carte de valeur avec emoji. |
| `<c-portfolio-item>` | `category`, `title`, `text`, `n`, `reveal` | Réalisation. `category` doit correspondre à l'attribut `filter` d'un bouton. |
| `<c-chip>` | `label` | Pastille (outils, compétences). |
| `<c-checklist>` | `items` | Liste à coches. `items` est une liste séparée par `\|`. |
| `<c-stat>` | `value`, `suffix`, `label`, `variant="block"`, `animate`, `reveal` | Chiffre clé. Sans `variant`, version pour les bandeaux. `animate` déclenche le compteur. |
| `<c-marquee>` | aucun | Bandeau de chiffres défilant. Avec contenu : des `<c-stat>`, répétés automatiquement. |
| `<c-stats-band>` | aucun | Bandeau de chiffres fixe. Avec contenu : des `<c-stat>`. |
| `<c-about-hero>` | `n`, `label`, `title`, `accent`, `after`, `button`, `href` | Bloc image et texte. Le contenu interne (paragraphes `<p>`) est placé avant le bouton. Avec contenu. |
| `<c-contact-card>` | `title`, `accent`, `note` | Carte de contact. Les lignes et les réseaux viennent de `site.config.js`. |
| `<c-legal-block>` | `title` | Bloc de texte légal. Avec contenu : des paragraphes `<p>`. |
| `<c-img>` | `n`, `class`, `width`, `height`, `loading` | Image `picsum.photos` sans texte alternatif. |

### Outils du guide de style

| Composant | Attributs | Rôle |
| --- | --- | --- |
| `<c-spec-group>` | `name`, `wide` | Bloc d'un composant dans le guide. `wide` élargit les colonnes. Avec contenu. |
| `<c-spec>` | `label` | Une variante avec sa légende. Avec contenu. |
| `<c-swatch>` | `token` | Pastille de couleur (`brand`, `accent`, `bg`…). |

### Formulaires

| Composant | Attributs | Rôle |
| --- | --- | --- |
| `<c-form>` | `title`, `accent`, `submit`, `success` | Carte de formulaire avec bouton d'envoi et message de confirmation. Avec contenu : des `<c-field>`. |
| `<c-field>` | `name`, `label`, `type` : `text`, `email`, `tel`, `textarea`, `select` ; `placeholder`, `options`, `rows`, `required`, `hidelabel` | Champ de formulaire. `options` est une liste séparée par `\|` pour `type="select"`. `hidelabel` masque le libellé visuellement. |

### Éléments globaux (utilisés par `<c-layout>`)

`<c-loader>`, `<c-cursor>`, `<c-nav>`, `<c-footer>`, `<c-back-to-top>` et `<c-lightbox>` sont déjà inclus dans `<c-layout>`. Il n'est pas nécessaire de les écrire dans les pages.

## Guide de style

`styleguide.html` est une page de référence et de test visuel. Elle affiche :

- la palette de couleurs (`--color-*`), qui change selon le thème clair ou sombre ;
- la typographie ;
- **chaque composant** du template, avec ses variantes principales et, sous chacune, les attributs utilisés pour l'obtenir.

Elle sert à :

- **retrouver un composant** et la façon de l'écrire, sans ouvrir le catalogue ;
- **vérifier visuellement** une modification de `style.css` sur tous les composants à la fois ;
- **tester les deux thèmes** avec le bouton du menu, et les deux langues avec `?lang=en`.

Ouvre-la directement dans le navigateur, comme les autres pages. Par défaut, elle **n'est pas publiée** : elle figure dans la clé `exclude` de `site.config.js` et porte la mention `noindex`. Pour la publier, retire-la de `exclude`.

Quand tu crées un composant, ajoute-le au guide avec `<c-spec-group>` (un bloc de composant) et `<c-spec>` (une variante, avec son `label`) :

```html
<c-spec-group name="c-info-box">
  <c-spec label="default"><c-info-box title="Lorem ipsum"></c-info-box></c-spec>
  <c-spec label="variant=large"><c-info-box title="Lorem ipsum" variant="large"></c-info-box></c-spec>
</c-spec-group>
```

Le texte du guide est écrit directement dans la page (il n'est pas dans les fichiers de langue). Évite le guillemet droit `"` dans les `label`.

## Formulaires

Les formulaires (contact et newsletter) sont validés par `script.js` :

- un champ `required` vide affiche le message `form.required` ;
- un email mal formé affiche le message `form.invalid` ;
- un champ piège invisible bloque une partie des robots ;
- pendant l'envoi, le bouton est désactivé et affiche `form.sending` ;
- en cas de succès, le formulaire est remplacé par le message de confirmation (attribut `success`) ;
- en cas d'échec, le message `form.error` s'affiche et le formulaire reste modifiable.

L'envoi se règle dans `site.config.js`, clé `form` :

| Réglage | Comportement |
| --- | --- |
| `endpoint: 'https://…'` | Le formulaire est envoyé en `POST` à ce service (Formspree, Web3Forms, Netlify Forms, ton propre serveur…). **C'est le service qui t'envoie le mail.** |
| `mailto: 'adresse@exemple.com'` | Sans `endpoint`, ouvre le logiciel de messagerie du visiteur avec le message pré-rempli. Il doit encore cliquer sur « envoyer ». |
| Les deux vides | Mode démonstration : une confirmation s'affiche après une courte attente, sans rien envoyer. |

Un site statique ne peut pas envoyer de mail seul : un service d'envoi (`endpoint`) est nécessaire pour recevoir les messages automatiquement. Avec Formspree par exemple, crée un formulaire sur leur site, puis colle l'URL obtenue dans `endpoint`. L'objet du mail vient de la clé `form.subject`.

Pour ajouter un champ, ajoute un `<c-field>` dans le `<c-form>` : sa validation est automatique.

## Personnaliser le design

Tout le design est dans le bloc `:root` en haut de `style.css`. Changer une variable met à jour tout le site.

| Famille | Variables |
| --- | --- |
| Couleurs | `--rgb-brand`, `--rgb-primary`, `--rgb-primary-light`, `--rgb-surface`, `--rgb-accent`, `--rgb-ink`, `--rgb-success`, `--rgb-danger`… puis `--color-brand`, `--color-accent`, etc. |
| Typographie | `--font-display`, `--font-body`, `--fw-*`, `--fs-*`, `--lh-*` |
| Espacements | `--space-3xs` à `--space-6xl`, `--gutter`, `--section-pad` |
| Formes | `--radius-*`, `--blob-1` à `--blob-4` |
| Bordures | `--border-width-*`, `--border-card`, `--border-field`, `--border-outline`, `--border-divider` |
| Ombres | `--shadow-*` |
| Tailles | `--container-*`, `--logo-height-*`, `--hero-img-*`, `--size-*` |
| Animations | `--ease`, `--duration-*`, `--anim-*`, `--reveal-distance` |
| Opacités et z-index | `--opacity-*`, `--z-*` |

Pour changer la palette, modifie les triplets `--rgb-*` : les couleurs, les ombres et les transparences en dépendent toutes. Exemple, pour passer l'accent du corail au vert :

```css
:root {
  --rgb-accent: 34, 197, 94;
}
```

Pense à mettre à jour `themeColor` dans `site.config.js` si tu changes la couleur principale.

Pour changer les polices, remplace l'URL de l'`@import` en haut de `style.css`, puis `--font-display` et `--font-body`.

Les points de rupture responsive (1024 px, 900 px, 600 px) modifient surtout des variables : tailles de logo, de héros, gouttières, nombre de colonnes des grilles.

### Composants CSS réutilisables

- **`.card`** : base des cartes (fond, rayon, padding). Se personnalise avec `--card-bg`, `--card-radius`, `--card-padding`.
- **`.grid`** : grille pilotée par `--grid-cols` (écran large), `--grid-cols-md` (tablette) et `--grid-gap`. Pour créer un nouveau type de grille, ajoute par exemple `.grid--mon-type { --grid-cols: 4; --grid-cols-md: 2; }`, puis utilise `<c-grid type="mon-type">`.
- **`.row`** : rangée flexible, avec les variantes `--chips`, `--filters`, `--actions`, `--slider`.

## Ajouter une page

1. Duplique une page existante, par exemple `services.html`, et renomme-la.
2. Change le contenu entre `<c-layout>` et `</c-layout>`, avec des clés de traduction `{{ma-page.…}}`.
3. Ajoute ces clés dans **chaque** fichier `lang/xx.js`, ainsi que `seo.ma-page.title` et `seo.ma-page.description`.
4. Déclare la page dans `pages` de `site.config.js` :

```js
'ma-page.html': { priority: 0.7 }
```

5. Ajoute-la au menu en ajoutant une ligne dans `nav` (ou `legal` pour une page légale) :

```js
nav: [['index.html', 'nav.index'], ['ma-page.html', 'nav.ma-page'], …]
```

Au prochain `node build.js`, elle est générée dans toutes les langues avec son `<head>` et ajoutée au sitemap.

## Créer un nouveau composant

Dans `components.js`, ajoute un appel à `define` avant la fonction `parseAttrs` :

```js
define('c-info-box', (a, inner, ctx) => `<div class="info-box ${reveal(a.reveal)}"><h4>${a.title}</h4>${inner}<a href="${ctx.to('contact.html')}">${ctx.t('nav.contact')}</a></div>`);
```

- `a` contient les attributs de la balise (`a.title`, `a.reveal`…).
- `inner` contient le HTML placé entre la balise ouvrante et la balise fermante.
- `ctx` contient le contexte de la page : `ctx.t('cle')` traduit une clé, `ctx.to('page.html')` fabrique un lien interne qui conserve la langue, `ctx.page` et `ctx.lang` donnent la page et la langue courantes.
- Le nom de la balise doit contenir un tiret.

Usage dans une page :

```html
<c-info-box title="{{ma-page.box.titre}}" reveal="1"><p>Contenu</p></c-info-box>
```

Ajoute ensuite la classe `.info-box` dans `style.css`, en utilisant les variables existantes, puis présente le composant dans `styleguide.html`.

## Remplacer les images

Les images passent par le helper `img()` et par `<c-img>`, qui utilisent l'URL `https://picsum.photos/600/400?random=N` (un `N` différent donne une image différente).

- Pour utiliser tes propres images, modifie l'URL dans `components.js` : cherche `picsum.photos` (deux endroits, dans `img` et dans `c-img`). L'image de partage Open Graph se règle avec `ogImage` dans `site.config.js`.
- Les images n'ont volontairement aucun attribut `alt`. Pour un site réel, ajoute-en un afin de rester accessible.
- Les hauteurs de logo se règlent avec `--logo-height-nav`, `--logo-height-loader`, `--logo-height-footer` et `--size-logo` (logos clients).

## Comportements JavaScript

Gérés par `script.js` :

- Loader affiché une seule fois par session (environ 1,4 s), puis supprimé sur les pages suivantes.
- Thème clair / sombre : préférence du système, bascule manuelle et mémorisation.
- Bandeau de proposition de langue selon la langue du navigateur.
- Transition en fondu entre les pages (désactivée si le visiteur préfère les animations réduites).
- Curseur personnalisé sur les appareils à souris.
- Barre de navigation qui change d'aspect au scroll, et bouton « retour en haut » qui apparaît après 600 px.
- Menu mobile (bouton burger) sous 900 px, fermé par Échap.
- Apparition progressive des éléments `.reveal` au scroll.
- Compteurs animés pour les `<c-stat animate>`.
- Slider d'avis défilable à la souris (`<c-row type="slider">`).
- Filtres du portfolio et **lightbox** : un clic (ou Entrée) sur une réalisation l'ouvre en grand, avec flèches gauche et droite pour naviguer parmi les réalisations visibles, Échap pour fermer.
- **Onglets** (`<c-tabs>`) : navigation au clic et au clavier (flèches, Début, Fin).
- **Modales** (`<c-modal>`) : ouvertes par un bouton `modal="id"`, fermées par la croix, un clic à l'extérieur ou Échap. Le focus est rendu au bouton d'origine.
- Validation et envoi des formulaires.
- Défilement fluide pour les liens du type `#ancre`.

L'accordéon de la FAQ n'utilise pas de JavaScript : il repose sur l'élément HTML natif `<details>`.

## Publication

1. Renseigne `url` dans `site.config.js`, et `form.endpoint` si tu veux recevoir les messages.
2. Lance `node build.js`.
3. Publie le dossier de sortie, ou les sources : les trois méthodes pour GitHub Pages (avec sitemap automatique Jekyll) sont détaillées dans [Sitemap automatique](#sitemap-automatique-jekyll--github-pages). Pour un autre hébergement (Netlify, serveur classique), dépose le contenu de `dist/` et utilise `sitemap: 'build'`.

Sans build, tu peux aussi déposer directement les fichiers sources : le site fonctionne, mais sans pages par langue (le sélecteur utilise alors `?lang=`), sans données structurées ni balises de partage lisibles par les robots (ils n'exécutent pas JavaScript).

## Limites à connaître

- **Sources sans build** : les pages sources dépendent de JavaScript pour s'afficher. Utilise le dossier `dist/` pour la production.
- **Envoi des formulaires** : il demande un service externe (`endpoint`) pour être automatique (voir [Formulaires](#formulaires)).
- **`<head>` et scripts dans les sources** : le charset, le viewport, la feuille de style et les balises `<script>` restent écrits dans chaque page source. Le build les régénère dans `dist/`.
- **Texte de la section PÉPITE** : il présente le dispositif de façon générale. Les modalités exactes (conditions, calendrier, pièces du dossier) dépendent du PÉPITE de rattachement : vérifie-les et personnalise le texte avec ton propre parcours.
- **Thème et langue sans JavaScript** : sans JavaScript, le thème clair est utilisé et le bandeau de langue n'apparaît pas. Le sélecteur de langue du menu reste un simple lien et fonctionne.
- **Images externes** : elles dépendent de `picsum.photos` et ne s'affichent pas hors connexion.
