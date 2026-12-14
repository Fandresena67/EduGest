(function () {
  'use strict';

  angular.module('studentManager').directive('uniqueMatricule', ['StudentService', function (StudentService) {
    return {
      restrict: 'A',
      require: 'ngModel',
      link: function (scope, element, attrs, ngModel) {
        ngModel.$validators.uniqueMatricule = function (modelValue) {
          if (!modelValue) {
            return true;
          }
          var excludeId = null;
          if (attrs.uniqueMatricule) {
            excludeId = scope.$eval(attrs.uniqueMatricule);
          }
          return !StudentService.matriculeExists(modelValue, excludeId);
        };
      }
    };
  }]);
})();
