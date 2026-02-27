// site/js/report-data.js
// 토지 개발 분석 리포트용 데모 데이터 (서울 강남구 역삼동)
(function() {
  'use strict';

  var DEMO_DATA = {
    basic: {
      address: '서울특별시 강남구 역삼동 123-45',
      pnu: '1168010100-10123-0045',
      area: 682.5,
      areaInPyeong: 206.4,
      zoning: '제2종일반주거지역',
      zoningDistrict: '미관지구',
      landCategory: '대',
      ownerType: '개인',
      purpose: '자체개발',
      generatedAt: '2026-02-25',
      snapshotDate: '2026-02-25'
    },

    scores: {
      regulatory: 72,
      location: 88,
      economic: 76,
      environmental: 82,
      currentIssues: 70,
      overall: 'B'
    },

    regulatory: {
      items: [
        {
          name: '용도지역',
          status: 'ok',
          detail: '제2종일반주거지역 — 7층 이하 주거 중심, 근린생활시설 허용. 주거·업무 복합 개발 가능.',
          source: '국토이용정보서비스(LURIS)',
          authority: '서울특별시 강남구청 도시계획과'
        },
        {
          name: '용도지구',
          status: 'warn',
          detail: '미관지구 지정 — 건축물 외관 심의 필요. 높이·색채·간판 등 디자인 가이드라인 적용.',
          source: '서울시 도시계획정보시스템(UPIS)',
          authority: '서울특별시 도시계획위원회'
        },
        {
          name: '건폐율',
          status: 'ok',
          detail: '법정 건폐율 60% 이하. 해당 필지 건축 가능 바닥면적 약 409.5㎡ 이내.',
          source: '국토계획법 시행령 제84조',
          authority: '강남구청 건축과'
        },
        {
          name: '용적률',
          status: 'ok',
          detail: '법정 용적률 200% 이하(미관지구 가중 시 최대 250% 가능). 건축 가능 연면적 약 1,365~1,706㎡.',
          source: '국토계획법 시행령 제85조',
          authority: '강남구청 건축과'
        },
        {
          name: '개발행위허가',
          status: 'warn',
          detail: '대지면적 682.5㎡로 개발행위허가 대상(660㎡ 초과). 토지형질변경 시 도시계획위원회 심의 필요.',
          source: '국토계획법 제56조',
          authority: '강남구청 도시계획과'
        },
        {
          name: '건축허가/신고',
          status: 'ok',
          detail: '연면적 200㎡ 초과 건축물 신축 시 건축허가 필요. 기존 건축물 철거 후 신축 시 석면조사 의무.',
          source: '건축법 제11조',
          authority: '강남구청 건축과'
        },
        {
          name: '농지전용',
          status: 'ok',
          detail: '지목 "대"로 농지전용 해당 없음.',
          source: '토지이용규제정보서비스',
          authority: '해당없음'
        },
        {
          name: '산지전용',
          status: 'ok',
          detail: '산지 해당 없음. 평탄 시가화 지역.',
          source: '산지관리법',
          authority: '해당없음'
        },
        {
          name: '군사시설보호구역',
          status: 'ok',
          detail: '군사시설보호구역 해당 없음.',
          source: '군사기지법',
          authority: '국방부'
        },
        {
          name: '문화재보호구역',
          status: 'ok',
          detail: '문화재보호구역 및 매장문화재 분포 추정지역 해당 없음.',
          source: '문화재청 GIS',
          authority: '문화재청'
        },
        {
          name: '상하수도',
          status: 'ok',
          detail: '상수도 인입관(150mm) 전면도로 매설 확인. 하수관거(600mm) 접속 가능. 추가 분담금 없음.',
          source: '서울시 상수도사업본부',
          authority: '서울시 물재생계획과'
        },
        {
          name: '도로접근',
          status: 'warn',
          detail: '전면도로 폭 12m 시도 접합. 이면도로(6m) 추가 접합. 차량 진출입 시 교통영향평가 검토 필요 가능성.',
          source: '도로법 / 건축법 제44조',
          authority: '강남구청 도로과'
        }
      ]
    },

    location: {
      transport: [
        { type: '지하철', name: '역삼역 (2호선)', distance: 280, unit: 'm', walkMinutes: 4 },
        { type: '지하철', name: '강남역 (2호선, 신분당선)', distance: 650, unit: 'm', walkMinutes: 9 },
        { type: '지하철', name: '선릉역 (2호선, 수인분당선)', distance: 850, unit: 'm', walkMinutes: 12 },
        { type: '버스', name: '역삼역 정류장 (간선 6개, 지선 4개 노선)', distance: 150, unit: 'm', walkMinutes: 2 },
        { type: '고속도로', name: '경부고속도로 양재IC', distance: 3.2, unit: 'km', driveMinutes: 8 },
        { type: '광역교통', name: 'GTX-A 삼성역 (예정)', distance: 1.8, unit: 'km', driveMinutes: 5 }
      ],
      facilities: [
        { type: '초등학교', name: '역삼초등학교', distance: 350, unit: 'm' },
        { type: '중학교', name: '언주중학교', distance: 520, unit: 'm' },
        { type: '고등학교', name: '경기고등학교', distance: 900, unit: 'm' },
        { type: '종합병원', name: '강남세브란스병원', distance: 1.5, unit: 'km' },
        { type: '대형마트', name: '이마트 역삼점', distance: 600, unit: 'm' },
        { type: '공원', name: '역삼공원', distance: 400, unit: 'm' },
        { type: '관공서', name: '강남구청', distance: 1.2, unit: 'km' },
        { type: '금융기관', name: '국민은행 역삼지점', distance: 120, unit: 'm' }
      ],
      roadFrontage: {
        width: 12,
        type: '시도',
        condition: '양호',
        sidewalk: true,
        lanes: 4,
        detail: '테헤란로 이면 12m 도로, 양측 보도 정비 완료, 일방통행 아님'
      },
      developmentTrends: [
        '테헤란로 역삼역~선릉역 구간 노후 오피스 리모델링 및 신축 활발 (2024~현재)',
        '강남구 역삼1동 도시재생활성화지역 지정 (2025.03), 소규모 정비사업 촉진 중',
        '삼성동 현대자동차 GBC 착공(2024)에 따른 인근 지가 상승 파급 효과',
        'GS건설 역삼 지식산업센터 인허가 완료 (2025.08), 역삼역 인근 업무 수요 증가 전망'
      ]
    },

    economic: {
      officialPrices: [
        { year: 2022, pricePerSqm: 8350000, totalValue: 5698875000 },
        { year: 2023, pricePerSqm: 8920000, totalValue: 6087900000 },
        { year: 2024, pricePerSqm: 9480000, totalValue: 6470100000 },
        { year: 2025, pricePerSqm: 10150000, totalValue: 6927375000 },
        { year: 2026, pricePerSqm: 10830000, totalValue: 7391475000 }
      ],
      transactions: [
        {
          date: '2025-11-15',
          address: '역삼동 121-8',
          area: 540.2,
          priceTotal: 5940000000,
          pricePerSqm: 10996000,
          type: '토지',
          note: '나대지, 업무시설 개발 목적 매수 추정'
        },
        {
          date: '2025-08-22',
          address: '역삼동 130-12',
          area: 730.0,
          priceTotal: 7665000000,
          pricePerSqm: 10500000,
          type: '토지+건물',
          note: '지상 4층 근생 포함, 철거 후 신축 예정'
        },
        {
          date: '2025-04-03',
          address: '역삼동 118-3',
          area: 495.8,
          priceTotal: 4958000000,
          pricePerSqm: 10000000,
          type: '토지+건물',
          note: '지상 3층 노후 건물 포함'
        },
        {
          date: '2024-12-10',
          address: '역삼동 125-7',
          area: 612.0,
          priceTotal: 5814000000,
          pricePerSqm: 9500000,
          type: '토지',
          note: '나대지, 공동주택 개발 부지'
        }
      ],
      building: {
        exists: true,
        name: '역삼빌딩',
        floors: 5,
        basementFloors: 1,
        builtYear: 1998,
        structure: '철근콘크리트조',
        totalArea: 2150.3,
        mainUse: '업무시설(일반사무)',
        condition: '노후 — 준공 후 28년 경과, 리모델링 또는 철거 후 신축 검토 권장',
        elevators: 1,
        parking: 12,
        monthlyRent: 18500000,
        occupancyRate: 78
      },
      estimatedROI: {
        currentValue: 4500000000,
        landValue: 7391475000,
        demolitionCost: 180000000,
        constructionCost: 2850000000,
        designAndPermit: 170000000,
        developmentCost: 3200000000,
        expectedValue: 12000000000,
        roi: 55.8,
        paybackYears: 4.2,
        annualizedReturn: 13.3,
        assumptions: '지상 7층 업무·근생 복합 신축 기준, 공사기간 18개월, 분양가 강남 평균 적용'
      }
    },

    environmental: {
      floodRisk: {
        level: '낮음',
        grade: 1,
        detail: '최근 10년간 침수 이력 없음. 양재천 범람 영향권 외(해발 32m). 우수관거 정비 완료 구역.'
      },
      landslideRisk: {
        level: '해당없음',
        grade: 0,
        detail: '평탄지, 경사도 2% 미만. 산사태위험지도 등급 외 지역.'
      },
      noiseLevel: {
        level: '보통',
        grade: 2,
        detail: '전면 12m 도로변 위치, 주간 65dB·야간 55dB 추정. 주거 용도 시 방음 설계 권장(환경부 소음지도 참고).'
      },
      pollutionIndex: {
        level: '양호',
        grade: 1,
        detail: '주거·상업 혼합지역, 반경 500m 내 공장 없음. 토양오염 우려 시설 해당 없음(토양환경보전법 기준).'
      },
      sunlight: {
        level: '보통',
        grade: 2,
        detail: '남측 인접 건물(8층) 일조 영향 있음. 동지 기준 4시간 이상 일조 확보를 위한 배치 검토 필요.'
      },
      eiaRequired: false,
      eiaDetail: '도시지역 내 사업면적 682.5㎡로 환경영향평가 면적 기준(10,000㎡) 미달. 소규모 환경영향평가도 해당 없음.'
    },

    currentIssues: {
      masterPlanAlignment: '2030 서울 도시기본계획상 역삼역 일대 "국제업무 복합개발 촉진지역"에 포함. 테헤란밸리 혁신거점 육성방안에 따라 IT·스타트업 업무시설 및 복합용도 개발이 장려되는 구역.',
      policyChanges: [
        {
          date: '2025-09',
          title: 'GTX-A 수서~동탄 구간 개통',
          impact: '긍정적',
          detail: '삼성역 GTX-A 환승 가능. 역삼동 일대 광역 접근성 개선으로 업무시설 수요 증가 전망.'
        },
        {
          date: '2025-06',
          title: '서울시 "빌딩 리모델링 활성화 특별법" 시행',
          impact: '긍정적',
          detail: '준공 후 20년 이상 노후 업무시설 리모델링 시 용적률 인센티브(최대 120%) 및 절차 간소화 적용 가능.'
        },
        {
          date: '2026-01',
          title: '강남구 도시재생 전략계획 수립 고시',
          impact: '긍정적',
          detail: '역삼1동 소규모 정비사업 활성화 구역 포함. 공공기여 시 용적률 완화 및 사업 인허가 패스트트랙 적용.'
        },
        {
          date: '2025-12',
          title: '재건축 안전진단 기준 합리화 시행령 개정',
          impact: '중립적',
          detail: '공동주택 위주 적용이나, 노후 업무시설 정비 기준 논의에 영향. 향후 업무시설 재건축 기준 마련 시 참고.'
        }
      ],
      developmentTrends: [
        {
          title: '삼성동 GBC(글로벌비즈니스센터) 개발',
          detail: '현대자동차 GBC 2024년 착공, 2028년 준공 예정. 연면적 약 90만㎡, 역삼동 인접 권역 업무 수요 파급 효과 기대.',
          impact: '높음'
        },
        {
          title: '영동대로 지하공간 복합개발',
          detail: '삼성역~봉은사역 구간 지하 6층 규모 복합환승센터 건설 중(2027년 준공 예정). 역삼동 상권 활성화 기대.',
          impact: '중간'
        },
        {
          title: '테헤란로 스마트오피스 전환 트렌드',
          detail: '2023년 이후 테헤란로 노후 오피스 리모델링·신축 사례 연 15건 이상. 중소형 프라임 오피스 공실률 3.2%로 안정적.',
          impact: '높음'
        },
        {
          title: '강남역 일대 GTX-C 노선 확정',
          detail: 'GTX-C 강남역 정차 확정(2025.02). 2029년 개통 목표. 강남·역삼 권역 교통 허브 기능 강화.',
          impact: '중간'
        }
      ]
    },

    redevelopment: {
      // 대상지 정비사업 현황
      targetSite: {
        isDesignated: false,
        designationType: null,
        detail: '현재 정비구역으로 지정되어 있지 않으나, 준공 28년 경과 노후 건축물로 소규모주택정비사업(가로주택정비, 소규모재건축) 또는 자율주택정비사업 대상 검토 가능.'
      },
      // 안전진단 정보
      safetyDiagnosis: {
        status: '미실시',
        detail: '1998년 준공 건물(28년 경과). 재건축 안전진단 미실시 상태. 2025년 개정 안전진단 기준(구조안전성 비중 50%→30%) 적용 시 D등급 이하 판정 가능성 있음.',
        buildingAge: 28,
        requiredAge: 30,
        note: '업무시설은 공동주택과 달리 별도 안전진단 기준 적용. 2026년 하반기 업무시설 정비 가이드라인 발표 예정.'
      },
      // 주변 정비사업 현황 (핵심)
      nearbyProjects: [
        {
          name: '역삼동 120번지 일대 가로주택정비사업',
          type: '가로주택정비',
          status: '조합설립인가',
          distance: 200,
          area: 4820,
          units: 58,
          timeline: '2025.03 조합설립 → 2026 사업시행인가 → 2028 준공 예정',
          impact: '인접 필지 지가 상승 효과, 기반시설 개선 기대'
        },
        {
          name: '역삼1구역 재개발정비사업',
          type: '재개발',
          status: '정비구역지정',
          distance: 450,
          area: 28500,
          units: 420,
          timeline: '2024.11 정비구역지정 → 2025 조합설립추진 → 2030 준공 예정',
          impact: '대규모 정비로 주변 인프라 개선, 브랜드 아파트 공급으로 주거환경 향상'
        },
        {
          name: '역삼동 135번지 소규모재건축',
          type: '소규모재건축',
          status: '사업시행인가',
          distance: 320,
          area: 3200,
          units: 42,
          timeline: '2025.06 사업시행인가 → 2026 착공 → 2028 준공 예정',
          impact: '소규모 정비 성공 사례로 인근 노후 건물 정비 촉진 분위기 형성'
        },
        {
          name: '테헤란로 업무지구 리모델링 시범사업',
          type: '리모델링',
          status: '사업계획승인',
          distance: 550,
          area: 12800,
          units: null,
          timeline: '2025.09 사업계획승인 → 2026 착공 → 2027 준공 예정',
          impact: '테헤란로 노후 오피스 리모델링 활성화 선도. 용적률 120% 인센티브 적용 사례'
        }
      ],
      // 정비사업 관련 규제/정책
      regulations: [
        {
          name: '소규모주택정비 특례법',
          detail: '가로주택정비사업(면적 1만㎡ 미만), 소규모재건축(면적 1만㎡ 미만, 200세대 미만) 적용 가능. 조합설립 동의율 80%, 사업기간 단축(3~5년).',
          applicable: true
        },
        {
          name: '빈집 및 소규모주택 정비 특례법 개정 (2025)',
          detail: '자율주택정비사업 대상 확대 — 단독주택·다세대 외 소형 업무시설도 포함. 토지등소유자 2/3 동의로 시행 가능.',
          applicable: true
        },
        {
          name: '모아타운(소규모주택정비 관리지역)',
          detail: '역삼1동 일부가 모아타운 후보지로 검토 중(2026.Q1 지정 심의 예정). 지정 시 기반시설 설치비 지원, 통합 관리계획 수립.',
          applicable: 'pending'
        },
        {
          name: '재건축초과이익환수제',
          detail: '재건축 시 3,000만원 초과 이익 발생 시 부담금 부과. 업무시설은 현재 적용 대상 외이나, 법 개정 논의 중.',
          applicable: false
        },
        {
          name: '정비사업 공공기여 용적률 인센티브',
          detail: '정비사업 시행 시 공공임대 10% 이상 기여 시 법정 용적률의 120%까지 허용. 강남구 조례 기준.',
          applicable: true
        }
      ],
      // 종합 의견
      summary: '대상지는 현재 정비구역 미지정이나, 반경 500m 내 4건의 정비사업이 활발히 진행 중. 특히 역삼1구역 재개발(28,500㎡)은 주변 지가 상승의 핵심 동인. 건물 노후도(28년)와 소규모주택정비 특례법 개정을 고려하면, 가로주택정비사업 또는 자율주택정비사업 참여가 유력한 전략 옵션.',
      // 정비사업 활용 시 예상 수익 비교
      comparisonROI: {
        selfDevelopment: { roi: 55.8, timeline: '18개월', risk: '보통' },
        redevelopmentJoin: { roi: 72.3, timeline: '48~60개월', risk: '높음' },
        remodeling: { roi: 38.5, timeline: '12개월', risk: '낮음' },
        asIs: { roi: 0, timeline: '-', risk: '없음' }
      }
    },

    actions: [
      {
        priority: 1,
        title: '기존 건축물 안전진단 및 석면조사 실시',
        description: '준공 28년 경과 건물로 구조 안전진단(건축법 제81조) 및 석면 사전조사(석면안전관리법 제21조) 선행 필요. 철거 시 석면해체·제거 계획 수립 의무.',
        authority: '강남구청 건축과, 한국환경공단',
        estimatedDays: 30,
        estimatedCost: '15,000,000원'
      },
      {
        priority: 2,
        title: '건축 설계 및 사전 심의 (미관지구)',
        description: '미관지구 내 건축물로 건축위원회 심의(외관 디자인 가이드라인) 사전 통과 필요. 설계안 확정 후 건축허가 신청.',
        authority: '서울특별시 건축위원회',
        estimatedDays: 60,
        estimatedCost: '170,000,000원 (설계비 포함)'
      },
      {
        priority: 3,
        title: '개발행위허가 사전협의',
        description: '대지면적 660㎡ 초과로 개발행위허가 대상. 도시계획과 사전상담 후 인허가 절차 진행. 교통영향평가 검토 여부 확인.',
        authority: '강남구청 도시계획과',
        estimatedDays: 45,
        estimatedCost: '5,000,000원 (행정비용)'
      },
      {
        priority: 4,
        title: '도시재생 인센티브 적용 검토',
        description: '역삼1동 도시재생활성화지역 내 위치 시 용적률 완화(최대 250%) 및 인허가 패스트트랙 적용 가능. 강남구 도시재생지원센터 사전 상담 권장.',
        authority: '강남구 도시재생지원센터',
        estimatedDays: 14,
        estimatedCost: '무료 (상담)'
      },
      {
        priority: 5,
        title: '사업성 분석 및 자금 조달 계획 수립',
        description: '예상 총사업비 약 32억원, 예상 완공 후 가치 약 120억원 기준 사업성 검토. PF 대출, 시공사 선정, 분양/임대 전략 수립.',
        authority: '민간 (시행사·시공사·금융기관)',
        estimatedDays: 30,
        estimatedCost: '20,000,000원 (타당성 분석 용역비)'
      }
    ],

    disclaimer: '본 리포트는 공공데이터 및 입력 정보를 기반으로 한 참고자료이며, 최종 인허가/법률 판단은 관할 기관 확인이 필요합니다. 본 리포트의 내용을 근거로 한 의사결정에 대해 서비스 제공자는 법적 책임을 지지 않습니다. 공시지가·실거래가는 조회 시점 기준이며 변동될 수 있습니다. 수익성 분석은 추정치로서 실제 결과와 차이가 발생할 수 있습니다.'
  };

  // ── 데이터 접근 함수 ──

  /** 데모 데이터 직접 반환 */
  function getDemoData() {
    return DEMO_DATA;
  }

  /**
   * 케이스 ID 기반 리포트 데이터 조회
   * API 서버 연결 전에는 데모 데이터를 반환하고,
   * 서버 연결 후에는 실제 API를 호출합니다.
   * @param {string} caseId - 케이스 고유 ID
   * @returns {Promise<Object>} 리포트 데이터
   */
  function fetchReportData(caseId) {
    var API_BASE = ''; // 배포 시 환경별 API 주소 설정
    if (!API_BASE) {
      return Promise.resolve(DEMO_DATA);
    }
    return fetch(API_BASE + '/api/public/reports/' + encodeURIComponent(caseId))
      .then(function(response) {
        if (!response.ok) {
          console.warn('[ReportData] API 응답 오류: ' + response.status);
          return DEMO_DATA;
        }
        return response.json();
      })
      .catch(function(err) {
        console.warn('[ReportData] API 호출 실패, 데모 데이터 반환:', err);
        return DEMO_DATA;
      });
  }

  // ── 전역 객체 등록 ──
  window.ReportData = {
    getDemoData: getDemoData,
    fetchReportData: fetchReportData
  };

})();
