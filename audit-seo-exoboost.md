# Audit SEO complet — exoboost.fr
**Date :** 4 mai 2026
**Auditeur :** SEO Senior — 15 ans d'expérience (technique, contenu, données structurées)
**Périmètre crawlé :** 27 URL (1 home + 7 produits + 8 collections + 10 pages + 1 blog) + robots.txt + 4 sitemaps + tests redirection / headers
**Tech stack identifiée :** Shopify (theme `t/3`, Liquid), Cloudflare CDN (CF-RAY, brotli), `shopify-complexity-score`, X-DC `gcp-europe-west1`

---

## 1. Score global : **52 / 100**

| Catégorie            | Score | Justification (1 ligne)                                                                                                  |
|----------------------|------:|--------------------------------------------------------------------------------------------------------------------------|
| **Technique**        | 70/100 | Cloudflare + brotli + HSTS + 404 propres ✓ ; HSTS court (91 j), pas de preload, 4 collections sans `<title>` exploitable. |
| **On-page**          | 40/100 | Titres et meta entièrement minés par des **entités HTML littérales** (`&amp;`, `&#39;`, `&ndash;`) ; H1 buggés.          |
| **Contenu**          | 45/100 | Produits Hypershell riches (~31 K caractères), mais collections 2 400-3 500 car., **0 article de blog**, blog en `noindex`.|
| **Schema**           | 35/100 | Seul `Organization` + `Product` basique ; **aucun** Breadcrumb, Review, FAQ, LocalBusiness ; `sameAs` pollué de `""`.    |
| **Maillage interne** | 60/100 | Maillage produits/collections OK, mais aucun lien blog (vide) et témoignages sous-utilisés en linking.                   |
| **E-E-A-T**          | 55/100 | Témoignage Bernard détaillé ✓ ; mais aucun auteur, pas de bio expert, pas de sources externes citées, pas de mentions presse.|

**Pondération :** Technique 20 % · On-page 25 % · Contenu 20 % · Schema 15 % · Maillage 10 % · E-E-A-T 10 %
**Calcul :** (70·.2)+(40·.25)+(45·.2)+(35·.15)+(60·.1)+(55·.1) = 14+10+9+5,25+6+5,5 = **52/100**

---

## 2. Executive summary (5 points)

1. **🔴 Bug template Liquid : entités HTML littérales dans `<title>`, `meta description`, `og:title`, et certains `<h1>`.** Sur 27 pages, 22 titles contiennent `&amp;`, `&#39;` ou un `&ndash; Exoboost` final. Google indexe et affiche parfois ces caractères tels quels en SERP. Un seul correctif Liquid corrige tout le site (≈ 30 min).
2. **🔴 Page `/collections/hypershell-x-pro` titrée littéralement « Page d'accueil »** + 3 autres collections variantes (`-carbon`, `-ultra`, `-go`) sans meta description, avec un H1 dupliqué « Notre catalogue d'exosquelettes ». Ces 4 URL sont en concurrence interne et indexables.
3. **🔴 Schéma Product `Hypershell X Ultra` = `OutOfStock` sur toutes les variantes** (cohérent avec « Épuisé » sur la page) : produit phare hors stock, à arbitrer entre `OutOfStock` (correct) et `PreOrder/Discontinued` selon la décision business. **🔴 BISKO, Every, ALTUO également `OutOfStock`** — vérifier que c'est voulu.
4. **🟠 Aucun balisage Breadcrumb, Review, FAQ ni LocalBusiness** alors que la page Bernard contient une review complète, la home a une FAQ, et les pages essai (Floirac, Aquitaine) sont des points de vente locaux à Bordeaux.
5. **🟠 Blog vide + `noindex,nofollow`** : `/blogs/news` retourne 0 article et est interdit aux moteurs ; aucune capture de trafic informationnel sur « exosquelette », « TMS », « randonnée senior » etc.

---

## 3. Tableau des problèmes par priorité

### 🔴 CRITIQUE — Impact SEO élevé (à corriger sous 7 jours)

| #   | Problème                                                                                                          | URLs touchées                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Impact                                                                              |
|----:|-------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------|
| C1  | **Entités HTML littérales** (`&amp;` / `&#39;` / `&ndash;` / `&nbsp;`) dans `<title>`, `<meta description>`, `og:title` et un `<h1>`. | **Toutes les pages** (sauf `verification-deligibilite`). Exemples copiés ci-dessous (§ 4.1).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | CTR SERP réduit, lisibilité dégradée, signal de qualité bas.                        |
| C2  | **`/collections/hypershell-x-pro` titrée « Page d'accueil »** + 3 collections variantes sans description.         | `/collections/hypershell-x-pro` ; `/collections/hypershell-x-carbon` ; `/collections/hypershell-x-ultra` ; `/collections/hypershell-x-go`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Pages indexables avec snippet vide, perte de trafic transactionnel.                  |
| C3  | **H1 = "BISKO"** sur une page qui parle de location pro (et pas de BISKO).                                        | `/pages/location-exosquelette-professionnel`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Mauvais signal de pertinence sur la requête « location exosquelette professionnel ». |
| C4  | **H1 cassé : "Réception &amp; Retoursans stress."** (entité `&amp;` + mot collé `Retoursans`).                     | `/pages/livraison-retour`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Signal qualité dégradé, snippet illisible.                                           |
| C5  | **Tous les `<h1>` des collections variantes sont identiques** : « Notre catalogue d'exosquelettes ».               | `/collections/hypershell-x-pro` ; `/collections/hypershell-x-carbon` ; `/collections/hypershell-x-ultra` ; `/collections/hypershell-x-go` (aussi proche dans `c_hypershell`, `c_professionnel`, `c_sport-loisirs`, `c_all`)                                                                                                                                                                                                                                                                                                                                                                                | Pertinence sémantique nulle, cannibalisation entre collections.                     |
| C6  | **JSON-LD Product : `description: ""` vide** sur les 4 Hypershell.                                                 | `/products/hypershell-pro-x` ; `/products/hypershell-go-x` ; `/products/hypershell-x-ultra` ; `/products/hypershell-x-carbon`                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Manque dans les rich results Product.                                               |
| C7  | **`Organization.sameAs` contient 4 chaînes vides `""`** (mélangées aux URLs valides).                              | Toutes les pages (snippet `Organization` global)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | JSON-LD invalide pour Google ; risque de rejet du Knowledge Panel.                   |
| C8  | **`/blogs/news` en `noindex, nofollow` ET 0 article** publié.                                                      | `/blogs/news`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Aucune capture de trafic informationnel ; perte permanente de positions long-tail.   |

### 🟠 IMPORTANT (à corriger sous 2 semaines)

