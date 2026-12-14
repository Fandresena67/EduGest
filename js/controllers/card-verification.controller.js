(function () {
  'use strict';

  angular.module('studentManager').controller('CardVerificationController', [
    'StudentCardService',
    'ToastService',
    function (StudentCardService, ToastService) {
      var vm = this;

      vm.query = '';
      vm.result = null;

      vm.verify = function () {
        vm.result = StudentCardService.verify(vm.query);
        if (vm.result.valid) {
          ToastService.success(
            'La carte correspond à la fiche de ' + vm.result.student.prenom + ' ' + vm.result.student.nom + '.',
            'Carte vérifiée'
          );
        } else {
          ToastService.warning(vm.result.reason, 'Vérification impossible');
        }
      };

      vm.reset = function () {
        vm.query = '';
        vm.result = null;
      };
    }
  ]);
})();
