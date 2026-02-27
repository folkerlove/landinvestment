/* ============================================================
   ReportRenderer — Korean Land Development Analysis Report
   Renders professional consulting report into #reportContent
   Dependencies: report-data.js, theme-manager.js
   ============================================================ */
(function () {
  'use strict';

  /* ----------------------------------------------------------
     Helper: Korean price formatting
     45억 원, 1,050만 원/㎡, 3,200만 원
     ---------------------------------------------------------- */
  function formatPrice(num) {
    if (num == null || isNaN(num)) return '-';
    var abs = Math.abs(num);
    var sign = num < 0 ? '-' : '';
    if (abs >= 100000000) {
      var eok = abs / 100000000;
      return sign + eok.toLocaleString('ko-KR', { maximumFractionDigits: 1 }) + '억 원';
    }
    if (abs >= 10000) {
      var man = abs / 10000;
      return sign + man.toLocaleString('ko-KR', { maximumFractionDigits: 0 }) + '만 원';
    }
    return sign + abs.toLocaleString('ko-KR') + '원';
  }

  function formatPricePerSqm(num) {
    if (num == null || isNaN(num)) return '-';
    var abs = Math.abs(num);
    var sign = num < 0 ? '-' : '';
    if (abs >= 10000) {
      var man = abs / 10000;
      return sign + man.toLocaleString('ko-KR', { maximumFractionDigits: 0 }) + '만 원/㎡';
    }
    return sign + abs.toLocaleString('ko-KR') + '원/㎡';
  }

  /* ----------------------------------------------------------
     Helper: Area formatting  682.5㎡ (약 206.4평)
     ---------------------------------------------------------- */
  function formatArea(sqm) {
    if (sqm == null || isNaN(sqm)) return '-';
    var pyeong = sqm / 3.3058;
    return sqm.toLocaleString('ko-KR', { maximumFractionDigits: 1 }) +
      '㎡ (약 ' + pyeong.toLocaleString('ko-KR', { maximumFractionDigits: 1 }) + '평)';
  }

  /* ----------------------------------------------------------
     Helper: Grade color  S=gold A=blue B=green C=orange D=red
     ---------------------------------------------------------- */
  function getGradeColor(grade) {
    var map = { S: '#D4A017', A: '#2B6CB0', B: '#2F855A', C: '#C05621', D: '#C53030' };
    return map[grade] || '#718096';
  }

  /* ----------------------------------------------------------
     Helper: Status label & CSS class
     ---------------------------------------------------------- */
  function getStatusLabel(status) {
    var labels = { ok: '적합', warn: '확인필요', fail: '부적합' };
    return labels[status] || status;
  }

  function getStatusClass(status) {
    var classes = { ok: 'report-status--ok', warn: 'report-status--warn', fail: 'report-status--fail' };
    return classes[status] || '';
  }

  function getStatusIcon(status) {
    if (status === 'ok') return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="8" fill="#2F855A"/><path d="M5 8l2 2 4-4" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (status === 'warn') return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="8" fill="#C05621"/><path d="M8 5v3M8 10.5v.5" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>';
    return '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="8" fill="#C53030"/><path d="M6 6l4 4M10 6l-4 4" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>';
  }

  /* ----------------------------------------------------------
     Helper: Priority badge
     ---------------------------------------------------------- */
  function getPriorityLabel(priority) {
    var labels = { high: '긴급', medium: '보통', low: '참고' };
    return labels[priority] || priority;
  }

  function getPriorityClass(priority) {
    var classes = { high: 'report-priority--high', medium: 'report-priority--medium', low: 'report-priority--low' };
    return classes[priority] || '';
  }

  /* ----------------------------------------------------------
     Helper: Risk level color
     ---------------------------------------------------------- */
  function getRiskColor(level) {
    var map = { low: '#2F855A', medium: '#C05621', high: '#C53030' };
    return map[level] || '#718096';
  }

  function getRiskLabel(level) {
    var map = { low: '낮음', medium: '보통', high: '높음' };
    return map[level] || level;
  }

  /* ----------------------------------------------------------
     Helper: Facility category color
     ---------------------------------------------------------- */
  function getFacilityCategoryColor(category) {
    var map = {
      transport: '#2B6CB0',
      education: '#2F855A',
      medical: '#C53030',
      shopping: '#C05621',
      government: '#6B46C1',
      culture: '#D69E2E',
      park: '#38A169'
    };
    return map[category] || '#718096';
  }

  /* ----------------------------------------------------------
     Helper: Escape HTML
     ---------------------------------------------------------- */
  function esc(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ----------------------------------------------------------
     Helper: Number formatting with commas
     ---------------------------------------------------------- */
  function formatNumber(num) {
    if (num == null || isNaN(num)) return '-';
    return Number(num).toLocaleString('ko-KR');
  }

  /* ----------------------------------------------------------
     Helper: Score to descriptive text
     ---------------------------------------------------------- */
  function getScoreDescription(score) {
    if (score >= 90) return '매우 우수';
    if (score >= 80) return '우수';
    if (score >= 70) return '양호';
    if (score >= 60) return '보통';
    if (score >= 50) return '미흡';
    return '주의';
  }

  /* ----------------------------------------------------------
     Helper: Read CSS custom property for theme color
     ---------------------------------------------------------- */
  function getThemeColor(prop) {
    return getComputedStyle(document.documentElement).getPropertyValue(prop).trim() || '#4A90D9';
  }

  /* ==========================================================
     SVG Chart: Radar (5-axis Pentagon)
     280x280 viewBox, axes: regulatory, location, economic,
     environmental, currentIssues
     ========================================================== */
  function createSVGRadarChart(scores) {
    var cx = 140, cy = 140, maxR = 110;
    var axes = [
      { key: 'regulatory', label: '규제' },
      { key: 'location', label: '입지' },
      { key: 'economic', label: '경제성' },
      { key: 'environmental', label: '환경' },
      { key: 'currentIssues', label: '현안' }
    ];
    var n = axes.length;
    var angleOffset = -Math.PI / 2; // start from top

    function polarToCart(angleFrac, radius) {
      var angle = angleOffset + (2 * Math.PI * angleFrac / n);
      return {
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle)
      };
    }

    function polygonPoints(radius) {
      var pts = [];
      for (var i = 0; i < n; i++) {
        var p = polarToCart(i, radius);
        pts.push(p.x.toFixed(1) + ',' + p.y.toFixed(1));
      }
      return pts.join(' ');
    }

    var primary = getThemeColor('--color-primary');
    var textColor = getThemeColor('--color-text');

    var svg = '<svg viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg" class="report-chart-radar">';

    // Background grid polygons
    var gridLevels = [20, 40, 60, 80, 100];
    for (var g = 0; g < gridLevels.length; g++) {
      var r = maxR * gridLevels[g] / 100;
      svg += '<polygon points="' + polygonPoints(r) + '" fill="none" stroke="' + textColor + '" stroke-opacity="0.1" stroke-width="0.5"/>';
    }

    // Axis lines
    for (var i = 0; i < n; i++) {
      var end = polarToCart(i, maxR);
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + end.x.toFixed(1) + '" y2="' + end.y.toFixed(1) + '" stroke="' + textColor + '" stroke-opacity="0.15" stroke-width="0.5"/>';
    }

    // Grid level labels (only on the first axis, i.e., top)
    for (var g2 = 0; g2 < gridLevels.length; g2++) {
      var r2 = maxR * gridLevels[g2] / 100;
      var lp = polarToCart(0, r2);
      svg += '<text x="' + (lp.x + 4).toFixed(1) + '" y="' + (lp.y - 2).toFixed(1) + '" font-size="8" fill="' + textColor + '" fill-opacity="0.35">' + gridLevels[g2] + '</text>';
    }

    // Data polygon
    var dataPts = [];
    for (var d = 0; d < n; d++) {
      var val = scores[axes[d].key] || 0;
      var dr = maxR * Math.min(val, 100) / 100;
      var dp = polarToCart(d, dr);
      dataPts.push(dp.x.toFixed(1) + ',' + dp.y.toFixed(1));
    }
    svg += '<polygon points="' + dataPts.join(' ') + '" fill="' + primary + '" fill-opacity="0.25" stroke="' + primary + '" stroke-width="2"/>';

    // Data points (dots)
    for (var d2 = 0; d2 < n; d2++) {
      var val2 = scores[axes[d2].key] || 0;
      var dr2 = maxR * Math.min(val2, 100) / 100;
      var dp2 = polarToCart(d2, dr2);
      svg += '<circle cx="' + dp2.x.toFixed(1) + '" cy="' + dp2.y.toFixed(1) + '" r="3.5" fill="' + primary + '" stroke="#fff" stroke-width="1.5"/>';
    }

    // Axis labels
    var labelOffset = 20;
    for (var a = 0; a < n; a++) {
      var lPt = polarToCart(a, maxR + labelOffset);
      var anchor = 'middle';
      if (lPt.x < cx - 10) anchor = 'end';
      else if (lPt.x > cx + 10) anchor = 'start';
      var valStr = (scores[axes[a].key] || 0) + '점';
      svg += '<text x="' + lPt.x.toFixed(1) + '" y="' + lPt.y.toFixed(1) + '" font-size="11" font-weight="600" fill="' + textColor + '" text-anchor="' + anchor + '" dominant-baseline="middle">' + esc(axes[a].label) + '</text>';
      svg += '<text x="' + lPt.x.toFixed(1) + '" y="' + (lPt.y + 13).toFixed(1) + '" font-size="9" fill="' + primary + '" font-weight="700" text-anchor="' + anchor + '" dominant-baseline="middle">' + valStr + '</text>';
    }

    svg += '</svg>';
    return svg;
  }

  /* ==========================================================
     SVG Chart: Bar Chart (공시지가 추이)
     500x250 viewBox, vertical bars for each year
     ========================================================== */
  function createSVGBarChart(prices) {
    if (!prices || !prices.length) return '<p class="report-chart-empty">공시지가 데이터 없음</p>';

    var w = 500, h = 250;
    var padLeft = 70, padRight = 20, padTop = 20, padBottom = 40;
    var chartW = w - padLeft - padRight;
    var chartH = h - padTop - padBottom;

    var maxVal = 0;
    for (var i = 0; i < prices.length; i++) {
      if (prices[i].pricePerSqm > maxVal) maxVal = prices[i].pricePerSqm;
    }
    // Round up to nice number for Y axis
    var yMax = Math.ceil(maxVal / 10000) * 10000;
    if (yMax === 0) yMax = 10000;

    var barCount = prices.length;
    var barGap = chartW * 0.15 / barCount;
    var barWidth = (chartW - barGap * (barCount + 1)) / barCount;
    if (barWidth > 60) barWidth = 60;

    var primary = getThemeColor('--color-primary');
    var textColor = getThemeColor('--color-text');

    var svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" class="report-chart-bar">';

    // Y axis gridlines & labels
    var yTicks = 5;
    for (var t = 0; t <= yTicks; t++) {
      var yVal = yMax * t / yTicks;
      var yPos = padTop + chartH - (chartH * t / yTicks);
      svg += '<line x1="' + padLeft + '" y1="' + yPos.toFixed(1) + '" x2="' + (w - padRight) + '" y2="' + yPos.toFixed(1) + '" stroke="' + textColor + '" stroke-opacity="0.08" stroke-width="0.5"/>';
      var label = (yVal / 10000).toFixed(0);
      svg += '<text x="' + (padLeft - 8) + '" y="' + (yPos + 3).toFixed(1) + '" font-size="10" fill="' + textColor + '" fill-opacity="0.5" text-anchor="end">' + formatNumber(parseInt(label)) + '</text>';
    }
    // Y axis title
    svg += '<text x="12" y="' + (padTop + chartH / 2) + '" font-size="10" fill="' + textColor + '" fill-opacity="0.5" text-anchor="middle" transform="rotate(-90, 12, ' + (padTop + chartH / 2) + ')">만원/㎡</text>';

    // Bars
    var totalBarsWidth = barCount * barWidth + (barCount - 1) * barGap;
    var startX = padLeft + (chartW - totalBarsWidth) / 2;

    for (var b = 0; b < barCount; b++) {
      var barH = chartH * prices[b].pricePerSqm / yMax;
      var bx = startX + b * (barWidth + barGap);
      var by = padTop + chartH - barH;

      // Bar with rounded top
      var rr = Math.min(4, barWidth / 4);
      svg += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barWidth.toFixed(1) + '" height="' + barH.toFixed(1) + '" rx="' + rr + '" fill="' + primary + '" fill-opacity="0.8"/>';

      // Value on top of bar
      var valLabel = (prices[b].pricePerSqm / 10000).toFixed(0);
      svg += '<text x="' + (bx + barWidth / 2).toFixed(1) + '" y="' + (by - 6).toFixed(1) + '" font-size="10" font-weight="600" fill="' + primary + '" text-anchor="middle">' + formatNumber(parseInt(valLabel)) + '</text>';

      // Year label
      svg += '<text x="' + (bx + barWidth / 2).toFixed(1) + '" y="' + (padTop + chartH + 18).toFixed(1) + '" font-size="10" fill="' + textColor + '" fill-opacity="0.6" text-anchor="middle">' + esc(prices[b].year) + '</text>';
    }

    // Axes lines
    svg += '<line x1="' + padLeft + '" y1="' + padTop + '" x2="' + padLeft + '" y2="' + (padTop + chartH) + '" stroke="' + textColor + '" stroke-opacity="0.15" stroke-width="1"/>';
    svg += '<line x1="' + padLeft + '" y1="' + (padTop + chartH) + '" x2="' + (w - padRight) + '" y2="' + (padTop + chartH) + '" stroke="' + textColor + '" stroke-opacity="0.15" stroke-width="1"/>';

    svg += '</svg>';
    return svg;
  }

  /* ==========================================================
     SVG Chart: Horizontal Bar Chart (주변시설 거리)
     500xDynamic viewBox
     ========================================================== */
  function createSVGFacilityChart(facilities) {
    if (!facilities || !facilities.length) return '<p class="report-chart-empty">시설 데이터 없음</p>';

    // Take top 8 by distance (closest first already or we sort ascending)
    var items = facilities.slice(0, 8);
    var maxDist = 0;
    for (var i = 0; i < items.length; i++) {
      if (items[i].distance > maxDist) maxDist = items[i].distance;
    }
    if (maxDist === 0) maxDist = 1000;
    // Round up
    var xMax = Math.ceil(maxDist / 500) * 500;
    if (xMax < 500) xMax = 500;

    var w = 500;
    var barH = 28;
    var barGap = 8;
    var padLeft = 140, padRight = 60, padTop = 10, padBottom = 30;
    var chartH = items.length * (barH + barGap);
    var h = chartH + padTop + padBottom;
    var chartW = w - padLeft - padRight;

    var textColor = getThemeColor('--color-text');

    var svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" class="report-chart-facility">';

    // X-axis gridlines
    var xTicks = 4;
    for (var t = 0; t <= xTicks; t++) {
      var xVal = xMax * t / xTicks;
      var xPos = padLeft + chartW * t / xTicks;
      svg += '<line x1="' + xPos.toFixed(1) + '" y1="' + padTop + '" x2="' + xPos.toFixed(1) + '" y2="' + (padTop + chartH) + '" stroke="' + textColor + '" stroke-opacity="0.06" stroke-width="0.5"/>';
      svg += '<text x="' + xPos.toFixed(1) + '" y="' + (padTop + chartH + 16) + '" font-size="9" fill="' + textColor + '" fill-opacity="0.4" text-anchor="middle">' + formatNumber(xVal) + 'm</text>';
    }

    // Bars
    for (var b = 0; b < items.length; b++) {
      var item = items[b];
      var by = padTop + b * (barH + barGap);
      var bw = chartW * Math.min(item.distance, xMax) / xMax;
      var color = getFacilityCategoryColor(item.category);

      // Label
      svg += '<text x="' + (padLeft - 8) + '" y="' + (by + barH / 2 + 1) + '" font-size="11" fill="' + textColor + '" fill-opacity="0.7" text-anchor="end" dominant-baseline="middle">' + esc(item.name) + '</text>';

      // Bar
      svg += '<rect x="' + padLeft + '" y="' + (by + 2) + '" width="' + bw.toFixed(1) + '" height="' + (barH - 4) + '" rx="3" fill="' + color + '" fill-opacity="0.7"/>';

      // Distance text
      svg += '<text x="' + (padLeft + bw + 6).toFixed(1) + '" y="' + (by + barH / 2 + 1) + '" font-size="10" fill="' + textColor + '" fill-opacity="0.6" dominant-baseline="middle">' + formatNumber(item.distance) + 'm</text>';
    }

    svg += '</svg>';
    return svg;
  }

  /* ==========================================================
     Section Renderers
     ========================================================== */

  /* --- Header: 리포트 제목 / 기본정보 --- */
  function renderHeader(data) {
    var b = data.basic || {};
    var s = data.scores || {};
    var gradeColor = getGradeColor(s.overall);

    var html = '';
    html += '<div class="report-header">';
    html += '  <div class="report-header__top">';
    html += '    <div class="report-header__title-group">';
    html += '      <h1 class="report-header__title">토지 개발 가능성 분석 리포트</h1>';
    html += '      <p class="report-header__subtitle">Land Development Feasibility Analysis Report</p>';
    html += '    </div>';
    html += '    <div class="report-header__grade" style="border-color:' + gradeColor + '; color:' + gradeColor + ';">';
    html += '      <span class="report-header__grade-label">종합등급</span>';
    html += '      <span class="report-header__grade-value">' + esc(s.overall) + '</span>';
    html += '    </div>';
    html += '  </div>';
    html += '  <div class="report-header__meta">';
    html += '    <div class="report-header__meta-item"><span class="report-header__meta-label">대상지 주소</span><span class="report-header__meta-value">' + esc(b.address) + '</span></div>';
    html += '    <div class="report-header__meta-item"><span class="report-header__meta-label">지번 (PNU)</span><span class="report-header__meta-value">' + esc(b.pnu) + '</span></div>';
    html += '    <div class="report-header__meta-item"><span class="report-header__meta-label">면적</span><span class="report-header__meta-value">' + formatArea(b.area) + '</span></div>';
    html += '    <div class="report-header__meta-item"><span class="report-header__meta-label">용도지역</span><span class="report-header__meta-value">' + esc(b.zoning) + '</span></div>';
    html += '    <div class="report-header__meta-item"><span class="report-header__meta-label">용도지구</span><span class="report-header__meta-value">' + esc(b.zoningDistrict || '-') + '</span></div>';
    html += '    <div class="report-header__meta-item"><span class="report-header__meta-label">지목</span><span class="report-header__meta-value">' + esc(b.landCategory) + '</span></div>';
    html += '    <div class="report-header__meta-item"><span class="report-header__meta-label">소유구분</span><span class="report-header__meta-value">' + esc(b.ownerType) + '</span></div>';
    html += '    <div class="report-header__meta-item"><span class="report-header__meta-label">분석목적</span><span class="report-header__meta-value">' + esc(b.purpose) + '</span></div>';
    html += '  </div>';
    html += '  <div class="report-header__dates">';
    html += '    <span>리포트 생성일: ' + esc(b.generatedAt) + '</span>';
    html += '    <span>데이터 기준일: ' + esc(b.snapshotDate) + '</span>';
    html += '  </div>';
    html += '</div>';
    return html;
  }

  /* --- Summary: 종합 점수 + 레이더 차트 --- */
  function renderSummary(data) {
    var s = data.scores || {};
    var gradeColor = getGradeColor(s.overall);

    var categories = [
      { key: 'regulatory', label: '규제 적합성', icon: '&#9878;' },
      { key: 'location', label: '입지 경쟁력', icon: '&#9873;' },
      { key: 'economic', label: '경제성', icon: '&#9830;' },
      { key: 'environmental', label: '환경 안전성', icon: '&#9752;' },
      { key: 'currentIssues', label: '현안/정책', icon: '&#9881;' }
    ];

    var html = '';
    html += '<div class="report-section report-summary">';
    html += '  <h2 class="report-section__title">종합 분석 요약</h2>';
    html += '  <div class="report-summary__body">';
    html += '    <div class="report-summary__chart">';
    html += createSVGRadarChart(s);
    html += '    </div>';
    html += '    <div class="report-summary__scores">';
    html += '      <div class="report-summary__overall" style="background:' + gradeColor + '20; border-left: 4px solid ' + gradeColor + ';">';
    html += '        <span class="report-summary__overall-grade" style="color:' + gradeColor + ';">종합등급 ' + esc(s.overall) + '</span>';
    html += '        <span class="report-summary__overall-desc">5개 영역을 종합적으로 평가한 결과입니다.</span>';
    html += '      </div>';

    for (var i = 0; i < categories.length; i++) {
      var cat = categories[i];
      var score = s[cat.key] || 0;
      var desc = getScoreDescription(score);
      var barColor = score >= 80 ? '#2F855A' : (score >= 60 ? '#C05621' : '#C53030');
      html += '      <div class="report-summary__score-row">';
      html += '        <div class="report-summary__score-info">';
      html += '          <span class="report-summary__score-label">' + cat.icon + ' ' + esc(cat.label) + '</span>';
      html += '          <span class="report-summary__score-value" style="color:' + barColor + ';">' + score + '점 <small>(' + desc + ')</small></span>';
      html += '        </div>';
      html += '        <div class="report-summary__score-bar">';
      html += '          <div class="report-summary__score-bar-fill" style="width:' + score + '%; background:' + barColor + ';"></div>';
      html += '        </div>';
      html += '      </div>';
    }

    html += '    </div>';
    html += '  </div>';
    html += '</div>';
    return html;
  }

  /* --- Regulatory: 규제 적합성 체크리스트 --- */
  function renderRegulatory(data) {
    var reg = data.regulatory || {};
    var items = reg.items || [];

    var html = '';
    html += '<div class="report-section report-regulatory">';
    html += '  <h2 class="report-section__title">규제 적합성 분석</h2>';
    html += '  <p class="report-section__desc">관련 법률 및 도시계획 규제에 대한 적합 여부를 검토한 결과입니다.</p>';
    html += '  <div class="report-regulatory__list">';

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      html += '    <div class="report-regulatory__item ' + getStatusClass(item.status) + '">';
      html += '      <div class="report-regulatory__item-header">';
      html += '        <span class="report-regulatory__item-icon">' + getStatusIcon(item.status) + '</span>';
      html += '        <span class="report-regulatory__item-name">' + esc(item.name) + '</span>';
      html += '        <span class="report-regulatory__item-badge ' + getStatusClass(item.status) + '">' + getStatusLabel(item.status) + '</span>';
      html += '      </div>';
      html += '      <div class="report-regulatory__item-body">';
      html += '        <p class="report-regulatory__item-detail">' + esc(item.detail) + '</p>';
      html += '        <div class="report-regulatory__item-meta">';
      if (item.source) {
        html += '          <span class="report-regulatory__item-source">근거: ' + esc(item.source) + '</span>';
      }
      if (item.authority) {
        html += '          <span class="report-regulatory__item-authority">관할: ' + esc(item.authority) + '</span>';
      }
      html += '        </div>';
      html += '      </div>';
      html += '    </div>';
    }

    html += '  </div>';
    html += '</div>';
    return html;
  }

  /* --- Location: 입지 분석 --- */
  function renderLocation(data) {
    var loc = data.location || {};
    var transport = loc.transport || [];
    var facilities = loc.facilities || [];
    var road = loc.roadFrontage || {};
    var trends = loc.developmentTrends || [];

    var html = '';
    html += '<div class="report-section report-location">';
    html += '  <h2 class="report-section__title">입지 분석</h2>';
    html += '  <p class="report-section__desc">교통, 편의시설, 접도조건 등 대상지의 입지 여건을 분석한 결과입니다.</p>';

    // Transport
    html += '  <div class="report-location__subsection">';
    html += '    <h3 class="report-subsection__title">교통 접근성</h3>';
    html += '    <div class="report-location__table-wrap">';
    html += '      <table class="report-table-full">';
    html += '        <thead><tr><th>구분</th><th>명칭</th><th>노선</th><th>거리</th></tr></thead>';
    html += '        <tbody>';
    for (var t = 0; t < transport.length; t++) {
      var tr = transport[t];
      html += '        <tr>';
      html += '          <td>' + esc(tr.type) + '</td>';
      html += '          <td>' + esc(tr.name) + '</td>';
      html += '          <td>' + esc(tr.line || '-') + '</td>';
      html += '          <td>' + formatNumber(tr.distance) + 'm</td>';
      html += '        </tr>';
    }
    html += '        </tbody>';
    html += '      </table>';
    html += '    </div>';
    html += '  </div>';

    // Facilities chart
    html += '  <div class="report-location__subsection">';
    html += '    <h3 class="report-subsection__title">주변시설 거리</h3>';
    html += '    <div class="report-chart-wrap">';
    html += createSVGFacilityChart(facilities);
    html += '    </div>';
    html += '  </div>';

    // Road frontage
    html += '  <div class="report-location__subsection">';
    html += '    <h3 class="report-subsection__title">접도 조건</h3>';
    html += '    <div class="report-location__road">';
    html += '      <div class="report-kv"><span class="report-kv__key">도로 폭</span><span class="report-kv__val">' + (road.width ? road.width + 'm' : '-') + '</span></div>';
    html += '      <div class="report-kv"><span class="report-kv__key">도로 종류</span><span class="report-kv__val">' + esc(road.type || '-') + '</span></div>';
    html += '      <div class="report-kv"><span class="report-kv__key">포장 상태</span><span class="report-kv__val">' + esc(road.condition || '-') + '</span></div>';
    html += '    </div>';
    html += '  </div>';

    // Development trends
    if (trends.length > 0) {
      html += '  <div class="report-location__subsection">';
      html += '    <h3 class="report-subsection__title">주변 개발 동향</h3>';
      html += '    <ul class="report-bullet-list">';
      for (var dt = 0; dt < trends.length; dt++) {
        html += '      <li>' + esc(trends[dt]) + '</li>';
      }
      html += '    </ul>';
      html += '  </div>';
    }

    html += '</div>';
    return html;
  }

  /* --- Economic: 경제성 분석 --- */
  function renderEconomic(data) {
    var eco = data.economic || {};
    var prices = eco.officialPrices || [];
    var transactions = eco.transactions || [];
    var bldg = eco.building || {};
    var roi = eco.estimatedROI || {};

    var html = '';
    html += '<div class="report-section report-economic">';
    html += '  <h2 class="report-section__title">경제성 분석</h2>';
    html += '  <p class="report-section__desc">공시지가, 실거래가, 건축물 현황, 개발 투자수익률을 분석한 결과입니다.</p>';

    // Official price chart
    html += '  <div class="report-economic__subsection">';
    html += '    <h3 class="report-subsection__title">공시지가 추이 (최근 5년)</h3>';
    html += '    <div class="report-chart-wrap">';
    html += createSVGBarChart(prices);
    html += '    </div>';
    html += '  </div>';

    // Recent transactions
    if (transactions.length > 0) {
      html += '  <div class="report-economic__subsection">';
      html += '    <h3 class="report-subsection__title">실거래 내역</h3>';
      html += '    <div class="report-location__table-wrap">';
      html += '      <table class="report-table-full">';
      html += '        <thead><tr><th>거래일</th><th>거래유형</th><th>면적</th><th>거래가</th><th>단가 (㎡)</th></tr></thead>';
      html += '        <tbody>';
      for (var tx = 0; tx < transactions.length; tx++) {
        var t = transactions[tx];
        html += '        <tr>';
        html += '          <td>' + esc(t.date) + '</td>';
        html += '          <td>' + esc(t.type) + '</td>';
        html += '          <td>' + (t.area ? formatArea(t.area) : '-') + '</td>';
        html += '          <td>' + formatPrice(t.price) + '</td>';
        html += '          <td>' + formatPricePerSqm(t.pricePerSqm) + '</td>';
        html += '        </tr>';
      }
      html += '        </tbody>';
      html += '      </table>';
      html += '    </div>';
      html += '  </div>';
    }

    // Building info
    html += '  <div class="report-economic__subsection">';
    html += '    <h3 class="report-subsection__title">건축물 현황</h3>';
    if (bldg.exists) {
      html += '    <div class="report-economic__building">';
      html += '      <div class="report-kv"><span class="report-kv__key">건물명</span><span class="report-kv__val">' + esc(bldg.name || '-') + '</span></div>';
      html += '      <div class="report-kv"><span class="report-kv__key">층수</span><span class="report-kv__val">지상 ' + (bldg.floors || '-') + '층 / 지하 ' + (bldg.basementFloors || 0) + '층</span></div>';
      html += '      <div class="report-kv"><span class="report-kv__key">건축연도</span><span class="report-kv__val">' + (bldg.builtYear || '-') + '년</span></div>';
      html += '      <div class="report-kv"><span class="report-kv__key">구조</span><span class="report-kv__val">' + esc(bldg.structure || '-') + '</span></div>';
      html += '      <div class="report-kv"><span class="report-kv__key">연면적</span><span class="report-kv__val">' + (bldg.totalArea ? formatArea(bldg.totalArea) : '-') + '</span></div>';
      html += '      <div class="report-kv"><span class="report-kv__key">주용도</span><span class="report-kv__val">' + esc(bldg.mainUse || '-') + '</span></div>';
      html += '    </div>';
    } else {
      html += '    <div class="report-economic__no-building">';
      html += '      <p>대상지에 등록된 건축물이 없습니다 (나대지).</p>';
      html += '    </div>';
    }
    html += '  </div>';

    // Estimated ROI
    html += '  <div class="report-economic__subsection">';
    html += '    <h3 class="report-subsection__title">예상 투자수익률 (참고용)</h3>';
    html += '    <div class="report-economic__roi">';
    html += '      <div class="report-economic__roi-grid">';
    html += '        <div class="report-economic__roi-card">';
    html += '          <span class="report-economic__roi-label">현재 가치</span>';
    html += '          <span class="report-economic__roi-value">' + formatPrice(roi.currentValue) + '</span>';
    html += '        </div>';
    html += '        <div class="report-economic__roi-card">';
    html += '          <span class="report-economic__roi-label">예상 개발비</span>';
    html += '          <span class="report-economic__roi-value">' + formatPrice(roi.developmentCost) + '</span>';
    html += '        </div>';
    html += '        <div class="report-economic__roi-card">';
    html += '          <span class="report-economic__roi-label">개발 후 예상가치</span>';
    html += '          <span class="report-economic__roi-value">' + formatPrice(roi.expectedValue) + '</span>';
    html += '        </div>';
    html += '        <div class="report-economic__roi-card report-economic__roi-card--highlight">';
    html += '          <span class="report-economic__roi-label">예상 ROI</span>';
    html += '          <span class="report-economic__roi-value">' + (roi.roi != null ? roi.roi + '%' : '-') + '</span>';
    html += '        </div>';
    html += '      </div>';
    if (roi.paybackYears) {
      html += '      <p class="report-economic__roi-note">예상 투자 회수기간: 약 ' + roi.paybackYears + '년</p>';
    }
    html += '      <p class="report-economic__roi-disclaimer">※ 상기 수익률은 공공데이터 기반 추정치이며, 실제 투자 판단 시 전문가 상담이 필요합니다.</p>';
    html += '    </div>';
    html += '  </div>';

    html += '</div>';
    return html;
  }

  /* --- Environmental: 환경 분석 --- */
  function renderEnvironmental(data) {
    var env = data.environmental || {};

    var riskItems = [
      { key: 'floodRisk', label: '침수 위험', icon: '&#128167;' },
      { key: 'landslideRisk', label: '산사태 위험', icon: '&#9968;' },
      { key: 'noiseLevel', label: '소음 수준', icon: '&#128266;' },
      { key: 'pollutionIndex', label: '오염 지수', icon: '&#9888;' }
    ];

    var html = '';
    html += '<div class="report-section report-environmental">';
    html += '  <h2 class="report-section__title">환경 안전성 분석</h2>';
    html += '  <p class="report-section__desc">자연재해 리스크, 소음, 오염 등 환경 요소를 분석한 결과입니다.</p>';

    html += '  <div class="report-environmental__grid">';
    for (var i = 0; i < riskItems.length; i++) {
      var ri = riskItems[i];
      var riskData = env[ri.key] || {};
      var color = getRiskColor(riskData.level);
      html += '    <div class="report-environmental__card">';
      html += '      <div class="report-environmental__card-header">';
      html += '        <span class="report-environmental__card-icon">' + ri.icon + '</span>';
      html += '        <span class="report-environmental__card-title">' + esc(ri.label) + '</span>';
      html += '      </div>';
      html += '      <div class="report-environmental__card-body">';
      html += '        <div class="report-environmental__level" style="color:' + color + ';">';
      html += '          <span class="report-environmental__level-badge" style="background:' + color + '20; color:' + color + '; border:1px solid ' + color + '40;">' + getRiskLabel(riskData.level) + '</span>';
      if (riskData.grade) {
        html += '          <span class="report-environmental__grade">' + esc(riskData.grade) + '등급</span>';
      }
      html += '        </div>';
      if (riskData.detail) {
        html += '        <p class="report-environmental__detail">' + esc(riskData.detail) + '</p>';
      }
      html += '      </div>';
      html += '    </div>';
    }
    html += '  </div>';

    // EIA section
    html += '  <div class="report-environmental__eia">';
    html += '    <h3 class="report-subsection__title">환경영향평가</h3>';
    if (env.eiaRequired) {
      html += '    <div class="report-environmental__eia-required">';
      html += '      <span class="report-environmental__eia-badge report-environmental__eia-badge--required">평가 필요</span>';
      html += '      <p>' + esc(env.eiaDetail || '환경영향평가 대상 사업에 해당합니다.') + '</p>';
      html += '    </div>';
    } else {
      html += '    <div class="report-environmental__eia-not-required">';
      html += '      <span class="report-environmental__eia-badge report-environmental__eia-badge--not-required">해당 없음</span>';
      html += '      <p>' + esc(env.eiaDetail || '현재 규모에서는 환경영향평가 대상이 아닙니다.') + '</p>';
      html += '    </div>';
    }
    html += '  </div>';

    html += '</div>';
    return html;
  }

  /* --- Current Issues: 현안/정책 --- */
  function renderCurrentIssues(data) {
    var issues = data.currentIssues || {};
    var policies = issues.policyChanges || [];
    var trends = issues.developmentTrends || [];

    var html = '';
    html += '<div class="report-section report-issues">';
    html += '  <h2 class="report-section__title">현안 및 정책 동향</h2>';
    html += '  <p class="report-section__desc">도시기본계획, 관련 정책 변경, 주변 개발 동향을 분석한 결과입니다.</p>';

    // Master plan alignment
    if (issues.masterPlanAlignment) {
      html += '  <div class="report-issues__master-plan">';
      html += '    <h3 class="report-subsection__title">도시기본계획 부합 여부</h3>';
      html += '    <div class="report-issues__master-plan-content">';
      html += '      <p>' + esc(issues.masterPlanAlignment) + '</p>';
      html += '    </div>';
      html += '  </div>';
    }

    // Policy changes
    if (policies.length > 0) {
      html += '  <div class="report-issues__policies">';
      html += '    <h3 class="report-subsection__title">관련 정책 변경사항</h3>';
      for (var p = 0; p < policies.length; p++) {
        var pol = policies[p];
        var impactColor = pol.impact === 'positive' ? '#2F855A' : (pol.impact === 'negative' ? '#C53030' : '#C05621');
        var impactLabel = pol.impact === 'positive' ? '긍정적' : (pol.impact === 'negative' ? '부정적' : '중립');
        html += '    <div class="report-issues__policy-item">';
        html += '      <div class="report-issues__policy-header">';
        html += '        <span class="report-issues__policy-title">' + esc(pol.title) + '</span>';
        html += '        <span class="report-issues__policy-impact" style="color:' + impactColor + '; background:' + impactColor + '15; border:1px solid ' + impactColor + '30;">' + impactLabel + '</span>';
        html += '      </div>';
        html += '      <div class="report-issues__policy-body">';
        if (pol.date) {
          html += '        <span class="report-issues__policy-date">' + esc(pol.date) + '</span>';
        }
        html += '        <p>' + esc(pol.detail) + '</p>';
        html += '      </div>';
        html += '    </div>';
      }
      html += '  </div>';
    }

    // Development trends
    if (trends.length > 0) {
      html += '  <div class="report-issues__trends">';
      html += '    <h3 class="report-subsection__title">개발 동향</h3>';
      html += '    <ul class="report-bullet-list">';
      for (var t = 0; t < trends.length; t++) {
        html += '      <li>' + esc(trends[t]) + '</li>';
      }
      html += '    </ul>';
      html += '  </div>';
    }

    html += '</div>';
    return html;
  }

  /* --- Actions: 조치사항 --- */
  function renderActions(data) {
    var actions = data.actions || [];
    if (!actions.length) return '';

    // Sort by priority: high first, then medium, then low
    var priorityOrder = { high: 0, medium: 1, low: 2 };
    var sorted = actions.slice().sort(function (a, b) {
      return (priorityOrder[a.priority] || 2) - (priorityOrder[b.priority] || 2);
    });

    var html = '';
    html += '<div class="report-section report-actions">';
    html += '  <h2 class="report-section__title">권장 조치사항</h2>';
    html += '  <p class="report-section__desc">분석 결과를 바탕으로 권장되는 후속 조치사항입니다.</p>';

    html += '  <div class="report-actions__list">';
    for (var i = 0; i < sorted.length; i++) {
      var action = sorted[i];
      var prioColor = action.priority === 'high' ? '#C53030' : (action.priority === 'medium' ? '#C05621' : '#718096');
      html += '    <div class="report-actions__item ' + getPriorityClass(action.priority) + '">';
      html += '      <div class="report-actions__item-header">';
      html += '        <span class="report-actions__item-number" style="background:' + prioColor + ';">' + (i + 1) + '</span>';
      html += '        <div class="report-actions__item-title-group">';
      html += '          <span class="report-actions__item-title">' + esc(action.title) + '</span>';
      html += '          <span class="report-actions__item-priority" style="color:' + prioColor + ';">[' + getPriorityLabel(action.priority) + ']</span>';
      html += '        </div>';
      html += '      </div>';
      html += '      <div class="report-actions__item-body">';
      html += '        <p>' + esc(action.description) + '</p>';
      html += '        <div class="report-actions__item-meta">';
      if (action.authority) {
        html += '          <span class="report-actions__item-authority">담당기관: ' + esc(action.authority) + '</span>';
      }
      if (action.deadline) {
        html += '          <span class="report-actions__item-deadline">기한: ' + esc(action.deadline) + '</span>';
      }
      html += '        </div>';
      html += '      </div>';
      html += '    </div>';
    }
    html += '  </div>';

    html += '</div>';
    return html;
  }

  /* --- Disclaimer: 면책조항 --- */
  function renderDisclaimer(data) {
    var disclaimer = data.disclaimer || '본 리포트는 공공데이터를 기반으로 작성된 참고용 자료이며, 법률적 효력이 없습니다. 실제 개발 및 투자 판단 시 반드시 관련 전문가(변호사, 감정평가사, 건축사 등)의 자문을 받으시기 바랍니다.';

    var html = '';
    html += '<div class="report-section report-disclaimer">';
    html += '  <div class="report-disclaimer__box">';
    html += '    <h3 class="report-disclaimer__title">면책 조항 (Disclaimer)</h3>';
    html += '    <p class="report-disclaimer__text">' + esc(disclaimer) + '</p>';
    html += '    <div class="report-disclaimer__notices">';
    html += '      <p>1. 본 분석 결과는 공공 데이터 기반의 참고자료이며, 최종 의사결정의 근거로 사용할 수 없습니다.</p>';
    html += '      <p>2. 토지 이용 규제, 인허가 가능 여부 등은 반드시 관할 지자체에 직접 확인하시기 바랍니다.</p>';
    html += '      <p>3. 데이터 기준일 이후 변경된 법령, 고시 등은 반영되지 않았을 수 있습니다.</p>';
    html += '      <p>4. 경제성 분석(ROI 등)은 추정치이며, 시장 변동에 따라 실제 결과와 상이할 수 있습니다.</p>';
    html += '    </div>';
    html += '  </div>';
    html += '</div>';
    return html;
  }

  /* --- Redevelopment: 정비사업 분석 --- */
  function renderRedevelopment(data) {
    var rd = data.redevelopment;
    if (!rd) return '';

    var target = rd.targetSite || {};
    var safety = rd.safetyDiagnosis || {};
    var projects = rd.nearbyProjects || [];
    var regs = rd.regulations || [];
    var comparison = rd.comparisonROI || {};

    var html = '';
    html += '<div class="report-section report-redevelopment">';
    html += '  <h2 class="report-section__title">정비사업 분석 (재개발·재건축)</h2>';
    html += '  <p class="report-section__desc">대상지 및 주변 정비사업 현황, 관련 규제, 사업 참여 전략을 분석한 결과입니다.</p>';

    // 대상지 정비구역 현황
    html += '  <div class="report-redev__subsection">';
    html += '    <h3 class="report-subsection__title">대상지 정비구역 현황</h3>';
    var designBadgeColor = target.isDesignated ? '#2F855A' : '#C05621';
    var designBadgeText = target.isDesignated ? '정비구역 지정' : '정비구역 미지정';
    html += '    <div class="report-redev__target">';
    html += '      <div class="report-redev__target-status">';
    html += '        <span class="report-redev__badge" style="background:' + designBadgeColor + '20; color:' + designBadgeColor + '; border:1px solid ' + designBadgeColor + '40;">' + designBadgeText + '</span>';
    if (target.designationType) {
      html += '        <span class="report-redev__type">' + esc(target.designationType) + '</span>';
    }
    html += '      </div>';
    html += '      <p class="report-redev__target-detail">' + esc(target.detail) + '</p>';
    html += '    </div>';
    html += '  </div>';

    // 안전진단 현황
    if (safety.status) {
      html += '  <div class="report-redev__subsection">';
      html += '    <h3 class="report-subsection__title">안전진단 현황</h3>';
      html += '    <div class="report-redev__safety">';
      html += '      <div class="report-redev__safety-grid">';
      html += '        <div class="report-kv"><span class="report-kv__key">진단 상태</span><span class="report-kv__val">' + esc(safety.status) + '</span></div>';
      html += '        <div class="report-kv"><span class="report-kv__key">건물 경과연수</span><span class="report-kv__val">' + (safety.buildingAge || '-') + '년</span></div>';
      html += '        <div class="report-kv"><span class="report-kv__key">재건축 요건 연수</span><span class="report-kv__val">' + (safety.requiredAge || '-') + '년</span></div>';
      html += '      </div>';
      html += '      <p class="report-redev__safety-detail">' + esc(safety.detail) + '</p>';
      if (safety.note) {
        html += '      <p class="report-redev__safety-note">' + esc(safety.note) + '</p>';
      }
      html += '    </div>';
      html += '  </div>';
    }

    // 주변 정비사업 현황 (핵심 테이블)
    if (projects.length > 0) {
      html += '  <div class="report-redev__subsection">';
      html += '    <h3 class="report-subsection__title">주변 정비사업 현황 (반경 1km)</h3>';
      html += '    <div class="report-redev__projects">';
      for (var p = 0; p < projects.length; p++) {
        var proj = projects[p];
        var statusColor = getProjectStatusColor(proj.status);
        html += '      <div class="report-redev__project">';
        html += '        <div class="report-redev__project-header">';
        html += '          <span class="report-redev__project-type" style="background:' + statusColor + '15; color:' + statusColor + '; border:1px solid ' + statusColor + '30;">' + esc(proj.type) + '</span>';
        html += '          <span class="report-redev__project-name">' + esc(proj.name) + '</span>';
        html += '          <span class="report-redev__project-distance">' + formatNumber(proj.distance) + 'm</span>';
        html += '        </div>';
        html += '        <div class="report-redev__project-body">';
        html += '          <div class="report-redev__project-info">';
        html += '            <span class="report-redev__project-status" style="color:' + statusColor + ';">' + esc(proj.status) + '</span>';
        if (proj.area) html += '            <span>면적: ' + formatNumber(proj.area) + '㎡</span>';
        if (proj.units) html += '            <span>세대수: ' + proj.units + '세대</span>';
        html += '          </div>';
        if (proj.timeline) {
          html += '          <p class="report-redev__project-timeline">' + esc(proj.timeline) + '</p>';
        }
        if (proj.impact) {
          html += '          <p class="report-redev__project-impact">' + esc(proj.impact) + '</p>';
        }
        html += '        </div>';
        html += '      </div>';
      }
      html += '    </div>';
      html += '  </div>';
    }

    // 정비사업 관련 규제
    if (regs.length > 0) {
      html += '  <div class="report-redev__subsection">';
      html += '    <h3 class="report-subsection__title">정비사업 관련 규제 및 특례</h3>';
      html += '    <div class="report-redev__regs">';
      for (var r = 0; r < regs.length; r++) {
        var reg = regs[r];
        var appColor, appLabel;
        if (reg.applicable === true) { appColor = '#2F855A'; appLabel = '적용가능'; }
        else if (reg.applicable === 'pending') { appColor = '#C05621'; appLabel = '검토중'; }
        else { appColor = '#718096'; appLabel = '미적용'; }
        html += '      <div class="report-redev__reg">';
        html += '        <div class="report-redev__reg-header">';
        html += '          <span class="report-redev__reg-name">' + esc(reg.name) + '</span>';
        html += '          <span class="report-redev__reg-applicable" style="color:' + appColor + '; background:' + appColor + '15; border: 1px solid ' + appColor + '30;">' + appLabel + '</span>';
        html += '        </div>';
        html += '        <p class="report-redev__reg-detail">' + esc(reg.detail) + '</p>';
        html += '      </div>';
      }
      html += '    </div>';
      html += '  </div>';
    }

    // 개발 전략별 수익 비교
    if (comparison.selfDevelopment) {
      html += '  <div class="report-redev__subsection">';
      html += '    <h3 class="report-subsection__title">개발 전략별 수익 비교</h3>';
      html += '    <div class="report-location__table-wrap">';
      html += '      <table class="report-table-full">';
      html += '        <thead><tr><th>전략</th><th>예상 ROI</th><th>소요기간</th><th>위험도</th></tr></thead>';
      html += '        <tbody>';
      var strategies = [
        { label: '자체개발 (철거 후 신축)', data: comparison.selfDevelopment },
        { label: '정비사업 참여 (재개발/재건축)', data: comparison.redevelopmentJoin },
        { label: '리모델링', data: comparison.remodeling },
        { label: '현상유지 (임대)', data: comparison.asIs }
      ];
      for (var s = 0; s < strategies.length; s++) {
        var st = strategies[s];
        var d = st.data || {};
        var roiColor = (d.roi || 0) > 50 ? '#2F855A' : ((d.roi || 0) > 20 ? '#C05621' : '#718096');
        html += '        <tr>';
        html += '          <td><strong>' + esc(st.label) + '</strong></td>';
        html += '          <td style="color:' + roiColor + '; font-weight:700;">' + (d.roi ? d.roi + '%' : '-') + '</td>';
        html += '          <td>' + esc(d.timeline || '-') + '</td>';
        html += '          <td>' + esc(d.risk || '-') + '</td>';
        html += '        </tr>';
      }
      html += '        </tbody>';
      html += '      </table>';
      html += '    </div>';
      html += '    <p class="report-redev__comparison-note">※ ROI는 추정치이며, 정비사업 참여 시 조합원 분담금, 사업 지연 리스크 등을 감안해야 합니다.</p>';
      html += '  </div>';
    }

    // 종합 의견
    if (rd.summary) {
      html += '  <div class="report-redev__subsection">';
      html += '    <h3 class="report-subsection__title">정비사업 종합 의견</h3>';
      html += '    <div class="report-redev__summary">';
      html += '      <p>' + esc(rd.summary) + '</p>';
      html += '    </div>';
      html += '  </div>';
    }

    html += '</div>';
    return html;
  }

  function getProjectStatusColor(status) {
    var map = {
      '정비구역지정': '#6B46C1',
      '조합설립추진': '#C05621',
      '조합설립인가': '#2B6CB0',
      '사업시행인가': '#2F855A',
      '사업계획승인': '#2F855A',
      '관리처분인가': '#D69E2E',
      '착공': '#38A169',
      '준공': '#718096'
    };
    return map[status] || '#4A5568';
  }

  /* ==========================================================
     Main Render Function
     ========================================================== */
  function renderReport(data) {
    if (!data) {
      console.error('[ReportRenderer] renderReport: data is null or undefined');
      return;
    }

    var container = document.getElementById('reportContent');
    if (!container) {
      console.error('[ReportRenderer] renderReport: #reportContent element not found');
      return;
    }

    console.log('[ReportRenderer] Rendering report for:', (data.basic && data.basic.address) || 'unknown address');

    var html = '';
    html += renderHeader(data);
    html += renderSummary(data);
    html += renderRegulatory(data);
    html += renderLocation(data);
    html += renderEconomic(data);
    html += renderRedevelopment(data);
    html += renderEnvironmental(data);
    html += renderCurrentIssues(data);
    html += renderActions(data);
    html += renderDisclaimer(data);

    container.innerHTML = html;

    console.log('[ReportRenderer] Report rendered successfully');
  }

  /* ==========================================================
     Expose globally
     ========================================================== */
  window.ReportRenderer = {
    render: renderReport,
    /* Expose helpers for external use / testing */
    utils: {
      formatPrice: formatPrice,
      formatPricePerSqm: formatPricePerSqm,
      formatArea: formatArea,
      getGradeColor: getGradeColor,
      getStatusLabel: getStatusLabel,
      getStatusClass: getStatusClass,
      getPriorityLabel: getPriorityLabel,
      formatNumber: formatNumber
    },
    charts: {
      createSVGRadarChart: createSVGRadarChart,
      createSVGBarChart: createSVGBarChart,
      createSVGFacilityChart: createSVGFacilityChart
    }
  };
})();
