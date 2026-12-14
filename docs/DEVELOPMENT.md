# Développement d’EduGest

Ce document décrit le travail réalisé sur l’application EduGest. Il est destiné à comprendre les choix techniques, les fichiers concernés et les vérifications effectuées.

## Note de transparence

La présentation en treize étapes est une **reconstruction documentaire** du travail effectué. Le dossier initial n’était pas un dépôt Git et aucun historique de commits n’existe. Les étapes ne correspondent donc pas à des commits séparés ni à un ordre chronologique strict : le développement a été itératif, avec des allers-retours entre interface, données, validation et tests.

Les informations suivantes sont réellement issues du travail effectué :

- les fichiers présents dans le projet ;
- les dépendances et leurs versions ;
- les routes, services, contrôleurs et directives implémentés ;
- les corrections apportées après les tests ;
- les résultats des vérifications et des captures d’écran.

Les informations suivantes sont des constats ou des explications a posteriori :

- le regroupement du travail en treize étapes ;
- la description synthétique de certaines décisions ;
- les limites générales de LocalStorage, qui n’ont pas fait l’objet d’une mesure de quota dans ce projet.

## Contexte technique

- Date de la session de développement : 10 décembre 2026.
- Dossier de travail initial : `/home/fandresena/Documents/js_L3`, vide.
- Environnement observé :
  - Node.js `24.19.0`
  - npm `11.17.0`
  - Python `3.12.3`
  - Google Chrome `158.0.8127.88`
  - Firefox `156.0.1`
- Navigateur utilisé pour la validation et les captures : Google Chrome en mode headless, piloté par Puppeteer-core.
- Les scripts de test et de capture ont été exécutés depuis un dossier temporaire hors du projet. Ils ne font pas partie du livrable.

## Étape 1 : Analyse du besoin

### Ce qui a été réalisé

- Lecture du cahier des charges et identification des fonctionnalités attendues :
  - tableau de bord ;
  - formulaire étudiant ;
  - CRUD complet ;
  - validations ;
  - recherche et filtres ;
  - persistance LocalStorage ;
  - design responsive.
- Identification des contraintes :
  - utilisation obligatoire d’AngularJS 1.x, sans React, Vue.js ni Angular moderne ;
  - aucune API, aucun backend et aucune base de données externe ;
  - fonctionnement local et hors ligne ;
  - conservation des données après actualisation.
- Analyse du dossier : le dossier était vide.
- Vérification des outils disponibles : Node.js, npm, Python, Chrome et Firefox.
- Identification d’un risque technique : le chargement de templates avec `templateUrl` peut être bloqué en `file://` par les restrictions XHR du navigateur.

### Fichiers concernés

Aucun fichier applicatif créé à cette étape.

### Technologies utilisées

- Analyse fonctionnelle et technique.
- Vérification de l’environnement avec les commandes système.

### Tests effectués

- `pwd` et `ls` pour vérifier l’état du dossier.
- Vérification des versions de Node.js, npm, Python, Chrome et Firefox.

### Résultat obtenu

Le périmètre fonctionnel et les contraintes techniques ont été fixés. La solution retenue est une application statique AngularJS avec templates intégrés au `$templateCache` et données dans LocalStorage.

**Statut : réellement réalisé.**

## Étape 2 : Préparation de l’environnement

### Ce qui a été réalisé

- Création de l’arborescence :
  - `css/`
  - `js/services/`
  - `js/controllers/`
  - `js/directives/`
  - `js/views/`
  - `vendor/fonts/`
- Téléchargement local des dépendances afin de garantir le fonctionnement hors ligne :
  - AngularJS `1.8.3` ;
  - angular-route `1.8.3` ;
  - Bootstrap `5.3.3` ;
  - Bootstrap Icons `1.11.3` ;
  - police Inter `5.0.20`.
- Aucun gestionnaire de paquets n’est utilisé à l’exécution de l’application.
- Bootstrap JavaScript n’a pas été inclus : les interactions sont gérées par AngularJS.

### Fichiers concernés

- `vendor/angular.min.js`
- `vendor/angular-route.min.js`
- `vendor/bootstrap.min.css`
- `vendor/bootstrap-icons.min.css`
- `vendor/fonts/bootstrap-icons.woff`
- `vendor/fonts/bootstrap-icons.woff2`
- `vendor/fonts/inter-latin-400-normal.woff2`
- `vendor/fonts/inter-latin-500-normal.woff2`
- `vendor/fonts/inter-latin-600-normal.woff2`
- `vendor/fonts/inter-latin-700-normal.woff2`