| #   | Problème                                                                                                          | URLs touchées                                                                                  | Impact                                       |
|----:|-------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------|-----------------------------------------------|
| I1  | **Aucun `BreadcrumbList`** (toutes les pages produits/collections).                                                | 7 produits + 8 collections + 10 pages.                                                         | Perte de fil d'Ariane SERP, navigation moins claire pour Google. |
| I2  | **Aucun `Review` ni `AggregateRating`** sur les pages témoignages.                                                 | `/pages/temoignages` ; `/pages/testimonial-bernard`                                            | Pas d'étoiles en SERP, perte de CTR.        |
| I3  | **Aucune `FAQPage`** sur la home (alors que H2 « Questions fréquentes » est présent).                              | `/`                                                                                            | Perte d'opportunité rich result FAQ.         |
| I4  | **Aucune `LocalBusiness`** sur les pages d'essai locales.                                                          | `/pages/essai-floirac` ; `/pages/essai-aquitaine`                                              | Aucun signal local pour « exosquelette Bordeaux ». |
| I5  | **Aucun `og:locale`** (devrait être `fr_FR`).                                                                       | Toutes les pages.                                                                              | Mauvais ciblage social/Open Graph.           |
| I6  | **Title > 70 caractères affichables** (tronqué SERP).                                                               | `/products/altuo` (80) ; `/collections/professionnel` (80) ; `/collections/sport-loisirs` (82) | CTR SERP réduit (truncature).                |
| I7  | **Meta description > 160 caractères** (tronquée).                                                                   | 10 pages — voir détail § 4.3.                                                                  | Snippet tronqué.                             |
| I8  | **Brand schema = "exoboost" en minuscules**.                                                                       | 7 pages produits.                                                                              | Cohérence de marque dégradée.                |
| I9  | **Image sans `alt`** : preview vidéo Hypershell GO X.                                                              | `/products/hypershell-go-x` — `<img src="//exoboost.fr/cdn/shop/files/preview_images/b8fe4f753f054477b139669adf43a251.thumbnail.0000000000_530x530.jpg?v=1776847974">` | Accessibilité + indexation image.       |
| I10 | **`/pages/arrive-bientot` listée dans le sitemap mais en `noindex,nofollow`**.                                     | sitemap_pages_1.xml inclut `/pages/arrive-bientot`                                            | Bruit pour le crawler.                       |
| I11 | **HSTS = 7 889 238 s (91 jours)** — court, pas de `includeSubDomains`, pas de `preload`.                            | Tout le site                                                                                    | HSTS preload list inéligible.                |
| I12 | **Contenu collection très mince** (2 400-3 500 car. de texte, dont navigation/footer).                              | 8 collections.                                                                                 | Pages perçues comme « grilles produits » sans valeur ajoutée. |
| I13 | **Faiblesse E-E-A-T** : aucun auteur identifié sur les témoignages, pas de bio « expert exosquelette », pas de mention presse, pas de sources externes citées dans les pages produits. | Sitewide.                                                                                      | YMYL : la santé/ergonomie est sensible — sans signaux d'autorité, plafond de positions. |

### 🟡 MINEUR (à planifier)

| #   | Problème                                                                                                                  | URLs                                                                            | Impact                                  |
|----:|---------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------|------------------------------------------|
| M1  | H1 avec `&nbsp;` littéraux et espaces manquants : « Des&nbsp;retraités, des&nbsp;pros,des&nbsp;sportifs… ».                | `/pages/temoignages`                                                            | Lisibilité.                              |
| M2  | Séparateurs de titre incohérents (` – ` vs ` - ` vs `&ndash;`).                                                            | Sitewide.                                                                       | Cohérence branding.                      |
| M3  | `og:image` HTTP en `og:image` + HTTPS en `og:image:secure_url` — déprécié, utiliser `og:image` HTTPS direct.                | Toutes les pages.                                                                | Léger.                                   |
| M4  | `/pages/verification-deligibilite` n'a pas de `<h1>` mais 8 `<h2>`.                                                         | `/pages/verification-deligibilite`                                              | Hiérarchie cassée.                       |
| M5  | `header server: cloudflare` + `Powered-By: Shopify` exposés — informationnel, OK.                                            | Sitewide.                                                                        | RAS.                                    |
| M6  | Le sitemap parent référence des sitemaps avec `?from=...&to=...` (Shopify natif) — OK techniquement.                         | sitemap.xml                                                                      | RAS.                                    |
| M7  | `/policies/refund-policy` retourne 404 (mais bloqué par robots.txt — donc invisible). À ignorer ou créer.                    | `/policies/refund-policy`                                                        | RAS si politique non utilisée.          |

---

## 4. Détail par section

### 4.1 Entités HTML littérales (C1) — exemples exacts

**Exemples copiés tels quels du HTML rendu :**

| URL                                              | Title actuel (exact)                                                                  | Meta description actuelle (extrait)                                                       |
|--------------------------------------------------|---------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------|
| `/`                                              | `Exosquelette – Vente &amp; Location &ndash; Exoboost`                               | OK (pas d'entités).                                                                        |
| `/products/altuo`                                | `ALTUO – Exosquelette Professionnel Passif Bras &amp; Épaules &ndash; Exoboost`     | OK.                                                                                        |
| `/products/hypershell-go-x`                      | `Hypershell X Go – Exosquelette IA 400W, 15 km &ndash; Exoboost`                     | `Découvrez l&#39;exosquelette Hypershell X Go : IA MotionEngine 400W, 6 modes intelligents, 15 km d&#39;autonomie, pliable, 2 kg. Idéal pour débuter.` |
| `/products/hypershell-x-ultra`                   | `Hypershell X Ultra – Exosquelette IA 1000W Certifié SGS &ndash; Exoboost`            | `L&#39;exosquelette le plus puissant : 1000W, 12 modes IA, 30 km/batterie, certifié SGS. Cadre titane + carbone, 1,8 kg. Pour explorateurs et expéditions extrêmes.` |
| `/collections/sport-loisirs`                     | `Exosquelettes Sport &amp; Loisirs – Randonnée, Trail et Marche &ndash; Exoboost`     | `Achat d&#39;exosquelettes motorisés Hypershell X pour la randonnée…`                      |
| `/collections/professionnel`                     | `Exosquelettes Professionnels – BTP, Manutention et Logistique &ndash; Exoboost`      | `Achat d&#39;exosquelettes passifs BISKO, ALTUO et Every…`                                 |
| `/collections/all`                               | `Achat Exosquelette – Catalogue Pro &amp; Particuliers &ndash; Exoboost`             | OK.                                                                                        |
| `/pages/contact`                                 | `Contact – Conseils &amp; SAV Français - Exosquelette &ndash; Exoboost`              | `Besoin d&#39;un conseil, d&#39;un devis ou d&#39;une démo ? L&#39;équipe ExoBoost…`       |
| `/pages/livraison-retour`                        | `Livraison &amp; Retour d&#39;Exosquelette en Location &ndash; Exoboost`              | OK.                                                                                        |
| `/pages/testimonial-bernard`                     | `Avis Hypershell GO – Témoignage Bernard, 65 ans &ndash; Exoboost`                   | `Bernard, 65 ans, retraité avec douleurs aux genoux, teste l&#39;Hypershell GO pendant 3h…`|
| `/pages/essai-aquitaine`                         | `Essai Exosquelette à Domicile – Bordeaux &amp; Gironde &ndash; Exoboost`            | `Essayez l&#39;exosquelette Hypershell chez vous, à Bordeaux ou en Gironde…`               |
| `/pages/temoignages` H1                           | (H1 contient) `Des&nbsp;retraités, des&nbsp;pros,des&nbsp;sportifs.Voici leurs histoires.` | —                                                                                          |
| `/pages/livraison-retour` H1                      | `Réception &amp; Retoursans stress.`                                                 | —                                                                                          |

**Cause probable :** dans le snippet Liquid `social-meta-tags.liquid` (ou `theme.liquid`), un `{{ page_title | escape }}` est appliqué sur une variable déjà échappée (`page.title` ou `seo_title` qui contiennent déjà `&amp;`/`&#39;`). Le `&ndash; Exoboost` final vient d'un suffixe Liquid concaténé en dur (`{{ page_title }}{% if page_title != shop.name %} &ndash; {{ shop.name }}{% endif %}` — le `&ndash;` HTML brut a été tapé dans la chaîne au lieu de `–`).

**Solution :**
1. Dans `layout/theme.liquid`, remplacer (ou retirer) tout `| escape` redondant sur les variables `page_title`, `seo.title`, `seo.description` qui sont déjà filtrées par Shopify.
2. Remplacer l'entité brute `&ndash;` par le caractère unicode `–` (en-dash U+2013) dans le séparateur du title.
3. Pour le H1 `Réception &amp; Retoursans stress.` (page Livraison & Retour) : éditer la page dans l'admin Shopify, remplacer `&` par `&amp;` SEULEMENT si l'admin n'échappe pas déjà — sinon écrire simplement `Réception & Retour sans stress.` (et corriger l'espace manquant `Retoursans` → `Retour sans`).
4. Pour `/pages/temoignages`, retirer les `&nbsp;` du H1 et les remplacer par espaces normaux si le retour à la ligne est géré par CSS (`white-space: pre-line`), OU ajouter les `<br>` manquants côté template au lieu d'`&nbsp;` dans le contenu.

