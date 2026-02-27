// site/js/map-controller.js
// Leaflet 지도 인스턴스 관리 — 필지 선택, 오버레이, 테마 대응
// 의존성: Leaflet (CDN), VworldService (vworld-service.js)
(function() {
  'use strict';

  // ── 내부 상태 ──
  var _map = null;               // Leaflet 맵 인스턴스
  var _tileLayer = null;         // 기본 타일 레이어
  var _cadastralLayer = null;    // 지적도 WMS 오버레이 레이어
  var _parcelLayers = [];        // 선택된 필지 레이어 배열
  var _drawnLayers = [];         // 사용자 직접 그린 레이어 배열
  var _clickHandler = null;      // 현재 클릭 핸들러 함수
  var _containerId = '';         // 맵 컨테이너 DOM ID

  // ── 스타일 상수 ──
  var STYLES = {
    selected: {
      color: '#3182ce',
      fillColor: '#3182ce',
      fillOpacity: 0.15,
      weight: 2
    },
    hover: {
      color: '#2F855A',
      fillColor: '#2F855A',
      fillOpacity: 0.1,
      weight: 1.5
    },
    drawn: {
      color: '#E53E3E',
      fillColor: '#E53E3E',
      fillOpacity: 0.1,
      weight: 2,
      dashArray: '8 4'
    }
  };

  // ── 다크 테마 목록 (타일 인버트 적용 대상) ──
  var DARK_THEMES = ['dopamine', 'frost', 'clubroom', 'midnight-neon'];

  // ── 기본 설정 ──
  var DEFAULT_CENTER = [37.5665, 126.978]; // 서울 시청
  var DEFAULT_ZOOM = 15;

  // ── 유틸리티 ──

  /**
   * 현재 테마가 다크 테마인지 판별
   * @returns {boolean}
   */
  function isDarkTheme() {
    var theme = document.documentElement.getAttribute('data-theme') || '';
    for (var i = 0; i < DARK_THEMES.length; i++) {
      if (DARK_THEMES[i] === theme) {
        return true;
      }
    }
    return false;
  }

  /**
   * 타일 레이어에 다크 모드 CSS 필터 적용/해제
   */
  function applyTileFilter() {
    if (!_tileLayer) return;

    var container = _tileLayer.getContainer();
    if (!container) return;

    if (isDarkTheme()) {
      container.style.filter = 'invert(1) hue-rotate(180deg) brightness(0.85) contrast(1.1)';
    } else {
      container.style.filter = '';
    }
  }

  /**
   * 맵 클릭 이벤트 내부 핸들러
   * @param {Object} e - Leaflet 이벤트 객체
   */
  function onMapClick(e) {
    if (typeof _clickHandler === 'function') {
      _clickHandler(e.latlng.lat, e.latlng.lng);
    }
  }

  /**
   * 지적도 WMS 오버레이 레이어 추가
   */
  function addCadastralOverlay() {
    if (!window.VworldService) return;

    var wmsUrl = window.VworldService.getCadastralWmsUrl();
    if (!wmsUrl || !_map) return;

    // L.tileLayer.wms로 지적도 오버레이 추가
    if (typeof L !== 'undefined' && L.tileLayer && L.tileLayer.wms) {
      _cadastralLayer = L.tileLayer.wms(wmsUrl, {
        layers: 'lp_pa_cbnd_bubun',
        format: 'image/png',
        transparent: true,
        opacity: 0.6,
        attribution: '지적도 &copy; 브이월드'
      }).addTo(_map);
      console.log('[MapController] 지적도 WMS 오버레이 추가 완료');
    }
  }

  /**
   * GeoJSON 스타일 객체 병합
   * @param {Object} defaults - 기본 스타일
   * @param {Object} overrides - 사용자 지정 스타일
   * @returns {Object} 병합된 스타일
   */
  function mergeStyles(defaults, overrides) {
    if (!overrides) return defaults;
    var result = {};
    var key;
    for (key in defaults) {
      if (defaults.hasOwnProperty(key)) {
        result[key] = defaults[key];
      }
    }
    for (key in overrides) {
      if (overrides.hasOwnProperty(key)) {
        result[key] = overrides[key];
      }
    }
    return result;
  }

  // ── 공개 API ──

  window.MapController = {

    /**
     * 지도 초기화
     * @param {string} containerId - 맵을 렌더링할 DOM 요소 ID
     */
    init: function(containerId) {
      if (typeof L === 'undefined') {
        console.error('[MapController] Leaflet 라이브러리가 로드되지 않았습니다');
        return;
      }

      _containerId = containerId;

      // 기존 맵이 있으면 제거
      if (_map) {
        _map.remove();
        _map = null;
      }

      // 맵 인스턴스 생성
      _map = L.map(containerId, {
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
        zoomControl: true,
        attributionControl: true
      });

      // 타일 레이어 추가
      var tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      var tileAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

      if (window.VworldService) {
        tileUrl = window.VworldService.getTileUrl();
        if (window.VworldService.hasApiKey()) {
          tileAttribution = '&copy; <a href="https://www.vworld.kr">브이월드</a>';
        }
      }

      _tileLayer = L.tileLayer(tileUrl, {
        maxZoom: 19,
        attribution: tileAttribution
      }).addTo(_map);

      // 지적도 WMS 오버레이 추가 (API 키가 있는 경우)
      addCadastralOverlay();

      // 클릭 핸들러 등록
      _map.on('click', onMapClick);

      // 다크 테마 필터 적용 (타일 레이어 로드 후)
      _tileLayer.on('load', function() {
        applyTileFilter();
      });
      // 초기 적용 시도
      setTimeout(applyTileFilter, 500);

      // 테마 변경 이벤트 리스닝
      window.addEventListener('themechange', function() {
        window.MapController.onThemeChange();
      });

      console.log('[MapController] 지도 초기화 완료 — 컨테이너: #' + containerId);
    },

    /**
     * 지정 좌표로 부드럽게 이동
     * @param {number} lat - 위도
     * @param {number} lng - 경도
     * @param {number} [zoom] - 줌 레벨 (기본: 현재 줌)
     */
    flyTo: function(lat, lng, zoom) {
      if (!_map) {
        console.warn('[MapController] 맵이 초기화되지 않았습니다');
        return;
      }
      var targetZoom = zoom || _map.getZoom();
      _map.flyTo([lat, lng], targetZoom, {
        duration: 1.5
      });
    },

    /**
     * 필지 GeoJSON 폴리곤 레이어 추가 (선택 스타일)
     * @param {Object} geojson - GeoJSON Feature 또는 FeatureCollection
     * @param {Object} [options] - 스타일 옵션 {color, fillColor, fillOpacity, weight}
     * @returns {Object|null} Leaflet 레이어 참조 (제거 시 사용)
     */
    addParcelLayer: function(geojson, options) {
      if (!_map || !geojson) {
        console.warn('[MapController] 맵 또는 GeoJSON 데이터가 없습니다');
        return null;
      }

      var style = mergeStyles(STYLES.selected, options);

      var layer = L.geoJSON(geojson, {
        style: function() {
          return style;
        },
        onEachFeature: function(feature, lyr) {
          // 호버 효과
          lyr.on('mouseover', function() {
            lyr.setStyle(STYLES.hover);
          });
          lyr.on('mouseout', function() {
            lyr.setStyle(style);
          });

          // 팝업 — 필지 속성 표시
          var props = feature.properties || {};
          var popupContent = '';
          if (props.address) {
            popupContent += '<strong>주소:</strong> ' + props.address + '<br>';
          }
          if (props.pnu) {
            popupContent += '<strong>PNU:</strong> ' + props.pnu + '<br>';
          }
          if (props.category) {
            popupContent += '<strong>지목:</strong> ' + props.category + '<br>';
          }
          if (props.area) {
            popupContent += '<strong>면적:</strong> ' + props.area + '㎡<br>';
          }
          if (props.officialPrice) {
            popupContent += '<strong>공시지가:</strong> '
              + Number(props.officialPrice).toLocaleString() + '원/㎡';
          }
          if (popupContent) {
            lyr.bindPopup(popupContent);
          }
        }
      }).addTo(_map);

      _parcelLayers.push(layer);
      console.log('[MapController] 필지 레이어 추가 — 현재 ' + _parcelLayers.length + '개');

      return layer;
    },

    /**
     * 특정 필지 레이어 제거
     * @param {Object} layerRef - addParcelLayer 에서 반환된 레이어 참조
     */
    removeParcelLayer: function(layerRef) {
      if (!_map || !layerRef) return;

      _map.removeLayer(layerRef);

      // 내부 배열에서도 제거
      var idx = _parcelLayers.indexOf(layerRef);
      if (idx !== -1) {
        _parcelLayers.splice(idx, 1);
      }
      console.log('[MapController] 필지 레이어 제거 — 남은 ' + _parcelLayers.length + '개');
    },

    /**
     * 모든 필지 레이어 제거
     */
    clearAllParcels: function() {
      if (!_map) return;

      for (var i = 0; i < _parcelLayers.length; i++) {
        _map.removeLayer(_parcelLayers[i]);
      }
      _parcelLayers = [];
      console.log('[MapController] 모든 필지 레이어 제거 완료');
    },

    /**
     * 클릭 핸들러 활성화
     * @param {Function} callback - function(lat, lng) 형태의 콜백
     */
    enableClickHandler: function(callback) {
      if (typeof callback !== 'function') {
        console.warn('[MapController] 유효한 콜백 함수를 전달해주세요');
        return;
      }
      _clickHandler = callback;
      console.log('[MapController] 클릭 핸들러 활성화');
    },

    /**
     * 클릭 핸들러 비활성화 (그리기 모드 등)
     */
    disableClickHandler: function() {
      _clickHandler = null;
      console.log('[MapController] 클릭 핸들러 비활성화');
    },

    /**
     * Leaflet 맵 인스턴스 직접 반환
     * @returns {Object|null} Leaflet 맵 인스턴스
     */
    getMap: function() {
      return _map;
    },

    /**
     * 맵 컨테이너 커서 스타일 변경
     * @param {string} cursor - CSS cursor 값 ('crosshair', 'pointer', 'default' 등)
     */
    setCursor: function(cursor) {
      if (!_map) return;
      var container = _map.getContainer();
      if (container) {
        container.style.cursor = cursor || '';
      }
    },

    /**
     * 사용자가 그린 폴리곤 레이어 추가 (빨간 점선 스타일)
     * @param {Object} geojson - GeoJSON Feature 또는 FeatureCollection
     * @returns {Object|null} Leaflet 레이어 참조
     */
    addDrawnLayer: function(geojson) {
      if (!_map || !geojson) {
        console.warn('[MapController] 맵 또는 GeoJSON 데이터가 없습니다');
        return null;
      }

      var layer = L.geoJSON(geojson, {
        style: function() {
          return STYLES.drawn;
        }
      }).addTo(_map);

      _drawnLayers.push(layer);
      console.log('[MapController] 그리기 레이어 추가 — 현재 ' + _drawnLayers.length + '개');

      return layer;
    },

    /**
     * 특정 그리기 레이어 제거
     * @param {Object} layerRef - addDrawnLayer 에서 반환된 레이어 참조
     */
    removeDrawnLayer: function(layerRef) {
      if (!_map || !layerRef) return;

      _map.removeLayer(layerRef);

      var idx = _drawnLayers.indexOf(layerRef);
      if (idx !== -1) {
        _drawnLayers.splice(idx, 1);
      }
      console.log('[MapController] 그리기 레이어 제거 — 남은 ' + _drawnLayers.length + '개');
    },

    /**
     * 모든 선택된 필지가 보이도록 맵 범위 조절
     */
    fitToSelection: function() {
      if (!_map) return;

      var allLayers = _parcelLayers.concat(_drawnLayers);
      if (allLayers.length === 0) {
        console.warn('[MapController] 표시할 레이어가 없습니다');
        return;
      }

      // 모든 레이어의 bounds 합산
      var bounds = null;
      for (var i = 0; i < allLayers.length; i++) {
        var layerBounds = allLayers[i].getBounds();
        if (layerBounds && layerBounds.isValid()) {
          if (!bounds) {
            bounds = L.latLngBounds(layerBounds.getSouthWest(), layerBounds.getNorthEast());
          } else {
            bounds.extend(layerBounds);
          }
        }
      }

      if (bounds && bounds.isValid()) {
        _map.fitBounds(bounds, { padding: [40, 40], maxZoom: 18 });
        console.log('[MapController] 선택 영역에 맞춰 뷰 조절 완료');
      }
    },

    /**
     * 테마 변경 시 타일 필터 재적용
     * ThemeManager의 'themechange' 이벤트에 연결
     */
    onThemeChange: function() {
      applyTileFilter();
      console.log('[MapController] 테마 변경 감지 — 타일 필터 갱신 (다크: ' + isDarkTheme() + ')');
    }
  };

})();
