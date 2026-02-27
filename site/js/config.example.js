// js/config.example.js
// API 키 설정 템플릿 — 이 파일을 config.js로 복사한 뒤 키를 입력하세요
// cp js/config.example.js js/config.js
(function() {
  'use strict';

  window.APP_CONFIG = {

    // VWorld API (국토교통부 공간정보)
    // 발급: https://www.vworld.kr → 회원가입 → 인증키 발급
    VWORLD_API_KEY: '',

    // Kakao Developers (카카오맵 + 주소검색)
    // 발급: https://developers.kakao.com → 내 애플리케이션 → JavaScript 키
    // 플랫폼 등록: http://localhost:5000
    KAKAO_JS_KEY: '',

    // 지도 기본 설정
    MAP_DEFAULT_CENTER: [37.5665, 126.978],
    MAP_DEFAULT_ZOOM: 15,

    // 기본 지도 제공자: 'kakao' | 'vworld' | 'osm'
    MAP_PROVIDER: 'kakao',

    // 주소 검색 제공자: 'kakao' | 'vworld' | 'nominatim'
    GEOCODE_PROVIDER: 'kakao'
  };

})();
