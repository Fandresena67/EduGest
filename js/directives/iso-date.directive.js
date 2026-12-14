(function () {
  'use strict';

  angular.module('studentManager').directive('isoDate', function () {
    function formatLocalDate(date) {
      var month = String(date.getMonth() + 1).padStart(2, '0');
      var day = String(date.getDate()).padStart(2, '0');
      return date.getFullYear() + '-' + month + '-' + day;
    }

    function toDate(value) {
      if (!value) {
        return null;
      }
      if (angular.isDate(value)) {
        return isNaN(value.getTime()) ? null : value;
      }
      var text = String(value).trim();
      var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
      if (match) {
        return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      }
      var parsed = new Date(text);
      return isNaN(parsed.getTime()) ? null : parsed;
    }

    function toIsoDate(value) {
      if (!value) {
        return '';
      }
      if (angular.isDate(value)) {
        return isNaN(value.getTime()) ? '' : formatLocalDate(value);
      }
      var text = String(value).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
        return text;
      }
      var parsed = new Date(text);
      return isNaN(parsed.getTime()) ? text : formatLocalDate(parsed);
    }

    return {
      restrict: 'A',
      require: 'ngModel',
      priority: -1,
      link: function (scope, element, attrs, ngModel) {
        ngModel.$formatters.push(toDate);
        ngModel.$parsers.push(function (value) {
          return value ? toIsoDate(value) : '';
        });
      }
    };
  });
})();
