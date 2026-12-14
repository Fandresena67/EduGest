(function () {
  'use strict';

  angular.module('studentManager').factory('StudentCardService', [
    '$window',
    '$document',
    '$q',
    'APP_CONFIG',
    'StudentService',
    'PhotoService',
    function ($window, $document, $q, APP_CONFIG, StudentService, PhotoService) {
      var CARD = { width: 85.6, height: 53.98 };
      var A4 = { width: 210, height: 297, margin: 8, columns: 2, rows: 5, gapX: 12, perPage: 10 };
      var INDIVIDUAL_SCALE = 6;
      var SHEET_SCALE = 5;
      var REQUIRED_FIELDS = [
        { key: 'matricule', label: 'matricule' },
        { key: 'nom', label: 'nom' },
        { key: 'prenom', label: 'prénom' },
        { key: 'dateNaissance', label: 'date de naissance' },
        { key: 'parcours', label: 'parcours' },
        { key: 'niveau', label: 'niveau' }
      ];
      var GRADE_STARS = { L1: 1, L2: 2, L3: 3, M1: 4, M2: 5 };

      function clean(value) {
        return String(value === null || value === undefined ? '' : value).trim();
      }

      function pad(value, size) {
        return String(value).padStart(size, '0');
      }

      function formatDate(value) {
        var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(value));
        return match ? match[3] + '/' + match[2] + '/' + match[1] : '—';
      }

      function academicYear(date) {
        var year = date.getFullYear();
        var start = date.getMonth() >= 7 ? year : year - 1;
        return String(start) + '–' + String(start + 1);
      }

      function academicYearCode(date) {
        var year = date.getFullYear();
        var start = date.getMonth() >= 7 ? year : year - 1;
        return String(start) + '-' + String(start + 1);
      }

      function validityDate(date) {
        var year = date.getFullYear();
        var start = date.getMonth() >= 7 ? year : year - 1;
        return '31/08/' + String(start + 1);
      }

      function initials(student) {
        var first = clean(student.prenom).charAt(0);
        var last = clean(student.nom).charAt(0);
        return (first + last).toUpperCase() || '?';
      }

      function gradeStarCount(niveau) {
        return GRADE_STARS[niveau] || 0;
      }

      function gradeStarSlots(count) {
        var slots = [];
        for (var index = 0; index < count; index += 1) {
          slots.push(index + 1);
        }
        return slots;
      }

      function hash32(text, seed) {
        var hash = seed >>> 0;
        var value = String(text);
        for (var index = 0; index < value.length; index += 1) {
          hash ^= value.charCodeAt(index);
          hash = Math.imul(hash, 16777619) >>> 0;
        }
        return pad((hash >>> 0).toString(16).toUpperCase(), 8);
      }

      function verificationId(student) {
        var source = ['edugest-card-v1', student.id, student.matricule].join('|');
        return 'EG-' + hash32(source, 2166136261) + '-' + hash32(source, 2246822519);
      }

      function qrPayload(student, yearCode) {
        return JSON.stringify({
          application: 'EduGest',
          type: 'STUDENT_CARD',
          version: 1,
          verification_id: verificationId(student),
          matricule: clean(student.matricule),
          academic_year: yearCode,
          status: 'issued'
        });
      }

      function qrDataUrl(text) {
        if (!$window.qrcode) {
          return null;
        }
        var code = $window.qrcode(0, 'M');
        code.addData(text);
        code.make();

        var count = code.getModuleCount();
        var cellSize = 6;
        var margin = 3;
        var size = count * cellSize + margin * 2;
        var canvas = $document[0].createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        var context = canvas.getContext('2d');

        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, size, size);
        context.fillStyle = '#111827';
        for (var row = 0; row < count; row += 1) {
          for (var column = 0; column < count; column += 1) {
            if (code.isDark(row, column)) {
              context.fillRect(margin + column * cellSize, margin + row * cellSize, cellSize, cellSize);
            }
          }
        }

        return canvas.toDataURL('image/png');
      }

      function readAsDataUrl(blob) {
        if (!blob || !$window.FileReader) {
          return $q.when(null);
        }
        var deferred = $q.defer();
        var reader = new $window.FileReader();
        reader.onload = function () {
          deferred.resolve(reader.result || null);
        };
        reader.onerror = function () {
          deferred.resolve(null);
        };
        reader.readAsDataURL(blob);
        return deferred.promise;
      }

      function photoDataUrl(studentId) {
        return PhotoService.get(studentId).then(function (record) {
          if (!record || !record.blob) {
            return null;
          }
          return readAsDataUrl(record.blob);
        }).then(null, function () {
          return null;
        });
      }

      function validate(student) {
        if (!student || !student.id) {
          return 'Les informations de l’étudiant sont indisponibles.';
        }

        var missing = [];
        REQUIRED_FIELDS.forEach(function (field) {
          if (!clean(student[field.key])) {
            missing.push(field.label);
          }
        });

        if (missing.length) {
          return 'Informations manquantes pour la carte : ' + missing.join(', ') + '.';
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(clean(student.dateNaissance))) {
          return 'La date de naissance est invalide.';
        }

        if (APP_CONFIG.niveaux.indexOf(student.niveau) === -1) {
          return 'Le niveau d’études est invalide.';
        }

        return null;
      }

      function buildCard(student, photoUrl) {
        var now = new Date();
        var code = verificationId(student);
        var yearCode = academicYearCode(now);
        var payload = qrPayload(student, yearCode);
        var starCount = gradeStarCount(student.niveau);
        return {
          student: student,
          fullName: clean(student.prenom) + ' ' + clean(student.nom),
          initials: initials(student),
          levelLabel: APP_CONFIG.niveauLabels[student.niveau] || student.niveau,
          gradeStars: starCount,
          gradeStarsList: gradeStarSlots(starCount),
          birthDateLabel: formatDate(student.dateNaissance),
          birthPlaceLabel: clean(student.lieuNaissance) || 'Non renseigné',
          academicYear: academicYear(now),
          academicYearCode: yearCode,
          validUntil: validityDate(now),
          verificationId: code,
          qrPayload: payload,
          qrDataUrl: qrDataUrl(payload),
          photoDataUrl: photoUrl || null
        };
      }

      function prepare(student) {
        var error = validate(student);
        if (error) {
          return $q.reject(new Error(error));
        }
        return photoDataUrl(student.id).then(function (photoUrl) {
          return buildCard(student, photoUrl);
        });
      }

      function prepareMany(students) {
        var promises = students.map(function (student) {
          return prepare(student);
        });
        return $q.all(promises);
      }

      function normalizeLookup(value) {
        return clean(value).toUpperCase().replace(/\s+/g, '');
      }

      function invalid(reason) {
        return { valid: false, reason: reason };
      }

      function verify(raw) {
        var text = clean(raw);
        if (!text) {
          return invalid('Saisissez une référence de vérification ou le contenu JSON du QR code.');
        }

        var payload = null;
        if (text.charAt(0) === '{') {
          try {
            payload = JSON.parse(text);
          } catch (error) {
            return invalid('Le contenu JSON du QR code est illisible.');
          }
          if (!payload || typeof payload !== 'object') {
            return invalid('Le contenu du QR code ne correspond pas à une carte EduGest.');
          }
          if (clean(payload.application) !== 'EduGest' ||
              clean(payload.type) !== 'STUDENT_CARD' ||
              Number(payload.version) !== 1) {
            return invalid('Ce QR code ne correspond pas à une carte EduGest version 1.');
          }
          if (clean(payload.status) !== 'issued') {
            return invalid('Le statut de la carte n’est pas valide.');
          }
        }

        var id = payload ? clean(payload.verification_id) : text;
        if (!id) {
          return invalid('La référence de vérification est absente du QR code.');
        }

        var lookup = normalizeLookup(id);
        var match = null;
        StudentService.getAll().some(function (student) {
          if (normalizeLookup(verificationId(student)) === lookup) {
            match = student;
            return true;
          }
          return false;
        });

        if (!match) {
          return invalid(
            'Aucune carte locale ne correspond à cette référence. ' +
            'La vérification n’est possible que sur le navigateur qui contient la fiche de l’étudiant.'
          );
        }

        if (payload) {
          if (normalizeLookup(payload.matricule) !== normalizeLookup(match.matricule)) {
            return invalid('Le matricule inscrit dans le QR code ne correspond pas à la fiche locale.');
          }
          if (payload.academic_year && !/^\d{4}-\d{4}$/.test(clean(payload.academic_year))) {
            return invalid('L’année universitaire inscrite dans le QR code est invalide.');
          }
        }

        return {
          valid: true,
          student: match,
          payload: payload,
          verificationId: verificationId(match),
          academicYear: payload ? clean(payload.academic_year) : '',
          status: payload ? clean(payload.status) : 'issued'
        };
      }

      function waitForImage(image) {
        if (image.complete && image.naturalWidth > 0) {
          return $q.when();
        }
        var deferred = $q.defer();
        image.addEventListener('load', function () {
          deferred.resolve();
        }, false);
        image.addEventListener('error', function () {
          deferred.resolve();
        }, false);
        return deferred.promise;
      }

      function waitForImages(root) {
        var images = root ? root.querySelectorAll('img') : [];
        var promises = Array.prototype.map.call(images, waitForImage);
        return $q.all(promises);
      }

      function waitForFonts() {
        var fonts = $window.document.fonts;
        if (!fonts || !fonts.ready) {
          return $q.when();
        }
        return $q.when(fonts.ready).then(null, function () {
          return null;
        });
      }

      function render(element, scale) {
        if (!element) {
          return $q.reject(new Error('Aperçu de carte introuvable.'));
        }
        if (!$window.html2canvas) {
          return $q.reject(new Error('Le moteur de rendu de la carte n’est pas disponible.'));
        }
        return waitForFonts().then(function () {
          return waitForImages(element);
        }).then(function () {
          return $window.html2canvas(element, {
            scale: scale,
            backgroundColor: null,
            useCORS: true,
            logging: false,
            width: element.offsetWidth,
            height: element.offsetHeight,
            windowWidth: $window.document.documentElement.clientWidth,
            windowHeight: $window.document.documentElement.clientHeight
          });
        });
      }

      function renderCard(root, scale) {
        var card = root && root.querySelector('.id-card--single');
        if (!card) {
          return $q.reject(new Error('La carte d’étudiant est introuvable.'));
        }
        return render(card, scale);
      }

      function renderBatch(root) {
        var cards = root ? root.querySelectorAll('.id-card--single') : [];
        if (!cards.length) {
          return $q.reject(new Error('Les cartes de la planche A4 sont introuvables.'));
        }

        var jobs = Array.prototype.map.call(cards, function (card) {
          return render(card, SHEET_SCALE);
        });
        return $q.all(jobs);
      }

      function createPdf(orientation, format) {
        var JsPDF = $window.jspdf && $window.jspdf.jsPDF;
        if (!JsPDF) {
          throw new Error('La bibliothèque PDF n’est pas disponible.');
        }
        return new JsPDF({
          orientation: orientation,
          unit: 'mm',
          format: format,
          compress: true,
          precision: 12
        });
      }

      function addCardImage(doc, canvas, x, y) {
        doc.addImage(canvas.toDataURL('image/png'), 'PNG', x, y, CARD.width, CARD.height, undefined, 'FAST');
      }

      function buildIndividualPdf(canvas) {
        if (!canvas) {
          throw new Error('Le rendu de la carte est introuvable.');
        }
        var doc = createPdf('landscape', [CARD.width, CARD.height]);
        addCardImage(doc, canvas, 0, 0);
        doc.setProperties({
          title: 'Carte d’étudiant — EduGest',
          subject: 'Carte étudiante au format ID-1 — une page, une face',
          author: 'EduGest',
          creator: 'EduGest'
        });
        return doc;
      }

      function chunk(items, size) {
        var pages = [];
        for (var index = 0; index < items.length; index += size) {
          pages.push(items.slice(index, index + size));
        }
        return pages;
      }

      function sheetPositions() {
        var blockWidth = A4.columns * CARD.width + (A4.columns - 1) * A4.gapX;
        var startX = (A4.width - blockWidth) / 2;
        var gapY = (A4.height - A4.margin * 2 - A4.rows * CARD.height) / (A4.rows - 1);
        var positions = [];

        for (var row = 0; row < A4.rows; row += 1) {
          for (var column = 0; column < A4.columns; column += 1) {
            positions.push({
              x: startX + column * (CARD.width + A4.gapX),
              y: A4.margin + row * (CARD.height + gapY)
            });
          }
        }

        return positions;
      }

      function drawCropMarks(doc, x, y) {
        var length = 2.2;
        doc.setDrawColor(148, 163, 184);
        doc.setLineWidth(0.08);
        doc.line(x, y - length, x, y);
        doc.line(x - length, y, x, y);
        doc.line(x + CARD.width, y - length, x + CARD.width, y);
        doc.line(x + CARD.width, y, x + CARD.width + length, y);
        doc.line(x, y + CARD.height, x, y + CARD.height + length);
        doc.line(x - length, y + CARD.height, x, y + CARD.height);
        doc.line(x + CARD.width, y + CARD.height, x + CARD.width, y + CARD.height + length);
        doc.line(x + CARD.width, y + CARD.height, x + CARD.width + length, y + CARD.height);
      }

      function drawSheet(doc, canvases, pageNumber, pageCount) {
        var positions = sheetPositions();
        canvases.forEach(function (canvas, index) {
          var position = positions[index];
          addCardImage(doc, canvas, position.x, position.y);
          drawCropMarks(doc, position.x, position.y);
        });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.3);
        doc.setTextColor(100, 116, 139);
        doc.text(
          'EduGest — Planche A4 — impression à 100 %, sans mise à l’échelle — page ' +
            pageNumber + '/' + pageCount,
          A4.width / 2,
          A4.height - 3.4,
          { align: 'center' }
        );
      }

      function buildA4Pdf(canvases) {
        var doc = createPdf('portrait', 'a4');
        var pages = chunk(canvases, A4.perPage);

        pages.forEach(function (group, index) {
          if (index > 0) {
            doc.addPage('a4', 'portrait');
          }
          drawSheet(doc, group, index + 1, pages.length);
        });

        doc.setProperties({
          title: 'Planche A4 de cartes étudiantes — EduGest',
          subject: 'Cartes étudiantes au format ID-1 pour impression et découpe',
          author: 'EduGest',
          creator: 'EduGest'
        });
        return doc;
      }

      function fileName(student) {
        var base = clean(student.matricule || student.id || 'etudiant')
          .toLowerCase()
          .replace(/[^a-z0-9._-]+/g, '-')
          .replace(/^-+|-+$/g, '');
        return 'carte-etudiant-' + (base || 'etudiant') + '.pdf';
      }

      function downloadBlob(blob, name) {
        var url = $window.URL.createObjectURL(blob);
        var link = $document[0].createElement('a');
        link.href = url;
        link.download = name;
        link.style.display = 'none';
        $document[0].body.appendChild(link);
        link.click();
        $document[0].body.removeChild(link);
        $window.setTimeout(function () {
          $window.URL.revokeObjectURL(url);
        }, 30000);
      }

      function download(doc, name) {
        downloadBlob(doc.output('blob'), name);
      }

      function print(doc) {
        var blob = doc.output('blob');
        var url = $window.URL.createObjectURL(blob);
        var printWindow = $window.open('', '_blank');

        if (!printWindow) {
          downloadBlob(blob, 'carte-etudiant.pdf');
          return false;
        }

        var html = '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Impression de la carte</title>' +
          '<style>html,body{margin:0;height:100%;background:#0f172a}iframe{display:block;width:100%;height:100%;border:0}</style>' +
          '</head><body><iframe id="edugest-print" src="' + url + '"></iframe>' +
          '<script>var frame=document.getElementById("edugest-print");' +
          'frame.addEventListener("load",function(){setTimeout(function(){try{frame.contentWindow.focus();frame.contentWindow.print();}catch(error){window.print();}},500);});' +
          '<\/script></body></html>';

        printWindow.document.open();
        printWindow.document.write(html);
        printWindow.document.close();
        $window.setTimeout(function () {
          $window.URL.revokeObjectURL(url);
        }, 60000);
        return true;
      }

      return {
        dimensions: CARD,
        a4: A4,
        validate: validate,
        prepare: prepare,
        prepareMany: prepareMany,
        verify: verify,
        renderCard: renderCard,
        renderBatch: renderBatch,
        buildIndividualPdf: buildIndividualPdf,
        buildA4Pdf: buildA4Pdf,
        download: download,
        print: print,
        fileName: fileName,
        verificationId: verificationId
      };
    }
  ]);
})();