### Technologies utilisées

- AngularJS, Bootstrap, Bootstrap Icons et Inter, stockés localement.
- `curl` pour le téléchargement des fichiers.

### Tests effectués

- Vérification de la présence et de la taille des fichiers téléchargés.
- Lecture des en-têtes des fichiers CSS et JavaScript pour confirmer les versions.
- Premier test de chargement statique de l’application.

### Résultat obtenu

Toutes les dépendances sont disponibles localement. L’application peut fonctionner sans connexion Internet.

**Statut : réellement réalisé.**

## Étape 3 : Installation et configuration d’AngularJS

### Ce qui a été réalisé

- Création du module AngularJS `studentManager` avec `ngRoute`.
- Configuration du mode de routage par hash avec :

```javascript
$locationProvider.hashPrefix('');
```

- Définition des routes :
  - `#/dashboard`
  - `#/etudiants`
  - `#/etudiants/nouveau`
  - `#/etudiants/:id/modifier`
  - `#/etudiants/:id`
  - redirection par défaut vers `/dashboard`.
- Création des filtres AngularJS `dateFr`, `age` et `initials`.
- Création du service utilitaire `TextUtils` pour normaliser le texte.
- Amorçage des données de démonstration au premier chargement.
- Mise à jour du titre du document à chaque changement de route.

### Fichiers concernés

- `index.html`
- `js/app.js`
- `vendor/angular.min.js`
- `vendor/angular-route.min.js`

### Technologies utilisées

- AngularJS 1.8.3.
- angular-route 1.8.3.
- Routage par hash compatible avec `file://`.

### Tests effectués

- Chargement de `index.html` dans Chrome.
- Vérification de l’URL `#/dashboard`.
- Vérification du titre de la page.
- Vérification de l’injection de l’application AngularJS dans le DOM.
- Détection et correction d’une erreur d’injection dans `StorageService` lors du premier test complet.

### Résultat obtenu

L’application démarre, les routes sont actives et le tableau de bord s’affiche.

**Statut : réellement réalisé.**

## Étape 4 : Création de l’architecture

### Ce qui a été réalisé

- Séparation des responsabilités :
  - `services` pour LocalStorage, les étudiants, les toasts et la confirmation ;
  - `controllers` pour la navigation, le tableau de bord, la liste, le formulaire et la fiche ;
  - `directives` pour l’unicité du matricule, la date ISO, la modale et les notifications ;
  - `views` pour les templates AngularJS.
- Choix d’enregistrer les vues dans `$templateCache` via des fichiers `*.view.js`.
- Utilisation de `controllerAs` et de contrôleurs nommés pour alléger les vues.
- Structuration du service étudiant autour des opérations CRUD, de la validation, de l’unicité et des statistiques.

### Fichiers concernés

- `js/controllers/*.js`
- `js/services/*.js`
- `js/directives/*.js`
- `js/views/*.js`
- `index.html`

### Technologies utilisées

- Pattern MVC AngularJS.
- Services singleton AngularJS.
- `$templateCache` pour rendre les vues compatibles avec `file://`.
- Promesses `$q` pour les opérations d’écriture.

### Tests effectués

- Navigation entre les cinq routes.
- Vérification du rendu de chaque vue.
- Vérification de l’ordre de chargement des scripts.

### Résultat obtenu

Les responsabilités sont séparées et chaque écran possède son contrôleur et sa vue. L’application ne dépend d’aucun chargement XHR de template.

**Statut : réellement réalisé.**

## Étape 5 : Développement de l’interface

### Ce qui a été réalisé

- Création du shell de l’application :
  - barre latérale de navigation ;
  - barre supérieure avec fil d’Ariane, date et action rapide ;
  - zone de contenu ;
  - pied de page.
- Création des cartes statistiques, des cartes de contenu, des tableaux et des états vides.
- Création du thème CSS : couleurs, ombres, badges, avatars, icônes et typographie Inter.
- Ajout du responsive :
  - sidebar transformée en tiroir sous 992 px ;
  - fond assombri lors de l’ouverture du menu ;
  - tableaux horizontalement défilables ;
  - formulaires et cartes adaptés aux petits écrans.
- Ajustements après captures :
  - masquage de la colonne téléphone sous 1600 px pour éviter le débordement de la colonne Actions ;
  - amélioration des libellés des filtres ;
  - gestion du défilement du body lorsque le menu mobile est ouvert.

### Fichiers concernés

