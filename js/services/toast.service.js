(function () {
  'use strict';

  angular.module('studentManager').factory('ToastService', ['$timeout', function ($timeout) {
    var toasts = [];
    var sequence = 0;

    var meta = {
      success: { title: 'Succès', icon: 'bi-check-circle-fill' },
      danger: { title: 'Erreur', icon: 'bi-exclamation-octagon-fill' },
      warning: { title: 'Attention', icon: 'bi-exclamation-triangle-fill' },
      info: { title: 'Information', icon: 'bi-info-circle-fill' }
    };

    function dismiss(id) {
      for (var i = 0; i < toasts.length; i += 1) {
        if (toasts[i].id === id) {
          toasts.splice(i, 1);
          return;
        }
      }
    }

    function show(message, type, title) {
      var kind = meta[type] ? type : 'success';
      var toast = {
        id: ++sequence,
        message: message,
        type: kind,
        title: title || meta[kind].title,
        icon: meta[kind].icon
      };
      toasts.push(toast);
      $timeout(function () {
        dismiss(toast.id);
      }, 4800);
      return toast.id;
    }

    return {
      toasts: toasts,
      show: show,
      success: function (message, title) { return show(message, 'success', title); },
      error: function (message, title) { return show(message, 'danger', title); },
      warning: function (message, title) { return show(message, 'warning', title); },
      info: function (message, title) { return show(message, 'info', title); },
      dismiss: dismiss
    };
  }]);
})();