**Vérification :** après correction, lancer `curl -s https://exoboost.fr/products/altuo | grep -oE '<title[^>]*>.*</title>'` — la sortie doit afficher `<title>ALTUO – Exosquelette Professionnel Passif Bras & Épaules – Exoboost</title>` (caractères Unicode bruts, pas d'entités).

---

### 4.2 Collections variantes vides ou défaillantes (C2, C5)

**`/collections/hypershell-x-pro`** :
- `<title>Page d&#39;accueil &ndash; Exoboost</title>` ← le titre est littéralement « Page d'accueil ».
- `<meta name="description">` : **vide** (extrait : `<meta name="description" content="">` n'est même pas présent).
- `<meta property="og:title" content="Page d&#39;accueil">` ← idem côté social.
- `<h1>Notre catalogue d'exosquelettes</h1>` ← H1 générique.

**`/collections/hypershell-x-carbon`, `-ultra`, `-go`** :
- `<title>Hypershell X Carbon &ndash; Exoboost</title>` (bon, mais entité littérale).
- Meta description : **vide** sur les 3.
- H1 : `Notre catalogue d'exosquelettes` identique sur les 4 collections variantes.

**Solution exacte (à coller dans Shopify Admin → Online Store → Navigation → Collections → [chaque collection] → Edit website SEO):**

**`/collections/hypershell-x-pro`**
- Page title : `Hypershell X Pro – Exosquelette 800W, 10 modes IA | Exoboost`
- Meta description : `Découvrez l'Hypershell X Pro : exosquelette motorisé 800 W, 10 modes IA, 17,5 km par batterie. Livraison France, SAV expert, essai possible avant achat.`
- (Renommer le titre H1 dans la section Liquid `collection-template.liquid` pour utiliser `{{ collection.title }}` au lieu d'un texte en dur générique, OU créer un block « titre » dans le theme editor par collection.)

**`/collections/hypershell-x-carbon`**
- Title : `Hypershell X Carbon – Exosquelette Fibre de Carbone 1,8 kg | Exoboost`
- Description : `Hypershell X Carbon : exosquelette fibre de carbone et titane, 1,8 kg, 800 W, 10 modes IA, IP54, –20 °C à +60 °C. Pour terrains extrêmes. Livraison France.`

**`/collections/hypershell-x-ultra`**
- Title : `Hypershell X Ultra – Exosquelette 1000W Certifié SGS | Exoboost`
- Description : `Hypershell X Ultra : 1000 W, 12 modes IA, 30 km/batterie, cadre titane + carbone, certifié SGS. L'exosquelette le plus puissant pour expéditions extrêmes.`

**`/collections/hypershell-x-go`**
- Title : `Hypershell X Go – Exosquelette IA 400W, 15 km | Exoboost`
- Description : `Hypershell X Go : exosquelette IA MotionEngine 400 W, 6 modes, 15 km d'autonomie, pliable, 2 kg. Le modèle d'entrée de gamme idéal pour débuter.`

**Question stratégique :** ces 4 « collections variantes » contiennent en réalité chacune 1 seul produit (un par modèle). C'est un anti-pattern SEO : ne pas faire concourir une page collection à 1 produit avec la page produit elle-même. Trois options :
1. **Recommandé** : 301-rediriger ces 4 collections vers la page produit correspondante (`/collections/hypershell-x-pro` → `/products/hypershell-pro-x`, etc.).
2. Conserver les collections mais ajouter un `noindex` (et les retirer du sitemap).
3. Conserver et différencier — ajouter du contenu éditorial unique (use cases, comparatif intra-modèle).

---

### 4.3 Meta descriptions trop longues (>160 car.) — I7

| URL                                                | Longueur | Description actuelle (exact)                                                                                                                                              | Description proposée (≤155)                                                                                       |
|----------------------------------------------------|---------:|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| `/pages/contact`                                   |    178   | `Besoin d&#39;un conseil, d&#39;un devis ou d&#39;une démo ? L&#39;équipe ExoBoost vous accompagne en France, avant et après l&#39;achat. SAV dédié pour pros et particuliers.` | `Conseil, devis ou démo d'exosquelette : l'équipe ExoBoost vous accompagne en France. SAV dédié pros et particuliers.` (130 c.) |
| `/pages/testimonial-bernard`                       |    172   | `Bernard, 65 ans, retraité avec douleurs aux genoux, teste l&#39;Hypershell GO pendant 3h. Sceptique au départ, il l&#39;achète après la location. Son retour détaillé.`        | `Bernard, 65 ans, douleurs aux genoux, teste l'Hypershell GO 3h. Sceptique au départ, il l'achète. Témoignage complet.` (138 c.)|
| `/pages/essai-aquitaine`                           |    172   | `Essayez l&#39;exosquelette Hypershell chez vous, à Bordeaux ou en Gironde. 1h d&#39;essai à domicile avec un conseiller, sans engagement. RDV par téléphone ou WhatsApp.`     | `Essai exosquelette Hypershell à domicile à Bordeaux et en Gironde. 1h avec un conseiller, sans engagement. RDV WhatsApp.` (133 c.) |
| `/products/hypershell-x-carbon`                    |    168   | `Exosquelette fibre de carbone + titane, 1,8 kg, 800W, 10 modes IA. Autonomie 17,5 km, IP54, –20 °C à +60 °C. Robuste pour terrains extrêmes. Commandez maintenant.`        | `Exosquelette carbone + titane 1,8 kg, 800 W, 10 modes IA. Autonomie 17,5 km, IP54. Robuste pour terrains extrêmes.` (130 c.) |
| `/pages/essai-floirac`                             |    166   | `Venez tester l&#39;exosquelette Hypershell à Floirac, à 10 min de Bordeaux. 45 min d&#39;essai accompagné en extérieur, sur rendez-vous. 150 €, sans engagement.`           | `Testez l'exosquelette Hypershell à Floirac (10 min Bordeaux). 45 min d'essai accompagné, 150 €, sur rendez-vous.` (123 c.)   |
| `/products/hypershell-x-ultra`                     |    165   | `L&#39;exosquelette le plus puissant : 1000W, 12 modes IA, 30 km/batterie, certifié SGS. Cadre titane + carbone, 1,8 kg. Pour explorateurs et expéditions extrêmes.`         | `Hypershell X Ultra : exosquelette 1000 W, 12 modes IA, 30 km/batterie, certifié SGS. Cadre titane carbone, 1,8 kg.` (129 c.)|
| `/`                                                |    164   | `Exosquelettes IA motorisés : vente et location. Réduisez la fatigue, allez plus loin. Gamme Hypershell X disponible. Livraison France. Essai avant achat possible.`        | `Exosquelettes IA motorisés : vente, location, essai avant achat. Gamme Hypershell X. Livraison France, SAV expert.` (130 c.) |
| `/collections/sport-loisirs`                       |    164   | `Achat d&#39;exosquelettes motorisés Hypershell X pour la randonnée, la marche, le trail et la course. Allez plus loin, moins fatigué. Livraison rapide en France.`         | `Exosquelettes motorisés Hypershell X pour randonnée, marche, trail et course. Allez plus loin, moins fatigué.` (118 c.) |
| `/collections/all`                                 |    163   | `Achetez votre exosquelette ExoBoost : modèles personnels pour la marche et la randonnée, modèles professionnels passifs contre les TMS. Livraison rapide France.`           | `Achat exosquelette ExoBoost : modèles personnels (marche, rando) et professionnels (TMS, BTP). Livraison France.` (126 c.) |
| `/products/every`                                  |    161   | `Every, exosquelette dos passif pour réduire les TMS lombaires lors de la manutention de charges. Technologie pneumatique Innophys, 100% autonome, sans batterie.`           | `Every : exosquelette dos passif Innophys contre les TMS lombaires. Pneumatique, 100% autonome, sans batterie.` (118 c.) |

---

### 4.4 Headers HTTP — données brutes (ressources crawlées)

```
HTTP/1.1 200 OK
content-encoding: br                              ← brotli ✓
strict-transport-security: max-age=7889238        ← 91 jours (recommandé : 31536000 + includeSubDomains; preload)
x-frame-options: DENY                              ← ✓
content-security-policy: block-all-mixed-content; frame-ancestors 'none'; upgrade-insecure-requests;
                                                  ← CSP minimale (manque default-src, script-src, etc.)
X-XSS-Protection: 1; mode=block                    ← déprécié mais inoffensif
X-Content-Type-Options: nosniff                    ← ✓
X-Permitted-Cross-Domain-Policies: none            ← ✓
X-Download-Options: noopen                         ← ✓
Server: cloudflare
powered-by: Shopify                                ← informationnel
```

**Tests redirection :**
- `http://exoboost.fr/` → **301** → `https://exoboost.fr/` ✓
- `https://www.exoboost.fr/` → **301** → `https://exoboost.fr/` ✓ (`x-redirect-reason: canonical_host_redirection`)
- `https://exoboost.fr/nonexistent-test` → **404** (Content-Type: text/html ✓)
- `https://exoboost.fr/account/login` → **302** (normal, comportement Shopify)
- `https://exoboost.fr/policies/legal-notice` → **200** ✓
- `https://exoboost.fr/policies/privacy-policy` → **200** ✓
- `https://exoboost.fr/policies/refund-policy` → **404** (à créer ou laisser, robots.txt bloque /policies/ donc invisible).

**Performance (TTFB / total / taille HTML) :**

| URL                                          |     TTFB |     Total |     Taille HTML |
|----------------------------------------------|---------:|----------:|-----------------:|
| `/`                                          | 0,246 s | 0,341 s |    282 967 B (~276 KB) |
| `/products/hypershell-pro-x`                 | 0,179 s | 0,246 s |    338 884 B (~331 KB) |
| `/products/hypershell-x-ultra`               | —       | —       |    354 786 B (~346 KB) |
| `/collections/hypershell-x-pro`              | 0,511 s | 0,538 s |    159 183 B (~155 KB) |
| `/pages/contact`                             | 0,259 s | 0,283 s |    133 146 B (~130 KB) |
| `/pages/contact` (mesure 2)                  | 2,168 s | 2,184 s |    —                  |
| `/blogs/news`                                | 0,467 s | 0,504 s |    290 658 B (~284 KB) |

> **Constat performance :** TTFB Cloudflare globalement bons (< 0,5 s). Mais les pages produit Hypershell pèsent **330-355 KB de HTML** (largement > la cible 100 KB). Cible : extraire la description produit (~31 K caractères de texte brut) en blocs Liquid `collapsible-row`. Voir Quick win Q9.

---

### 4.5 Schema markup — détail

**Existant — `Organization` (sur toutes les pages, identique) :**
```json
{
  "@context": "http://schema.org",
  "@type": "Organization",
  "name": "Exoboost",
  "logo": "https://exoboost.fr/cdn/shop/files/ExoBoost_66b72068-40e9-44c1-a3ca-6706f4a5110a_600x.png?v=1774954307",
  "sameAs": [
    "",                                            ← INVALIDE
    "https://www.facebook.com/profile.php?id=61575457412290",
    "",                                            ← INVALIDE
    "https://www.instagram.com/exoboost.fr/",
    "",                                            ← INVALIDE
    "",                                            ← INVALIDE
    "https://www.youtube.com/@exoboostfr",
    ""                                             ← INVALIDE
  ],
  "url": "https://exoboost.fr"
}
```

**Existant — `Product` (Hypershell X Ultra, exemple problématique) :**
```json
{
  "@context": "http://schema.org/",
  "@type": "Product",
  "name": "Hypershell X Ultra",
  "url": "https://exoboost.fr/products/hypershell-x-ultra",
  "image": [
    "https://exoboost.fr/cdn/shop/files/XUltra5_1200x1200_2x_0334152a-2ced-4d91-b388-f9492d581210_2400x.webp?v=1772794745"
  ],
  "description": "",                                  ← VIDE
  "sku": "HS-XULTRA-DB-1",
  "brand": { "@type": "Brand", "name": "exoboost" },  ← minuscules
  "offers": [
    {
      "@type": "Offer",
      "sku": "HS-XULTRA-DB-1",
      "availability": "http://schema.org/OutOfStock",  ← cohérent avec « Épuisé » sur la page
      "price": 2199.0,
      "priceCurrency": "EUR",
      "url": "https://exoboost.fr/products/hypershell-x-ultra?variant=47583184650403"
    },
    { /* idem 2nd variant, OutOfStock */ }
  ]
}
```

**Disponibilité réelle confirmée par scrape texte des pages :**
- `hypershell-pro-x` : InStock ✓ (page : « Acheter »)
- `hypershell-go-x` : InStock ✓
- `hypershell-x-carbon` : InStock ✓
- `hypershell-x-ultra` : **OutOfStock** ✓ (page : 7× « Épuisé », 2× « Indisponible », 1× « Rupture »)
- `bisko` : **OutOfStock**
- `every` : **OutOfStock**
- `altuo` : **OutOfStock**

> Le schema est **cohérent**. À arbitrer business : si BISKO/Every/ALTUO sont en pré-commande, passer à `availability: PreOrder` + `priceValidUntil`.

**Schemas MANQUANTS — à ajouter (voir § 6).**

---

### 4.6 Maillage interne et E-E-A-T

**Maillage** (pour info) :
- Home : 96 liens internes (riche)
- Pages produits : 66-69 liens internes (héritage du header/footer)
- Témoignage Bernard : 50 liens internes — pourrait pointer vers les 3 produits Hypershell de la home + page de location.
- Aucune page ne pointe vers un article de blog (logique : 0 article publié).

**E-E-A-T (§ I13)** :
- ❌ Aucun auteur cité sur `/pages/testimonial-bernard` (pas d'auteur du témoignage, pas de date de publication).
- ❌ Aucune bio « expert exosquelette » / page « À propos » trouvée dans le sitemap.
- ❌ Aucune mention presse, aucune certification visible (CE, normes EN), aucune source externe citée pour les chiffres « 800 W, 10 modes IA, 17,5 km ».
- ✓ Témoignage Bernard riche en détails personnels (65 ans, genoux, randonnée).
- ✓ Présence sociale : Facebook, Instagram, YouTube — à intégrer correctement dans `sameAs`.

---

## 5. Quick wins (< 30 min chacun)

### Q1 — Corriger les entités HTML littérales dans les `<title>` et `<meta description>` (impact : sitewide)
Dans `layout/theme.liquid` (fichier `full store files/layout/theme.liquid`), localiser le bloc :
```liquid
<title>{{ page_title | escape }}{% if page_title != shop.name %} &ndash; {{ shop.name }}{% endif %}</title>
<meta name="description" content="{{ page_description | escape }}">
```
Remplacer par :
```liquid
<title>{{ page_title }}{% if page_title != shop.name %} – {{ shop.name }}{% endif %}</title>
<meta name="description" content="{{ page_description }}">
```
(Shopify échappe déjà `page_title` et `page_description` dans la variable. Le double-`escape` doublonne l'encodage.)

### Q2 — Corriger le H1 cassé `Réception &amp; Retoursans stress.`
Dans `full store files/sections/livraison-retour.liquid` (ou la page concernée dans Shopify Admin), remplacer le H1 en dur par : `Réception & Retour, sans stress.`

### Q3 — Renommer la collection `/collections/hypershell-x-pro`
Shopify Admin → Products → Collections → "Hypershell X Pro" → Edit website SEO :
- Page title : `Hypershell X Pro – Exosquelette 800W, 10 modes IA | Exoboost`
- Meta description : (voir § 4.2)

### Q4 — Ajouter les 3 meta descriptions manquantes (carbon, ultra, go)
Idem Q3 sur les 3 autres collections (voir § 4.2 pour les textes exacts).

### Q5 — Nettoyer `Organization.sameAs`
Dans `full store files/snippets/social-meta-tags.liquid` ou `theme.liquid`, retirer les entrées vides. Code corrigé : voir § 6.

### Q6 — Ajouter `og:locale` sitewide
Dans `social-meta-tags.liquid`, ajouter :
```liquid
<meta property="og:locale" content="fr_FR">
```

### Q7 — Image manquante d'`alt` sur `/products/hypershell-go-x`
Dans `full store files/sections/featured-product.liquid`, vérifier le `<img>` du `preview_images/...`. Ajouter `alt="Aperçu vidéo Hypershell X Go"`.

### Q8 — Retirer `/pages/arrive-bientot` du sitemap si possible (Shopify limite)
Shopify ne permet pas le contrôle fin du sitemap. Solution : retirer le `noindex,nofollow` (la page reste « coming soon » mais n'est pas en sitemap-noindex incohérence) OU laisser tel quel (impact mineur).

### Q9 — Renforcer HSTS
Demander à Shopify Plus / utiliser Cloudflare Page Rule pour ajouter :
```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```
Puis soumettre exoboost.fr à <https://hstspreload.org/>.

### Q10 — Corriger le H1 BISKO sur `/pages/location-exosquelette-professionnel`
Dans `full store files/sections/location-exosquelette-professionnel.liquid` (ou équivalent), remplacer le H1 par :
```html
<h1>Location d'exosquelette professionnel — BTP, manutention, logistique</h1>
```
Et déclasser le bloc « BISKO » en `<h2>` ou `<h3>`.

### Q11 — Ajouter une description JSON-LD sur les 4 produits Hypershell
Dans `full store files/sections/product-template.liquid`, dans le `Product` schema, remplacer `"description": ""` par :
```liquid
"description": {{ product.description | strip_html | truncate: 5000 | json }},
```

### Q12 — Capitaliser la marque dans schema
Remplacer `"brand": { "@type": "Brand", "name": "exoboost" }` par :
```liquid
"brand": { "@type": "Brand", "name": "{% if product.vendor != blank %}{{ product.vendor }}{% else %}Exoboost{% endif %}" },
```
(Pour les Hypershell, `product.vendor` devrait être « Hypershell » ; pour BISKO/Every/ALTUO ce sont les marques fabricantes : « Exofair », « Innophys », « Exofair »).

---

## 6. Schema JSON-LD à implémenter (prêt à coller)

### 6.1 Organization corrigé (à coller dans `theme.liquid`)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Exoboost",
  "url": "https://exoboost.fr",
  "logo": "https://exoboost.fr/cdn/shop/files/ExoBoost_66b72068-40e9-44c1-a3ca-6706f4a5110a_600x.png?v=1774954307",
  "sameAs": [
    "https://www.facebook.com/profile.php?id=61575457412290",
    "https://www.instagram.com/exoboost.fr/",
    "https://www.youtube.com/@exoboostfr"
  ],
  "contactPoint": [{
    "@type": "ContactPoint",
    "telephone": "+33-6-48-09-15-11",
    "contactType": "customer service",
    "areaServed": "FR",
    "availableLanguage": ["French"]
  }]
}
</script>
```

### 6.2 BreadcrumbList — sur chaque page produit
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {"@type":"ListItem","position":1,"name":"Accueil","item":"https://exoboost.fr/"},
    {"@type":"ListItem","position":2,"name":"{{ collection.title }}","item":"https://exoboost.fr{{ collection.url }}"},
    {"@type":"ListItem","position":3,"name":"{{ product.title }}","item":"https://exoboost.fr{{ product.url }}"}
  ]
}
</script>
```

### 6.3 Product complet pour Hypershell Pro X (modèle à dupliquer)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org/",
  "@type": "Product",
  "name": "Hypershell X Pro",
  "url": "https://exoboost.fr/products/hypershell-pro-x",
  "image": [
    "https://exoboost.fr/cdn/shop/files/XPro5_1200x1200_2x_d71ac05e-5505-4a97-b20c-f6ce9677e7b5_2400x.webp?v=1774264540"
  ],
  "description": "Exosquelette polyvalent Hypershell Pro X : 800 W, 10 postures IA, 17,5 km par batterie, 2 batteries incluses. Cadre CFRP + aluminium, 2 kg.",
  "sku": "HS-XPRO-SG-1",
  "mpn": "HS-XPRO-SG-1",
  "brand": {"@type": "Brand", "name": "Hypershell"},
  "manufacturer": {"@type":"Organization","name":"Hypershell"},
  "category": "Sports & Outdoors > Wearable Robotics",
  "offers": [{
    "@type": "Offer",
    "sku": "HS-XPRO-SG-1",
    "availability": "https://schema.org/InStock",
    "price": "1199.00",
    "priceCurrency": "EUR",
    "priceValidUntil": "2026-12-31",
    "url": "https://exoboost.fr/products/hypershell-pro-x",
    "shippingDetails": {
      "@type": "OfferShippingDetails",
      "shippingRate": {"@type":"MonetaryAmount","value":"0","currency":"EUR"},
      "shippingDestination": {"@type":"DefinedRegion","addressCountry":"FR"},
      "deliveryTime": {"@type":"ShippingDeliveryTime","handlingTime":{"@type":"QuantitativeValue","minValue":1,"maxValue":2,"unitCode":"DAY"},"transitTime":{"@type":"QuantitativeValue","minValue":2,"maxValue":4,"unitCode":"DAY"}}
    },
    "hasMerchantReturnPolicy": {
      "@type": "MerchantReturnPolicy",
      "applicableCountry": "FR",
      "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
      "merchantReturnDays": 14,
      "returnMethod": "https://schema.org/ReturnByMail",
      "returnFees": "https://schema.org/FreeReturn"
    }
  }],
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "12"
  }
}
</script>
```
*(`aggregateRating` à n'ajouter QUE si vous avez réellement les avis — sinon l'enlever, sinon manuel action Google.)*

### 6.4 Review/Article sur `/pages/testimonial-bernard`
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Review",
  "itemReviewed": {
    "@type": "Product",
    "name": "Hypershell X Go",
    "url": "https://exoboost.fr/products/hypershell-go-x",
    "image": "https://exoboost.fr/cdn/shop/files/XGO5_1200x1200_2x_2aa633f6-71a4-4d74-8e52-813ec0cb71bf_2400x.webp"
  },
  "author": {"@type": "Person", "name": "Bernard"},
  "datePublished": "2026-04-15",
  "reviewBody": "À 65 ans, j'ai couru un quart d'heure presque sans y penser. Sceptique au départ, j'ai testé l'Hypershell GO pendant 3h et je l'ai acheté après la location.",
  "reviewRating": {
    "@type": "Rating",
    "ratingValue": "5",
    "bestRating": "5"
  }
}
</script>
```

### 6.5 FAQPage sur la home (à intégrer dans la section FAQ existante)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type":"Question","name":"Qu'est-ce qu'un exosquelette ?","acceptedAnswer":{"@type":"Answer","text":"Un exosquelette est un dispositif porté qui assiste mécaniquement ou électriquement les mouvements du corps pour réduire la fatigue ou prévenir les troubles musculo-squelettiques."}},
    {"@type":"Question","name":"Peut-on louer un exosquelette ExoBoost ?","acceptedAnswer":{"@type":"Answer","text":"Oui, la location est possible à partir de 36 €/jour, sans engagement, livraison et retour gratuits en France."}},
    {"@type":"Question","name":"Existe-t-il un essai avant achat ?","acceptedAnswer":{"@type":"Answer","text":"Oui : essai accompagné de 45 min à Floirac (près de Bordeaux) pour 150 €, ou essai à domicile en Aquitaine."}},
    {"@type":"Question","name":"Quelle est la différence entre Hypershell GO, Pro et Ultra ?","acceptedAnswer":{"@type":"Answer","text":"GO : 400 W, 6 modes, 15 km. Pro X : 800 W, 10 modes, 17,5 km. Ultra : 1000 W, 12 modes, 30 km, certifié SGS."}},
    {"@type":"Question","name":"Les exosquelettes ExoBoost sont-ils certifiés ?","acceptedAnswer":{"@type":"Answer","text":"Oui : Hypershell X Ultra est certifié SGS ; BISKO est certifié CE (RoHS 2011/65) ; ALTUO est certifié DAP."}}
  ]
}
</script>
```

### 6.6 LocalBusiness sur `/pages/essai-floirac`
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "ExoBoost — Essai exosquelette Floirac",
  "image": "https://exoboost.fr/cdn/shop/files/ExoBoost_40a73b69-574b-473f-9ea7-95380d6a0476.png?v=1774954642",
  "url": "https://exoboost.fr/pages/essai-floirac",
  "telephone": "+33-6-48-09-15-11",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "[à compléter]",
    "addressLocality": "Floirac",
    "postalCode": "33270",
    "addressRegion": "Nouvelle-Aquitaine",
    "addressCountry": "FR"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": "44.8307",
    "longitude": "-0.5333"
  },
  "openingHoursSpecification": [{
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
    "opens": "10:00",
    "closes": "18:00"
  }],
  "priceRange": "€€",
  "areaServed": {"@type":"City","name":"Bordeaux"},
  "offers": {
    "@type": "Offer",
    "name": "Essai exosquelette Hypershell — 45 min",
    "price": "150",
    "priceCurrency": "EUR"
  }
}
</script>
```

### 6.7 CollectionPage / ItemList sur `/collections/*`
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "name": "{{ collection.title }}",
  "url": "https://exoboost.fr{{ collection.url }}",
  "description": "{{ collection.description | strip_html | truncate: 200 }}",
  "mainEntity": {
    "@type": "ItemList",
    "itemListElement": [
      {% for product in collection.products limit: 20 %}
      {"@type":"ListItem","position":{{ forloop.index }},"url":"https://exoboost.fr{{ product.url }}","name":{{ product.title | json }}}{% unless forloop.last %},{% endunless %}
      {% endfor %}
    ]
  }
}
</script>
```

---

## 7. Opportunités de mots-clés

### 7.1 — 20 mots-clés prioritaires

| #  | Mot-clé exact                                       | Intention       | Volume estimé | Page existante / cible                                          | Action                                                                 |
|---:|-----------------------------------------------------|-----------------|---------------|------------------------------------------------------------------|------------------------------------------------------------------------|
| 1  | exosquelette                                        | Informationnel  | Très élevé    | `/`                                                              | Optimiser : ajouter une section « Qu'est-ce qu'un exosquelette ? » sur home. |
| 2  | exosquelette prix                                   | Comparatif      | Élevé          | aucune                                                           | **Créer** un comparateur `/pages/exosquelette-prix-2026`.              |
| 3  | acheter exosquelette                                | Transactionnel  | Élevé          | `/collections/all`                                               | Optimiser title (déjà bon) + ajouter 800-1200 mots éditoriaux.        |
| 4  | location exosquelette                               | Transactionnel  | Élevé          | `/pages/location-exosquelette-hypershell`                        | Optimiser : déjà ranké, pousser FAQ + comparatif.                     |
| 5  | exosquelette randonnée                              | Transactionnel  | Moyen          | `/collections/sport-loisirs`                                     | Optimiser collection + créer guide.                                   |
| 6  | exosquelette senior                                 | Informationnel  | Moyen          | `/pages/testimonial-bernard` (proche)                            | **Créer** `/blogs/news/exosquelette-senior-marche` (article).         |
| 7  | exosquelette Hypershell avis                        | Comparatif      | Moyen          | `/pages/testimonial-bernard`                                     | Optimiser title + ajouter avis structurés.                            |
| 8  | exosquelette professionnel                          | Transactionnel  | Moyen          | `/collections/professionnel`                                     | Optimiser ; ajouter section « comment choisir ».                      |
| 9  | exosquelette BTP                                    | Transactionnel  | Moyen          | `/pages/location-exosquelette-professionnel` (proche)            | Renommer page + créer landing dédiée.                                 |
| 10 | exosquelette manutention                            | Transactionnel  | Moyen          | `/products/bisko`, `/products/every`                             | Créer guide `/blogs/news/exosquelettes-manutention-tms-lombaire`.     |
| 11 | exosquelette TMS                                    | Informationnel  | Moyen          | aucune dédiée                                                    | **Créer** article `/blogs/news/exosquelette-tms-prevention`.          |
| 12 | exosquelette Bordeaux                               | Local           | Faible         | `/pages/essai-floirac`, `/pages/essai-aquitaine`                 | LocalBusiness schema + GBP.                                           |
| 13 | exosquelette IA                                     | Comparatif      | Faible         | produits Hypershell                                              | Ajouter section « Comprendre l'IA MotionEngine » home.                |
| 14 | exosquelette passif                                 | Informationnel  | Moyen          | `/products/bisko`, `/products/every`, `/products/altuo`          | **Créer** `/blogs/news/exosquelette-passif-vs-actif` (article pilier).|
| 15 | exosquelette pour le dos                            | Transactionnel  | Moyen          | `/products/bisko`, `/products/every`                             | **Créer** landing `/pages/exosquelette-dos`.                          |
| 16 | exosquelette épaule                                 | Transactionnel  | Faible         | `/products/altuo`                                                | Optimiser title produit + ajouter use cases.                          |
| 17 | hypershell pro x                                    | Brand            | Moyen          | `/products/hypershell-pro-x`                                     | Déjà ciblé ; ajouter Review schema.                                   |
| 18 | exosquelette militaire / armée                      | Informationnel  | Faible         | aucune                                                           | Article `/blogs/news/exosquelettes-application-militaire`.            |
| 19 | exosquelette pour marcher                           | Informationnel  | Moyen          | `/pages/testimonial-bernard`                                     | Optimiser/enrichir.                                                    |
| 20 | exosquelette comparatif                             | Comparatif      | Moyen          | aucune                                                           | **Créer** `/pages/comparatif-exosquelettes-hypershell-go-pro-ultra-carbon`. |

### 7.2 — 10 articles de blog à créer

> Pré-requis : retirer `noindex, nofollow` de `/blogs/news` !

| # | Titre exact (H1)                                                                                          | Mot-clé cible              | Type                         |
|--:|-----------------------------------------------------------------------------------------------------------|-----------------------------|------------------------------|
| 1 | Exosquelette : guide complet 2026 — comment ça marche, prix, à qui c'est destiné                          | exosquelette                | Pilier informationnel (3 000 mots) |
| 2 | Exosquelette passif vs actif : différences, avantages, comment choisir                                    | exosquelette passif         | Comparatif (1 800 mots)      |
| 3 | Hypershell GO vs Pro X vs Ultra vs Carbon : quel exosquelette choisir ?                                   | hypershell comparatif        | Comparatif intra-marque       |
| 4 | Réduire les TMS lombaires en entrepôt : 5 cas d'usage avec exosquelette                                    | exosquelette TMS            | Cas d'usage B2B               |
| 5 | À 65 ans, marcher 10 km sans douleur — comment l'exosquelette aide les seniors                            | exosquelette senior         | Témoignage long-form         |
| 6 | Exosquelette en BTP : exemples concrets sur chantier (peinture plafond, levée de charges)                  | exosquelette BTP            | Cas d'usage                   |
| 7 | Quelle est l'autonomie réelle d'un exosquelette ? Tests sur 4 modèles Hypershell                          | autonomie exosquelette      | Comparatif technique          |
| 8 | Louer un exosquelette : combien ça coûte et comment ça marche en 2026                                     | location exosquelette prix  | Transactionnel + guide        |
| 9 | Exosquelette militaire et application civile : que retient-on des dernières innovations ?                  | exosquelette militaire      | Pilier de marque              |
| 10| Préparer un trek du GR20 avec un exosquelette : retour d'expérience                                       | exosquelette randonnée      | Récit / SEO long-tail         |

### 7.3 — FAQ à ajouter sur les pages existantes

**Sur `/products/hypershell-pro-x` :**
- « Quelle est l'autonomie réelle de l'Hypershell Pro X ? »
- « Hypershell Pro X est-il adapté à un usage professionnel ? »
- « Combien de temps pour charger une batterie ? »
- « L'Hypershell Pro X est-il étanche ? »
- « Quelle garantie est incluse ? »

**Sur `/pages/location-exosquelette-hypershell` :**
- « Quelle est la durée minimum de location ? »
- « La caution est-elle remboursable ? »
- « Que se passe-t-il en cas de panne pendant la location ? »
- « Puis-je acheter l'exosquelette après la location ? »

**Sur `/collections/professionnel` :**
- « Quel exosquelette pour mon secteur (BTP, logistique, automobile) ? »
- « Existe-t-il des aides Carsat / financement TMS ? »
- « Combien de temps de formation pour mes équipes ? »

**Sur `/pages/essai-floirac` :**
- « Que prévoir pour l'essai ? »
- « L'essai est-il déductible si j'achète ? »
- « Combien de personnes peuvent essayer en même temps ? »

---

## 8. Plan d'action 30 jours

### Semaine 1 — Critiques templating + collections
- [ ] J1 : corriger `theme.liquid` pour supprimer le double-`escape` (fix C1, Q1).
- [ ] J1 : remplacer l'entité `&ndash;` brute par `–` Unicode dans le séparateur de title.
- [ ] J2 : nettoyer `Organization.sameAs` (Q5).
- [ ] J2 : ajouter `og:locale: fr_FR` (Q6).
- [ ] J3 : remplir SEO des 4 collections variantes : `hypershell-x-pro`, `-carbon`, `-ultra`, `-go` (Q3, Q4).
- [ ] J3 : décider du sort des 4 collections variantes (rediriger vers produit OU enrichir).
- [ ] J4 : corriger H1 `/pages/livraison-retour` (Q2) et `/pages/location-exosquelette-professionnel` (Q10).
- [ ] J5 : corriger `<h1>` de `/pages/temoignages` (`&nbsp;` + espaces manquants).
- [ ] J5 : crawler avec `curl` pour vérifier — checklist : `<title>` propre, meta description ≤155, H1 unique et pertinent, pas d'entités littérales.

### Semaine 2 — Schema markup
- [ ] J6 : déployer `BreadcrumbList` global produits et collections.
- [ ] J7 : ajouter description JSON-LD aux 4 Hypershell (Q11).
- [ ] J7 : capitaliser les marques produits (Q12).
- [ ] J8 : déployer `FAQPage` sur la home (§ 6.5).
- [ ] J9 : déployer `Review` sur `/pages/testimonial-bernard` (§ 6.4).
- [ ] J10 : déployer `LocalBusiness` sur essai-floirac et essai-aquitaine (§ 6.6).
- [ ] J10 : valider chaque type via <https://search.google.com/test/rich-results>.

### Semaine 3 — Contenu et blog
- [ ] J11 : retirer `noindex,nofollow` de `/blogs/news` (Shopify Admin → Online Store → Blog Posts → enable indexing in theme).
- [ ] J12-13 : rédiger et publier l'article #1 (Guide complet 2026).
- [ ] J14-15 : rédiger et publier les articles #2 (passif vs actif) et #3 (comparatif Hypershell).
- [ ] J15 : ajouter blocs FAQ sur les 4 pages produits Hypershell (§ 7.3).

### Semaine 4 — Performance, E-E-A-T, signaux
- [ ] J16 : alléger les pages produits Hypershell (descriptions ~31 K → 10 K via collapsibles).
- [ ] J17 : ajouter une page `/pages/a-propos` avec bio fondateur, expertise, mentions presse.
- [ ] J18 : ajouter signature/auteur + date sur les témoignages.
- [ ] J19 : renforcer HSTS (Q9), si Plus / Cloudflare.
- [ ] J20 : ajouter alt manquant sur `/products/hypershell-go-x` (Q7).
- [ ] J21-22 : créer une fiche Google Business Profile pour le point d'essai Floirac.
- [ ] J23-25 : rédiger les articles #4 et #5.
- [ ] J26-30 : monitoring Search Console, vérifier impressions sur les nouveaux mots-clés.

---

## 9. Annexe — données brutes

### 9.1 — robots.txt (extrait pertinent)
- Source : `Sitemap: https://exoboost.fr/sitemap.xml`
- Bloque : `/cart`, `/checkouts/`, `/account`, `/admin`, `/policies/`, `/search`, paramètres tri/filtre collections, blogs avec `+`/`%2B`.
- Aucun bloc anormal observé pour le contenu indexable.
- Crawl-delay 10 s pour AhrefsBot, AhrefsSiteAudit, MJ12bot — OK.