- `index.html`
- `css/styles.css`
- `js/controllers/main.controller.js`
- `js/views/dashboard.view.js`
- `js/views/students.view.js`
- `js/views/student-form.view.js`
- `js/views/student-detail.view.js`

### Technologies utilisées

- HTML5 sémantique.
- CSS3 : variables, grilles, flexbox, media queries, animations.
- Bootstrap 5.3.3 pour la grille et les composants de base.
- Bootstrap Icons 1.11.3.

### Tests effectués

- Captures avec Chrome à 1440 px de large.
- Captures avec Chrome en viewport mobile de 390 × 844 px.
- Vérification visuelle du menu mobile, des tableaux, des cartes et des formulaires.
- Contrôle de l’absence d’erreur JavaScript.

### Résultat obtenu

L’interface est lisible sur ordinateur et sur mobile. La sidebar se replie et les principaux écrans restent utilisables sur petit écran.

**Statut : réellement réalisé.**

## Étape 6 : Création des formulaires

### Ce qui a été réalisé

- Création du formulaire d’ajout et de modification avec les champs demandés.
- Génération automatique d’un matricule suggéré.
- Ajout d’un aperçu dynamique de la fiche à droite du formulaire.
- Création de la directive `unique-matricule` pour vérifier l’unicité.
- Création de la directive `iso-date` pour maintenir la date de naissance au format `AAAA-MM-JJ`.
- Ajout des messages d’erreur sous les champs.
- Validation de la date future avec l’attribut `max` et une vérification complémentaire.
- Gestion des champs facultatifs et obligatoires.

### Fichiers concernés

- `js/controllers/student-form.controller.js`
- `js/views/student-form.view.js`
- `js/directives/unique-matricule.directive.js`
- `js/directives/iso-date.directive.js`
- `js/services/student.service.js`

### Technologies utilisées

- Directives AngularJS avec `$validators`, `$formatters` et `$parsers`.
- `ngModel`, `ngPattern`, `required`, `max`.
- Validation côté contrôleur et côté service.

### Tests effectués

- Ouverture du formulaire d’ajout.
- Vérification du matricule généré.
- Test d’un matricule existant.
- Test d’un e-mail invalide.
- Test d’une date future.
- Test d’une modification avec le matricule inchangé.

### Résultat obtenu

Les champs sont validés avant l’enregistrement. Un matricule en double, un e-mail mal formé ou une date future bloquent la soumission et affichent un message compréhensible.

**Statut : réellement réalisé.**

## Étape 7 : Développement des opérations CRUD

### Ce qui a été réalisé

- Ajout d’un étudiant via `StudentService.create()`.
- Lecture de la liste, de la fiche détail et des statistiques via `getAll()`, `findById()` et `stats()`.
- Modification via `StudentService.update()`, avec conservation de l’identifiant et de `createdAt`.
- Suppression via `StudentService.remove()`.
- Confirmation de suppression avec le service `ConfirmService` et une modale accessible.
- Notifications de succès après ajout, modification et suppression.
- Exclusion du matricule courant lors de la vérification d’unicité en modification.
- Redirection vers la fiche détail après création ou mise à jour.

### Fichiers concernés

- `js/services/student.service.js`
- `js/services/confirm.service.js`
- `js/directives/confirm-dialog.directive.js`
- `js/controllers/students.controller.js`
- `js/controllers/student-form.controller.js`
- `js/controllers/student-detail.controller.js`
- `js/views/students.view.js`
- `js/views/student-form.view.js`
- `js/views/student-detail.view.js`

### Technologies utilisées

- Services AngularJS.
- Promesses `$q`.
- Modale personnalisée basée sur le DOM et les classes CSS de l’application.
- Broadcast `$rootScope` pour signaler les changements.

### Tests effectués

- Ajout d’un étudiant complet.
- Vérification du toast et de la fiche détail.
- Modification du téléphone et du parcours.
- Vérification de `updatedAt` et de la conservation de `createdAt`.
- Annulation d’une suppression.
- Confirmation d’une suppression.
- Vérification de la mise à jour de la liste et des statistiques.

### Résultat obtenu

Les quatre opérations CRUD fonctionnent et mettent à jour l’interface ainsi que LocalStorage.

**Statut : réellement réalisé.**

## Étape 8 : Intégration de LocalStorage

### Ce qui a été réalisé

- Création de `StorageService` avec :
  - test de disponibilité du stockage ;
  - lecture JSON avec valeur de repli ;
  - écriture JSON ;
  - suppression de clé.
