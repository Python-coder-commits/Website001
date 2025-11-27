// Simple JS for EcoGuard demo
document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('reportForm');
  // Recorder helpers: store form submission logs in localStorage and allow export
  function getLogs() {
    try { return JSON.parse(localStorage.getItem('ecoguard_logs') || '[]'); } catch (e) { return []; }
  }
  function saveLogs(logs) {
    try { localStorage.setItem('ecoguard_logs', JSON.stringify(logs)); } catch (e) { console.error('Failed saving logs', e); }
    updateLogCount();
  }
  function updateLogCount() {
    var el = document.getElementById('logCount'); if (el) el.textContent = 'Logs: ' + getLogs().length;
  }
  function pushLog(entry) {
    var logs = getLogs(); logs.push(entry); saveLogs(logs);
  }

  // Export and clear buttons
  var exportBtn = document.getElementById('exportLogs');
  if (exportBtn) {
    exportBtn.addEventListener('click', function () {
      var data = JSON.stringify(getLogs(), null, 2);
      var blob = new Blob([data], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = 'ecoguard_logs.json'; document.body.appendChild(a);
      a.click(); a.remove(); URL.revokeObjectURL(url);
    });
  }
  var clearBtn = document.getElementById('clearLogs');
  if (clearBtn) {
    clearBtn.addEventListener('click', function () { localStorage.removeItem('ecoguard_logs'); updateLogCount(); alert('Logs cleared.'); });
  }
  updateLogCount();
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var loc = document.getElementById('location').value || 'Unknown location';
      // Build log entry, include photo data URL when provided
      var photoInput = document.getElementById('photo');
      var file = photoInput && photoInput.files && photoInput.files[0];
      var entryBase = { timestamp: (new Date()).toISOString(), location: loc };

      function finishAndShow() {
        // Fake processing delay to keep original UX
        setTimeout(function () {
          var msg = document.getElementById('message');
          if (msg) {
            msg.hidden = false;
            msg.textContent = '✅ Thank you! The cleaning team has been notified for: ' + loc;
          }
          alert('✅ Thank you! The cleaning team has been notified.');
          form.reset();
        }, 600);
      }

      if (file) {
        var reader = new FileReader();
        reader.onload = function (ev) {
          var dataUrl = ev.target.result;
          var entry = Object.assign({}, entryBase, { photoName: file.name, photoType: file.type, photoDataUrl: dataUrl });
          try { pushLog(entry); } catch (err) { console.error('pushLog failed', err); }
          finishAndShow();
        };
        // Read photo as data URL (may increase storage size)
        reader.readAsDataURL(file);
      } else {
        var entry = Object.assign({}, entryBase, { photoName: null, photoType: null });
        try { pushLog(entry); } catch (err) { console.error('pushLog failed', err); }
        finishAndShow();
      }
    });
  }
});
