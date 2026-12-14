(function () {
  'use strict';

  angular.module('studentManager').factory('StudentService', [
    '$rootScope',
    '$q',
    'APP_CONFIG',
    'StorageService',
    'TextUtils',
    'ToastService',
    'PhotoService',
    function ($rootScope, $q, APP_CONFIG, StorageService, TextUtils, ToastService, PhotoService) {
      var STORAGE_KEY = APP_CONFIG.storageKey;
      var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      var PHONE_PATTERN = /^[0-9+().\s-]{7,20}$/;
      var students = load();

      function todayIso() {
        var now = new Date();
        var month = String(now.getMonth() + 1).padStart(2, '0');
        var day = String(now.getDate()).padStart(2, '0');
        return now.getFullYear() + '-' + month + '-' + day;
      }

      function makeId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
          return window.crypto.randomUUID();
        }
        return 'stu-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
      }

      function clean(value) {
        return String(value === null || value === undefined ? '' : value).trim();
      }

      function formatLocalDate(date) {
        var month = String(date.getMonth() + 1).padStart(2, '0');
        var day = String(date.getDate()).padStart(2, '0');
        return date.getFullYear() + '-' + month + '-' + day;
      }

      function normalizeDate(value) {
        if (!value) {
          return '';
        }
        if (angular.isDate(value)) {
          return isNaN(value.getTime()) ? '' : formatLocalDate(value);
        }
        var text = clean(value);
        var exact = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
        if (exact) {
          return text;
        }
        var parsed = new Date(text);
        if (!isNaN(parsed.getTime())) {
          return formatLocalDate(parsed);
        }
        return text;
      }

      function sanitize(data) {
        var source = data || {};
        return {
          matricule: clean(source.matricule),
          nom: clean(source.nom),
          prenom: clean(source.prenom),
          dateNaissance: normalizeDate(source.dateNaissance),
          lieuNaissance: clean(source.lieuNaissance),
          telephone: clean(source.telephone),
          email: clean(source.email),
          parcours: clean(source.parcours),
          niveau: clean(source.niveau)
        };
      }

      function normalizeStudent(item) {
        var cleanItem = sanitize(item);
        return {
          id: item.id || makeId(),
          matricule: cleanItem.matricule,
          nom: cleanItem.nom,
          prenom: cleanItem.prenom,
          dateNaissance: cleanItem.dateNaissance,
          lieuNaissance: cleanItem.lieuNaissance,
          telephone: cleanItem.telephone,
          email: cleanItem.email,
          parcours: cleanItem.parcours,
          niveau: APP_CONFIG.niveaux.indexOf(cleanItem.niveau) !== -1 ? cleanItem.niveau : 'L1',
          createdAt: item.createdAt || new Date().toISOString(),
          updatedAt: item.updatedAt || item.createdAt || new Date().toISOString()
        };
      }

      function load() {
        var stored = StorageService.get(STORAGE_KEY, []);
        if (!angular.isArray(stored)) {
          return [];
        }
        return stored
          .filter(function (item) {
            return item && typeof item === 'object';
          })
          .map(normalizeStudent);
      }

      function persist() {
        var ok = StorageService.set(STORAGE_KEY, students);
        if (!ok) {
          ToastService.error(
            'Impossible d’enregistrer les données dans le navigateur. Vérifiez que le stockage local est autorisé.',
            'Sauvegarde impossible'
          );
        }
        return ok;
      }

      function emitChange() {
        $rootScope.$broadcast('students:changed', students.length);
      }

      function getAll() {
        return students.map(function (student) {
          return angular.copy(student);
        });
      }

      function findById(id) {
        var match = null;
        students.forEach(function (student) {
          if (String(student.id) === String(id)) {
            match = student;
          }
        });
        return match ? angular.copy(match) : null;
      }

      function matriculeExists(matricule, excludeId) {
        var candidate = TextUtils.normalizeMatricule(matricule);
        if (!candidate) {
          return false;
        }
        return students.some(function (student) {
          if (excludeId !== undefined && excludeId !== null && String(student.id) === String(excludeId)) {
            return false;
          }
          return TextUtils.normalizeMatricule(student.matricule) === candidate;
        });
      }

      function validate(data, excludeId) {
        if (!data.matricule) {
          return 'Le matricule est obligatoire.';
        }
        if (!data.nom) {
          return 'Le nom est obligatoire.';
        }
        if (!data.prenom) {
          return 'Le prénom est obligatoire.';
        }
        if (!data.dateNaissance) {
          return 'La date de naissance est obligatoire.';
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(data.dateNaissance)) {
          return 'La date de naissance est invalide.';
        }
        var dateParts = data.dateNaissance.split('-').map(Number);
        var birthDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
        if (birthDate.getFullYear() !== dateParts[0] ||
            birthDate.getMonth() !== dateParts[1] - 1 ||
            birthDate.getDate() !== dateParts[2]) {
          return 'La date de naissance est invalide.';
        }
        if (data.dateNaissance > todayIso()) {
          return 'La date de naissance ne peut pas être dans le futur.';
        }
        if (!data.parcours) {
          return 'Le parcours est obligatoire.';
        }
        if (APP_CONFIG.niveaux.indexOf(data.niveau) === -1) {
          return 'Le niveau d’étude est invalide.';
        }
        if (data.email && !EMAIL_PATTERN.test(data.email)) {
          return 'L’adresse e-mail n’est pas valide.';
        }
        if (data.telephone && !PHONE_PATTERN.test(data.telephone)) {
          return 'Le numéro de téléphone n’est pas valide.';
        }
        if (matriculeExists(data.matricule, excludeId)) {
          return 'Ce matricule est déjà utilisé par un autre étudiant.';
        }
        return null;
      }

      function create(data) {
        var cleanData = sanitize(data);
        var error = validate(cleanData, null);
        if (error) {
          return $q.reject({ code: 'VALIDATION', message: error });
        }

        var now = new Date().toISOString();
        var student = angular.extend(cleanData, {
          id: makeId(),
          createdAt: now,
          updatedAt: now
        });

        students.push(student);
        persist();
        emitChange();
        return $q.resolve(angular.copy(student));
      }

      function update(id, data) {
        var index = -1;
        students.forEach(function (student, position) {
          if (String(student.id) === String(id)) {
            index = position;
          }
        });

        if (index === -1) {
          return $q.reject({ code: 'NOT_FOUND', message: 'Étudiant introuvable.' });
        }

        var cleanData = sanitize(data);
        var error = validate(cleanData, id);
        if (error) {
          return $q.reject({ code: 'VALIDATION', message: error });
        }

        var existing = students[index];
        var updated = angular.extend({}, existing, cleanData, {
          updatedAt: new Date().toISOString()
        });

        students[index] = updated;
        persist();
        emitChange();
        return $q.resolve(angular.copy(updated));
      }

      function remove(id) {
        var index = -1;
        students.forEach(function (student, position) {
          if (String(student.id) === String(id)) {
            index = position;
          }
        });

        if (index === -1) {
          return false;
        }

        var removed = students.splice(index, 1)[0];
        persist();
        emitChange();

        PhotoService.remove(removed.id).then(null, function () {
          ToastService.warning(
            'La photo de ' + removed.prenom + ' ' + removed.nom + ' n’a pas pu être supprimée.',
            'Nettoyage incomplet'
          );
        });

        return angular.copy(removed);
      }

      function generateMatricule() {
        var year = new Date().getFullYear();
        var prefix = 'ETU-' + year + '-';
        var max = 0;

        students.forEach(function (student) {
          var matricule = TextUtils.normalizeMatricule(student.matricule);
          if (matricule.indexOf(prefix) === 0) {
            var number = parseInt(matricule.slice(prefix.length), 10);
            if (!isNaN(number) && number > max) {
              max = number;
            }
          }
        });

        return prefix + String(max + 1).padStart(4, '0');
      }

      function stats() {
        var byNiveau = {};
        var parcoursMap = {};

        APP_CONFIG.niveaux.forEach(function (niveau) {
          byNiveau[niveau] = 0;
        });

        students.forEach(function (student) {
          if (byNiveau[student.niveau] !== undefined) {
            byNiveau[student.niveau] += 1;
          }

          var key = student.parcours || 'Non renseigné';
          if (!parcoursMap[key]) {
            parcoursMap[key] = 0;
          }
          parcoursMap[key] += 1;
        });

        var byParcours = Object.keys(parcoursMap)
          .map(function (name) {
            return { name: name, count: parcoursMap[name] };
          })
          .sort(function (a, b) {
            return b.count - a.count || a.name.localeCompare(b.name, 'fr');
          });

        return {
          total: students.length,
          byNiveau: byNiveau,
          byParcours: byParcours,
          parcoursCount: byParcours.length,
          licences: byNiveau.L1 + byNiveau.L2 + byNiveau.L3,
          masters: byNiveau.M1 + byNiveau.M2
        };
      }

      function seedDemo() {
        var now = Date.now();
        var demo = [
          {
            matricule: 'ETU-2026-0001',
            nom: 'Rakoto',
            prenom: 'Andry',
            dateNaissance: '2003-04-12',
            lieuNaissance: 'Antananarivo',
            telephone: '034 12 345 67',
            email: 'andry.rakoto@example.com',
            parcours: 'Informatique',
            niveau: 'L3'
          },
          {
            matricule: 'ETU-2026-0002',
            nom: 'Rabe',
            prenom: 'Miora',
            dateNaissance: '2004-09-03',
            lieuNaissance: 'Toamasina',
            telephone: '032 45 678 90',
            email: 'miora.rabe@example.com',
            parcours: 'Mathématiques',
            niveau: 'L2'
          },
          {
            matricule: 'ETU-2026-0003',
            nom: 'Randriamampionona',
            prenom: 'Tojo',
            dateNaissance: '2001-01-27',
            lieuNaissance: 'Fianarantsoa',
            telephone: '033 11 223 34',
            email: 'tojo.randria@example.com',
            parcours: 'Physique',
            niveau: 'M1'
          },
          {
            matricule: 'ETU-2026-0004',
            nom: 'Rasoanaivo',
            prenom: 'Fara',
            dateNaissance: '2000-06-18',
            lieuNaissance: 'Antananarivo',
            telephone: '034 98 765 43',
            email: 'fara.rasoanaivo@example.com',
            parcours: 'Informatique',
            niveau: 'M2'
          },
          {
            matricule: 'ETU-2026-0005',
            nom: 'Ravelojaona',
            prenom: 'Hery',
            dateNaissance: '2005-11-05',
            lieuNaissance: 'Mahajanga',
            telephone: '032 10 203 04',
            email: 'hery.ravelojaona@example.com',
            parcours: 'Gestion',
            niveau: 'L1'
          },
          {
            matricule: 'ETU-2026-0006',
            nom: 'Andrianina',
            prenom: 'Soa',
            dateNaissance: '2005-02-14',
            lieuNaissance: 'Antsirabe',
            telephone: '033 55 667 78',
            email: 'soa.andrianina@example.com',
            parcours: 'Droit',
            niveau: 'L1'
          },
          {
            matricule: 'ETU-2026-0007',
            nom: 'Razafimahatratra',
            prenom: 'Ny Aina',
            dateNaissance: '2003-08-22',
            lieuNaissance: 'Antananarivo',
            telephone: '034 44 556 67',
            email: 'nyaina.razafi@example.com',
            parcours: 'Biologie',
            niveau: 'L3'
          },
          {
            matricule: 'ETU-2026-0008',
            nom: 'Rakotomalala',
            prenom: 'Tiana',
            dateNaissance: '2001-12-09',
            lieuNaissance: 'Toliara',
            telephone: '032 77 889 90',
            email: 'tiana.rakotomalala@example.com',
            parcours: 'Économie',
            niveau: 'M1'
          }
        ];

        students = demo.map(function (item, index) {
          var createdAt = new Date(now - (demo.length - index) * 86400000).toISOString();
          return angular.extend({}, item, {
            id: makeId(),
            createdAt: createdAt,
            updatedAt: createdAt
          });
        });

        persist();
      }

      return {
        getAll: getAll,
        findById: findById,
        matriculeExists: matriculeExists,
        create: create,
        update: update,
        remove: remove,
        stats: stats,
        generateMatricule: generateMatricule,
        seedDemo: seedDemo,
        todayIso: todayIso
      };
    }
  ]);
})();
