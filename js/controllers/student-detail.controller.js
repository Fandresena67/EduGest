(function () {
  'use strict';

  angular.module('studentManager').controller('StudentDetailController', [
    '$scope',
    '$routeParams',
    '$location',
    'StudentService',
    'ToastService',
    'ConfirmService',
    function ($scope, $routeParams, $location, StudentService, ToastService, ConfirmService) {
      var vm = this;

      vm.student = StudentService.findById($routeParams.id);

      if (!vm.student) {
        ToastService.error('Cet étudiant n’existe pas ou a été supprimé.', 'Étudiant introuvable');
        $location.path('/etudiants');
        return;
      }

      vm.go = function (path) {
        $location.path(path);
      };

      vm.edit = function () {
        $location.path('/etudiants/' + vm.student.id + '/modifier');
      };

      vm.remove = function () {
        ConfirmService.ask({
          title: 'Supprimer cet étudiant ?',
          message: 'L’étudiant ' + vm.student.prenom + ' ' + vm.student.nom +
            ' (' + vm.student.matricule + ') sera définitivement supprimé. Cette action est irréversible.',
          confirmLabel: 'Supprimer',
          cancelLabel: 'Annuler',
          tone: 'danger'
        }).then(function (confirmed) {
          if (!confirmed) {
            return;
          }
          var label = vm.student.prenom + ' ' + vm.student.nom;
          StudentService.remove(vm.student.id);
          ToastService.success('L’étudiant ' + label + ' a été supprimé.', 'Suppression effectuée');
          $location.path('/etudiants');
        });
      };
    }
  ]);
})();
