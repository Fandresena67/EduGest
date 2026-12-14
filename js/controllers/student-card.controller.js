(function () {
  'use strict';

  angular.module('studentManager').controller('StudentCardController', [
    '$scope',
    '$routeParams',
    '$location',
    '$timeout',
    '$document',
    '$q',
    'StudentService',
    'StudentCardService',
    'ToastService',
    function ($scope, $routeParams, $location, $timeout, $document, $q, StudentService, StudentCardService, ToastService) {
      var vm = this;
      var destroyed = false;
      var previewSelector = '.id-card-stage';

      vm.student = StudentService.findById($routeParams.id);
      vm.card = null;
      vm.batchCards = [];
      vm.loading = true;
      vm.busy = '';
      vm.sheetBusy = false;
      vm.error = '';
      vm.dimensions = '85,60 × 53,98 mm';
      vm.formatLabel = 'ID-1';

      if (!vm.student) {
        ToastService.error('Cet étudiant n’existe pas ou a été supprimé.', 'Étudiant introuvable');
        $location.path('/etudiants');
        return;
      }

      function fail(error) {
        var message = error && error.message ? error.message : 'La génération de la carte a échoué.';
        vm.busy = '';
        vm.sheetBusy = false;
        ToastService.error(message, 'Carte étudiante');
      }

      function prepareCard() {
        var validation = StudentCardService.validate(vm.student);
        if (validation) {
          vm.loading = false;
          vm.error = validation;
          ToastService.error(validation, 'Informations incomplètes');
          return $q.reject(new Error(validation));
        }

        return StudentCardService.prepare(vm.student).then(function (card) {
          if (destroyed) {
            return null;
          }
          vm.card = card;
          vm.loading = false;
          vm.error = '';
          return card;
        }, function (error) {
          if (!destroyed) {
            vm.loading = false;
            vm.error = error.message || 'Impossible de préparer la carte.';
            ToastService.error(vm.error, 'Carte étudiante');
          }
          return $q.reject(error);
        });
      }

      function getPreviewRoot() {
        return $document[0].querySelector(previewSelector);
      }

      function renderPreview() {
        return $timeout(angular.noop).then(function () {
          return StudentCardService.renderCard(getPreviewRoot(), 6);
        });
      }

      function individualPdf() {
        if (!vm.card) {
          return $q.reject(new Error('La carte n’est pas encore prête.'));
        }
        return renderPreview().then(StudentCardService.buildIndividualPdf);
      }

      function downloadIndividual() {
        if (vm.busy) {
          return;
        }
        vm.busy = 'download';
        individualPdf().then(function (doc) {
          StudentCardService.download(doc, StudentCardService.fileName(vm.student));
          ToastService.success('Le PDF d’une page a été téléchargé.', 'Carte prête');
          vm.busy = '';
        }).then(null, fail);
      }

      function printIndividual() {
        if (vm.busy) {
          return;
        }
        vm.busy = 'print';
        individualPdf().then(function (doc) {
          var opened = StudentCardService.print(doc);
          if (opened) {
            ToastService.info('La fenêtre d’impression a été ouverte.', 'Impression');
          } else {
            ToastService.warning('La fenêtre a été bloquée. Le PDF a été téléchargé.', 'Impression');
          }
          vm.busy = '';
        }).then(null, fail);
      }

      function downloadSheet() {
        if (vm.sheetBusy) {
          return;
        }
        vm.sheetBusy = true;
        var students = StudentService.getAll();
        StudentCardService.prepareMany(students).then(function (cards) {
          if (destroyed) {
            return $q.reject(new Error('Page fermée.'));
          }
          vm.batchCards = cards;
          return $timeout(angular.noop, 80);
        }).then(function () {
          return StudentCardService.renderBatch($document[0].querySelector('.card-export-stage'));
        }).then(StudentCardService.buildA4Pdf).then(function (doc) {
          StudentCardService.download(doc, 'planche-cartes-edugest-a4.pdf');
          vm.batchCards = [];
          vm.sheetBusy = false;
          ToastService.success(
            'La planche A4 contient les cartes de ' + students.length + ' étudiant(s).',
            'Planche A4 prête'
          );
        }).then(null, function (error) {
          vm.batchCards = [];
          fail(error);
        });
      }

      vm.download = downloadIndividual;
      vm.print = printIndividual;
      vm.downloadA4 = downloadSheet;
      vm.isBusy = function () {
        return !!vm.busy || vm.sheetBusy;
      };

      $scope.$on('$destroy', function () {
        destroyed = true;
        vm.batchCards = [];
      });

      prepareCard();
    }
  ]);
})();
