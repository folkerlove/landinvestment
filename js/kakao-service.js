// js/kakao-service.js
// 카카오맵 SDK + 카카오 로컬(주소/장소) API 래퍼
// 의존성: Kakao Maps JavaScript SDK (CDN), config.js (APP_CONFIG)
(function() {
  'use strict';

  // ── 내부 상태 ──
  var _sdkReady = false;
  var _map = null;           // kakao.maps.Map 인스턴스
  var _geocoder = null;      // kakao.maps.services.Geocoder
  var _places = null;        // kakao.maps.services.Places
  var _markers = [];         // 마커 배열
  var _overlays = [];        // 커스텀 오버레이 배열
  var _polygons = [];        // 폴리곤 배열

  // ── SDK 로드 확인 ──

  /**
   * 카카오맵 SDK 로드 상태를 확인하고 서비스 객체를 초기화한다.
   * @returns {boolean} SDK 사용 가능 여부
   */
  function ensureSdk() {
    if (_sdkReady) return true;

    if (typeof kakao !== 'undefined' && kakao.maps) {
      // services, drawing 등 라이브러리가 로드될 때까지 대기
      if (kakao.maps.services) {
        _geocoder = new kakao.maps.services.Geocoder();
        _places = new kakao.maps.services.Places();
        _sdkReady = true;
        console.log('[KakaoService] SDK 초기화 완료');
        return true;
      }
    }

    console.warn('[KakaoService] SDK가 아직 로드되지 않았습니다');
    return false;
  }

  // ── 공개 API ──

  window.KakaoService = {

    /**
     * SDK 로드 완료 여부
     * @returns {boolean}
     */
    isReady: function() {
      return ensureSdk();
    },

    /**
     * 카카오맵을 지정된 DOM 컨테이너에 초기화한다.
     * @param {string} containerId - DOM 요소 ID
     * @param {Object} [options] - {center: [lat, lng], level: number}
     * @returns {Object|null} kakao.maps.Map 인스턴스
     */
    initMap: function(containerId, options) {
      if (!ensureSdk()) return null;

      var cfg = window.APP_CONFIG || {};
      var center = (options && options.center) || cfg.MAP_DEFAULT_CENTER || [37.5665, 126.978];
      var level = (options && options.level) || (20 - (cfg.MAP_DEFAULT_ZOOM || 15)); // Leaflet zoom → Kakao level 변환

      var container = document.getElementById(containerId);
      if (!container) {
        console.error('[KakaoService] 컨테이너를 찾을 수 없습니다: #' + containerId);
        return null;
      }

      var mapOptions = {
        center: new kakao.maps.LatLng(center[0], center[1]),
        level: level
      };

      _map = new kakao.maps.Map(container, mapOptions);

      // 지도 컨트롤 추가
      _map.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT);
      _map.addControl(new kakao.maps.MapTypeControl(), kakao.maps.ControlPosition.TOPRIGHT);

      console.log('[KakaoService] 카카오맵 초기화 완료 — 컨테이너: #' + containerId);
      return _map;
    },

    /**
     * 카카오맵 인스턴스 반환
     * @returns {Object|null}
     */
    getMap: function() {
      return _map;
    },

    /**
     * 지정 좌표로 부드럽게 이동
     * @param {number} lat - 위도
     * @param {number} lng - 경도
     * @param {number} [level] - 카카오 줌 레벨 (1~14, 작을수록 확대)
     */
    panTo: function(lat, lng, level) {
      if (!_map) return;
      var moveLatLng = new kakao.maps.LatLng(lat, lng);
      _map.panTo(moveLatLng);
      if (level) {
        _map.setLevel(level);
      }
    },

    /**
     * 주소 검색 (카카오 로컬 API - 주소 → 좌표)
     * 도로명주소, 지번주소, 키워드 모두 지원
     * @param {string} query - 검색어
     * @returns {Promise<Array>} [{lat, lng, address, roadAddress, placeName}]
     */
    geocode: function(query) {
      if (!ensureSdk()) {
        return Promise.reject(new Error('[KakaoService] SDK 미로드'));
      }
      if (!query || typeof query !== 'string') {
        return Promise.reject(new Error('[KakaoService] 검색어가 비어 있습니다'));
      }

      console.log('[KakaoService] 주소 검색:', query);

      return new Promise(function(resolve, reject) {
        // 1차: 주소 검색
        _geocoder.addressSearch(query, function(result, status) {
          if (status === kakao.maps.services.Status.OK && result.length > 0) {
            var mapped = [];
            for (var i = 0; i < result.length; i++) {
              var r = result[i];
              mapped.push({
                lat: parseFloat(r.y),
                lng: parseFloat(r.x),
                address: r.address ? r.address.address_name : query,
                roadAddress: r.road_address ? r.road_address.address_name : '',
                placeName: '',
                // 행정동 코드 (PNU 생성에 활용 가능)
                bCode: r.address ? r.address.b_code : '',
                hCode: r.address ? r.address.h_code : ''
              });
            }
            resolve(mapped);
          } else {
            // 2차: 키워드 장소 검색 폴백
            _places.keywordSearch(query, function(pResult, pStatus) {
              if (pStatus === kakao.maps.services.Status.OK && pResult.length > 0) {
                var pMapped = [];
                for (var j = 0; j < Math.min(pResult.length, 5); j++) {
                  var p = pResult[j];
                  pMapped.push({
                    lat: parseFloat(p.y),
                    lng: parseFloat(p.x),
                    address: p.address_name || '',
                    roadAddress: p.road_address_name || '',
                    placeName: p.place_name || ''
                  });
                }
                resolve(pMapped);
              } else {
                resolve([]);
              }
            });
          }
        });
      });
    },

    /**
     * 좌표 → 주소 역지오코딩 (카카오)
     * @param {number} lat - 위도
     * @param {number} lng - 경도
     * @returns {Promise<Object>} {address, roadAddress, bCode, hCode}
     */
    reverseGeocode: function(lat, lng) {
      if (!ensureSdk()) {
        return Promise.reject(new Error('[KakaoService] SDK 미로드'));
      }

      console.log('[KakaoService] 역지오코딩: lat=' + lat + ', lng=' + lng);

      return new Promise(function(resolve, reject) {
        _geocoder.coord2Address(lng, lat, function(result, status) {
          if (status === kakao.maps.services.Status.OK && result.length > 0) {
            var r = result[0];
            resolve({
              address: r.address ? r.address.address_name : '',
              roadAddress: r.road_address ? r.road_address.address_name : '',
              bCode: r.address ? r.address.b_code : '',
              hCode: r.address ? r.address.h_code : '',
              region1: r.address ? r.address.region_1depth_name : '',
              region2: r.address ? r.address.region_2depth_name : '',
              region3: r.address ? r.address.region_3depth_name : '',
              mainNo: r.address ? r.address.main_address_no : '',
              subNo: r.address ? r.address.sub_address_no : ''
            });
          } else {
            reject(new Error('[KakaoService] 역지오코딩 결과 없음'));
          }
        });
      });
    },

    /**
     * 마커 추가
     * @param {number} lat - 위도
     * @param {number} lng - 경도
     * @param {Object} [options] - {title, clickable, infoContent}
     * @returns {Object} kakao.maps.Marker
     */
    addMarker: function(lat, lng, options) {
      if (!_map) return null;
      var opts = options || {};

      var marker = new kakao.maps.Marker({
        map: _map,
        position: new kakao.maps.LatLng(lat, lng),
        title: opts.title || '',
        clickable: opts.clickable !== false
      });

      // 인포윈도우
      if (opts.infoContent) {
        var infowindow = new kakao.maps.InfoWindow({
          content: '<div style="padding:8px;font-size:13px;">' + opts.infoContent + '</div>'
        });
        kakao.maps.event.addListener(marker, 'click', function() {
          infowindow.open(_map, marker);
        });
      }

      _markers.push(marker);
      return marker;
    },

    /**
     * 모든 마커 제거
     */
    clearMarkers: function() {
      for (var i = 0; i < _markers.length; i++) {
        _markers[i].setMap(null);
      }
      _markers = [];
    },

    /**
     * 폴리곤 추가 (필지 경계 표시용)
     * @param {Array} path - [[lat, lng], ...] 좌표 배열
     * @param {Object} [options] - {strokeColor, strokeWeight, fillColor, fillOpacity}
     * @returns {Object} kakao.maps.Polygon
     */
    addPolygon: function(path, options) {
      if (!_map || !path || path.length < 3) return null;
      var opts = options || {};

      var kakaoPath = [];
      for (var i = 0; i < path.length; i++) {
        kakaoPath.push(new kakao.maps.LatLng(path[i][0], path[i][1]));
      }

      var polygon = new kakao.maps.Polygon({
        map: _map,
        path: kakaoPath,
        strokeWeight: opts.strokeWeight || 2,
        strokeColor: opts.strokeColor || '#3182ce',
        strokeOpacity: opts.strokeOpacity || 0.8,
        fillColor: opts.fillColor || '#3182ce',
        fillOpacity: opts.fillOpacity || 0.15
      });

      _polygons.push(polygon);
      return polygon;
    },

    /**
     * GeoJSON Feature의 좌표를 카카오맵 폴리곤으로 변환하여 추가
     * @param {Object} geojson - GeoJSON Feature (Polygon 타입)
     * @param {Object} [options] - 스타일 옵션
     * @returns {Object|null} kakao.maps.Polygon
     */
    addGeoJsonPolygon: function(geojson, options) {
      if (!geojson || !geojson.geometry) return null;

      var coords = geojson.geometry.coordinates;
      if (!coords || coords.length === 0) return null;

      // GeoJSON은 [lng, lat] 순서 → [lat, lng]으로 변환
      var ring = coords[0]; // 외곽 링
      var path = [];
      for (var i = 0; i < ring.length; i++) {
        path.push([ring[i][1], ring[i][0]]);
      }

      return this.addPolygon(path, options);
    },

    /**
     * 특정 폴리곤 제거
     * @param {Object} polygon - kakao.maps.Polygon
     */
    removePolygon: function(polygon) {
      if (!polygon) return;
      polygon.setMap(null);
      var idx = _polygons.indexOf(polygon);
      if (idx !== -1) _polygons.splice(idx, 1);
    },

    /**
     * 모든 폴리곤 제거
     */
    clearPolygons: function() {
      for (var i = 0; i < _polygons.length; i++) {
        _polygons[i].setMap(null);
      }
      _polygons = [];
    },

    /**
     * 클릭 이벤트 핸들러 등록
     * @param {Function} callback - function(lat, lng) 형태
     */
    onMapClick: function(callback) {
      if (!_map || typeof callback !== 'function') return;

      kakao.maps.event.addListener(_map, 'click', function(mouseEvent) {
        var latlng = mouseEvent.latLng;
        callback(latlng.getLat(), latlng.getLng());
      });
    },

    /**
     * 맵의 현재 바운드 반환
     * @returns {Object|null} {west, south, east, north}
     */
    getBounds: function() {
      if (!_map) return null;
      var bounds = _map.getBounds();
      var sw = bounds.getSouthWest();
      var ne = bounds.getNorthEast();
      return {
        west: sw.getLng(),
        south: sw.getLat(),
        east: ne.getLng(),
        north: ne.getLat()
      };
    },

    /**
     * 여러 좌표를 포함하도록 맵 범위 조절
     * @param {Array} points - [[lat, lng], ...] 좌표 배열
     */
    fitBounds: function(points) {
      if (!_map || !points || points.length === 0) return;

      var bounds = new kakao.maps.LatLngBounds();
      for (var i = 0; i < points.length; i++) {
        bounds.extend(new kakao.maps.LatLng(points[i][0], points[i][1]));
      }
      _map.setBounds(bounds);
    },

    /**
     * 맵 크기 재계산 (컨테이너 크기 변경 후 호출)
     */
    relayout: function() {
      if (_map) {
        _map.relayout();
      }
    }
  };

})();
