(function () {
  'use strict';

  var app = angular.module('studentManager', ['ngRoute']);

  app.constant('APP_CONFIG', {
    appName: 'EduGest',
    storageKey: 'edugest.students.v1',
    niveaux: ['L1', 'L2', 'L3', 'M1', 'M2'],
    niveauLabels: {
      L1: 'Licence 1',
      L2: 'Licence 2',
      L3: 'Licence 3',
      M1: 'Master 1',
      M2: 'Master 2'
    },
    parcoursSuggestions: [
      'Informatique',
      'Mathématiques',
      'Physique',
      'Chimie',
      'Biologie',
      'Économie',
      'Gestion',
      'Droit',
      'Médecine',
      'Lettres',
      'Génie civil',
      'Agronomie'
    ]
  });

  app.config(['$routeProvider', '$locationProvider', function ($routeProvider, $locationProvider) {
    $locationProvider.hashPrefix('');

    $routeProvider
      .when('/dashboard', {
        templateUrl: 'views/dashboard.html',
        controller: 'DashboardController',
        controllerAs: 'vm',
        title: 'Tableau de bord'
      })
      .when('/etudiants', {
        templateUrl: 'views/students.html',
        controller: 'StudentsController',
        controllerAs: 'vm',
        title: 'Liste des étudiants'
      })
      .when('/etudiants/nouveau', {
        templateUrl: 'views/student-form.html',
        controller: 'StudentFormController',
        controllerAs: 'vm',
        title: 'Nouvel étudiant'
      })
      .when('/etudiants/:id/modifier', {
        templateUrl: 'views/student-form.html',
        controller: 'StudentFormController',
        controllerAs: 'vm',
        title: 'Modifier un étudiant'
      })
      .when('/etudiants/:id/carte', {
        templateUrl: 'views/student-card.html',
        controller: 'StudentCardController',
        controllerAs: 'vm',
        title: 'Carte d’étudiant'
      })
      .when('/verification', {
        templateUrl: 'views/card-verification.html',
        controller: 'CardVerificationController',
        controllerAs: 'vm',
        title: 'Vérifier une carte'
      })
      .when('/etudiants/:id', {
        templateUrl: 'views/student-detail.html',
        controller: 'StudentDetailController',
        controllerAs: 'vm',
        title: 'Fiche étudiant'
      })
      .otherwise({ redirectTo: '/dashboard' });
  }]);

  app.run(['$rootScope', 'APP_CONFIG', 'StorageService', 'StudentService',
    function ($rootScope, APP_CONFIG, StorageService, StudentService) {
      if (StorageService.get(APP_CONFIG.storageKey, null) === null) {
        StudentService.seedDemo();
      }

      $rootScope.$on('$routeChangeSuccess', function (event, current) {
        var title = current && current.$$route ? current.$$route.title : '';
        document.title = title ? title + ' · ' + APP_CONFIG.appName : APP_CONFIG.appName;
      });
    }
  ]);

  app.factory('TextUtils', function () {
    function normalize(value) {
      return String(value === null || value === undefined ? '' : value)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
    }

    function normalizeMatricule(value) {
      return String(value === null || value === undefined ? '' : value)
        .trim()
        .replace(/\s+/g, ' ')
        .toUpperCase();
    }

    return {
      normalize: normalize,
      normalizeMatricule: normalizeMatricule
    };
  });

  app.filter('dateFr', function () {
    return function (value) {
      if (!value) {
        return '—';
      }
      var datePart = String(value).split('T')[0];
      var parts = datePart.split('-');
      if (parts.length === 3) {
        return parts[2] + '/' + parts[1] + '/' + parts[0];
      }
      return value;
    };
  });

  app.filter('age', function () {
    return function (value) {
      if (!value) {
        return '';
      }
      var parts = String(value).split('-');
      if (parts.length !== 3) {
        return '';
      }
      var birth = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      var today = new Date();
      var age = today.getFullYear() - birth.getFullYear();
      var month = today.getMonth() - birth.getMonth();
      if (month < 0 || (month === 0 && today.getDate() < birth.getDate())) {
        age -= 1;
      }
      return age >= 0 ? age : '';
    };
  });

  app.filter('initials', function () {
    return function (student) {
      if (!student) {
        return '?';
      }
      var first = String(student.prenom || '').trim().charAt(0);
      var last = String(student.nom || '').trim().charAt(0);
      return (first + last).toUpperCase() || '?';
    };
  });
})();
