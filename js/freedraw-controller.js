/**
 * freedraw-controller.js
 * Leaflet 마우스 이벤트 기반 자유곡선 그리기
 *
 * 의존성: Leaflet (전역 L), Turf.js (전역 turf)
 *
 * 사용법:
 *   FreeDrawController.enable(mapInstance, onComplete);
 *   FreeDrawController.disable();
 *
 * onComplete(geojsonFeature) — 닫힌 폴리곤 GeoJSON Feature
 */
(function() {
  'use strict';

  var _map = null;           // Leaflet 맵 참조
  var _enabled = false;      // 활성 상태
  var _drawing = false;      // 현재 그리기 중
  var _points = [];          // 수집된 LatLng 배열
  var _polyline = null;      // 진행 중 폴리라인 레이어
  var _polygon = null;       // 완성된 폴리곤 레이어
  var _onComplete = null;    // 콜백

  // ── 스타일 ──
  var LINE_STYLE = {
    color: '#E53E3E',
    weight: 3,
    opacity: 0.8,
    dashArray: '6 4'
  };

  var POLYGON_STYLE = {
    color: '#E53E3E',
    fillColor: '#E53E3E',
    fillOpacity: 0.12,
    weight: 2,
    dashArray: '8 4'
  };

  // ── 이벤트 핸들러 ──

  function onMouseDown(e) {
    if (!_enabled) return;

    // 오른쪽 버튼이나 Ctrl 무시
    if (e.originalEvent.button !== 0) return;

    _drawing = true;
    _points = [e.latlng];

    // 이전 폴리곤 제거
    clearLayers();

    // 드래그 비활성화 (그리기 중 지도 이동 방지)
    _map.dragging.disable();

    // 진행 중 폴리라인 생성
    _polyline = L.polyline(_points, LINE_STYLE).addTo(_map);
  }

  function onMouseMove(e) {
    if (!_drawing || !_enabled) return;

    _points.push(e.latlng);

    // 폴리라인 업데이트
    if (_polyline) {
      _polyline.setLatLngs(_points);
    }
  }

  function onMouseUp(e) {
    if (!_drawing || !_enabled) return;

    _drawing = false;

    // 드래그 재활성화
    _map.dragging.enable();

    // 최소 포인트 수 체크 (너무 적으면 유효한 폴리곤 불가)
    if (_points.length < 10) {
      clearLayers();
      console.warn('[FreeDrawController] 포인트가 너무 적습니다 (' + _points.length + '개). 더 넓게 그려주세요.');
      return;
    }

    // 폴리라인 제거
    if (_polyline) {
      _map.removeLayer(_polyline);
      _polyline = null;
    }

    // 포인트를 단순화 (Douglas-Peucker)
    var simplified = simplifyPoints(_points, 0.00005);

    // 폴리곤 닫기 (첫점 = 끝점)
    var coords = [];
    for (var i = 0; i < simplified.length; i++) {
      coords.push([simplified[i].lng, simplified[i].lat]);
    }
    // 닫기
    if (coords.length > 0) {
      coords.push(coords[0]);
    }

    // GeoJSON Feature 생성
    var geojsonFeature = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: [coords]
      }
    };

    // 유효성 검사 (Turf.js kinks — 자기교차 확인)
    var valid = true;
    if (typeof turf !== 'undefined') {
      try {
        var kinks = turf.kinks(geojsonFeature);
        if (kinks && kinks.features && kinks.features.length > 0) {
          // 자기교차 발견 — convex hull로 대체
          console.warn('[FreeDrawController] 자기교차 폴리곤 감지, convex hull로 대체합니다');
          var hull = turf.convex(turf.explode(geojsonFeature));
          if (hull) {
            geojsonFeature = hull;
          }
        }
      } catch (err) {
        console.warn('[FreeDrawController] 유효성 검사 오류:', err.message);
      }
    }

    // 완성 폴리곤 렌더링
    _polygon = L.geoJSON(geojsonFeature, {
      style: function() { return POLYGON_STYLE; }
    }).addTo(_map);

    // 콜백 호출
    if (typeof _onComplete === 'function') {
      _onComplete(geojsonFeature);
    }
  }

  // ── 유틸리티 ──

  /**
   * Douglas-Peucker 알고리즘으로 포인트 단순화
   * @param {Array} points - LatLng 배열
   * @param {number} tolerance - 허용 오차 (도 단위)
   * @returns {Array} 단순화된 LatLng 배열
   */
  function simplifyPoints(points, tolerance) {
    if (points.length <= 2) return points;

    // 가장 먼 점 찾기
    var maxDist = 0;
    var maxIdx = 0;
    var first = points[0];
    var last = points[points.length - 1];

    for (var i = 1; i < points.length - 1; i++) {
      var d = perpendicularDist(points[i], first, last);
      if (d > maxDist) {
        maxDist = d;
        maxIdx = i;
      }
    }

    if (maxDist > tolerance) {
      var left = simplifyPoints(points.slice(0, maxIdx + 1), tolerance);
      var right = simplifyPoints(points.slice(maxIdx), tolerance);
      return left.slice(0, left.length - 1).concat(right);
    } else {
      return [first, last];
    }
  }

  /**
   * 점에서 두 점이 이루는 직선까지의 수직 거리 (위경도 근사)
   */
  function perpendicularDist(point, lineStart, lineEnd) {
    var dx = lineEnd.lng - lineStart.lng;
    var dy = lineEnd.lat - lineStart.lat;

    if (dx === 0 && dy === 0) {
      dx = point.lng - lineStart.lng;
      dy = point.lat - lineStart.lat;
      return Math.sqrt(dx * dx + dy * dy);
    }

    var t = ((point.lng - lineStart.lng) * dx + (point.lat - lineStart.lat) * dy) / (dx * dx + dy * dy);
    t = Math.max(0, Math.min(1, t));

    var closestLng = lineStart.lng + t * dx;
    var closestLat = lineStart.lat + t * dy;

    var dLng = point.lng - closestLng;
    var dLat = point.lat - closestLat;

    return Math.sqrt(dLng * dLng + dLat * dLat);
  }

  /**
   * 진행 중/완성 레이어 모두 제거
   */
  function clearLayers() {
    if (_polyline && _map) {
      _map.removeLayer(_polyline);
      _polyline = null;
    }
    if (_polygon && _map) {
      _map.removeLayer(_polygon);
      _polygon = null;
    }
  }

  // ── 공개 API ──

  window.FreeDrawController = {

    /**
     * 자유곡선 모드 활성화
     * @param {Object} map - Leaflet 맵 인스턴스
     * @param {Function} onComplete - 그리기 완료 콜백 function(geojsonFeature)
     */
    enable: function(map, onComplete) {
      if (!map) {
        console.error('[FreeDrawController] Leaflet 맵 인스턴스가 필요합니다');
        return;
      }

      _map = map;
      _onComplete = onComplete || null;
      _enabled = true;

      // 이벤트 바인딩
      _map.on('mousedown', onMouseDown);
      _map.on('mousemove', onMouseMove);
      _map.on('mouseup', onMouseUp);

      console.info('[FreeDrawController] 자유곡선 모드 활성화');
    },

    /**
     * 자유곡선 모드 비활성화
     */
    disable: function() {
      _enabled = false;
      _drawing = false;

      if (_map) {
        _map.off('mousedown', onMouseDown);
        _map.off('mousemove', onMouseMove);
        _map.off('mouseup', onMouseUp);
        _map.dragging.enable();
      }

      clearLayers();
      _points = [];

      console.info('[FreeDrawController] 자유곡선 모드 비활성화');
    },

    /**
     * 마지막으로 그린 폴리곤의 GeoJSON 반환
     * @returns {Object|null} GeoJSON Feature 또는 null
     */
    getLastDrawn: function() {
      if (!_polygon) return null;

      var geojson = _polygon.toGeoJSON();
      if (geojson.features && geojson.features.length > 0) {
        return geojson.features[0];
      }
      return geojson;
    },

    /**
     * 그리기 레이어 초기화
     */
    clear: function() {
      clearLayers();
      _points = [];
    },

    /**
     * 활성 상태 반환
     * @returns {boolean}
     */
    isEnabled: function() {
      return _enabled;
    }
  };

})();
