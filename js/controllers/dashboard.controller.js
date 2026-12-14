(function () {
  'use strict';

  angular.module('studentManager').controller('DashboardController', [
    '$scope',
    '$location',
    'APP_CONFIG',
    'StudentService',
    function ($scope, $location, APP_CONFIG, StudentService) {
      var vm = this;

      vm.levels = APP_CONFIG.niveaux;
      vm.levelLabels = APP_CONFIG.niveauLabels;
      vm.stats = null;
      vm.recent = [];

      function refresh() {
        vm.stats = StudentService.stats();
        vm.recent = StudentService.getAll()
          .sort(function (a, b) {
            return String(b.createdAt).localeCompare(String(a.createdAt));
          })
          .slice(0, 5);
      }

      vm.percent = function (count) {
        if (!vm.stats || !vm.stats.total) {
          return 0;
        }
        return Math.round((count / vm.stats.total) * 100);
      };

      vm.parcoursPercent = function (count) {
        return vm.percent(count);
      };

      vm.go = function (path) {
        $location.path(path);
      };

      refresh();

      $scope.$on('students:changed', refresh);
    }
  ]);
})();
