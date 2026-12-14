(function () {
  'use strict';

  angular.module('studentManager').factory('ConfirmService', ['$q', function ($q) {
    var state = {
      open: false,
      title: '',
      message: '',
      confirmLabel: 'Confirmer',
      cancelLabel: 'Annuler',
      tone: 'danger',
      icon: 'bi-exclamation-triangle-fill'
    };

    var deferred = null;

    function ask(options) {
      var config = options || {};
      if (deferred) {
        deferred.resolve(false);
      }

      deferred = $q.defer();
      state.open = true;
      state.title = config.title || 'Confirmation';
      state.message = config.message || 'Voulez-vous continuer ?';
      state.confirmLabel = config.confirmLabel || 'Confirmer';
      state.cancelLabel = config.cancelLabel || 'Annuler';
      state.tone = config.tone === 'primary' ? 'primary' : 'danger';
      state.icon = config.icon || 'bi-exclamation-triangle-fill';

      return deferred.promise;
    }

    function close(result) {
      if (!state.open) {
        return;
      }
      state.open = false;
      var current = deferred;
      deferred = null;
      if (current) {
        current.resolve(result === true);
      }
    }

    return {
      state: state,
      ask: ask,
      confirm: function () { close(true); },
      cancel: function () { close(false); }
    };
  }]);
})();
