(function () {
  'use strict';

  angular.module('studentManager').directive('appConfirmDialog', ['$timeout', 'ConfirmService',
    function ($timeout, ConfirmService) {
      return {
        restrict: 'E',
        scope: {},
        controllerAs: 'vm',
        controller: ['$scope', '$element', function ($scope, $element) {
          var vm = this;
          vm.state = ConfirmService.state;
          vm.confirm = ConfirmService.confirm;
          vm.cancel = ConfirmService.cancel;

          $scope.$watch(function () {
            return vm.state.open;
          }, function (open) {
            if (open) {
              $timeout(function () {
                var cancelButton = $element[0].querySelector('[data-confirm-cancel]');
                if (cancelButton) {
                  cancelButton.focus();
                }
              }, 0);
            }
          });

          function onKeydown(event) {
            if (event.key === 'Escape' && vm.state.open) {
              $scope.$apply(function () {
                vm.cancel();
              });
            }
          }

          document.addEventListener('keydown', onKeydown);
          $scope.$on('$destroy', function () {
            document.removeEventListener('keydown', onKeydown);
          });
        }],
        template: [
          '<div class="app-modal" ng-if="vm.state.open" role="dialog" aria-modal="true"',
          '     aria-labelledby="confirmTitle" ng-click="vm.cancel()">',
          '  <div class="app-modal__panel" ng-click="$event.stopPropagation()">',
          '    <div class="app-modal__icon" ng-class="\'app-modal__icon--\' + vm.state.tone">',
          '      <i class="bi" ng-class="vm.state.icon"></i>',
          '    </div>',
          '    <h2 class="app-modal__title" id="confirmTitle">{{ vm.state.title }}</h2>',
          '    <p class="app-modal__message">{{ vm.state.message }}</p>',
          '    <div class="app-modal__actions">',
          '      <button type="button" class="btn btn-light btn-lg" data-confirm-cancel ng-click="vm.cancel()">',
          '        {{ vm.state.cancelLabel }}',
          '      </button>',
          '      <button type="button" class="btn btn-lg"',
          '              ng-class="vm.state.tone === \'danger\' ? \'btn-danger\' : \'btn-primary\'"',
          '              ng-click="vm.confirm()">',
          '        <i class="bi bi-trash3 me-2" ng-if="vm.state.tone === \'danger\'"></i>',
          '        {{ vm.state.confirmLabel }}',
          '      </button>',
          '    </div>',
          '  </div>',
          '</div>'
        ].join('\n')
      };
    }
  ]);
})();