- Choix de la clé `edugest.students.v1`.
- Chargement des étudiants au démarrage du service.
- Écriture automatique après chaque création, modification et suppression.
- Ajout de huit étudiants de démonstration uniquement si la clé n’existe pas.
- Conservation d’un tableau vide comme état valide, afin de ne pas ré-amorcer les données après une suppression totale.
- Normalisation des dates et des niveaux à la lecture.

### Fichiers concernés

- `js/services/storage.service.js`
- `js/services/student.service.js`
- `js/app.js`

### Technologies utilisées

- Web Storage API : `window.localStorage`.
- `JSON.stringify` / `JSON.parse` via `angular.toJson`.
- `$window` AngularJS pour rester testable.

### Tests effectués

- Vérification de la présence de 8 étudiants au premier chargement.
- Actualisation de la page après ajout.
- Actualisation après modification.
- Actualisation après suppression.
- Test avec une clé contenant `[]`.
- Vérification que les données de démonstration ne reviennent pas après suppression totale.
- Test du fonctionnement en `file://` et via HTTP.

### Résultat obtenu

Les données sont persistantes après actualisation. Les suppressions et modifications sont conservées. L’application reste fonctionnelle si LocalStorage est indisponible, avec un avertissement à l’utilisateur.

**Statut : réellement réalisé.**

## Étape 9 : Recherche et filtrage

### Ce qui a été réalisé

- Création de `TextUtils.normalize()` pour ignorer la casse et les accents.
- Recherche sur le matricule, le nom et le prénom.
- Filtre par parcours, avec options calculées à partir des étudiants existants.
- Filtre par niveau, limité à L1, L2, L3, M1 et M2.
- Combinaison des filtres.
- Réinitialisation des filtres.
- Message et état vide lorsqu’aucun résultat ne correspond.
- Remplacement des listes déroulantes `ngOptions` par des options `ngRepeat` afin d’afficher correctement les libellés « Tous les parcours » et « Tous les niveaux ».

### Fichiers concernés

- `js/controllers/students.controller.js`
- `js/views/students.view.js`
- `js/app.js`

### Technologies utilisées

- `$watchGroup` AngularJS.
- Filtres JavaScript natifs.
- Normalisation Unicode avec `String.prototype.normalize`.

### Tests effectués

- Recherche de `miora`.
- Recherche du matricule `ETU-2026-0003`.
- Filtre `Informatique`.
- Combinaison `Informatique` + `L3`.
- Réinitialisation.
- Recherche sans résultat.

### Résultat obtenu

La liste se met à jour immédiatement et les filtres se combinent correctement.

**Statut : réellement réalisé.**

## Étape 10 : Tableau de bord

### Ce qui a été réalisé

- Calcul des statistiques dans `StudentService.stats()` :
  - total ;
  - effectifs par niveau ;
  - effectifs en Licence et Master ;
  - nombre de parcours distincts ;
  - répartition par parcours.
- Affichage de cartes statistiques.
- Affichage de barres de progression par niveau et par parcours.
- Affichage des cinq étudiants les plus récents.
- Mise à jour automatique via l’événement `students:changed`.
- Gestion de l’état vide.

### Fichiers concernés

- `js/services/student.service.js`
- `js/controllers/dashboard.controller.js`
- `js/views/dashboard.view.js`
- `js/app.js`

### Technologies utilisées

- AngularJS `ngRepeat`, `ngStyle`, `ngClass`.
- Calculs JavaScript et pourcentages.
- Événements `$rootScope`.

### Tests effectués

- Vérification de 8 étudiants au démarrage.
- Vérification de la répartition : L1 = 2, L2 = 1, L3 = 2, M1 = 2, M2 = 1.
- Vérification de 5 étudiants en Licence et 3 en Master.
- Vérification de 7 parcours distincts.
- Vérification de la mise à jour après ajout et suppression.

### Résultat obtenu

Le tableau de bord reflète l’état réel de LocalStorage et se met à jour après chaque opération.

**Statut : réellement réalisé.**

## Étape 11 : Tests et corrections

### Ce qui a été réalisé

- Exécution d’une campagne de tests automatisés avec Node.js, Puppeteer-core et Chrome headless.
- Vérification de tous les fichiers JavaScript avec `node --check`.
- Test du fonctionnement via `file://`.
- Test du fonctionnement via un serveur HTTP Python.
- Capture des erreurs de console et des requêtes locales en échec.
- Corrections apportées après les tests.

