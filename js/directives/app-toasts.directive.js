(function () {
  'use strict';

  angular.module('studentManager').directive('appToasts', ['ToastService', function (ToastService) {
    return {
      restrict: 'E',
      scope: {},
      controllerAs: 'vm',
      controller: function () {
        var vm = this;
        vm.toasts = ToastService.toasts;
        vm.dismiss = ToastService.dismiss;
      },
      template: [
        '<div class="app-toasts" aria-live="polite" aria-atomic="false">',
        '  <div class="app-toast" ng-repeat="toast in vm.toasts track by toast.id"',
        '       ng-class="\'app-toast--\' + toast.type" role="status">',
        '    <div class="app-toast__icon"><i class="bi" ng-class="toast.icon"></i></div>',
        '    <div class="app-toast__body">',
        '      <p class="app-toast__title">{{ toast.title }}</p>',
        '      <p class="app-toast__message">{{ toast.message }}</p>',
        '    </div>',
        '    <button type="button" class="app-toast__close" ng-click="vm.dismiss(toast.id)" aria-label="Fermer">',
        '      <i class="bi bi-x-lg"></i>',
        '    </button>',
        '  </div>',
        '</div>'
      ].join('\n')
    };
  }]);
})();
