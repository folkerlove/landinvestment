/**
 * parcel-manager.js
 * 선택된 필지 상태 관리 모듈
 *
 * 의존성: 없음 (독립 모듈)
 * 노출: window.ParcelManager
 *
 * 역할:
 *  - 선택된 필지 배열 관리 (추가/제거/조회/초기화)
 *  - 필지별 경고(warning) 자동 생성
 *  - 변경 리스너 등록 및 통지
 *  - sessionStorage 직렬화
 */
(function() {
  'use strict';

  // ──────────────────────────────────────────────
  // 내부 상태
  // ──────────────────────────────────────────────
  var selectedParcels = []; // 선택된 필지 객체 배열
  var listeners = [];       // onChange 콜백 목록

  // ──────────────────────────────────────────────
  // 경고 생성
  // ──────────────────────────────────────────────

  /**
   * 필지 속성(지목, 면적 등)을 기반으로 경고 목록을 생성한다.
   * @param {Object} parcel - 필지 객체
   * @returns {Array} warnings 배열
   */
  function generateWarnings(parcel) {
    var warnings = [];

    // 1. 임야(산림) — 산지전용 허가 필요
    if (parcel.category === '임') {
      warnings.push({
        type: 'forest',
        severity: 'high',
        message: '임야(산림) 필지입니다. 경사도가 높을 수 있으며, 산지전용 허가가 필요합니다.'
      });
    }

    // 2. 농지(전/답) — 농지전용 허가 필요
    if (parcel.category === '전' || parcel.category === '답') {
      warnings.push({
        type: 'farmland',
        severity: 'medium',
        message: (parcel.category === '전' ? '밭' : '논') + ' 필지입니다. 농지전용 허가가 필요합니다.'
      });
    }

    // 3. 공장용지 — 토양오염/석면 조사 필요
    if (parcel.category === '공장용지') {
      warnings.push({
        type: 'factory',
        severity: 'low',
        message: '공장용지입니다. 토양오염 조사 및 석면조사가 필요할 수 있습니다.'
      });
    }

    // 4. 소규모 필지 (200㎡ 미만)
    if (parcel.area && parcel.area < 200) {
      warnings.push({
        type: 'small',
        severity: 'low',
        message: '소규모 필지(' + Math.round(parcel.area) + '㎡)입니다. 단독 개발이 어려울 수 있습니다.'
      });
    }

    return warnings;
  }

  // ──────────────────────────────────────────────
  // 리스너 통지
  // ──────────────────────────────────────────────

  /**
   * 등록된 모든 onChange 리스너에 현재 상태를 전달한다.
   */
  function notifyListeners() {
    var snapshot = selectedParcels.slice();
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](snapshot);
      } catch (err) {
        console.error('[ParcelManager] 리스너 실행 오류:', err);
      }
    }
  }

  // ──────────────────────────────────────────────
  // 중복 검사 헬퍼
  // ──────────────────────────────────────────────

  /**
   * PNU로 기존 필지 인덱스를 찾는다.
   * @param {string} pnu
   * @returns {number} 인덱스 (-1 이면 미존재)
   */
  function findIndexByPnu(pnu) {
    for (var i = 0; i < selectedParcels.length; i++) {
      if (selectedParcels[i].pnu === pnu) {
        return i;
      }
    }
    return -1;
  }

  // ──────────────────────────────────────────────
  // 공개 API
  // ──────────────────────────────────────────────

  window.ParcelManager = {

    /**
     * 필지를 추가한다.
     * - PNU 기준 중복이면 추가하지 않고 기존 필지를 반환한다.
     * - 경고(warnings)를 자동 생성하여 필지 객체에 부착한다.
     *
     * @param {Object} parcelData - 필지 데이터
     * @returns {Object|null} 추가된(또는 기존) 필지 객체
     */
    addParcel: function(parcelData) {
      if (!parcelData || !parcelData.pnu) {
        console.warn('[ParcelManager] PNU가 없는 필지는 추가할 수 없습니다.');
        return null;
      }

      // 중복 검사
      var existingIdx = findIndexByPnu(parcelData.pnu);
      if (existingIdx !== -1) {
        console.info('[ParcelManager] 이미 선택된 필지입니다: ' + parcelData.pnu);
        return selectedParcels[existingIdx];
      }

      // 필지 객체 구성
      var parcel = {
        pnu: parcelData.pnu,
        address: parcelData.address || '',
        lot: parcelData.lot || '',
        category: parcelData.category || '',
        area: parcelData.area || 0,
        includedArea: parcelData.includedArea || null,
        officialPrice: parcelData.officialPrice || 0,
        boundary: parcelData.boundary || null,
        layerRef: parcelData.layerRef || null,
        warnings: []
      };

      // 경고 생성
      parcel.warnings = generateWarnings(parcel);

      selectedParcels.push(parcel);
      console.info('[ParcelManager] 필지 추가 (' + selectedParcels.length + '건): ' + parcel.pnu);

      notifyListeners();
      return parcel;
    },

    /**
     * PNU로 필지를 제거한다.
     * @param {string} pnu
     * @returns {Object|null} 제거된 필지 (호출자가 지도 레이어 제거에 사용)
     */
    removeParcel: function(pnu) {
      var idx = findIndexByPnu(pnu);
      if (idx === -1) {
        console.warn('[ParcelManager] 제거 대상 필지를 찾을 수 없습니다: ' + pnu);
        return null;
      }

      var removed = selectedParcels.splice(idx, 1)[0];
      console.info('[ParcelManager] 필지 제거 (' + selectedParcels.length + '건 남음): ' + pnu);

      notifyListeners();
      return removed;
    },

    /**
     * 기존 필지 데이터를 업데이트한다.
     * @param {string} pnu - 대상 필지 PNU
     * @param {Object} updates - 갱신할 속성 (address, lot, category 등)
     * @returns {Object|null} 업데이트된 필지
     */
    updateParcel: function(pnu, updates) {
      var idx = findIndexByPnu(pnu);
      if (idx === -1) return null;

      var p = selectedParcels[idx];
      var key;
      for (key in updates) {
        if (updates.hasOwnProperty(key) && updates[key] != null) {
          p[key] = updates[key];
        }
      }
      // 경고 재생성
      p.warnings = generateWarnings(p);

      console.info('[ParcelManager] 필지 업데이트:', pnu);
      notifyListeners();
      return p;
    },

    /**
     * PNU를 변경한다 (임시 PNU → 실제 PNU).
     * @param {string} oldPnu
     * @param {string} newPnu
     * @returns {Object|null}
     */
    changePnu: function(oldPnu, newPnu) {
      var idx = findIndexByPnu(oldPnu);
      if (idx === -1) return null;
      // 새 PNU가 이미 있으면 기존 임시 필지 제거
      if (findIndexByPnu(newPnu) !== -1) {
        selectedParcels.splice(idx, 1);
        notifyListeners();
        return null;
      }
      selectedParcels[idx].pnu = newPnu;
      console.info('[ParcelManager] PNU 변경:', oldPnu, '→', newPnu);
      notifyListeners();
      return selectedParcels[idx];
    },

    /**
     * 선택된 모든 필지를 복사 배열로 반환한다.
     * @returns {Array}
     */
    getAll: function() {
      return selectedParcels.slice();
    },

    /**
     * PNU로 단일 필지를 조회한다.
     * @param {string} pnu
     * @returns {Object|null}
     */
    getByPnu: function(pnu) {
      var idx = findIndexByPnu(pnu);
      return idx !== -1 ? selectedParcels[idx] : null;
    },

    /**
     * 전체 면적 합계를 반환한다.
     * includedArea(편입면적)가 설정된 필지는 해당 값을 사용한다.
     * @returns {number} ㎡
     */
    getTotalArea: function() {
      var total = 0;
      for (var i = 0; i < selectedParcels.length; i++) {
        var p = selectedParcels[i];
        total += (p.includedArea != null ? p.includedArea : p.area) || 0;
      }
      return total;
    },

    /**
     * 선택된 필지 개수를 반환한다.
     * @returns {number}
     */
    getCount: function() {
      return selectedParcels.length;
    },

    /**
     * 모든 필지의 경고를 취합하여 반환한다.
     * @returns {Array} warning 객체 배열
     */
    getWarnings: function() {
      var all = [];
      for (var i = 0; i < selectedParcels.length; i++) {
        var warnings = selectedParcels[i].warnings;
        if (warnings && warnings.length > 0) {
          for (var j = 0; j < warnings.length; j++) {
            all.push(warnings[j]);
          }
        }
      }
      return all;
    },

    /**
     * 모든 필지를 제거하고, 제거된 필지 배열을 반환한다.
     * 호출자가 지도 레이어 정리에 사용할 수 있도록 한다.
     * @returns {Array} 제거된 필지 배열
     */
    clear: function() {
      var removed = selectedParcels.slice();
      selectedParcels = [];
      console.info('[ParcelManager] 전체 초기화 (' + removed.length + '건 제거)');

      notifyListeners();
      return removed;
    },

    /**
     * onChange 콜백을 등록한다.
     * 필지가 추가/제거/초기화될 때마다 호출된다.
     * @param {Function} callback - function(parcels) 형태
     */
    onChange: function(callback) {
      if (typeof callback === 'function') {
        listeners.push(callback);
      }
    },

    /**
     * sessionStorage 저장용 JSON 문자열을 반환한다.
     * - layerRef(Leaflet 레이어)는 직렬화 불가이므로 제외한다.
     * - boundary는 그대로 포함한다 (GeoJSON은 직렬화 가능).
     * @returns {string} JSON 문자열
     */
    toJSON: function() {
      var serializable = [];
      for (var i = 0; i < selectedParcels.length; i++) {
        var p = selectedParcels[i];
        serializable.push({
          pnu: p.pnu,
          address: p.address,
          lot: p.lot,
          category: p.category,
          area: p.area,
          includedArea: p.includedArea,
          officialPrice: p.officialPrice,
          boundary: p.boundary,
          warnings: p.warnings
        });
      }
      return JSON.stringify(serializable);
    }
  };

})();
