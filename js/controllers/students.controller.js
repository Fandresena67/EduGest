(function () {
  'use strict';

  angular.module('studentManager').controller('StudentsController', [
    '$scope',
    '$location',
    'APP_CONFIG',
    'StudentService',
    'TextUtils',
    'ToastService',
    'ConfirmService',
    function ($scope, $location, APP_CONFIG, StudentService, TextUtils, ToastService, ConfirmService) {
      var vm = this;

      vm.filters = { q: '', parcours: '', niveau: '' };
      vm.levels = APP_CONFIG.niveaux;
      vm.students = [];
      vm.filtered = [];
      vm.parcoursOptions = [];

      function refresh() {
        vm.students = StudentService.getAll();
        vm.parcoursOptions = vm.students
          .map(function (student) { return student.parcours; })
          .filter(function (parcours, index, list) {
            return parcours && list.indexOf(parcours) === index;
          })
          .sort(function (a, b) { return a.localeCompare(b, 'fr'); });

        if (vm.filters.parcours && vm.parcoursOptions.indexOf(vm.filters.parcours) === -1) {
          vm.filters.parcours = '';
        }

        applyFilters();
      }

      function applyFilters() {
        var query = TextUtils.normalize(vm.filters.q);

        vm.filtered = vm.students
          .filter(function (student) {
            if (vm.filters.parcours && student.parcours !== vm.filters.parcours) {
              return false;
            }
            if (vm.filters.niveau && student.niveau !== vm.filters.niveau) {
              return false;
            }
            if (!query) {
              return true;
            }
            var haystack = TextUtils.normalize(
              [student.matricule, student.nom, student.prenom].join(' ')
            );
            return haystack.indexOf(query) !== -1;
          })
          .sort(function (a, b) {
            return a.nom.localeCompare(b.nom, 'fr') ||
              a.prenom.localeCompare(b.prenom, 'fr');
          });
      }

      vm.resetFilters = function () {
        vm.filters.q = '';
        vm.filters.parcours = '';
        vm.filters.niveau = '';
      };

      vm.go = function (path) {
        $location.path(path);
      };

      vm.remove = function (student) {
        ConfirmService.ask({
          title: 'Supprimer cet étudiant ?',
          message: 'L’étudiant ' + student.prenom + ' ' + student.nom +
            ' (' + student.matricule + ') sera définitivement supprimé. Cette action est irréversible.',
          confirmLabel: 'Supprimer',
          cancelLabel: 'Annuler',
          tone: 'danger'
        }).then(function (confirmed) {
          if (!confirmed) {
            return;
          }
          StudentService.remove(student.id);
          ToastService.success(
            'L’étudiant ' + student.prenom + ' ' + student.nom + ' a été supprimé.',
            'Suppression effectuée'
          );
        });
      };

      $scope.$watchGroup(
        ['vm.filters.q', 'vm.filters.parcours', 'vm.filters.niveau'],
        applyFilters
      );

      $scope.$on('students:changed', refresh);

      refresh();
    }
  ]);
})();
