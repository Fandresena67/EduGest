(function () {
  'use strict';

  angular.module('studentManager').factory('StorageService', ['$window', function ($window) {
    var probeKey = '__edugest_probe__';
    var available = (function () {
      try {
        $window.localStorage.setItem(probeKey, '1');
        $window.localStorage.removeItem(probeKey);
        return true;
      } catch (error) {
        return false;
      }
    }());

    function get(key, fallback) {
      if (!available) {
        return fallback;
      }
      try {
        var raw = $window.localStorage.getItem(key);
        if (raw === null) {
          return fallback;
        }
        return JSON.parse(raw);
      } catch (error) {
        return fallback;
      }
    }

    function set(key, value) {
      if (!available) {
        return false;
      }
      try {
        $window.localStorage.setItem(key, angular.toJson(value));
        return true;
      } catch (error) {
        return false;
      }
    }

    function remove(key) {
      if (!available) {
        return;
      }
      try {
        $window.localStorage.removeItem(key);
      } catch (error) {
        return undefined;
      }
    }

    return {
      isAvailable: function () {
        return available;
      },
      get: get,
      set: set,
      remove: remove
    };
  }]);
})();
