(function () {
  'use strict';

  angular.module('studentManager').controller('MainController', [
    '$scope',
    '$location',
    'APP_CONFIG',
    'StorageService',
    'StudentService',
    'ToastService',
    function ($scope, $location, APP_CONFIG, StorageService, StudentService, ToastService) {
      var vm = this;

      vm.appName = APP_CONFIG.appName;
      vm.menuOpen = false;
      vm.storageAvailable = StorageService.isAvailable();
      vm.currentPath = $location.path();
      vm.pageTitle = 'Tableau de bord';
      vm.totalStudents = StudentService.stats().total;
      vm.year = new Date().getFullYear();
      vm.todayLabel = new Date().toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });

      vm.navItems = [
        { path: '/dashboard', label: 'Tableau de bord', icon: 'bi-grid-1x2-fill' },
        { path: '/etudiants', label: 'Étudiants', icon: 'bi-people-fill' },
        { path: '/etudiants/nouveau', label: 'Nouvel étudiant', icon: 'bi-person-plus-fill' },
        { path: '/verification', label: 'Vérifier une carte', icon: 'bi-patch-check-fill' }
      ];

      vm.toggleMenu = function () {
        vm.menuOpen = !vm.menuOpen;
      };

      vm.closeMenu = function () {
        vm.menuOpen = false;
      };

      vm.isActive = function (path) {
        if (path === '/etudiants/nouveau') {
          return vm.currentPath === '/etudiants/nouveau';
        }
        if (path === '/etudiants') {
          return /^\/etudiants\/(?!nouveau)[^/]+(\/modifier)?$/.test(vm.currentPath) ||
            vm.currentPath === '/etudiants';
        }
        return vm.currentPath === path;
      };

      $scope.$watch(function () {
        return $location.path();
      }, function (path) {
        vm.currentPath = path;
      });

      $scope.$on('$routeChangeSuccess', function (event, current) {
        vm.pageTitle = current && current.$$route ? current.$$route.title : 'EduGest';
        vm.closeMenu();
      });

      $scope.$on('students:changed', function () {
        vm.totalStudents = StudentService.stats().total;
      });

      if (!vm.storageAvailable) {
        ToastService.warning(
          'Le stockage local est indisponible dans ce navigateur. Les données ne seront pas conservées après actualisation.',
          'Stockage indisponible'
        );
      }
    }
  ]);
})();