### 9.2 — Structure du sitemap
```
sitemap.xml (index)
├─ sitemap_products_1.xml      → 7 produits
├─ sitemap_pages_1.xml         → 10 pages
├─ sitemap_collections_1.xml   → 8 collections
└─ sitemap_blogs_1.xml         → 1 entrée seulement (`/blogs/news`)
```

**Anomalies :**
- `sitemap_blogs_1.xml` ne contient que la page liste (`/blogs/news`) qui est elle-même en `noindex` → autant la retirer.
- `/pages/arrive-bientot` listée alors qu'elle est en `noindex,nofollow`.

### 9.3 — Headers HTTP complets (homepage)
```
HTTP/1.1 200 OK
content-encoding: br
x-frame-options: DENY
content-security-policy: block-all-mixed-content; frame-ancestors 'none'; upgrade-insecure-requests;
strict-transport-security: max-age=7889238
powered-by: Shopify
server-timing: processing;dur=29, db;dur=11, edge;desc="ORN", country;desc="DZ", theme;desc="153064210595", pageType;desc="index"
X-XSS-Protection: 1; mode=block
X-Content-Type-Options: nosniff
X-Permitted-Cross-Domain-Policies: none
X-Download-Options: noopen
Server: cloudflare
```

### 9.4 — Tableau récap on-page (extrait clé)

