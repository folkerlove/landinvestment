/**
 * analysis-animation.js
 * Self-executing IIFE.
 * Reads parcels from sessionStorage, plays step animation,
 * then navigates to the report page.
 */
(function () {
  'use strict';

  var STEPS = [
    { id: 'site',        label: '\ub300\uc0c1\uc9c0 \ud655\uc778',        emoji: '\ud83d\udccd', duration: 1200 },
    { id: 'regulatory',  label: '\uaddc\uc81c \uc0ac\ud56d \uac80\ud1a0',      emoji: '\ud83d\udccb', duration: 2200 },
    { id: 'location',    label: '\uc785\uc9c0 \uc5ec\uac74 \ubd84\uc11d',      emoji: '\ud83d\uddfa\ufe0f', duration: 1800 },
    { id: 'economic',    label: '\uacbd\uc81c\uc131 \ubd84\uc11d',         emoji: '\ud83d\udcb0', duration: 2000 },
    { id: 'environment', label: '\ud658\uacbd\xb7\uc548\uc804\uc131 \ubd84\uc11d',    emoji: '\ud83c\udf3f', duration: 1500 },
    { id: 'report',      label: '\ub9ac\ud3ec\ud2b8 \uc0dd\uc131 \uc911',      emoji: '\ud83d\udcca', duration: 1800 }
  ];

  function init() {
    // Read from sessionStorage
    var parcelsJson = sessionStorage.getItem('selectedParcels');
    var typesJson = sessionStorage.getItem('businessTypes');

    if (!parcelsJson) {
      // No data — redirect to select page
      window.location.href = 'select.html';
      return;
    }

    var parcels = JSON.parse(parcelsJson);
    var types = typesJson ? JSON.parse(typesJson) : [];

    // Render site info
    renderSiteInfo(parcels, types);

    // Render steps (all inactive)
    renderSteps();

    // Start sequence
    runSequence(0, parcels, types);
  }

  function renderSiteInfo(parcels, types) {
    var el = document.getElementById('siteInfo');
    if (!el) return;

    var totalArea = 0;
    for (var i = 0; i < parcels.length; i++) {
      totalArea += (parcels[i].includedArea || parcels[i].area || 0);
    }
    var pyeong = Math.round(totalArea / 3.3058);

    var typeLabels = {
      logistics: '\ubb3c\ub958\uc13c\ud130',
      knowledge_industry: '\uc9c0\uc2dd\uc0b0\uc5c5\uc13c\ud130',
      housing: '\uc8fc\ud0dd\uac74\uc124',
      mixed_use: '\ubcf5\ud569\uc2dc\uc124',
      officetel: '\uc624\ud53c\uc2a4\ud154',
      redevelopment: '\uc7ac\uac1c\ubc1c/\uc7ac\uac74\ucd95',
      district_plan: '\uc9c0\uad6c\ub2e8\uc704\uacc4\ud68d'
    };
    var typeNames = types.map(function (t) {
      return typeLabels[t] || t;
    }).join(', ');

    var html = '';
    html += '<div class="analysis-page__site-row">';
    html += '<span>\uc120\ud0dd \ud544\uc9c0</span><strong>' + parcels.length + '\ud544\uc9c0</strong>';
    html += '</div>';
    html += '<div class="analysis-page__site-row">';
    html += '<span>\ucd1d \uba74\uc801</span><strong>' + Math.round(totalArea).toLocaleString() + '\u33a1 (\uc57d ' + pyeong.toLocaleString() + '\ud3c9)</strong>';
    html += '</div>';
    if (typeNames) {
      html += '<div class="analysis-page__site-row">';
      html += '<span>\ubd84\uc11d \uc720\ud615</span><strong>' + typeNames + '</strong>';
      html += '</div>';
    }
    el.innerHTML = html;
  }

  function renderSteps() {
    var el = document.getElementById('stepList');
    if (!el) return;

    var html = '';
    for (var i = 0; i < STEPS.length; i++) {
      var s = STEPS[i];
      html += '<div class="analysis-step" id="step-' + s.id + '">';
      html += '  <div class="analysis-step__icon" id="icon-' + s.id + '">' + s.emoji + '</div>';
      html += '  <span class="analysis-step__label">' + s.label + '</span>';
      html += '</div>';
    }
    el.innerHTML = html;
  }

  function runSequence(index, parcels, types) {
    if (index >= STEPS.length) {
      // All done
      var currentEl = document.getElementById('currentStep');
      if (currentEl) currentEl.textContent = '\ubd84\uc11d\uc774 \uc644\ub8cc\ub418\uc5c8\uc2b5\ub2c8\ub2e4!';

      setTimeout(function () {
        // Navigate to result page
        if (parcels.length > 3) {
          window.location.href = 'feasibility.html?source=analysis&demo=true';
        } else {
          window.location.href = 'report.html?source=analysis&demo=true';
        }
      }, 1000);
      return;
    }

    var step = STEPS[index];
    var stepEl = document.getElementById('step-' + step.id);
    var iconEl = document.getElementById('icon-' + step.id);
    var progressBar = document.getElementById('progressBar');
    var currentEl = document.getElementById('currentStep');

    // Activate step
    if (stepEl) stepEl.className = 'analysis-step analysis-step--active';
    if (iconEl) iconEl.innerHTML = '<div class="analysis-step__spinner"></div>';
    if (currentEl) currentEl.textContent = step.label + '...';
    if (progressBar) progressBar.style.width = ((index + 0.5) / STEPS.length * 100) + '%';

    // After duration, complete and move to next
    setTimeout(function () {
      if (stepEl) stepEl.className = 'analysis-step analysis-step--done';
      if (iconEl) iconEl.innerHTML = '<span class="analysis-step__check">\u2713</span>';
      if (progressBar) progressBar.style.width = ((index + 1) / STEPS.length * 100) + '%';

      // Small delay before next step
      setTimeout(function () {
        runSequence(index + 1, parcels, types);
      }, 300);
    }, step.duration);
  }

  // Init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
