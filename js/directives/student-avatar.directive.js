(function () {
  'use strict';

  angular.module('studentManager').directive('studentAvatar', ['PhotoService',
    function (PhotoService) {
      return {
        restrict: 'A',
        scope: {
          student: '=studentAvatar'
        },
        template: [
          '<img ng-if="photoUrl" class="avatar__image" ng-src="{{ photoUrl }}"',
          '     alt="Photo de {{ student.prenom }} {{ student.nom }}">',
          '<span ng-if="!photoUrl">{{ student | initials }}</span>'
        ].join(''),
        link: function (scope) {
          var activeUrl = null;
          var requestId = 0;
          var destroyed = false;

          function releaseActiveUrl() {
            if (activeUrl) {
              PhotoService.releaseUrl(activeUrl);
              activeUrl = null;
            }
            scope.photoUrl = null;
          }

          function loadPhoto() {
            var currentRequest = ++requestId;
            var student = scope.student;
            var studentId = student && student.id ? String(student.id) : '';

            releaseActiveUrl();

            if (!studentId) {
              return;
            }

            PhotoService.getUrl(studentId).then(function (url) {
              if (destroyed || currentRequest !== requestId) {
                if (url) {
                  PhotoService.releaseUrl(url);
                }
                return;
              }
              activeUrl = url;
              scope.photoUrl = url;
            }, function () {
              if (!destroyed && currentRequest === requestId) {
                scope.photoUrl = null;
              }
            });
          }

          scope.$watch(function () {
            return scope.student && scope.student.id;
          }, loadPhoto);

          scope.$on('photos:changed', function (event, studentId) {
            var currentId = scope.student && scope.student.id;
            if (!studentId || String(studentId) === String(currentId)) {
              loadPhoto();
            }
          });

          scope.$on('$destroy', function () {
            destroyed = true;
            requestId += 1;
            releaseActiveUrl();
          });
        }
      };
    }
  ]);
})();