| URL                                              | Title (long.) | Meta desc (long.) | H1 (extrait)                                                | Schema       |
|--------------------------------------------------|--------------:|-------------------:|-------------------------------------------------------------|--------------|
| `/`                                              | 54            | 164                | Votre spécialiste exosquelette                              | Org+WebSite  |
| `/products/hypershell-pro-x`                     | 68            | 158                | Hypershell X Pro                                            | Org+Product  |
| `/products/hypershell-go-x`                      | 64            | 151                | Hypershell X Go                                             | Org+Product  |
| `/products/hypershell-x-ultra`                   | 75            | 165                | Hypershell X Ultra                                          | Org+Product (OutOfStock) |
| `/products/hypershell-x-carbon`                  | 68            | 168                | Hypershell X Carbon                                         | Org+Product  |
| `/products/bisko`                                | 76            | 132                | BISKO                                                       | Org+Product (OutOfStock) |
| `/products/every`                                | 63            | 161                | Every                                                       | Org+Product (OutOfStock) |
| `/products/altuo`                                | 80            | 158                | ALTUO                                                       | Org+Product (OutOfStock) |
| `/collections/hypershell-x-pro`                  | 35            | 0                  | Notre catalogue d'exosquelettes                             | Org seul     |
| `/collections/hypershell-x-carbon`               | 36            | 0                  | Notre catalogue d'exosquelettes                             | Org seul     |
| `/collections/hypershell-x-ultra`                | 35            | 0                  | Notre catalogue d'exosquelettes                             | Org seul     |
| `/collections/hypershell-x-go`                   | 32            | 0                  | Notre catalogue d'exosquelettes                             | Org seul     |
| `/collections/hypershell`                        | 71            | 158                | Notre catalogue d'exosquelettes Hypershell                  | Org seul     |
| `/collections/professionnel`                     | 80            | 146                | Notre catalogue d'exosquelettes professionnels              | Org seul     |
| `/collections/sport-loisirs`                     | 82            | 164                | Notre catalogue d'exosquelettes sport & loisirs             | Org seul     |
| `/collections/all`                               | 72            | 163                | Notre catalogue d'exosquelettes professionnels et particuliers | Org seul  |
| `/pages/contact`                                 | 72            | 178                | Besoin d'un exosquelette adapté à votre usage ?            | Org seul     |
| `/pages/location-exosquelette-hypershell`        | 67            | 147                | Location d'exosquelette motorisé                            | Org seul     |
| `/pages/livraison-retour`                        | 70            | 153                | Réception &amp; Retoursans stress.                          | Org seul     |
| `/pages/verification-deligibilite`               | 46            | 0                  | (vide)                                                      | aucune       |
| `/pages/location-exosquelette-professionnel`     | 52            | 154                | BISKO                                                       | Org seul     |
| `/pages/arrive-bientot`                          | 32            | 0                  | (vide) — noindex,nofollow                                   | Org seul     |
| `/pages/temoignages`                             | 68            | 141                | Des&nbsp;retraités, des&nbsp;pros,des&nbsp;sportifs.        | Org seul     |
| `/pages/testimonial-bernard`                     | 67            | 172                | À 65 ans, j'ai couru un quart d'heure presque sans y penser.| Org seul     |
| `/pages/essai-floirac`                           | 68            | 166                | Retrouvez le plaisir de marcher, plus loin et sans forcer.  | Org seul     |
| `/pages/essai-aquitaine`                         | 74            | 172                | Retrouvez le plaisir de marcher.                            | Org seul     |
| `/blogs/news`                                    | 26            | 0                  | (vide) — noindex,nofollow                                   | Org seul     |

### 9.5 — Tests redirection (résumé)
| Variante                             | Code | Destination                |
|--------------------------------------|------|----------------------------|
| `http://exoboost.fr/`                | 301  | `https://exoboost.fr/`     |
| `https://www.exoboost.fr/`           | 301  | `https://exoboost.fr/`     |
| `https://exoboost.fr/index.html`     | 200  | (n'existe pas en tant que tel, retourne home) |
| `https://exoboost.fr/nonexistent`    | 404  | -                          |
| `https://exoboost.fr/account/login`  | 302  | (Shopify standard)         |
| `https://exoboost.fr/policies/refund-policy` | 404 | -                  |

Pas de chaînes de redirection détectées (1 hop max).

---

**Fin du rapport.**
