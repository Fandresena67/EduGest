(function () {
  'use strict';

  angular.module('studentManager').controller('StudentFormController', [
    '$scope',
    '$routeParams',
    '$location',
    '$timeout',
    '$document',
    '$q',
    'APP_CONFIG',
    'StudentService',
    'ToastService',
    'PhotoService',
    function ($scope, $routeParams, $location, $timeout, $document, $q, APP_CONFIG, StudentService, ToastService, PhotoService) {
      var vm = this;
      var PHOTO_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
      var destroyed = false;

      vm.isEdit = !!$routeParams.id;
      vm.levels = APP_CONFIG.niveaux;
      vm.levelLabels = APP_CONFIG.niveauLabels;
      vm.parcoursSuggestions = APP_CONFIG.parcoursSuggestions;
      vm.phonePattern = /^[0-9+().\s-]{7,20}$/;
      vm.maxDate = StudentService.todayIso();
      vm.submitted = false;
      vm.isSaving = false;
      vm.formError = '';
      vm.student = { niveau: 'L1' };
      vm.photoStorageAvailable = PhotoService.isAvailable();
      vm.photo = {
        file: null,
        fileName: '',
        fileSizeLabel: '',
        previewUrl: null,
        currentUrl: null,
        removeExisting: false,
        error: ''
      };

      function toIsoDate(value) {
        if (!value) {
          return '';
        }
        if (angular.isDate(value)) {
          if (isNaN(value.getTime())) {
            return '';
          }
          var month = String(value.getMonth() + 1).padStart(2, '0');
          var day = String(value.getDate()).padStart(2, '0');
          return value.getFullYear() + '-' + month + '-' + day;
        }
        var text = String(value).trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
          return text;
        }
        var parsed = new Date(text);
        if (!isNaN(parsed.getTime())) {
          var parsedMonth = String(parsed.getMonth() + 1).padStart(2, '0');
          var parsedDay = String(parsed.getDate()).padStart(2, '0');
          return parsed.getFullYear() + '-' + parsedMonth + '-' + parsedDay;
        }
        return text;
      }

      function formatFileSize(bytes) {
        if (bytes < 1024) {
          return bytes + ' o';
        }
        if (bytes < 1024 * 1024) {
          return (bytes / 1024).toFixed(1).replace('.', ',') + ' Ko';
        }
        return (bytes / (1024 * 1024)).toFixed(2).replace('.', ',') + ' Mo';
      }

      function releasePhotoUrl(url) {
        if (url) {
          PhotoService.releaseUrl(url);
        }
      }

      function loadCurrentPhoto() {
        if (!vm.isEdit || !vm.student.id) {
          return;
        }

        PhotoService.getUrl(vm.student.id).then(function (url) {
          if (destroyed) {
            releasePhotoUrl(url);
            return;
          }
          vm.photo.currentUrl = url;
        }, function () {
          if (!destroyed) {
            vm.photo.currentUrl = null;
          }
        });
      }

      if (vm.isEdit) {
        var existing = StudentService.findById($routeParams.id);
        if (!existing) {
          ToastService.error('Cet étudiant n’existe pas ou a été supprimé.', 'Étudiant introuvable');
          $location.path('/etudiants');
          return;
        }
        vm.student = angular.copy(existing);
        loadCurrentPhoto();
      } else {
        vm.student.matricule = StudentService.generateMatricule();
      }

      vm.generateMatricule = function () {
        vm.student.matricule = StudentService.generateMatricule();
      };

      vm.showError = function (field) {
        return field.$invalid && (field.$touched || vm.submitted);
      };

      vm.checkBirthDate = function (field) {
        if (!field) {
          return;
        }
        var isoDate = toIsoDate(vm.student.dateNaissance);
        var valid = !isoDate || isoDate <= vm.maxDate;
        field.$setValidity('futureDate', valid);
      };

      vm.photoDisplayUrl = function () {
        if (vm.photo.previewUrl) {
          return vm.photo.previewUrl;
        }
        if (!vm.photo.removeExisting && vm.photo.currentUrl) {
          return vm.photo.currentUrl;
        }
        return null;
      };

      vm.canRemovePhoto = function () {
        return !!vm.photo.file || (!!vm.photo.currentUrl && !vm.photo.removeExisting);
      };

      vm.openPhotoPicker = function () {
        var input = $document[0].getElementById('photoInput');
        if (input && typeof input.click === 'function') {
          input.click();
        }
      };

      vm.selectPhoto = function (file) {
        vm.photo.error = '';

        if (!file) {
          return;
        }

        var extension = String(file.name || '').split('.').pop().toLowerCase();
        var mimeType = String(file.type || '').toLowerCase();
        var extensionAllowed = PHOTO_EXTENSIONS.indexOf(extension) !== -1;
        var typeAllowed = PhotoService.allowedTypes.indexOf(mimeType) !== -1;

        if (!extensionAllowed || (!typeAllowed && mimeType)) {
          vm.photo.error = 'Le fichier sélectionné doit être une image JPG, JPEG, PNG ou WEBP.';
          ToastService.warning(vm.photo.error, 'Format de photo invalide');
          return;
        }

        if (file.size > PhotoService.maxSize) {
          vm.photo.error = 'La photo ne doit pas dépasser 2 Mo. Fichier sélectionné : ' +
            formatFileSize(file.size) + '.';
          ToastService.warning(vm.photo.error, 'Photo trop volumineuse');
          return;
        }

        if (!vm.photoStorageAvailable) {
          vm.photo.error = 'Le stockage des photos (IndexedDB) n’est pas disponible dans ce navigateur.';
          ToastService.error(vm.photo.error, 'Stockage des photos indisponible');
          return;
        }

        releasePhotoUrl(vm.photo.previewUrl);
        vm.photo.file = file;
        vm.photo.fileName = file.name || 'Photo sélectionnée';
        vm.photo.fileSizeLabel = formatFileSize(file.size);
        vm.photo.previewUrl = PhotoService.createUrl(file);
        vm.photo.removeExisting = false;
      };

      vm.removePhoto = function () {
        vm.photo.error = '';

        if (vm.photo.file) {
          releasePhotoUrl(vm.photo.previewUrl);
          vm.photo.file = null;
          vm.photo.fileName = '';
          vm.photo.fileSizeLabel = '';
          vm.photo.previewUrl = null;
          return;
        }

        if (vm.photo.currentUrl && !vm.photo.removeExisting) {
          vm.photo.removeExisting = true;
        }
      };

      function persistPhoto(studentId) {
        if (vm.photo.file) {
          return PhotoService.save(studentId, vm.photo.file);
        }
        if (vm.photo.removeExisting) {
          return PhotoService.remove(studentId);
        }
        return $q.when(null);
      }

      vm.cancel = function () {
        if (vm.isEdit) {
          $location.path('/etudiants/' + vm.student.id);
        } else {
          $location.path('/etudiants');
        }
      };

      function focusFirstError() {
        $timeout(function () {
          var input = $document[0].querySelector('.view-container input.ng-invalid, .view-container select.ng-invalid, .view-container textarea.ng-invalid');
          if (input && typeof input.focus === 'function') {
            input.focus();
          }
        }, 0);
      }

      vm.submit = function (form) {
        vm.submitted = true;
        vm.formError = '';

        vm.checkBirthDate(form.dateNaissance);

        if (form.$invalid) {
          ToastService.warning(
            'Veuillez corriger les champs signalés avant d’enregistrer.',
            'Formulaire incomplet'
          );
          focusFirstError();
          return;
        }

        vm.isSaving = true;
        var payload = angular.copy(vm.student);
        payload.dateNaissance = toIsoDate(vm.student.dateNaissance);

        var promise = vm.isEdit
          ? StudentService.update(vm.student.id, payload)
          : StudentService.create(payload);

        promise.then(function (saved) {
          return persistPhoto(saved.id).then(function () {
            return { saved: saved, photoFailed: false };
          }, function () {
            return { saved: saved, photoFailed: true };
          });
        }).then(function (result) {
          if (result.photoFailed) {
            ToastService.warning(
              'Les informations ont été enregistrées, mais la photo n’a pas pu être sauvegardée.',
              'Photo non enregistrée'
            );
          }

          if (vm.isEdit) {
            ToastService.success(
              'Les informations de ' + result.saved.prenom + ' ' + result.saved.nom + ' ont été mises à jour.',
              'Modification enregistrée'
            );
          } else {
            ToastService.success(
              'L’étudiant ' + result.saved.prenom + ' ' + result.saved.nom + ' a été ajouté avec succès.',
              'Étudiant ajouté'
            );
          }
          $location.path('/etudiants/' + result.saved.id);
        }, function (error) {
          vm.formError = error.message || 'Une erreur est survenue lors de l’enregistrement.';
          ToastService.error(vm.formError, 'Enregistrement impossible');
        }).finally(function () {
          vm.isSaving = false;
        });
      };

      $scope.$on('$destroy', function () {
        destroyed = true;
        releasePhotoUrl(vm.photo.previewUrl);
        releasePhotoUrl(vm.photo.currentUrl);
        vm.photo.previewUrl = null;
        vm.photo.currentUrl = null;
      });
    }
  ]);
})();