### Corrections réellement effectuées

1. **`StorageService.isAvailable` n’était pas une fonction.**
   - Symptôme : `TypeError: StorageService.isAvailable is not a function` et tableau de bord non rendu.
   - Correction : exposition de la disponibilité via une fonction retournant le booléen.

2. **Injection de `$element` dans un contrôleur de route.**
   - Symptôme : `$injector:unpr` lors de l’ouverture du formulaire.
   - Cause : `$element` est disponible dans les directives, pas dans un contrôleur instancié par `ngRoute`.
   - Correction : utilisation de `$document` pour focaliser le premier champ invalide.

3. **Gestion de la date de naissance.**
   - Symptôme : décalage de fuseau horaire, modèle tantôt `Date`, tantôt chaîne ISO, validation « futur » incorrecte et erreur `ngModel:datefmt`.
   - Correction : création de la directive `iso-date` avec formateur et parseur dédiés ; normalisation des dates dans le service ; copie de la charge utile avant l’enregistrement.

4. **Libellés vides dans les filtres.**
   - Symptôme : les sélecteurs affichaient une option vide au lieu de « Tous les parcours » et « Tous les niveaux ».
   - Correction : utilisation d’options `ngRepeat` avec une option vide explicite.

5. **Débordement de la colonne Actions.**
   - Symptôme : à 1440 px, la dernière action était coupée horizontalement.
   - Correction : colonne téléphone masquée sous 1600 px via la classe `.cell-phone`.

6. **Favicon manquant en HTTP.**
   - Symptôme : requête `404` sur `/favicon.ico`.
   - Correction : ajout de `favicon.svg` et d’un lien dans `index.html`.

7. **Champ de date et message de doublon.**
   - Les tests ont conduit à distinguer les erreurs de formulaire des erreurs de service et à vérifier l’affichage des messages après interaction ou soumission.

### Fichiers concernés

- `js/services/storage.service.js`
- `js/services/student.service.js`
- `js/controllers/student-form.controller.js`
- `js/directives/iso-date.directive.js`
- `js/views/students.view.js`
- `css/styles.css`
- `index.html`
- `favicon.svg`

### Test automatisé final

La campagne a couvert 14 points de contrôle :

1. Chargement et données de démonstration.
2. Navigation vers la liste.
3. Recherche par nom, prénom et matricule.
4. Filtres parcours et niveau.
5. Ajout d’un étudiant.
6. Matricule en double.
7. E-mail invalide et date future.
8. Modification d’un étudiant.
9. Persistance après actualisation.
10. Suppression avec annulation puis confirmation.
11. Persistance de la suppression.
12. Tableau de bord à jour.
13. Navigation mobile.
14. État vide sans ré-amorçage des données.

### Résultat obtenu

Tous les contrôles sont passés. Aucune erreur JavaScript n’a été relevée. Aucune requête locale n’a échoué. Le chargement direct en `file://` et le chargement HTTP fonctionnent.

**Statut : réellement réalisé.**

## Étape 12 : Finalisation

### Ce qui a été réalisé

- Ajout du favicon.
- Vérification finale de la structure du projet.
- Rédaction de la documentation :
  - `README.md` ;
  - `docs/DEVELOPMENT.md`.
- Création du dossier `docs/screenshots/`.
- Capture de six images réelles de l’application :
  - tableau de bord ;
  - liste des étudiants ;
  - formulaire d’ajout ;
  - fiche détail ;
  - formulaire de modification ;
  - interface mobile.
- Vérification des chemins d’images dans le README.
- Vérification de la correspondance entre les captures et l’état actuel du code.
- Revalidation du chargement de l’application après ajout de la documentation.

### Fichiers concernés

- `README.md`
- `docs/DEVELOPMENT.md`
- `docs/screenshots/01-tableau-de-bord.png`
- `docs/screenshots/02-liste-etudiants.png`
- `docs/screenshots/03-formulaire-ajout.png`
- `docs/screenshots/04-details-etudiant.png`
- `docs/screenshots/05-formulaire-modification.png`
- `docs/screenshots/06-interface-mobile.png`
- `favicon.svg`

### Technologies utilisées

- Markdown pour la documentation.
- Puppeteer-core avec Google Chrome pour les captures.
- `file` et vérification des dimensions pour contrôler les PNG.
- Relecture manuelle des captures.

### Tests effectués

