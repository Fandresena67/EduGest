(function () {
  'use strict';

  angular.module('studentManager').directive('photoInput', function () {
    return {
      restrict: 'A',
      link: function (scope, element, attrs) {
        element.on('change', function () {
          var input = element[0];
          var file = input.files && input.files[0] ? input.files[0] : null;

          scope.$apply(function () {
            scope.$eval(attrs.photoInput, { file: file });
          });

          input.value = '';
        });
      }
    };
  });
})();
