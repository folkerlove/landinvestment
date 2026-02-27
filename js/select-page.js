/**
 * select-page.js
 * 대상지 선택 페이지 오케스트레이터 (자기 실행 IIFE)
 *
 * 의존성:
 *  - window.MapController   (Leaflet 지도 제어)
 *  - window.VworldService   (공간정보 API 래퍼)
 *  - window.ParcelManager   (필지 상태 관리)
 *  - window.FreeDrawController (자유곡선 — 옵션, 존재 시만 사용)
 *  - turf (전역) — Turf.js 공간 연산
 *
 * 역할:
 *  1. 지도 초기화
 *  2. 주소 검색 바인딩
 *  3. 지도 클릭 → 필지 조회 → ParcelManager 추가 → 사이드바 렌더링
 *  4. 필지선택 / 자유곡선 모드 전환
 *  5. "분석 시작" → 사업 유형 모달 → sessionStorage 저장 → 이동
 */
(function() {
  'use strict';

  // ──────────────────────────────────────────────
  // 현재 모드 상태
  // ──────────────────────────────────────────────
  var currentMode = 'parcel'; // 'parcel' | 'draw'

  // ──────────────────────────────────────────────
  // 초기화
  // ──────────────────────────────────────────────

  // ── 설정 ──
  var _config = window.APP_CONFIG || {};
  var _mapProvider = _config.MAP_PROVIDER || 'osm';
  var _geocodeProvider = _config.GEOCODE_PROVIDER || 'nominatim';

  /**
   * DOM 준비 후 호출되는 메인 초기화 함수.
   */
  function init() {
    // 1. 지도 초기화 (카카오맵 또는 Leaflet)
    if (_mapProvider === 'kakao' && window.KakaoService && KakaoService.isReady()) {
      initKakaoMap();
    } else {
      MapController.init('mapContainer');
      // Leaflet 모드에서 클릭 핸들러 등록
      MapController.enableClickHandler(handleMapClick);
    }

    // 3. 주소 검색 이벤트 바인딩
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('addressInput').addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        handleSearch();
      }
    });

    // 4. 필지 변경 시 사이드바 갱신
    ParcelManager.onChange(renderSidebar);

    // 5. 모드 전환 버튼
    document.getElementById('modeParcel').addEventListener('click', function() {
      setMode('parcel');
    });
    document.getElementById('modeDraw').addEventListener('click', function() {
      setMode('draw');
    });

    // 6. 분석 시작 / 사업유형 확인 버튼
    document.getElementById('startAnalysisBtn').addEventListener('click', showBusinessTypeModal);
    document.getElementById('confirmBusinessType').addEventListener('click', startAnalysis);

    // 7. 검색결과 외부 클릭 시 닫기
    document.addEventListener('click', handleDocumentClick);

    // 8. 초기 사이드바 렌더링
    renderSidebar();

    console.info('[SelectPage] 페이지 초기화 완료 — MAP:', _mapProvider, '| GEOCODE:', _geocodeProvider);
  }

  // ──────────────────────────────────────────────
  // 카카오맵 초기화
  // ──────────────────────────────────────────────

  /**
   * 카카오맵으로 지도를 초기화한다.
   */
  function initKakaoMap() {
    KakaoService.initMap('mapContainer');

    // 카카오맵 클릭 핸들러 → 필지 조회
    KakaoService.onMapClick(function(lat, lng) {
      if (currentMode === 'parcel') {
        handleMapClick(lat, lng);
      }
    });

    console.log('[SelectPage] 카카오맵 모드로 초기화');
  }

  // ──────────────────────────────────────────────
  // 지도 이동 (프로바이더 추상화)
  // ──────────────────────────────────────────────

  /**
   * 현재 지도 프로바이더에 맞춰 좌표로 이동한다.
   * @param {number} lat
   * @param {number} lng
   * @param {number} [zoom] - Leaflet 줌 레벨 (카카오는 자동 변환)
   */
  function flyToLocation(lat, lng, zoom) {
    if (_mapProvider === 'kakao' && window.KakaoService && KakaoService.getMap()) {
      var kakaoLevel = zoom ? Math.max(1, 20 - zoom) : 3;
      KakaoService.panTo(lat, lng, kakaoLevel);
    } else if (window.MapController) {
      MapController.flyTo(lat, lng, zoom);
    }
  }

  /**
   * 현재 지도 프로바이더에서 필지 폴리곤을 추가한다.
   * @param {Object} geojson - GeoJSON Feature
   * @returns {Object|null} 레이어/폴리곤 참조
   */
  function addParcelToMap(geojson) {
    if (_mapProvider === 'kakao' && window.KakaoService && KakaoService.getMap()) {
      return KakaoService.addGeoJsonPolygon(geojson);
    } else if (window.MapController) {
      return MapController.addParcelLayer(geojson);
    }
    return null;
  }

  /**
   * 현재 지도 프로바이더에서 필지 폴리곤을 제거한다.
   * @param {Object} layerRef - 레이어/폴리곤 참조
   */
  function removeParcelFromMap(layerRef) {
    if (_mapProvider === 'kakao' && window.KakaoService) {
      KakaoService.removePolygon(layerRef);
    } else if (window.MapController) {
      MapController.removeParcelLayer(layerRef);
    }
  }

  // ──────────────────────────────────────────────
  // 주소 검색
  // ──────────────────────────────────────────────

  /**
   * 주소 검색을 실행하고 결과를 드롭다운에 표시한다.
   * 설정된 geocodeProvider에 따라 카카오 또는 VWorld를 사용한다.
   */
  function handleSearch() {
    var query = document.getElementById('addressInput').value.trim();
    if (!query) {
      return;
    }

    showSearchLoading(true);

    var searchPromise;

    // 카카오 주소 검색 (한국 주소에 최적화)
    if (_geocodeProvider === 'kakao' && window.KakaoService && KakaoService.isReady()) {
      searchPromise = KakaoService.geocode(query).then(function(results) {
        // 카카오 결과를 공통 형식으로 정규화
        var normalized = [];
        for (var i = 0; i < results.length; i++) {
          var r = results[i];
          normalized.push({
            lat: r.lat,
            lng: r.lng,
            address: r.address || r.roadAddress || '',
            roadAddress: r.roadAddress || '',
            placeName: r.placeName || '',
            display_name: r.placeName
              ? r.placeName + ' (' + (r.roadAddress || r.address) + ')'
              : (r.roadAddress || r.address)
          });
        }
        return normalized;
      });
    } else {
      // VWorld / Nominatim 폴백
      searchPromise = VworldService.geocode(query);
    }

    searchPromise.then(function(results) {
      showSearchLoading(false);

      if (results && results.length > 0) {
        var r = results[0];
        flyToLocation(r.lat, r.lng, 18);
        showSearchResults(results);
      } else {
        showSearchResults([]);
      }
    }).catch(function(err) {
      showSearchLoading(false);
      console.error('[SelectPage] 주소 검색 오류:', err);
    });
  }

  /**
   * 검색 결과 드롭다운을 렌더링한다.
   * @param {Array} results - 검색 결과 배열
   */
  function showSearchResults(results) {
    var el = document.getElementById('searchResults');

    // 결과 없음
    if (!results || results.length === 0) {
      el.innerHTML = '<div class="select-search__no-result">검색 결과가 없습니다</div>';
      el.style.display = 'block';
      return;
    }

    // 결과 목록 생성
    var html = '';
    for (var i = 0; i < results.length; i++) {
      var r = results[i];
      var displayText = r.display_name || r.address || '';
      var subText = r.roadAddress || '';

      html += '<div class="select-search__item" data-lat="' + r.lat + '" data-lng="' + r.lng + '">';
      html += '  <span class="select-search__item-text">' + esc(displayText) + '</span>';
      if (subText && subText !== displayText) {
        html += '  <span class="select-search__item-sub" style="display:block;font-size:0.8em;opacity:0.6;margin-top:2px;">' + esc(subText) + '</span>';
      }
      html += '</div>';
    }
    el.innerHTML = html;
    el.style.display = 'block';

    // 각 결과 항목 클릭 이벤트
    var items = el.querySelectorAll('.select-search__item');
    for (var j = 0; j < items.length; j++) {
      items[j].addEventListener('click', function() {
        var lat = parseFloat(this.getAttribute('data-lat'));
        var lng = parseFloat(this.getAttribute('data-lng'));
        flyToLocation(lat, lng, 18);
        el.style.display = 'none';
      });
    }
  }

  /**
   * 검색 영역 외부 클릭 시 드롭다운을 닫는다.
   * @param {Event} e
   */
  function handleDocumentClick(e) {
    var searchResults = document.getElementById('searchResults');
    if (searchResults && !searchResults.contains(e.target) && e.target.id !== 'addressInput') {
      searchResults.style.display = 'none';
    }
  }

  // ──────────────────────────────────────────────
  // 지도 클릭 처리 (필지 선택 모드)
  // ──────────────────────────────────────────────

  /**
   * 지도 클릭 시 호출. 역지오코딩 → 경계/정보 조회 → ParcelManager 추가.
   * @param {number} lat - 위도
   * @param {number} lng - 경도
   */
  function handleMapClick(lat, lng) {
    console.log('[SelectPage] 지도 클릭: lat=' + lat + ', lng=' + lng);

    // ── 1. 즉시 모의 경계 + 사이드바 추가 ──
    var tempPnu = 'T' + Date.now();
    var latD = 0.00018;
    var lngD = 0.00022;
    var mockBoundary = {
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [[[lng-lngD,lat-latD],[lng+lngD,lat-latD],[lng+lngD,lat+latD],[lng-lngD,lat+latD],[lng-lngD,lat-latD]]]
      },
      properties: {}
    };

    var layerRef = addParcelToMap(mockBoundary);
    ParcelManager.addParcel({
      pnu: tempPnu,
      address: '주소 조회중...',
      lot: '',
      category: '-',
      area: 0,
      officialPrice: 0,
      boundary: mockBoundary,
      layerRef: layerRef
    });

    // ── 2. 카카오 역지오코딩 (빠르게 주소 표시) ──
    if (window.KakaoService && KakaoService.isReady()) {
      KakaoService.reverseGeocode(lat, lng).then(function(r) {
        console.log('[SelectPage] 카카오 주소:', r.address);
        var lotStr = (r.mainNo || '') + (r.subNo ? '-' + r.subNo : '');
        ParcelManager.updateParcel(tempPnu, {
          address: r.address || '',
          lot: lotStr || r.region3 || ''
        });
      }).catch(function(e) {
        console.warn('[SelectPage] 카카오 역지오코딩 실패:', e.message);
      });
    }

    // ── 3. VWorld 역지오코딩 → 필지정보 보강 (느릴 수 있음) ──
    VworldService.reverseGeocode(lat, lng).then(function(vw) {
      console.log('[SelectPage] VWorld PNU:', vw.pnu, '주소:', vw.address);

      // PNU 업데이트
      var realPnu = vw.pnu || tempPnu;
      if (realPnu !== tempPnu) {
        var changed = ParcelManager.changePnu(tempPnu, realPnu);
        if (!changed) return; // 중복 PNU면 임시 필지 제거됨
      }

      // 주소 보강 (카카오 결과가 없었을 때)
      var current = ParcelManager.getByPnu(realPnu);
      if (current && current.address === '주소 조회중...') {
        ParcelManager.updateParcel(realPnu, {
          address: vw.address || '',
          lot: vw.lot || ''
        });
      }

      // 필지 경계 + 상세 정보
      var bP = VworldService.getParcelBoundary(realPnu).catch(function() { return null; });
      var iP = VworldService.getParcelInfo(realPnu).catch(function() { return null; });

      return Promise.all([bP, iP]).then(function(resp) {
        var boundary = resp[0];
        var info = resp[1];
        var updates = {};

        // 실제 경계로 교체
        if (boundary && boundary.geometry) {
          removeParcelFromMap(layerRef);
          var newLayer = addParcelToMap(boundary);
          updates.boundary = boundary;
          updates.layerRef = newLayer;
        }

        if (info) {
          if (info.category) updates.category = info.category;
          if (info.area) updates.area = info.area;
          if (info.officialPrice) updates.officialPrice = info.officialPrice;
          if (info.address) updates.address = info.address;
          if (info.lot) updates.lot = info.lot;
        }

        if (Object.keys(updates).length > 0) {
          ParcelManager.updateParcel(realPnu, updates);
          console.log('[SelectPage] VWorld 보강 완료:', realPnu);
        }
      });
    }).catch(function(e) {
      console.warn('[SelectPage] VWorld 전체 실패:', e.message);
      // 카카오 데이터만으로 유지 — 사이드바에는 이미 표시되어 있음
    });
  }

  // ──────────────────────────────────────────────
  // 사이드바 렌더링
  // ──────────────────────────────────────────────

  /**
   * ParcelManager 상태를 기반으로 사이드바 전체를 다시 그린다.
   */
  function renderSidebar() {
    var parcels = ParcelManager.getAll();
    var parcelListEl = document.getElementById('parcelList');
    var warningListEl = document.getElementById('warningList');
    var summaryBar = document.getElementById('summaryBar');
    var startBtn = document.getElementById('startAnalysisBtn');

    // ── 필지가 없는 경우 ──
    if (parcels.length === 0) {
      var emptyMsg = (currentMode === 'parcel')
        ? '지도에서 필지를 클릭하여 대상지를 선택하세요'
        : '지도에 자유곡선을 그려 대상지를 지정하세요';

      parcelListEl.innerHTML = '<p class="select-sidebar__empty">' + emptyMsg + '</p>';
      summaryBar.style.display = 'none';
      startBtn.style.display = 'none';
      warningListEl.innerHTML = '';
      return;
    }

    // ── 필지 목록 렌더링 ──
    var html = '';
    for (var i = 0; i < parcels.length; i++) {
      var p = parcels[i];

      html += '<div class="select-parcel" data-pnu="' + esc(p.pnu) + '">';

      // 헤더: 지번 + 제거 버튼
      html += '  <div class="select-parcel__header">';
      html += '    <span class="select-parcel__lot">' + esc(p.lot || p.address) + '</span>';
      html += '    <button class="select-parcel__remove" data-pnu="' + esc(p.pnu) + '" title="제거">';
      html += '      &#10005;';
      html += '    </button>';
      html += '  </div>';

      // 메타 정보: 지목, 면적, 편입률, 공시지가
      html += '  <div class="select-parcel__meta">';
      html += '    <span class="select-parcel__tag">' + esc(p.category) + '</span>';
      html += '    <span>' + formatArea(p.includedArea || p.area) + '</span>';

      // 편입면적이 설정된 경우 편입 비율 표시
      if (p.includedArea && p.area) {
        html += '    <span class="select-parcel__inclusion">';
        html += '      편입 ' + Math.round(p.includedArea / p.area * 100) + '%';
        html += '    </span>';
      }

      // 공시지가
      if (p.officialPrice) {
        html += '    <span>공시지가 ' + formatPrice(p.officialPrice) + '원/㎡</span>';
      }
      html += '  </div>';

      // 개별 필지 경고
      if (p.warnings && p.warnings.length > 0) {
        for (var w = 0; w < p.warnings.length; w++) {
          var warn = p.warnings[w];
          html += '  <div class="select-parcel__warning select-parcel__warning--' + warn.severity + '">';
          html += '    <span class="select-parcel__warning-icon">' + getWarningIcon(warn.severity) + '</span>';
          html += '    ' + esc(warn.message);
          html += '  </div>';
        }
      }

      html += '</div>';
    }

    parcelListEl.innerHTML = html;

    // 제거 버튼 이벤트 바인딩
    bindRemoveButtons(parcelListEl);

    // ── 취합 경고 렌더링 ──
    renderAggregatedWarnings(warningListEl);

    // ── 요약 정보 갱신 ──
    document.getElementById('totalArea').textContent = formatArea(ParcelManager.getTotalArea());
    document.getElementById('parcelCount').textContent = ParcelManager.getCount() + '건';
    summaryBar.style.display = 'block';
    startBtn.style.display = 'block';
  }

  /**
   * 필지 제거 버튼에 클릭 이벤트를 바인딩한다.
   * @param {HTMLElement} container
   */
  function bindRemoveButtons(container) {
    var removeBtns = container.querySelectorAll('.select-parcel__remove');
    for (var r = 0; r < removeBtns.length; r++) {
      removeBtns[r].addEventListener('click', function(e) {
        e.stopPropagation();
        var pnu = this.getAttribute('data-pnu');
        var removed = ParcelManager.removeParcel(pnu);
        if (removed && removed.layerRef) {
          removeParcelFromMap(removed.layerRef);
        }
      });
    }
  }

  /**
   * 전체 필지에서 취합된 경고를 유형별 중복 제거 후 렌더링한다.
   * @param {HTMLElement} warningListEl
   */
  function renderAggregatedWarnings(warningListEl) {
    var allWarnings = ParcelManager.getWarnings();

    if (allWarnings.length === 0) {
      warningListEl.innerHTML = '';
      return;
    }

    var warnHtml = '<h4 class="select-sidebar__warn-title">주의사항</h4>';
    var seen = {};

    for (var i = 0; i < allWarnings.length; i++) {
      var w = allWarnings[i];
      // 유형별 중복 제거
      if (seen[w.type]) {
        continue;
      }
      seen[w.type] = true;

      warnHtml += '<div class="select-warning select-warning--' + w.severity + '">';
      warnHtml += '  ' + getWarningIcon(w.severity) + ' ' + esc(w.message);
      warnHtml += '</div>';
    }

    warningListEl.innerHTML = warnHtml;
  }

  // ──────────────────────────────────────────────
  // 모드 전환 (필지선택 / 자유곡선)
  // ──────────────────────────────────────────────

  /**
   * 선택 모드를 전환한다.
   * @param {string} mode - 'parcel' 또는 'draw'
   */
  function setMode(mode) {
    currentMode = mode;

    // 활성 버튼 토글
    document.getElementById('modeParcel').classList.toggle('select-sidebar__mode-btn--active', mode === 'parcel');
    document.getElementById('modeDraw').classList.toggle('select-sidebar__mode-btn--active', mode === 'draw');

    var drawInfo = document.getElementById('drawInfo');

    if (mode === 'parcel') {
      // 필지 선택 모드
      if (_mapProvider !== 'kakao') {
        MapController.enableClickHandler(handleMapClick);
        MapController.setCursor('pointer');
      }

      if (window.FreeDrawController) {
        FreeDrawController.disable();
      }
      if (drawInfo) {
        drawInfo.style.display = 'none';
      }
    } else {
      // 자유곡선 모드
      if (_mapProvider !== 'kakao') {
        MapController.disableClickHandler();
        MapController.setCursor('crosshair');

        if (window.FreeDrawController) {
          FreeDrawController.enable(MapController.getMap(), handleDrawComplete);
        }
      }
      if (drawInfo) {
        drawInfo.style.display = 'block';
      }
    }

    // 안내 문구 갱신
    renderSidebar();
  }

  // ──────────────────────────────────────────────
  // 자유곡선 그리기 완료 처리
  // ──────────────────────────────────────────────

  /**
   * 자유곡선 그리기 완료 시 호출.
   * 그려진 영역과 교차하는 필지를 찾아 편입면적과 함께 추가한다.
   * @param {Object} drawnGeoJSON - 사용자가 그린 영역의 GeoJSON Feature
   */
  function handleDrawComplete(drawnGeoJSON) {
    // 그린 영역의 전체 면적
    var totalDrawnArea = turf.area(drawnGeoJSON);

    // 공간 쿼리를 위한 바운딩 박스 (turf.bbox → [w,s,e,n] 배열을 객체로 변환)
    var bboxArr = turf.bbox(drawnGeoJSON);
    var bbox = { west: bboxArr[0], south: bboxArr[1], east: bboxArr[2], north: bboxArr[3] };

    showParcelLoading(true);

    // 이전 선택 초기화
    var removed = ParcelManager.clear();
    for (var i = 0; i < removed.length; i++) {
      if (removed[i].layerRef) {
        removeParcelFromMap(removed[i].layerRef);
      }
    }

    // bbox 내 필지 조회
    VworldService.getParcelsInBbox(bbox).then(function(fc) {
      if (!fc || !fc.features) {
        showParcelLoading(false);
        return;
      }

      for (var j = 0; j < fc.features.length; j++) {
        var parcelFeature = fc.features[j];

        // 교차 영역 계산
        var intersection = null;
        try {
          intersection = turf.intersect(
            turf.featureCollection([drawnGeoJSON, parcelFeature])
          );
        } catch (e) {
          // 유효하지 않은 지오메트리는 건너뛴다
          continue;
        }

        if (!intersection) {
          continue;
        }

        var includedArea = turf.area(intersection);
        var totalParcelArea = turf.area(parcelFeature);

        // 교차 면적이 1㎡ 미만이면 무시
        if (includedArea < 1) {
          continue;
        }

        var props = parcelFeature.properties || {};
        var layerRef = addParcelToMap(parcelFeature);

        ParcelManager.addParcel({
          pnu: props.pnu || ('DRAW-' + j),
          address: props.addr || props.address || '',
          lot: props.jibun || props.lot || '',
          category: props.jimok || props.category || '대',
          area: totalParcelArea,
          includedArea: includedArea,
          officialPrice: props.jiga || props.officialPrice || 0,
          boundary: parcelFeature,
          layerRef: layerRef
        });
      }

      showParcelLoading(false);

      // 그리기 정보 패널 갱신
      var drawInfo = document.getElementById('drawInfo');
      if (drawInfo) {
        drawInfo.innerHTML = '<div class="select-draw__area">그린 영역: ' + formatArea(totalDrawnArea) + '</div>' +
          '<div class="select-draw__count">편입 필지: ' + ParcelManager.getCount() + '건</div>';
      }
    }).catch(function(err) {
      showParcelLoading(false);
      console.error('[SelectPage] 자유곡선 필지 조회 오류:', err);
    });
  }

  // ──────────────────────────────────────────────
  // 사업 유형 모달 및 분석 시작
  // ──────────────────────────────────────────────

  /**
   * 사업 유형 선택 모달을 표시한다.
   */
  function showBusinessTypeModal() {
    document.getElementById('businessTypeModal').style.display = 'flex';
  }

  /**
   * 사업 유형 확인 후 sessionStorage에 데이터를 저장하고 분석 페이지로 이동한다.
   */
  function startAnalysis() {
    // 체크된 사업 유형 수집
    var checkboxes = document.querySelectorAll('#businessTypeModal input[type="checkbox"]:checked');
    var types = [];
    for (var i = 0; i < checkboxes.length; i++) {
      types.push(checkboxes[i].value);
    }

    if (types.length === 0) {
      alert('분석할 사업 유형을 하나 이상 선택해주세요.');
      return;
    }

    // sessionStorage에 분석 데이터 저장
    sessionStorage.setItem('selectedParcels', ParcelManager.toJSON());
    sessionStorage.setItem('businessTypes', JSON.stringify(types));
    sessionStorage.setItem('analysisDate', new Date().toISOString().slice(0, 10));

    console.info('[SelectPage] 분석 시작 — 필지 ' + ParcelManager.getCount() + '건, 사업유형 ' + types.length + '개');

    // 분석 페이지로 이동
    window.location.href = 'analysis.html';
  }

  // ──────────────────────────────────────────────
  // 유틸리티 함수
  // ──────────────────────────────────────────────

  /**
   * HTML 이스케이프.
   * @param {string} str
   * @returns {string}
   */
  function esc(str) {
    if (!str) {
      return '';
    }
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * 면적을 ㎡ + 평 형식으로 포맷한다.
   * @param {number} sqm - 제곱미터
   * @returns {string}
   */
  function formatArea(sqm) {
    if (!sqm || isNaN(sqm)) {
      return '-';
    }
    var pyeong = sqm / 3.3058;
    return Math.round(sqm).toLocaleString('ko-KR') + '㎡ (약 ' + Math.round(pyeong).toLocaleString('ko-KR') + '평)';
  }

  /**
   * 가격을 천단위 콤마 형식으로 포맷한다.
   * @param {number} price
   * @returns {string}
   */
  function formatPrice(price) {
    if (!price || isNaN(price)) {
      return '-';
    }
    return Number(price).toLocaleString('ko-KR');
  }

  /**
   * 경고 심각도에 따른 아이콘을 반환한다.
   * @param {string} severity - 'high' | 'medium' | 'low'
   * @returns {string}
   */
  function getWarningIcon(severity) {
    if (severity === 'high') {
      return '&#128308;'; // 빨간 원
    }
    if (severity === 'medium') {
      return '&#128993;'; // 노란 원
    }
    return '&#128309;'; // 파란 원
  }

  /**
   * 지도 위 로딩 상태를 표시/숨김한다.
   * @param {boolean} show
   */
  function showParcelLoading(show) {
    var mapEl = document.getElementById('mapContainer');
    if (show) {
      mapEl.classList.add('select-page__map--loading');
    } else {
      mapEl.classList.remove('select-page__map--loading');
    }
  }

  /**
   * 검색 버튼의 로딩 상태를 표시/해제한다.
   * @param {boolean} show
   */
  function showSearchLoading(show) {
    var btn = document.getElementById('searchBtn');
    if (show) {
      btn.disabled = true;
      btn.textContent = '검색중...';
    } else {
      btn.disabled = false;
      btn.textContent = '검색';
    }
  }

  // ──────────────────────────────────────────────
  // DOM 준비 후 초기화 (카카오 SDK 비동기 로드 대응)
  // ──────────────────────────────────────────────
  var _initialized = false;

  function tryInit() {
    if (_initialized) return;

    // 카카오 모드인데 SDK가 아직 로드되지 않았으면 대기
    if (_mapProvider === 'kakao' && _config.KAKAO_JS_KEY) {
      if (typeof kakao === 'undefined' || !kakao.maps || !kakao.maps.services) {
        // 최대 5초 대기 후 Leaflet 폴백
        if (!tryInit._retries) tryInit._retries = 0;
        tryInit._retries++;
        if (tryInit._retries < 25) {
          setTimeout(tryInit, 200);
          return;
        }
        console.warn('[SelectPage] 카카오 SDK 로드 타임아웃 — Leaflet 폴백');
        _mapProvider = 'osm';
      }
    }

    _initialized = true;
    init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryInit);
  } else {
    tryInit();
  }

})();