- Capture en 1440 px de large pour les écrans de bureau.
- Capture en viewport mobile 390 × 844 px avec une densité de 2.
- Vérification de l’absence d’erreur console pendant les captures.
- Vérification de l’absence de requête locale en échec.
- Vérification de l’existence et des dimensions des six fichiers PNG.
- Vérification des liens relatifs `docs/screenshots/...` dans le README.
- Vérification que la documentation n’a entraîné aucune modification fonctionnelle.

### Résultat obtenu

Le projet dispose d’une documentation complète et de captures d’écran authentiques. L’application conserve son comportement et reste utilisable hors ligne.

**Statut : réellement réalisé lors de la tâche de documentation.**

## Étape 13 : Ajout des photos de profil

### Ce qui a été réalisé

- Ajout d’une photo optionnelle par étudiant, associée à son identifiant unique.
- Stockage des photos sous forme de `Blob` dans IndexedDB, base `edugest.photos.v1` et magasin `photos`.
- Création de `PhotoService` pour ouvrir la base, enregistrer, lire, supprimer et créer les URL temporaires.
- Création de la directive `student-avatar` pour afficher une photo ou, à défaut, les initiales existantes.
- Création de la directive `photo-input` pour transmettre le fichier sélectionné au contrôleur.
- Ajout du champ « Photo de l’étudiant » dans le formulaire d’ajout et de modification.
- Aperçu de l’image avant validation, avec affichage du nom et de la taille du fichier.
- Acceptation des formats JPG, JPEG, PNG et WEBP.
- Refus des fichiers dépassant 2 Mo avec un message explicite.
- Possibilité de retirer la sélection, de remplacer une photo existante ou de la supprimer.
- Affichage de la photo dans la fiche détaillée, la liste des étudiants, les derniers inscrits du tableau de bord et l’aperçu du formulaire.
- Repli automatique sur les initiales lorsqu’aucune photo n’est disponible.
- Nettoyage de la photo lors de la suppression d’un étudiant.
- Conservation de l’architecture LocalStorage pour les fiches : les images ne sont jamais encodées en Base64 dans LocalStorage.

### Fichiers concernés

- `index.html`
- `js/services/photo.service.js`
- `js/services/student.service.js`
- `js/controllers/student-form.controller.js`
- `js/directives/student-avatar.directive.js`
- `js/directives/photo-input.directive.js`
- `js/views/student-form.view.js`
- `js/views/student-detail.view.js`
- `js/views/students.view.js`
- `js/views/dashboard.view.js`
- `css/styles.css`

### Technologies utilisées

- IndexedDB avec un magasin indexé par `studentId`.
- Stockage de fichiers `Blob` et `URL.createObjectURL()` pour l’affichage.
- Directives AngularJS, promesses `$q` et événement `photos:changed`.
- API `File` pour la sélection et la validation des images.

### Tests effectués

Une campagne photo automatisée avec Puppeteer-core et Chrome headless a couvert 9 scénarios :

1. Ajout d’un étudiant avec une photo PNG.
2. Ajout d’un étudiant sans photo, avec repli sur les initiales.
3. Persistance après actualisation, fermeture et réouverture du navigateur.
4. Affichage de la miniature dans la liste et le tableau de bord.
5. Remplacement de la photo existante.
6. Suppression de la photo et retour aux initiales après actualisation.
7. Suppression de l’étudiant et nettoyage de l’enregistrement IndexedDB.
8. Refus d’un GIF invalide et acceptation d’un WEBP valide.
9. Refus d’un fichier dépassant 2 Mo.

Les tests existants du CRUD ont également été rejoués. Aucune erreur JavaScript ni requête locale en échec n’a été relevée.

### Résultat obtenu

Les photos sont persistantes, correctement associées aux étudiants et nettoyées avec eux. L’application conserve son fonctionnement hors ligne, son architecture LocalStorage pour les fiches et le repli sur les initiales.

**Statut : réellement réalisé.**

## Synthèse

| Élément | Statut |
| --- | --- |
| Code applicatif, services, contrôleurs, directives et vues | Réel |
| Dépendances et versions | Réelles, vérifiées dans `vendor/` |
| Corrections listées à l’étape 11 | Réelles, issues des tests |
| Campagne de tests automatisés | Réelle, exécutée hors du livrable |
| Captures d’écran | Réelles, prises sur l’application en fonctionnement |
| Découpage en 13 étapes | Reconstruction documentaire |
| Absence de commits Git | Réelle : le dossier n’était pas un dépôt Git |
| Limite d’environ 5 Mo de LocalStorage | Ordre de grandeur général, non mesuré dans ce projet |
