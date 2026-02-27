// site/js/vworld-service.js
// 브이월드(Vworld) API 래퍼 — 한국 지적/공간 데이터 서비스
// API 키가 없으면 OpenStreetMap + 모의 데이터로 데모 모드 동작
(function() {
  'use strict';

  // ── 내부 상태 ──
  var _apiKey = '';

  // ── 지목 코드 목록 (데모용) ──
  var LAND_CATEGORIES = ['대', '전', '답', '임', '공장용지', '잡종지'];

  // ── 유틸리티 ──

  /** 주어진 범위 내 랜덤 정수 반환 */
  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /** 주어진 범위 내 랜덤 실수 반환 (소수점 2자리) */
  function randomFloat(min, max) {
    return Math.round((Math.random() * (max - min) + min) * 100) / 100;
  }

  /** 배열에서 랜덤 요소 선택 */
  function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /**
   * 위경도 기반 가짜 PNU 코드 생성
   * 실제 PNU는 시도(2)+시군구(3)+읍면동(3)+리(2)+산(1)+본번(4)+부번(4) = 19자리
   * 데모에서는 좌표 기반 해시로 생성
   */
  function generateMockPnu(lat, lng) {
    var latPart = Math.abs(Math.round(lat * 10000)).toString().slice(0, 5);
    var lngPart = Math.abs(Math.round(lng * 10000)).toString().slice(0, 5);
    // 서울 기본 시도코드(11) + 강남구 유사코드 + 좌표 기반 번지
    return '11' + '680' + latPart.slice(0, 3) + '10' + '1' + lngPart.slice(0, 4) + latPart.slice(3, 5) + '00';
  }

  /**
   * 좌표 중심으로 직사각형 필지 GeoJSON 폴리곤 생성
   * @param {number} lat - 중심 위도
   * @param {number} lng - 중심 경도
   * @param {number} widthM - 가로 길이 (미터)
   * @param {number} heightM - 세로 길이 (미터)
   * @returns {Object} GeoJSON Feature
   */
  function createRectParcel(lat, lng, widthM, heightM) {
    // 위도 1도 ≈ 111,320m, 경도 1도 ≈ 111,320 * cos(lat)m
    var latDeg = (heightM / 2) / 111320;
    var lngDeg = (widthM / 2) / (111320 * Math.cos(lat * Math.PI / 180));

    var coordinates = [[
      [lng - lngDeg, lat - latDeg],
      [lng + lngDeg, lat - latDeg],
      [lng + lngDeg, lat + latDeg],
      [lng - lngDeg, lat + latDeg],
      [lng - lngDeg, lat - latDeg]  // 폐합
    ]];

    return {
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: coordinates
      },
      properties: {
        pnu: generateMockPnu(lat, lng),
        address: '데모 주소 (위도 ' + lat.toFixed(4) + ', 경도 ' + lng.toFixed(4) + ')',
        category: randomChoice(LAND_CATEGORIES),
        area: randomInt(500, 4000),
        officialPrice: randomInt(500000, 5000000)
      }
    };
  }

  // ── Vworld API 모드 함수 ──

  /**
   * Vworld 지오코더 API 호출
   * @param {string} query - 주소 검색어
   * @returns {Promise<Object>} {lat, lng, address, pnu}
   */
  function geocodeApi(query) {
    var url = 'https://api.vworld.kr/req/address'
      + '?service=address'
      + '&request=getCoord'
      + '&key=' + encodeURIComponent(_apiKey)
      + '&type=PARCEL'
      + '&address=' + encodeURIComponent(query)
      + '&format=json'
      + '&crs=EPSG:4326';

    return fetch(url)
      .then(function(response) {
        if (!response.ok) {
          throw new Error('[VworldService] 지오코딩 API 응답 오류: ' + response.status);
        }
        return response.json();
      })
      .then(function(data) {
        if (!data || !data.response || !data.response.result) {
          return [];
        }
        var items = data.response.result.items || [data.response.result];
        if (!Array.isArray(items)) {
          items = [items];
        }
        var mapped = [];
        for (var i = 0; i < items.length; i++) {
          var item = items[i];
          var point = item.point;
          if (point) {
            mapped.push({
              lat: parseFloat(point.y),
              lng: parseFloat(point.x),
              address: item.text || query,
              pnu: item.id || ''
            });
          }
        }
        return mapped;
      });
  }

  /**
   * Nominatim(OSM) 지오코더 호출 — 데모 모드 폴백
   * @param {string} query - 검색어
   * @returns {Promise<Object>} {lat, lng, address, pnu}
   */
  function geocodeNominatim(query) {
    var url = 'https://nominatim.openstreetmap.org/search'
      + '?format=json'
      + '&q=' + encodeURIComponent(query)
      + '&countrycodes=kr'
      + '&limit=5';

    return fetch(url, {
      headers: {
        'Accept-Language': 'ko'
      }
    })
      .then(function(response) {
        if (!response.ok) {
          throw new Error('[VworldService] Nominatim 응답 오류: ' + response.status);
        }
        return response.json();
      })
      .then(function(results) {
        if (!results || results.length === 0) {
          return [];
        }
        var mapped = [];
        for (var i = 0; i < Math.min(results.length, 5); i++) {
          var r = results[i];
          var lat = parseFloat(r.lat);
          var lng = parseFloat(r.lon);
          mapped.push({
            lat: lat,
            lng: lng,
            address: r.display_name || query,
            pnu: generateMockPnu(lat, lng)
          });
        }
        return mapped;
      });
  }

  /**
   * Vworld WFS 공간 쿼리로 역지오코딩
   * @param {number} lat - 위도
   * @param {number} lng - 경도
   * @returns {Promise<Object>} {pnu, address, lot}
   */
  function reverseGeocodeApi(lat, lng) {
    // 클릭 지점 주변 작은 bbox 생성 (약 50m x 50m)
    var delta = 0.0005;
    var bbox = (lng - delta) + ',' + (lat - delta) + ',' + (lng + delta) + ',' + (lat + delta);

    var url = 'https://api.vworld.kr/req/wfs'
      + '?key=' + encodeURIComponent(_apiKey)
      + '&SERVICE=WFS'
      + '&REQUEST=GetFeature'
      + '&TYPENAME=lp_pa_cbnd_bubun'
      + '&SRSNAME=EPSG:4326'
      + '&OUTPUT=application/json'
      + '&MAXFEATURES=1'
      + '&BBOX=' + bbox;

    return fetch(url)
      .then(function(response) {
        if (!response.ok) {
          throw new Error('[VworldService] 역지오코딩 WFS 오류: ' + response.status);
        }
        return response.json();
      })
      .then(function(data) {
        if (!data || !data.features || data.features.length === 0) {
          throw new Error('[VworldService] 해당 위치에 필지 정보 없음');
        }
        var feature = data.features[0];
        var props = feature.properties || {};
        return {
          pnu: props.pnu || props.PNU || '',
          address: props.jibun || props.addr || '',
          lot: props.bonbeon || ''
        };
      });
  }

  /**
   * 데모 모드 역지오코딩 — 클릭 위치 기반 모의 데이터 반환
   * @param {number} lat - 위도
   * @param {number} lng - 경도
   * @returns {Promise<Object>} {pnu, address, lot}
   */
  function reverseGeocodeDemo(lat, lng) {
    var pnu = generateMockPnu(lat, lng);
    return Promise.resolve({
      pnu: pnu,
      address: '서울특별시 강남구 역삼동 ' + randomInt(100, 999) + '-' + randomInt(1, 99),
      lot: randomInt(100, 999) + '-' + randomInt(1, 99)
    });
  }

  /**
   * Vworld WFS/Data API로 필지 경계 조회
   * @param {string} pnu - 필지고유번호
   * @returns {Promise<Object>} GeoJSON Feature
   */
  function getParcelBoundaryApi(pnu) {
    // CQL_FILTER로 PNU 필터링
    var url = 'https://api.vworld.kr/req/wfs'
      + '?key=' + encodeURIComponent(_apiKey)
      + '&SERVICE=WFS'
      + '&REQUEST=GetFeature'
      + '&TYPENAME=lp_pa_cbnd_bubun'
      + '&SRSNAME=EPSG:4326'
      + '&OUTPUT=application/json'
      + '&MAXFEATURES=1'
      + '&CQL_FILTER=pnu=' + encodeURIComponent("'" + pnu + "'");

    return fetch(url)
      .then(function(response) {
        if (!response.ok) {
          throw new Error('[VworldService] 필지경계 WFS 오류: ' + response.status);
        }
        return response.json();
      })
      .then(function(data) {
        if (!data || !data.features || data.features.length === 0) {
          throw new Error('[VworldService] PNU에 해당하는 필지 없음: ' + pnu);
        }
        return data.features[0];
      });
  }

  /**
   * 데모 모드 필지 경계 — PNU에서 좌표 추정 후 직사각형 생성
   * @param {string} pnu - 필지고유번호 (데모용)
   * @returns {Promise<Object>} GeoJSON Feature
   */
  function getParcelBoundaryDemo(pnu) {
    // PNU에서 대략적인 좌표 역산 (데모이므로 서울 강남 기본 좌표 사용)
    var baseLat = 37.5000 + (parseInt(pnu.slice(5, 8), 10) % 100) * 0.001;
    var baseLng = 126.9000 + (parseInt(pnu.slice(11, 15), 10) % 1000) * 0.0001;

    var widthM = randomInt(20, 40);
    var heightM = randomInt(30, 50);

    var feature = createRectParcel(baseLat, baseLng, widthM, heightM);
    feature.properties.pnu = pnu;

    return Promise.resolve(feature);
  }

  /**
   * Vworld Data API로 필지 상세 정보 조회
   * @param {string} pnu - 필지고유번호
   * @returns {Promise<Object>} {category, area, officialPrice, address, lot}
   */
  function getParcelInfoApi(pnu) {
    var url = 'https://api.vworld.kr/req/data'
      + '?key=' + encodeURIComponent(_apiKey)
      + '&service=data'
      + '&request=GetFeature'
      + '&data=LP_PA_CBND_BUBUN'
      + '&format=json'
      + '&geomFilter=false'
      + '&attrFilter=pnu:=:' + encodeURIComponent(pnu);

    return fetch(url)
      .then(function(response) {
        if (!response.ok) {
          throw new Error('[VworldService] 필지정보 API 오류: ' + response.status);
        }
        return response.json();
      })
      .then(function(data) {
        if (!data || !data.response || !data.response.result
          || !data.response.result.featureCollection
          || !data.response.result.featureCollection.features
          || data.response.result.featureCollection.features.length === 0) {
          throw new Error('[VworldService] 필지 정보 없음: ' + pnu);
        }
        var props = data.response.result.featureCollection.features[0].properties || {};
        return {
          category: props.jimok || '',
          area: parseFloat(props.bonarea) || 0,
          officialPrice: parseInt(props.pblntfpclnd, 10) || 0,
          address: props.addr || '',
          lot: props.bonbeon || ''
        };
      });
  }

  /**
   * 데모 모드 필지 상세 정보
   * @param {string} pnu - 필지고유번호
   * @returns {Promise<Object>} {category, area, officialPrice, address, lot}
   */
  function getParcelInfoDemo(pnu) {
    return Promise.resolve({
      category: randomChoice(LAND_CATEGORIES),
      area: randomInt(500, 4000),
      officialPrice: randomInt(500000, 5000000),
      address: '서울특별시 강남구 역삼동 ' + randomInt(100, 999) + '-' + randomInt(1, 99),
      lot: randomInt(100, 999) + '-' + randomInt(1, 99)
    });
  }

  /**
   * Vworld WFS BBOX 쿼리로 영역 내 필지 조회
   * @param {Object} bbox - {west, south, east, north}
   * @returns {Promise<Object>} GeoJSON FeatureCollection
   */
  function getParcelsInBboxApi(bbox) {
    var bboxStr = bbox.west + ',' + bbox.south + ',' + bbox.east + ',' + bbox.north;

    var url = 'https://api.vworld.kr/req/wfs'
      + '?key=' + encodeURIComponent(_apiKey)
      + '&SERVICE=WFS'
      + '&REQUEST=GetFeature'
      + '&TYPENAME=lp_pa_cbnd_bubun'
      + '&SRSNAME=EPSG:4326'
      + '&OUTPUT=application/json'
      + '&MAXFEATURES=100'
      + '&BBOX=' + bboxStr;

    return fetch(url)
      .then(function(response) {
        if (!response.ok) {
          throw new Error('[VworldService] BBOX WFS 오류: ' + response.status);
        }
        return response.json();
      })
      .then(function(data) {
        if (!data || !data.features) {
          return { type: 'FeatureCollection', features: [] };
        }
        return {
          type: 'FeatureCollection',
          features: data.features
        };
      });
  }

  /**
   * 데모 모드 — bbox 내 모의 필지 5~15개 생성
   * @param {Object} bbox - {west, south, east, north}
   * @returns {Promise<Object>} GeoJSON FeatureCollection
   */
  function getParcelsInBboxDemo(bbox) {
    var count = randomInt(5, 15);
    var features = [];
    var latRange = bbox.north - bbox.south;
    var lngRange = bbox.east - bbox.west;

    for (var i = 0; i < count; i++) {
      var lat = bbox.south + Math.random() * latRange;
      var lng = bbox.west + Math.random() * lngRange;
      var widthM = randomInt(20, 40);
      var heightM = randomInt(30, 50);
      features.push(createRectParcel(lat, lng, widthM, heightM));
    }

    return Promise.resolve({
      type: 'FeatureCollection',
      features: features
    });
  }

  // ── config.js 연동: APP_CONFIG에서 API 키 자동 로드 ──
  (function autoLoadKey() {
    if (window.APP_CONFIG && window.APP_CONFIG.VWORLD_API_KEY) {
      _apiKey = window.APP_CONFIG.VWORLD_API_KEY;
      console.log('[VworldService] APP_CONFIG에서 API 키 자동 로드 완료');
    }
  })();

  // ── 공개 API ──

  window.VworldService = {

    /**
     * API 키 설정
     * @param {string} key - Vworld API 키
     */
    setApiKey: function(key) {
      _apiKey = key || '';
      if (_apiKey) {
        console.log('[VworldService] API 키 설정 완료 — API 모드 활성화');
      } else {
        console.log('[VworldService] API 키 미설정 — 데모 모드 동작');
      }
    },

    /**
     * API 키가 설정되어 있는지 확인
     * @returns {boolean}
     */
    hasApiKey: function() {
      return !!_apiKey;
    },

    /**
     * Leaflet 타일 레이어 URL 템플릿 반환
     * API 모드: Vworld WMTS 타일
     * 데모 모드: OpenStreetMap 타일
     * @returns {string} 타일 URL 템플릿
     */
    getTileUrl: function() {
      if (_apiKey) {
        return 'https://api.vworld.kr/req/wmts/1.0.0/' + _apiKey + '/Base/{z}/{y}/{x}.png';
      }
      return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    },

    /**
     * 지적도 WMS 오버레이 URL 반환
     * API 모드: Vworld WMS (lp_pa_cbnd_bubun 레이어)
     * 데모 모드: null (지적도 오버레이 없음)
     * @returns {string|null} WMS URL 또는 null
     */
    getCadastralWmsUrl: function() {
      if (_apiKey) {
        return 'https://api.vworld.kr/req/wms'
          + '?service=WMS'
          + '&version=1.1.1'
          + '&request=GetMap'
          + '&layers=lp_pa_cbnd_bubun'
          + '&key=' + encodeURIComponent(_apiKey)
          + '&srs=EPSG:4326'
          + '&format=image/png'
          + '&transparent=true';
      }
      return null;
    },

    /**
     * 주소 → 좌표 지오코딩
     * @param {string} query - 검색 주소 문자열
     * @returns {Promise<Object>} {lat, lng, address, pnu}
     */
    geocode: function(query) {
      if (!query || typeof query !== 'string') {
        return Promise.reject(new Error('[VworldService] 검색어가 비어 있습니다'));
      }
      console.log('[VworldService] 지오코딩 요청:', query);

      if (_apiKey) {
        return geocodeApi(query);
      }
      return geocodeNominatim(query);
    },

    /**
     * 좌표 → 필지 정보 역지오코딩
     * @param {number} lat - 위도
     * @param {number} lng - 경도
     * @returns {Promise<Object>} {pnu, address, lot}
     */
    reverseGeocode: function(lat, lng) {
      console.log('[VworldService] 역지오코딩 요청: lat=' + lat + ', lng=' + lng);

      if (_apiKey) {
        return reverseGeocodeApi(lat, lng);
      }
      return reverseGeocodeDemo(lat, lng);
    },

    /**
     * PNU로 필지 경계(GeoJSON) 조회
     * @param {string} pnu - 필지고유번호
     * @returns {Promise<Object>} GeoJSON Feature
     */
    getParcelBoundary: function(pnu) {
      if (!pnu) {
        return Promise.reject(new Error('[VworldService] PNU가 비어 있습니다'));
      }
      console.log('[VworldService] 필지 경계 조회:', pnu);

      if (_apiKey) {
        return getParcelBoundaryApi(pnu);
      }
      return getParcelBoundaryDemo(pnu);
    },

    /**
     * PNU로 필지 상세 정보 조회 (지목, 면적, 공시지가)
     * @param {string} pnu - 필지고유번호
     * @returns {Promise<Object>} {category, area, officialPrice, address, lot}
     */
    getParcelInfo: function(pnu) {
      if (!pnu) {
        return Promise.reject(new Error('[VworldService] PNU가 비어 있습니다'));
      }
      console.log('[VworldService] 필지 정보 조회:', pnu);

      if (_apiKey) {
        return getParcelInfoApi(pnu);
      }
      return getParcelInfoDemo(pnu);
    },

    /**
     * bbox 영역 내 모든 필지 조회
     * @param {Object} bbox - {west, south, east, north}
     * @returns {Promise<Object>} GeoJSON FeatureCollection
     */
    getParcelsInBbox: function(bbox) {
      if (!bbox || bbox.west == null || bbox.south == null || bbox.east == null || bbox.north == null) {
        return Promise.reject(new Error('[VworldService] bbox 파라미터가 올바르지 않습니다'));
      }
      console.log('[VworldService] BBOX 필지 조회:', JSON.stringify(bbox));

      if (_apiKey) {
        return getParcelsInBboxApi(bbox);
      }
      return getParcelsInBboxDemo(bbox);
    }
  };

})();
