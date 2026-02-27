/* ============================================================
   FeasibilityRenderer — Multi-Parcel Project Feasibility Analysis
   사업 개발 타당성 분석 리포트 렌더러
   Renders professional feasibility report into #feasibilityContent
   Dependencies: feasibility-data.js (FeasibilityData.getDemoData)
   ============================================================ */
(function () {
  'use strict';

  /* ==========================================================
     Helper Functions
     ========================================================== */

  /**
   * formatPrice — 억원 단위 가격 포맷
   * @param {number} eok - 억원 단위 숫자
   * @returns {string} "680억원" 또는 "1,200억원"
   */
  function formatPrice(eok) {
    if (eok == null || isNaN(eok)) return '-';
    var abs = Math.abs(eok);
    var sign = eok < 0 ? '-' : '';
    if (abs >= 10000) {
      // 조 단위
      var jo = abs / 10000;
      return sign + jo.toLocaleString('ko-KR', { maximumFractionDigits: 1 }) + '조원';
    }
    return sign + abs.toLocaleString('ko-KR', { maximumFractionDigits: 0 }) + '억원';
  }

  /**
   * formatArea — 면적 포맷 (㎡ → 평 환산 포함)
   * @param {number} sqm - 제곱미터
   * @returns {string} "33,058㎡ (약 10,000평)"
   */
  function formatArea(sqm) {
    if (sqm == null || isNaN(sqm)) return '-';
    var pyeong = sqm / 3.3058;
    return formatNumber(Math.round(sqm)) + '㎡ (약 ' + formatNumber(Math.round(pyeong)) + '평)';
  }

  /**
   * formatNumber — 천단위 콤마 포맷
   * @param {number} n
   * @returns {string}
   */
  function formatNumber(n) {
    if (n == null || isNaN(n)) return '-';
    return Number(n).toLocaleString('ko-KR');
  }

  /**
   * getGradeColor — 등급별 색상
   * S: purple, A: green, B: blue, C: orange, D: red
   */
  function getGradeColor(grade) {
    var map = { S: '#6B46C1', A: '#2F855A', B: '#2B6CB0', C: '#C05621', D: '#C53030' };
    return map[grade] || '#718096';
  }

  /**
   * getGradeLabel — 등급 한국어 라벨
   */
  function getGradeLabel(grade) {
    var map = { S: '최우수', A: '우수', B: '양호', C: '보통', D: '미흡' };
    return map[grade] || '평가불가';
  }

  /**
   * getStatusBadge — ok/warn/fail 상태 아이콘 + 배지 HTML 반환
   */
  function getStatusBadge(status) {
    if (status === 'ok') {
      return '<span class="feas-detail__reg-icon">' +
        '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="8" fill="#2F855A"/><path d="M5 8l2 2 4-4" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</span>' +
        '<span class="feas-detail__reg-badge" style="background:#2F855A20;color:#2F855A;border:1px solid #2F855A40;">적합</span>';
    }
    if (status === 'warn') {
      return '<span class="feas-detail__reg-icon">' +
        '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="8" fill="#C05621"/><path d="M8 5v3M8 10.5v.5" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>' +
        '</span>' +
        '<span class="feas-detail__reg-badge" style="background:#C0562120;color:#C05621;border:1px solid #C0562140;">확인필요</span>';
    }
    return '<span class="feas-detail__reg-icon">' +
      '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="8" fill="#C53030"/><path d="M6 6l4 4M10 6l-4 4" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>' +
      '</span>' +
      '<span class="feas-detail__reg-badge" style="background:#C5303020;color:#C53030;border:1px solid #C5303040;">부적합</span>';
  }

  /**
   * getRiskColor — 위험도 색상
   */
  function getRiskColor(level) {
    var map = { high: '#C53030', medium: '#C05621', low: '#2F855A' };
    return map[level] || '#718096';
  }

  /**
   * getRiskLabel — 위험도 한국어 라벨
   */
  function getRiskLabel(level) {
    var map = { high: '높음', medium: '보통', low: '낮음' };
    return map[level] || level;
  }

  /**
   * esc — HTML 이스케이프
   */
  function esc(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * getProjectIcon — 사업 유형별 SVG 아이콘
   */
  function getProjectIcon(type) {
    var icons = {
      '물류센터': '<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="3" y="12" width="26" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M3 18h26M12 12V28M20 12V28M8 6l8-3 8 3v6H8V6z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
      '주거단지': '<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="4" y="10" width="10" height="18" rx="1" stroke="currentColor" stroke-width="1.5"/><rect x="18" y="6" width="10" height="22" rx="1" stroke="currentColor" stroke-width="1.5"/><rect x="7" y="14" width="3" height="3" rx="0.5" fill="currentColor" opacity="0.3"/><rect x="7" y="20" width="3" height="3" rx="0.5" fill="currentColor" opacity="0.3"/><rect x="21" y="10" width="3" height="3" rx="0.5" fill="currentColor" opacity="0.3"/><rect x="21" y="16" width="3" height="3" rx="0.5" fill="currentColor" opacity="0.3"/><rect x="21" y="22" width="3" height="3" rx="0.5" fill="currentColor" opacity="0.3"/></svg>',
      '복합쇼핑몰': '<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="4" y="8" width="24" height="20" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M4 14h24M12 8v20M20 8v20" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="11" r="1.5" fill="currentColor" opacity="0.3"/><circle cx="16" cy="11" r="1.5" fill="currentColor" opacity="0.3"/><circle cx="24" cy="11" r="1.5" fill="currentColor" opacity="0.3"/></svg>',
      '산업단지': '<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="3" y="14" width="12" height="14" rx="1" stroke="currentColor" stroke-width="1.5"/><rect x="17" y="10" width="12" height="18" rx="1" stroke="currentColor" stroke-width="1.5"/><path d="M7 4v10M25 4v6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="7" cy="4" r="2" stroke="currentColor" stroke-width="1.5"/><circle cx="25" cy="4" r="2" stroke="currentColor" stroke-width="1.5"/></svg>',
      '관광/레저': '<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><path d="M16 4l3 8h8l-6 5 2 8-7-5-7 5 2-8-6-5h8l3-8z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
      '데이터센터': '<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="6" y="4" width="20" height="8" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="6" y="14" width="20" height="8" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="6" y="24" width="20" height="4" rx="1" stroke="currentColor" stroke-width="1.5"/><circle cx="10" cy="8" r="1" fill="currentColor"/><circle cx="10" cy="18" r="1" fill="currentColor"/><line x1="14" y1="8" x2="22" y2="8" stroke="currentColor" stroke-width="1" opacity="0.4"/><line x1="14" y1="18" x2="22" y2="18" stroke="currentColor" stroke-width="1" opacity="0.4"/></svg>',
      '태양광발전': '<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="4" y="14" width="24" height="12" rx="1" stroke="currentColor" stroke-width="1.5" transform="rotate(-15 16 20)"/><circle cx="16" cy="8" r="4" stroke="currentColor" stroke-width="1.5"/><path d="M16 2v2M22 8h2M10 8H8M21 3l-1.5 1.5M11 3l1.5 1.5M21 13l-1.5-1.5M11 13l1.5-1.5" stroke="currentColor" stroke-width="1" stroke-linecap="round"/></svg>',
      '농업단지': '<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><path d="M4 28h24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M8 28c0-6 3-10 8-14M16 14c5 4 8 8 8 14" stroke="currentColor" stroke-width="1.5"/><path d="M16 14V6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="22" r="2" stroke="currentColor" stroke-width="1"/><circle cx="20" cy="22" r="2" stroke="currentColor" stroke-width="1"/></svg>'
    };
    return icons[type] || '<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect x="4" y="8" width="24" height="20" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M16 4v4M4 14h24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  }

  /**
   * formatPercent — 퍼센트 포맷
   */
  function formatPercent(val) {
    if (val == null || isNaN(val)) return '-';
    return val.toFixed(1) + '%';
  }

  /* ==========================================================
     Section 1: renderHeader — 사업지 개요 헤더
     ========================================================== */
  function renderHeader(data) {
    var site = data.site || {};
    var html = '';

    html += '<div class="feas-header">';
    html += '  <h2 class="feas-header__title">사업 개발 타당성 분석 리포트</h2>';
    html += '  <p class="feas-header__subtitle">Multi-Parcel Project Feasibility Analysis Report</p>';
    html += '  <div class="feas-header__meta">';

    var metaItems = [
      { key: '사업지 명칭', val: site.name || '-' },
      { key: '소재지', val: site.address || '-' },
      { key: '총 면적', val: site.totalArea ? formatArea(site.totalArea) : '-' },
      { key: '필지 수', val: site.parcelCount ? site.parcelCount + '필지' : '-' },
      { key: '용도지역', val: site.zoning || '-' },
      { key: '분석 목적', val: site.purpose || '-' },
      { key: '발주처', val: site.client || '-' },
      { key: '분석일', val: site.analysisDate || '-' }
    ];

    for (var i = 0; i < metaItems.length; i++) {
      html += '    <div class="feas-header__meta-item">';
      html += '      <span class="feas-header__meta-key">' + esc(metaItems[i].key) + '</span>';
      html += '      <span class="feas-header__meta-val">' + esc(metaItems[i].val) + '</span>';
      html += '    </div>';
    }

    html += '  </div>';
    html += '</div>';
    return html;
  }

  /* ==========================================================
     Section 2: renderParcels — 필지 목록 테이블
     ========================================================== */
  function renderParcels(data) {
    var parcels = data.parcels || [];
    if (!parcels.length) return '';

    var html = '';
    html += '<div class="feas-section feas-parcels">';
    html += '  <h2 class="feas-section__title">필지 현황</h2>';
    html += '  <p class="feas-section__desc">사업 대상지를 구성하는 개별 필지의 기본 정보입니다.</p>';
    html += '  <div class="feas-parcels__table-wrap">';
    html += '    <table class="feas-table">';
    html += '      <thead>';
    html += '        <tr>';
    html += '          <th>번호</th>';
    html += '          <th>지번</th>';
    html += '          <th>지목</th>';
    html += '          <th>면적 (㎡)</th>';
    html += '          <th>면적 (평)</th>';
    html += '          <th>용도지역</th>';
    html += '          <th>공시지가 (원/㎡)</th>';
    html += '          <th>소유구분</th>';
    html += '          <th>비고</th>';
    html += '        </tr>';
    html += '      </thead>';
    html += '      <tbody>';

    var totalArea = 0;
    var totalValue = 0;

    for (var i = 0; i < parcels.length; i++) {
      var p = parcels[i];
      var pyeong = p.area ? Math.round(p.area / 3.3058) : 0;
      var parcelValue = (p.area && p.officialPrice) ? p.area * p.officialPrice : 0;
      totalArea += p.area || 0;
      totalValue += parcelValue;

      html += '        <tr>';
      html += '          <td>' + (i + 1) + '</td>';
      html += '          <td>' + esc(p.lot) + '</td>';
      html += '          <td>' + esc(p.category) + '</td>';
      html += '          <td style="text-align:right;">' + formatNumber(p.area) + '</td>';
      html += '          <td style="text-align:right;">' + formatNumber(pyeong) + '</td>';
      html += '          <td>' + esc(p.zoning) + '</td>';
      html += '          <td style="text-align:right;">' + formatNumber(p.officialPrice) + '</td>';
      html += '          <td>' + esc(p.ownerType) + '</td>';
      html += '          <td>' + esc(p.note || '') + '</td>';
      html += '        </tr>';
    }

    // 합계 행
    var totalPyeong = Math.round(totalArea / 3.3058);
    html += '        <tr style="font-weight:700;background:rgba(0,0,0,0.03);">';
    html += '          <td colspan="3" style="text-align:center;">합계</td>';
    html += '          <td style="text-align:right;">' + formatNumber(Math.round(totalArea)) + '</td>';
    html += '          <td style="text-align:right;">' + formatNumber(totalPyeong) + '</td>';
    html += '          <td>-</td>';
    html += '          <td style="text-align:right;">-</td>';
    html += '          <td>-</td>';
    html += '          <td>총 감정가: 약 ' + formatPrice(Math.round(totalValue / 100000000)) + '</td>';
    html += '        </tr>';

    html += '      </tbody>';
    html += '    </table>';
    html += '  </div>';
    html += '</div>';
    return html;
  }

  /* ==========================================================
     Section 3: renderOverview — 사업유형 비교 개요 카드 그리드
     ========================================================== */
  function renderOverview(data) {
    var projects = data.projects || [];
    if (!projects.length) return '';

    var html = '';
    html += '<div class="feas-section feas-overview">';
    html += '  <h2 class="feas-section__title">사업유형별 타당성 비교 개요</h2>';
    html += '  <p class="feas-section__desc">검토된 사업유형의 종합 평가 결과를 한눈에 비교합니다. 녹색 테두리는 추천 사업유형입니다.</p>';
    html += '  <div class="feas-overview__grid">';

    for (var i = 0; i < projects.length; i++) {
      var proj = projects[i];
      var gradeColor = getGradeColor(proj.grade);
      var isRecommended = proj.recommended === true;
      var cardClass = 'feas-overview__card';
      if (isRecommended) {
        cardClass += ' feas-overview__card--recommended';
      }

      html += '    <div class="' + cardClass + '">';

      // 등급 배지
      html += '      <div class="feas-overview__card-grade" style="background:' + gradeColor + ';color:#fff;">' + esc(proj.grade) + '</div>';

      // 아이콘
      html += '      <div class="feas-overview__card-icon" style="color:' + gradeColor + ';">' + getProjectIcon(proj.type) + '</div>';

      // 사업명
      html += '      <div class="feas-overview__card-name">' + esc(proj.name) + '</div>';

      // 점수
      html += '      <div class="feas-overview__card-score">';
      html += '        <span style="font-size:1.5em;font-weight:800;color:' + gradeColor + ';">' + (proj.score || 0) + '</span>';
      html += '        <span style="font-size:0.85em;color:#718096;">/100</span>';
      html += '      </div>';

      // ROI
      html += '      <div class="feas-overview__card-roi">';
      html += '        <span style="font-size:0.8em;color:#718096;">예상 ROI</span>';
      html += '        <span style="font-weight:700;color:' + (proj.roi > 15 ? '#2F855A' : (proj.roi > 8 ? '#C05621' : '#C53030')) + ';">' + formatPercent(proj.roi) + '</span>';
      html += '      </div>';

      // 사업기간
      html += '      <div class="feas-overview__card-timeline">';
      html += '        <span style="font-size:0.8em;color:#718096;">사업기간</span>';
      html += '        <span>' + esc(proj.duration || '-') + '</span>';
      html += '      </div>';

      // 한줄 평가
      html += '      <div class="feas-overview__card-verdict">' + esc(proj.verdict || '') + '</div>';

      html += '    </div>';
    }

    html += '  </div>';
    html += '</div>';
    return html;
  }

  /* ==========================================================
     Section 4: renderDetail — 개별 사업유형 상세 분석
     ========================================================== */
  function renderDetail(proj, index) {
    if (!proj) return '';

    var gradeColor = getGradeColor(proj.grade);
    var html = '';

    html += '<div class="feas-section feas-detail" id="feas-detail-' + index + '">';

    /* ── 4.1 Header: 사업명 + 등급 ── */
    html += '  <div class="feas-detail__header">';
    html += '    <div class="feas-detail__grade" style="background:' + gradeColor + ';">';
    html += '      <span class="feas-detail__grade-value">' + esc(proj.grade) + '</span>';
    html += '      <span class="feas-detail__grade-label">' + esc(getGradeLabel(proj.grade)) + '</span>';
    html += '    </div>';
    html += '    <div class="feas-detail__info">';
    html += '      <h3 class="feas-detail__name">' + esc(proj.name) + '</h3>';
    html += '      <p class="feas-detail__summary">' + esc(proj.summary || '') + '</p>';
    html += '    </div>';
    html += '  </div>';

    /* ── 4.2 규제 검토 ── */
    if (proj.regulatory && proj.regulatory.length) {
      html += '  <div class="feas-detail__subsection">';
      html += '    <h4 class="feas-detail__subtitle">규제 적합성 검토</h4>';
      html += '    <div class="feas-detail__regulatory">';

      for (var r = 0; r < proj.regulatory.length; r++) {
        var reg = proj.regulatory[r];
        html += '      <div class="feas-detail__reg-item">';
        html += '        <div style="display:flex;align-items:center;gap:8px;">';
        html += getStatusBadge(reg.status);
        html += '          <span class="feas-detail__reg-name">' + esc(reg.name) + '</span>';
        html += '        </div>';
        html += '        <div class="feas-detail__reg-detail">' + esc(reg.detail) + '</div>';
        html += '      </div>';
      }

      html += '    </div>';
      html += '  </div>';
    }

    /* ── 4.3 재무 분석 ── */
    if (proj.financials) {
      var fin = proj.financials;
      html += '  <div class="feas-detail__subsection">';
      html += '    <h4 class="feas-detail__subtitle">사업 수지 분석</h4>';
      html += '    <div class="feas-detail__financials">';
      html += '      <div class="feas-detail__fin-grid">';

      var finItems = [
        { label: '토지매입비', value: fin.landCost, note: fin.landCostNote },
        { label: '건축/조성비', value: fin.constructionCost, note: fin.constructionCostNote },
        { label: '설계/인허가비', value: fin.designCost, note: fin.designCostNote },
        { label: '금융비용', value: fin.financeCost, note: fin.financeCostNote },
        { label: '기타비용', value: fin.otherCost, note: fin.otherCostNote },
        { label: '총 사업비', value: fin.totalCost, note: '합계' },
        { label: '예상 분양/매각 수입', value: fin.expectedRevenue, note: fin.revenueNote },
        { label: '예상 임대 수입 (연)', value: fin.annualRentalIncome, note: fin.rentalNote }
      ];

      for (var f = 0; f < finItems.length; f++) {
        var fi = finItems[f];
        if (fi.value == null) continue;
        var isTotal = fi.label === '총 사업비';
        html += '        <div class="feas-detail__fin-card' + (isTotal ? ' feas-detail__fin-card--total' : '') + '">';
        html += '          <div class="feas-detail__fin-label">' + esc(fi.label) + '</div>';
        html += '          <div class="feas-detail__fin-value">' + formatPrice(fi.value) + '</div>';
        if (fi.note) {
          html += '          <div class="feas-detail__fin-note">' + esc(fi.note) + '</div>';
        }
        html += '        </div>';
      }

      html += '      </div>';

      // 하이라이트 ROI/IRR 박스
      html += '      <div class="feas-detail__fin-highlight">';
      html += '        <div style="display:flex;flex-wrap:wrap;gap:24px;justify-content:center;">';

      if (fin.roi != null) {
        var roiColor = fin.roi > 15 ? '#2F855A' : (fin.roi > 8 ? '#C05621' : '#C53030');
        html += '          <div style="text-align:center;">';
        html += '            <div style="font-size:0.85em;color:#718096;margin-bottom:4px;">예상 ROI</div>';
        html += '            <div style="font-size:2em;font-weight:800;color:' + roiColor + ';">' + formatPercent(fin.roi) + '</div>';
        html += '          </div>';
      }
      if (fin.irr != null) {
        var irrColor = fin.irr > 12 ? '#2F855A' : (fin.irr > 6 ? '#C05621' : '#C53030');
        html += '          <div style="text-align:center;">';
        html += '            <div style="font-size:0.85em;color:#718096;margin-bottom:4px;">IRR (내부수익률)</div>';
        html += '            <div style="font-size:2em;font-weight:800;color:' + irrColor + ';">' + formatPercent(fin.irr) + '</div>';
        html += '          </div>';
      }
      if (fin.npv != null) {
        html += '          <div style="text-align:center;">';
        html += '            <div style="font-size:0.85em;color:#718096;margin-bottom:4px;">NPV (순현재가치)</div>';
        html += '            <div style="font-size:2em;font-weight:800;color:' + (fin.npv > 0 ? '#2F855A' : '#C53030') + ';">' + formatPrice(fin.npv) + '</div>';
        html += '          </div>';
      }
      if (fin.paybackYears != null) {
        html += '          <div style="text-align:center;">';
        html += '            <div style="font-size:0.85em;color:#718096;margin-bottom:4px;">투자회수기간</div>';
        html += '            <div style="font-size:2em;font-weight:800;color:#2B6CB0;">' + fin.paybackYears + '년</div>';
        html += '          </div>';
      }
      if (fin.capRate != null) {
        html += '          <div style="text-align:center;">';
        html += '            <div style="font-size:0.85em;color:#718096;margin-bottom:4px;">Cap Rate</div>';
        html += '            <div style="font-size:2em;font-weight:800;color:#6B46C1;">' + formatPercent(fin.capRate) + '</div>';
        html += '          </div>';
      }

      html += '        </div>';

      if (fin.assumptions) {
        html += '        <div style="margin-top:12px;font-size:0.8em;color:#718096;text-align:center;">※ ' + esc(fin.assumptions) + '</div>';
      }
      html += '      </div>';

      html += '    </div>';
      html += '  </div>';
    }

    /* ── 4.4 사업 일정 (타임라인) ── */
    if (proj.timeline && proj.timeline.length) {
      html += '  <div class="feas-detail__subsection">';
      html += '    <h4 class="feas-detail__subtitle">사업 추진 일정</h4>';
      html += '    <div class="feas-detail__timeline">';
      html += '      <div class="feas-detail__timeline-bar">';

      // 총 기간 계산
      var totalMonths = 0;
      for (var t = 0; t < proj.timeline.length; t++) {
        totalMonths += proj.timeline[t].months || 0;
      }

      var phaseColors = ['#6B46C1', '#2B6CB0', '#2F855A', '#C05621', '#C53030', '#D69E2E', '#319795', '#805AD5'];
      var accumulatedPct = 0;

      for (var t2 = 0; t2 < proj.timeline.length; t2++) {
        var phase = proj.timeline[t2];
        var phasePct = totalMonths > 0 ? (phase.months / totalMonths * 100) : (100 / proj.timeline.length);
        var phaseColor = phaseColors[t2 % phaseColors.length];

        html += '        <div class="feas-detail__timeline-phase" style="width:' + phasePct.toFixed(1) + '%;background:' + phaseColor + ';">';
        html += '          <span class="feas-detail__phase-name">' + esc(phase.name) + '</span>';
        html += '          <span class="feas-detail__phase-duration">' + (phase.months || '?') + '개월</span>';
        html += '        </div>';

        accumulatedPct += phasePct;
      }

      html += '      </div>';

      // 총 기간 표시
      html += '      <div style="text-align:right;font-size:0.85em;color:#718096;margin-top:8px;">총 사업기간: 약 ' + totalMonths + '개월 (' + (totalMonths / 12).toFixed(1) + '년)</div>';

      html += '    </div>';
      html += '  </div>';
    }

    /* ── 4.5 위험 요인 분석 ── */
    if (proj.risks && proj.risks.length) {
      html += '  <div class="feas-detail__subsection">';
      html += '    <h4 class="feas-detail__subtitle">위험 요인 분석</h4>';
      html += '    <div class="feas-detail__risks">';

      for (var rk = 0; rk < proj.risks.length; rk++) {
        var risk = proj.risks[rk];
        var riskColor = getRiskColor(risk.level);

        html += '      <div class="feas-detail__risk-item" style="border-left:4px solid ' + riskColor + ';">';
        html += '        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">';
        html += '          <span class="feas-detail__risk-level" style="background:' + riskColor + '18;color:' + riskColor + ';border:1px solid ' + riskColor + '40;">' + esc(getRiskLabel(risk.level)) + '</span>';
        html += '          <span class="feas-detail__risk-title">' + esc(risk.title) + '</span>';
        html += '        </div>';
        html += '        <div class="feas-detail__risk-detail">' + esc(risk.detail) + '</div>';
        if (risk.mitigation) {
          html += '        <div style="margin-top:6px;font-size:0.85em;color:#2B6CB0;">대응방안: ' + esc(risk.mitigation) + '</div>';
        }
        html += '      </div>';
      }

      html += '    </div>';
      html += '  </div>';
    }

    /* ── 4.6 SWOT (강점/약점) ── */
    if ((proj.strengths && proj.strengths.length) || (proj.weaknesses && proj.weaknesses.length)) {
      html += '  <div class="feas-detail__subsection">';
      html += '    <h4 class="feas-detail__subtitle">강점 / 약점 분석</h4>';
      html += '    <div class="feas-detail__swot">';

      // 강점
      if (proj.strengths && proj.strengths.length) {
        html += '      <div class="feas-detail__strengths">';
        html += '        <div style="font-weight:700;color:#2F855A;margin-bottom:8px;font-size:0.95em;">강점 (Strengths)</div>';
        for (var s = 0; s < proj.strengths.length; s++) {
          html += '        <div class="feas-detail__sw-item" style="border-left:3px solid #2F855A;padding-left:12px;margin-bottom:6px;color:#2D3748;">';
          html += esc(proj.strengths[s]);
          html += '        </div>';
        }
        html += '      </div>';
      }

      // 약점
      if (proj.weaknesses && proj.weaknesses.length) {
        html += '      <div class="feas-detail__weaknesses">';
        html += '        <div style="font-weight:700;color:#C53030;margin-bottom:8px;font-size:0.95em;">약점 (Weaknesses)</div>';
        for (var w = 0; w < proj.weaknesses.length; w++) {
          html += '        <div class="feas-detail__sw-item" style="border-left:3px solid #C53030;padding-left:12px;margin-bottom:6px;color:#2D3748;">';
          html += esc(proj.weaknesses[w]);
          html += '        </div>';
        }
        html += '      </div>';
      }

      html += '    </div>';
      html += '  </div>';
    }

    /* ── 4.7 종합 판단 ── */
    if (proj.verdictDetail) {
      html += '  <div class="feas-detail__verdict" style="border-left:4px solid ' + gradeColor + ';">';
      html += '    <p>' + esc(proj.verdictDetail) + '</p>';
      html += '  </div>';
    }

    html += '</div>';
    return html;
  }

  /* ==========================================================
     Section 5: renderMatrix — 사업유형 비교 매트릭스 테이블
     ========================================================== */
  function renderMatrix(data) {
    var projects = data.projects || [];
    if (!projects.length) return '';

    var html = '';
    html += '<div class="feas-section feas-matrix">';
    html += '  <h2 class="feas-section__title">사업유형 종합 비교표</h2>';
    html += '  <div class="feas-matrix__table-wrap">';
    html += '    <table class="feas-table">';
    html += '      <thead>';
    html += '        <tr>';
    html += '          <th>평가항목</th>';

    for (var h = 0; h < projects.length; h++) {
      var hGradeColor = getGradeColor(projects[h].grade);
      html += '          <th style="min-width:120px;">';
      html += '            <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">';
      html += '              <span style="display:inline-block;width:28px;height:28px;line-height:28px;text-align:center;border-radius:50%;background:' + hGradeColor + ';color:#fff;font-weight:700;font-size:0.8em;">' + esc(projects[h].grade) + '</span>';
      html += '              <span>' + esc(projects[h].name) + '</span>';
      html += '            </div>';
      html += '          </th>';
    }

    html += '        </tr>';
    html += '      </thead>';
    html += '      <tbody>';

    // 비교 항목 행 정의
    var comparisonRows = [
      {
        label: '종합 점수',
        getter: function (p) { return '<strong style="color:' + getGradeColor(p.grade) + ';">' + (p.score || '-') + '점</strong>'; }
      },
      {
        label: '등급',
        getter: function (p) { return '<span style="display:inline-block;padding:2px 10px;border-radius:12px;background:' + getGradeColor(p.grade) + '20;color:' + getGradeColor(p.grade) + ';font-weight:700;">' + esc(p.grade) + ' (' + esc(getGradeLabel(p.grade)) + ')</span>'; }
      },
      {
        label: '총 사업비',
        getter: function (p) { return p.financials ? formatPrice(p.financials.totalCost) : '-'; }
      },
      {
        label: '예상 수입',
        getter: function (p) { return p.financials ? formatPrice(p.financials.expectedRevenue) : '-'; }
      },
      {
        label: 'ROI',
        getter: function (p) {
          if (!p.financials || p.financials.roi == null) return '-';
          var c = p.financials.roi > 15 ? '#2F855A' : (p.financials.roi > 8 ? '#C05621' : '#C53030');
          return '<strong style="color:' + c + ';">' + formatPercent(p.financials.roi) + '</strong>';
        }
      },
      {
        label: 'IRR',
        getter: function (p) {
          if (!p.financials || p.financials.irr == null) return '-';
          var c = p.financials.irr > 12 ? '#2F855A' : (p.financials.irr > 6 ? '#C05621' : '#C53030');
          return '<strong style="color:' + c + ';">' + formatPercent(p.financials.irr) + '</strong>';
        }
      },
      {
        label: '투자회수기간',
        getter: function (p) { return (p.financials && p.financials.paybackYears != null) ? p.financials.paybackYears + '년' : '-'; }
      },
      {
        label: '사업기간',
        getter: function (p) { return esc(p.duration || '-'); }
      },
      {
        label: '규제 리스크',
        getter: function (p) {
          if (!p.regulatory) return '-';
          var warns = 0; var fails = 0;
          for (var k = 0; k < p.regulatory.length; k++) {
            if (p.regulatory[k].status === 'warn') warns++;
            if (p.regulatory[k].status === 'fail') fails++;
          }
          if (fails > 0) return '<span style="color:#C53030;font-weight:700;">부적합 ' + fails + '건</span>';
          if (warns > 0) return '<span style="color:#C05621;">확인필요 ' + warns + '건</span>';
          return '<span style="color:#2F855A;">적합</span>';
        }
      },
      {
        label: '추천 여부',
        getter: function (p) {
          if (p.recommended) return '<span style="display:inline-block;padding:2px 12px;border-radius:12px;background:#2F855A20;color:#2F855A;font-weight:700;border:1px solid #2F855A40;">추천</span>';
          return '<span style="color:#718096;">-</span>';
        }
      }
    ];

    for (var row = 0; row < comparisonRows.length; row++) {
      var cr = comparisonRows[row];
      html += '        <tr>';
      html += '          <td style="font-weight:600;white-space:nowrap;">' + esc(cr.label) + '</td>';
      for (var col = 0; col < projects.length; col++) {
        html += '          <td style="text-align:center;">' + cr.getter(projects[col]) + '</td>';
      }
      html += '        </tr>';
    }

    html += '      </tbody>';
    html += '    </table>';
    html += '  </div>';
    html += '</div>';
    return html;
  }

  /* ==========================================================
     Section 6: renderRecommendation — 최종 추천
     ========================================================== */
  function renderRecommendation(data) {
    var rec = data.recommendation || {};
    var topPicks = rec.topPicks || [];
    var summaryText = rec.summary || '';

    if (!topPicks.length && !summaryText) return '';

    var html = '';
    html += '<div class="feas-section feas-recommendation">';
    html += '  <h2 class="feas-section__title">최종 추천 사업유형</h2>';

    if (topPicks.length) {
      html += '  <div class="feas-recommendation__top">';

      for (var i = 0; i < topPicks.length; i++) {
        var pick = topPicks[i];
        var rankColors = ['#D4A017', '#718096', '#A0522D'];
        var rankColor = rankColors[i] || '#718096';

        html += '    <div class="feas-recommendation__item">';
        html += '      <div class="feas-recommendation__rank" style="background:' + rankColor + ';color:#fff;">' + (i + 1) + '</div>';
        html += '      <div style="flex:1;">';
        html += '        <div class="feas-recommendation__name">' + esc(pick.name) + '</div>';
        html += '        <div class="feas-recommendation__reason">' + esc(pick.reason) + '</div>';
        html += '      </div>';

        if (pick.grade) {
          var pGradeColor = getGradeColor(pick.grade);
          html += '      <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">';
          html += '        <span style="display:inline-block;width:36px;height:36px;line-height:36px;text-align:center;border-radius:50%;background:' + pGradeColor + ';color:#fff;font-weight:700;">' + esc(pick.grade) + '</span>';
          html += '        <span style="font-size:0.75em;color:#718096;">' + esc(getGradeLabel(pick.grade)) + '</span>';
          html += '      </div>';
        }

        html += '    </div>';
      }

      html += '  </div>';
    }

    if (summaryText) {
      html += '  <div class="feas-recommendation__summary">';
      html += '    <p>' + esc(summaryText) + '</p>';
      html += '  </div>';
    }

    html += '</div>';
    return html;
  }

  /* ==========================================================
     Section 7: renderDisclaimer — 면책 조항
     ========================================================== */
  function renderDisclaimer(data) {
    var disclaimerText = data.disclaimer || '';

    var html = '';
    html += '<div class="feas-section feas-disclaimer">';
    html += '  <div class="feas-disclaimer__box">';
    html += '    <h3 style="font-size:1em;font-weight:700;margin-bottom:12px;color:#C53030;">면책 조항 (Disclaimer)</h3>';

    if (disclaimerText) {
      html += '    <p style="margin-bottom:12px;">' + esc(disclaimerText) + '</p>';
    }

    html += '    <div style="font-size:0.85em;color:#718096;line-height:1.8;">';
    html += '      <p>1. 본 타당성 분석 결과는 공공 데이터 및 추정치를 기반으로 한 참고자료이며, 최종 의사결정의 근거로 사용할 수 없습니다.</p>';
    html += '      <p>2. 토지 이용 규제, 인허가 가능 여부 등은 반드시 관할 지자체 및 관련 전문가에게 직접 확인하시기 바랍니다.</p>';
    html += '      <p>3. 사업비, 수익률(ROI/IRR), 순현재가치(NPV) 등 재무 지표는 시장 상황, 금리, 공사비 변동에 따라 실제 결과와 상이할 수 있습니다.</p>';
    html += '      <p>4. 환경영향평가, 교통영향평가 등 법적 절차 이행 여부는 사업 규모 및 관할 기관의 판단에 따릅니다.</p>';
    html += '      <p>5. 본 리포트의 내용을 근거로 한 투자, 개발, 매매 등의 의사결정에 대해 서비스 제공자는 법적 책임을 지지 않습니다.</p>';
    html += '    </div>';
    html += '  </div>';
    html += '</div>';
    return html;
  }

  /* ==========================================================
     Main Render Function
     ========================================================== */
  function renderFeasibility(data) {
    if (!data) {
      console.error('[FeasibilityRenderer] renderFeasibility: data is null or undefined');
      return;
    }

    var container = document.getElementById('feasibilityContent');
    if (!container) {
      console.error('[FeasibilityRenderer] renderFeasibility: #feasibilityContent element not found');
      return;
    }

    console.log('[FeasibilityRenderer] Rendering feasibility report for:', (data.site && data.site.name) || 'unknown site');

    var html = '';
    html += renderHeader(data);
    html += renderParcels(data);
    html += renderOverview(data);

    // 각 사업유형 상세 렌더링
    var projects = data.projects || [];
    for (var i = 0; i < projects.length; i++) {
      html += renderDetail(projects[i], i);
    }

    html += renderMatrix(data);
    html += renderRecommendation(data);
    html += renderDisclaimer(data);

    container.innerHTML = html;

    console.log('[FeasibilityRenderer] Feasibility report rendered successfully (' + projects.length + ' projects)');
  }

  /* ==========================================================
     Expose globally
     ========================================================== */
  window.FeasibilityRenderer = {
    render: renderFeasibility,
    utils: {
      formatPrice: formatPrice,
      formatArea: formatArea,
      formatNumber: formatNumber,
      getGradeColor: getGradeColor,
      getGradeLabel: getGradeLabel,
      getStatusBadge: getStatusBadge,
      getRiskColor: getRiskColor,
      getRiskLabel: getRiskLabel,
      formatPercent: formatPercent,
      esc: esc
    }
  };

})();
