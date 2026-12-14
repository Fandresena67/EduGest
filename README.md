# EduGest – Gestion des étudiants

Application web locale de gestion des étudiants, développée avec **AngularJS 1.x**, **Bootstrap 5**, **LocalStorage** et **IndexedDB**. L’application fonctionne sans backend, sans API et sans base de données externe : les fiches étudiantes et leurs photos sont stockées dans le navigateur.

![Tableau de bord EduGest](docs/screenshots/01-tableau-de-bord.png)

## Sommaire

- [Objectif](#objectif)
- [Fonctionnalités](#fonctionnalités)
- [Technologies utilisées](#technologies-utilisées)
- [Architecture du projet](#architecture-du-projet)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Lancement de l’application](#lancement-de-lapplication)
- [Fonctionnement de LocalStorage](#fonctionnement-de-localstorage)
- [Stockage des photos avec IndexedDB](#stockage-des-photos-avec-indexeddb)
- [Opérations CRUD](#opérations-crud)
- [Validations des formulaires](#validations-des-formulaires)
- [Tests de l’application](#tests-de-lapplication)
- [Captures d’écran](#captures-décran)
- [Limites connues](#limites-connues)

## Objectif

EduGest permet à un établissement de gérer localement les informations de ses étudiants à travers une interface moderne et responsive. L’utilisateur peut ajouter, consulter, modifier et supprimer des fiches étudiantes, effectuer des recherches et des filtres, puis visualiser la répartition des effectifs sur un tableau de bord.

Le projet poursuit également un objectif pédagogique : montrer une organisation claire en contrôleurs, services, directives et vues AngularJS, sans outil de build ni framework moderne.

## Fonctionnalités

### Tableau de bord

- Nombre total d’étudiants.
- Répartition des effectifs par niveau : L1, L2, L3, M1, M2.
- Nombre d’étudiants en Licence et en Master.
- Répartition par parcours.
- Liste des cinq derniers étudiants ajoutés.
- Mise à jour automatique des statistiques après chaque opération CRUD.

### Gestion des étudiants

- Formulaire d’ajout avec les champs : matricule, nom, prénom, date de naissance, lieu de naissance, téléphone, e-mail, parcours, niveau et photo de profil.
- Génération automatique d’un matricule suggéré au format `ETU-AAAA-0000`.
- Consultation de la liste complète.
- Fiche détaillée pour chaque étudiant.
- Modification d’une fiche existante avec pré-remplissage.
- Suppression avec confirmation dans une modale et nettoyage de la photo associée.

### Photos de profil

- Photo optionnelle par étudiant, stockée dans IndexedDB et associée à l’identifiant unique.
- Affichage de la photo dans la fiche détaillée, la liste et les derniers inscrits.
- Repli automatique sur les initiales lorsqu’aucune photo n’est disponible.
- Aperçu avant validation avec possibilité de retirer la sélection.
- Remplacement ou suppression de la photo lors de la modification.
- Formats acceptés : JPG, JPEG, PNG et WEBP ; taille maximale de 2 Mo.

### Cartes étudiantes

- Génération depuis la fiche d’un étudiant, avec aperçu avant impression.
- PDF d’une seule page au format ID-1 exact : 85,60 × 53,98 mm.
- Une face unique regroupant identité, photo, naissance, parcours, niveau, année universitaire, validité et QR code.
- Photo récupérée automatiquement dans IndexedDB, avec repli sur les initiales.
- Téléchargement PDF, impression directe et planche A4 optionnelle pour plusieurs cartes.
- QR code JSON stable par étudiant : application, type, version, identifiant de vérification, matricule, année universitaire et statut. Aucune date de naissance, coordonnée ou photo n’y figure.

### Vérification locale des cartes

- Page « Vérifier une carte » accessible depuis la navigation et depuis la page de génération.
- Accepte la référence visible sous le QR code ou le JSON complet du QR.
- Compare la référence aux identifiants calculés depuis les fiches stockées dans le navigateur.
- **Limite importante :** sans backend ni synchronisation, la vérification ne fonctionne que sur le navigateur qui contient la fiche de l’étudiant. Sur un autre appareil, le QR seul ne suffit pas à confirmer l’authenticité : l’identifiant n’est ni signé cryptographiquement ni publié dans un registre partagé. Une vérification inter-appareils nécessiterait un backend ou un registre central.

### Recherche et filtrage

- Recherche par nom, prénom ou matricule.
- Recherche insensible à la casse et aux accents.
- Filtrage par parcours.
- Filtrage par niveau.
- Combinaison de la recherche et des deux filtres.
- Réinitialisation de tous les filtres en un clic.

### Expérience utilisateur

- Notifications de succès, d’avertissement et d’erreur.
- Messages de validation sous les champs concernés.
- Interface responsive avec barre latérale rétractable sur mobile.
- Navigation par routes AngularJS avec URLs de la forme `#/etudiants`.
- Dépendances stockées localement pour un fonctionnement hors ligne.
- Huit étudiants de démonstration chargés uniquement au premier lancement.

## Technologies utilisées

| Technologie | Version | Utilisation |
| --- | --- | --- |
| HTML5 | Standard navigateur | Structure de l’application |
| CSS3 | Standard navigateur | Mise en page et design responsive |
| JavaScript | ES5 + fonctionnalités modernes | Logique applicative |
| AngularJS | 1.8.3 | Framework frontend MVC |
| angular-route | 1.8.3 | Routage par hash |
| Bootstrap | 5.3.3 | Grille, composants visuels et responsive |
| Bootstrap Icons | 1.11.3 | Icônes locales |
| Inter | 5.0.20 | Police locale |
| LocalStorage | Web Storage API | Persistance des fiches étudiantes |
| IndexedDB | API navigateur | Persistance des photos de profil |
| Node.js | 24.19.0 | Outil de test et de capture pendant le développement, non requis à l’exécution |
| Python | 3.12.3 | Serveur HTTP statique optionnel |
| Google Chrome | 158 | Navigateur utilisé pour les tests et les captures |

Bootstrap est utilisé principalement pour la grille et les composants CSS. Les interactions spécifiques sont gérées par AngularJS, sans Bootstrap JavaScript ni jQuery. AngularJS 1.8.3 est la dernière version de la branche 1.x. Les photos sont stockées sous forme de `Blob` dans IndexedDB afin de ne pas saturer le quota de LocalStorage.

## Architecture du projet

```text
js_L3/
├── index.html                       Point d’entrée et shell de l’application
├── favicon.svg                      Icône du site
├── README.md                        Documentation principale
├── css/
│   └── styles.css                   Thème, composants et responsive
├── docs/
│   ├── DEVELOPMENT.md               Historique détaillé du développement
│   └── screenshots/                 Captures d’écran réelles
│       ├── 01-tableau-de-bord.png
│       ├── 02-liste-etudiants.png
│       ├── 03-formulaire-ajout.png
│       ├── 04-details-etudiant.png
│       ├── 05-formulaire-modification.png
│       └── 06-interface-mobile.png
├── js/
│   ├── app.js                       Module, routes, filtres et amorçage
│   ├── controllers/
│   │   ├── main.controller.js       Navigation, sidebar, topbar
│   │   ├── dashboard.controller.js  Statistiques
│   │   ├── students.controller.js   Liste, recherche, filtres, suppression
│   │   ├── student-form.controller.js
│   │   └── student-detail.controller.js
│   ├── directives/
│   │   ├── unique-matricule.directive.js
│   │   ├── iso-date.directive.js
│   │   ├── confirm-dialog.directive.js
│   │   ├── app-toasts.directive.js
│   │   ├── student-avatar.directive.js Affichage photo ou initiales
│   │   └── photo-input.directive.js    Sélection de fichier
│   ├── services/
│   │   ├── storage.service.js       Accès sécurisé à LocalStorage
│   │   ├── photo.service.js         Photos dans IndexedDB
│   │   ├── student.service.js       CRUD, validation, unicité, statistiques
│   │   ├── toast.service.js         Notifications
│   │   └── confirm.service.js       Confirmation de suppression
│   └── views/
│       ├── dashboard.view.js        Templates AngularJS
│       ├── students.view.js
│       ├── student-form.view.js
│       └── student-detail.view.js
└── vendor/                          Dépendances locales pour le mode hors ligne
    ├── angular.min.js
    ├── angular-route.min.js
    ├── bootstrap.min.css
    ├── bootstrap-icons.min.css
    └── fonts/
```

Les vues sont enregistrées dans le `$templateCache` AngularJS et non chargées par des requêtes XHR. Ce choix garantit le fonctionnement de l’application lorsque `index.html` est ouvert directement avec le protocole `file://`. L’application utilise également IndexedDB pour conserver les photos, sans dépendance réseau.

## Prérequis

- Un navigateur moderne : Chrome, Chromium, Edge, Firefox ou Safari récent.
- JavaScript activé.
- Le stockage local du navigateur activé, y compris IndexedDB pour les photos.
- Aucun serveur applicatif, compte utilisateur ou base de données.
- Aucune installation de dépendances n’est nécessaire : les bibliothèques sont déjà présentes dans `vendor/`.

Optionnel, pour lancer l’application via HTTP :

- Python 3, ou tout autre serveur de fichiers statiques.
- Node.js uniquement si vous souhaitez reproduire des outils de test ou de capture.

## Installation

1. Récupérer ou copier le dossier complet du projet sur la machine.
2. Se placer dans le dossier :

```bash
cd /home/fandresena/Documents/js_L3
```

3. Vérifier la présence des fichiers principaux :

```bash
ls index.html js css vendor docs
```

Aucun `npm install`, aucune compilation et aucune migration de base de données ne sont requis.

## Lancement de l’application

### Méthode 1 : ouverture directe

Ouvrir `index.html` dans un navigateur moderne :

```text
file:///home/fandresena/Documents/js_L3/index.html
```

L’application démarre sur le tableau de bord.

### Méthode 2 : serveur HTTP statique

Cette méthode est recommandée si le navigateur applique des restrictions particulières au protocole `file://`.

```bash
cd /home/fandresena/Documents/js_L3
python3 -m http.server 8000
```

Puis ouvrir :

```text
http://localhost:8000
```

Pour arrêter le serveur, utiliser `Ctrl+C`.

Important : les données LocalStorage et IndexedDB sont liées à l’origine. Les données créées via `file://` et celles créées via `http://localhost:8000` sont stockées séparément.

## Fonctionnement de LocalStorage

### Clé utilisée

Les étudiants sont enregistrés sous la clé :

```text
edugest.students.v1
```

### Format des données

La valeur est un tableau JSON. Exemple simplifié :

```json
[
  {
    "id": "4bc3d8f1-...",
    "matricule": "ETU-2026-0001",
    "nom": "Rakoto",
    "prenom": "Andry",
    "dateNaissance": "2003-04-12",
    "lieuNaissance": "Antananarivo",
    "telephone": "034 12 345 67",
    "email": "andry.rakoto@example.com",
    "parcours": "Informatique",
    "niveau": "L3",
    "createdAt": "2026-12-02T...",
    "updatedAt": "2026-12-02T..."
  }
]
```

- `id` est généré avec `crypto.randomUUID()` lorsque disponible, avec un repli compatible.
- `createdAt` et `updatedAt` sont des dates ISO.
- `dateNaissance` est stockée au format `AAAA-MM-JJ`.
- Aucune image ni chaîne Base64 n’est enregistrée dans LocalStorage : les photos sont conservées séparément dans IndexedDB.

### Cycle de vie

1. Au démarrage, `StudentService` lit la clé `edugest.students.v1`.
2. Si la clé n’existe pas, huit étudiants de démonstration sont créés.
3. Si la clé existe, son contenu est utilisé tel quel, y compris un tableau vide.
4. Chaque ajout, modification ou suppression réécrit immédiatement le tableau dans LocalStorage.
5. Après actualisation de la page, les données sont relues depuis LocalStorage.
6. Une suppression est donc conservée et les étudiants de démonstration ne réapparaissent pas.

`StorageService` vérifie la disponibilité du stockage et encapsule les erreurs de lecture/écriture. Une alerte est affichée si LocalStorage est indisponible.

## Stockage des photos avec IndexedDB

Les photos ne sont pas stockées dans LocalStorage afin de préserver son quota. Elles sont enregistrées sous forme de `Blob` dans une base IndexedDB dédiée.

### Base et association

- Base : `edugest.photos.v1`.
- Magasin : `photos`.
- Clé primaire : `studentId`, qui correspond à l’`id` unique de l’étudiant dans LocalStorage.
- Chaque enregistrement contient le fichier, son type MIME, son nom, sa taille et sa date de mise à jour.

### Cycle de vie

1. À l’ouverture d’une fiche ou d’une liste, `PhotoService` recherche la photo par identifiant étudiant.
2. Si une photo existe, une URL temporaire est créée pour l’affichage.
3. Si aucune photo n’existe, les initiales sont affichées.
4. Une nouvelle photo remplace l’enregistrement existant grâce à la même clé.
5. La suppression d’une photo retire l’enregistrement IndexedDB.
6. La suppression d’un étudiant supprime également sa photo.

Les URL d’objet sont révoquées lorsque l’affichage n’en a plus besoin. Les photos restent disponibles après actualisation et après fermeture du navigateur, tant que les données du site ne sont pas effacées.

### Portée et réinitialisation

- Les données sont propres au navigateur, au profil utilisateur et à l’origine de la page.
- Vider les données de navigation du navigateur supprime les étudiants.
- Supprimer la clé `edugest.students.v1` dans les outils de développement réinitialise l’application.
- Après suppression de la clé, un rechargement recrée les huit étudiants de démonstration.
- Pour repartir d’une base vide sans ré-amorçage, supprimer tous les étudiants depuis l’interface. La clé contiendra alors `[]`.

## Opérations CRUD

### Create – Ajouter

1. Ouvrir « Nouvel étudiant ».
2. Le formulaire propose un matricule généré automatiquement, modifiable.
3. Renseigner les champs obligatoires et les informations complémentaires.
4. Sélectionner éventuellement une photo : un aperçu s’affiche avant validation.
5. Valider avec « Ajouter l’étudiant ».
6. L’étudiant est enregistré, un toast de succès apparaît et la fiche détail s’ouvre.

Le service vérifie à nouveau les données avant l’écriture. Le matricule est comparé sans tenir compte de la casse ni des espaces superflus. La photo est enregistrée dans IndexedDB avec l’identifiant généré pour le nouvel étudiant.

### Read – Consulter

- Le tableau de bord affiche les statistiques, les derniers inscrits et leurs photos éventuelles.
- La liste affiche les étudiants sous forme de tableau avec une miniature ou les initiales.
- La fiche détail présente la photo, l’identité, les coordonnées, le parcours, le niveau et les dates d’inscription/modification.
- La recherche et les filtres permettent de retrouver rapidement une fiche.

### Update – Modifier

1. Cliquer sur l’icône de modification depuis la liste ou sur « Modifier » depuis la fiche.
2. Le formulaire est pré-rempli avec les données actuelles et la photo existante.
3. Modifier les champs puis valider.
4. La photo peut être conservée, remplacée ou supprimée ; les initiales réapparaissent après suppression.
5. L’identifiant et la date de création sont conservés ; `updatedAt` est actualisé.
6. Le matricule de l’étudiant en cours de modification est exclu du contrôle d’unicité.

### Delete – Supprimer

1. Cliquer sur l’icône de suppression depuis la liste ou depuis la fiche.
2. Une modale affiche le nom et le matricule de l’étudiant concerné.
3. « Annuler » ferme la modale sans action.
4. « Supprimer » retire l’étudiant, met à jour LocalStorage, supprime sa photo dans IndexedDB et affiche un toast.
5. La suppression reste effective après actualisation.

## Validations des formulaires

| Champ | Règle |
| --- | --- |
| Matricule | Obligatoire, unique, insensible à la casse, espaces superflus ignorés |
| Nom | Obligatoire |
| Prénom | Obligatoire |
| Date de naissance | Obligatoire, date valide, pas dans le futur |
| Lieu de naissance | Facultatif |
| Téléphone | Facultatif ; chiffres, espaces, `+`, `-`, `.` et parenthèses ; 7 à 20 caractères |
| E-mail | Facultatif ; format d’adresse valide si renseigné |
| Parcours | Obligatoire, saisie libre avec suggestions |
| Niveau | Obligatoire, limité à L1, L2, L3, M1, M2 |
| Photo | Facultative ; JPG, JPEG, PNG ou WEBP ; 2 Mo maximum |

Les validations sont assurées à deux niveaux :

1. **Côté formulaire** : attributs HTML, directives AngularJS (`required`, `ng-pattern`, `unique-matricule`, `iso-date`) et messages affichés après interaction ou tentative de soumission.
2. **Côté service** : `StudentService.validate()` vérifie à nouveau les champs, la date, le format de l’e-mail, le téléphone, le niveau et l’unicité du matricule avant toute écriture.

En cas de formulaire invalide, un toast d’avertissement s’affiche et le premier champ en erreur reçoit le focus. Un format de photo non accepté ou un fichier dépassant 2 Mo est refusé avec un message explicite. Après une opération réussie, un toast confirme l’ajout, la modification ou la suppression.

## Tests de l’application

### Vérifications manuelles recommandées

1. **Démarrage** : ouvrir `index.html`, vérifier que le tableau de bord affiche 8 étudiants.
2. **Navigation** : parcourir Tableau de bord, Liste des étudiants et Nouvel étudiant.
3. **Recherche** : rechercher `miora`, puis un matricule comme `ETU-2026-0003`.
4. **Filtres** : choisir le parcours `Informatique`, puis le niveau `L3`, puis réinitialiser.
5. **Ajout** : créer un étudiant avec un matricule généré et des données valides.
6. **Doublon** : tenter d’enregistrer un matricule existant et vérifier le message d’erreur.
7. **Validation** : tester un e-mail invalide et une date de naissance future.
8. **Modification** : modifier un étudiant, actualiser la page et vérifier la persistance.
9. **Suppression** : annuler une première fois, puis confirmer la suppression et actualiser.
10. **Responsive** : réduire la fenêtre sous 992 px et tester le menu hamburger.
11. **LocalStorage** : inspecter la clé `edugest.students.v1` dans les outils de développement.
12. **Photo** : ajouter un étudiant avec une image, vérifier l’aperçu, l’affichage et la persistance.
13. **Photo invalide** : tester un GIF, un fichier de plus de 2 Mo, puis retirer ou remplacer une photo.
14. **Nettoyage** : supprimer un étudiant avec photo et vérifier que l’enregistrement IndexedDB disparaît.

### Vérifications automatisées effectuées

Pendant le développement, une campagne de tests automatisés a été exécutée avec Node.js, Puppeteer-core et Google Chrome en mode headless. Elle a couvert 14 points de contrôle : chargement, navigation, recherche, filtres, ajout, doublon, e-mail invalide, date future, modification, persistance, annulation/confirmation de suppression, statistiques, menu mobile et état vide.

Une seconde campagne a couvert 9 scénarios photo : ajout avec photo, ajout sans photo, persistance après actualisation et redémarrage du navigateur, affichage dans la liste et le tableau de bord, remplacement, suppression avec retour aux initiales, nettoyage après suppression de l’étudiant, format invalide et fichier dépassant 2 Mo. Un WEBP valide a également été contrôlé.

Résultats observés :

- Tous les points de contrôle sont passés.
- Aucune erreur JavaScript dans la console.
- Aucune requête locale en échec.
- Fonctionnement validé en `file://` et via `python3 -m http.server`.
- Tous les fichiers JavaScript passent `node --check`.
- Les photos sont stockées en `Blob` dans IndexedDB et aucune image Base64 n’est ajoutée à LocalStorage.

Les scripts de test automatisés ne font pas partie du livrable. Les instructions ci-dessus permettent de reproduire les vérifications manuellement.

## Captures d’écran

Les captures suivantes ont été prises sur l’application réelle, avec Chromium/Google Chrome et les données de démonstration. Pour illustrer la fonctionnalité, une photo de démonstration a été ajoutée à l’un des étudiants fictifs dans les captures.

### 1. Tableau de bord

![Tableau de bord](docs/screenshots/01-tableau-de-bord.png)

### 2. Liste des étudiants

![Liste des étudiants](docs/screenshots/02-liste-etudiants.png)

### 3. Formulaire d’ajout

![Formulaire d’ajout](docs/screenshots/03-formulaire-ajout.png)

### 4. Détails d’un étudiant

![Détails d’un étudiant](docs/screenshots/04-details-etudiant.png)

### 5. Formulaire de modification

![Formulaire de modification](docs/screenshots/05-formulaire-modification.png)

### 6. Interface responsive sur mobile

<img src="docs/screenshots/06-interface-mobile.png" alt="Interface mobile" width="360">

## Limites connues

- **Application strictement locale** : aucune synchronisation entre utilisateurs, aucun backend et aucune authentification.
- **Portée du stockage** : LocalStorage et IndexedDB sont limités à un navigateur, un profil et une origine. Les données ne sont pas partagées entre `file://` et `http://localhost`.
- **Quota de stockage** : LocalStorage offre généralement environ 5 Mo. Les photos sont stockées dans IndexedDB pour ne pas consommer ce quota, mais restent soumises au quota global du navigateur.
- **Pas de chiffrement** : les données sont lisibles dans les outils de développement du navigateur.
- **Pas de sauvegarde/restauration** : aucun import/export JSON ou CSV n’est intégré. Vider le stockage du navigateur supprime les fiches et les photos.
- **Pas de pagination** : la liste affiche tous les résultats filtrés. Le rendu peut devenir plus lourd avec un très grand nombre d’étudiants.
- **Pas de synchronisation multi-onglets en temps réel** : une modification faite dans un onglet n’est pas propagée instantanément aux autres onglets ouverts.
- **Pas de gestion des doublons de personnes** : seul le matricule est contrôlé comme unique.
- **Validation téléphonique simple** : le format est vérifié, mais il n’existe pas de validation par pays.
- **Dates liées au fuseau local** : la date de naissance est enregistrée sans heure au format `AAAA-MM-JJ`.
- **AngularJS 1.x est en fin de vie** : la branche n’est plus maintenue activement. Ce choix est volontaire pour respecter le cahier des charges.
- **Fonctionnalités métier absentes** : pas de notes, présences, paiements ou documents joints.
- **Données de démonstration** : huit étudiants fictifs sont chargés au premier lancement pour faciliter la découverte de l’application.

## Documentation de développement

L’historique détaillé, les choix techniques, les fichiers concernés et les corrections effectuées sont documentés dans [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md).
