(function () {
  'use strict';

  angular.module('studentManager').factory('PhotoService', [
    '$window',
    '$q',
    '$rootScope',
    function ($window, $q, $rootScope) {
      var DB_NAME = 'edugest.photos.v1';
      var STORE_NAME = 'photos';
      var DB_VERSION = 1;
      var MAX_SIZE = 2 * 1024 * 1024;
      var ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      var objectUrl = $window.URL || $window.webkitURL || null;
      var supported = !!$window.indexedDB && !!objectUrl;
      var dbPromise = null;

      function openDatabase() {
        if (!supported) {
          return $q.reject(new Error('Le stockage IndexedDB n’est pas disponible.'));
        }
        if (dbPromise) {
          return dbPromise;
        }

        var deferred = $q.defer();
        var request;

        try {
          request = $window.indexedDB.open(DB_NAME, DB_VERSION);
        } catch (error) {
          return $q.reject(error);
        }

        request.onupgradeneeded = function (event) {
          var database = event.target.result;
          if (!database.objectStoreNames.contains(STORE_NAME)) {
            database.createObjectStore(STORE_NAME, { keyPath: 'studentId' });
          }
        };

        request.onsuccess = function () {
          var database = request.result;
          database.onversionchange = function () {
            database.close();
            dbPromise = null;
          };
          deferred.resolve(database);
        };

        request.onerror = function () {
          dbPromise = null;
          deferred.reject(request.error || new Error('Ouverture d’IndexedDB impossible.'));
        };

        request.onblocked = function () {
          dbPromise = null;
          deferred.reject(new Error('IndexedDB est bloqué par une autre fenêtre.'));
        };

        dbPromise = deferred.promise;
        return dbPromise;
      }

      function execute(mode, action) {
        return openDatabase().then(function (database) {
          var deferred = $q.defer();
          var transaction;

          try {
            transaction = database.transaction(STORE_NAME, mode);
          } catch (error) {
            return $q.reject(error);
          }

          var store = transaction.objectStore(STORE_NAME);
          var request;
          var result;

          try {
            request = action(store);
          } catch (error) {
            return $q.reject(error);
          }

          request.onsuccess = function () {
            result = request.result;
          };

          request.onerror = function () {
            deferred.reject(request.error || new Error('Opération IndexedDB impossible.'));
          };

          transaction.oncomplete = function () {
            deferred.resolve(result);
          };

          transaction.onerror = function () {
            deferred.reject(transaction.error || new Error('Transaction IndexedDB échouée.'));
          };

          transaction.onabort = function () {
            deferred.reject(transaction.error || new Error('Transaction IndexedDB annulée.'));
          };

          return deferred.promise;
        });
      }

      function keyFor(studentId) {
        return String(studentId);
      }

      function broadcast(studentId) {
        $rootScope.$broadcast('photos:changed', keyFor(studentId));
      }

      function save(studentId, file) {
        if (!studentId) {
          return $q.reject(new Error('Identifiant étudiant manquant.'));
        }
        if (!file) {
          return $q.reject(new Error('Aucun fichier photo fourni.'));
        }

        var record = {
          studentId: keyFor(studentId),
          blob: file,
          type: file.type || '',
          name: file.name || '',
          size: file.size || 0,
          updatedAt: new Date().toISOString()
        };

        return execute('readwrite', function (store) {
          return store.put(record);
        }).then(function () {
          broadcast(studentId);
          return record;
        });
      }

      function get(studentId) {
        if (!studentId) {
          return $q.resolve(null);
        }
        return execute('readonly', function (store) {
          return store.get(keyFor(studentId));
        }).then(function (record) {
          return record || null;
        });
      }

      function getUrl(studentId) {
        return get(studentId).then(function (record) {
          if (!record || !record.blob) {
            return null;
          }
          try {
            return objectUrl.createObjectURL(record.blob);
          } catch (error) {
            return null;
          }
        });
      }

      function remove(studentId) {
        if (!studentId) {
          return $q.resolve();
        }
        return execute('readwrite', function (store) {
          return store.delete(keyFor(studentId));
        }).then(function () {
          broadcast(studentId);
        });
      }

      function createUrl(file) {
        if (!file || !objectUrl) {
          return null;
        }
        try {
          return objectUrl.createObjectURL(file);
        } catch (error) {
          return null;
        }
      }

      function releaseUrl(url) {
        if (url && objectUrl && typeof objectUrl.revokeObjectURL === 'function') {
          objectUrl.revokeObjectURL(url);
        }
      }

      return {
        maxSize: MAX_SIZE,
        allowedTypes: ALLOWED_TYPES,
        isAvailable: function () {
          return supported;
        },
        save: save,
        get: get,
        getUrl: getUrl,
        remove: remove,
        createUrl: createUrl,
        releaseUrl: releaseUrl
      };
    }
  ]);
})();
