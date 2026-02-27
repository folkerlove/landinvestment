/**
 * feasibility-data.js
 * 다수 필지 사업 타당성 분석 데모 데이터
 * 대상지: 경기도 화성시 동탄2신도시 인근 일대 (반송동, 석우동 일원)
 * 총 15필지, 약 33,058m2 (약 10,000평)
 */
(function () {
  'use strict';

  var DEMO_DATA = {

    // ───────────────────────────────────────────────
    // 1. site - 대상지 기본정보
    // ───────────────────────────────────────────────
    site: {
      name: '화성시 동탄2신도시 인근 개발 대상지',
      address: '경기도 화성시 반송동, 석우동 일원',
      totalArea: 33058,
      parcelCount: 15,
      zoning: '준공업지역 60% / 제2종일반주거지역 30% / 자연녹지지역 10%',
      purpose: '최적 개발사업 유형 선정',
      client: '(주)한성개발',
      analysisDate: '2026-02-25'
    },

    // ───────────────────────────────────────────────
    // 2. parcels - 개별 필지 목록 (15필지)
    // ───────────────────────────────────────────────
    parcels: [
      { lot: '반송동 112-1', category: '대', area: 4200, zoning: '준공업지역', officialPrice: 4500000, ownerType: '법인', note: '노후 철골조 공장 가동 중' },
      { lot: '반송동 112-3', category: '대', area: 3800, zoning: '준공업지역', officialPrice: 4200000, ownerType: '법인', note: '기계부품 제조공장' },
      { lot: '반송동 112-5', category: '공장용지', area: 2950, zoning: '준공업지역', officialPrice: 3800000, ownerType: '법인', note: '인쇄업 공장, 석면 슬레이트 지붕' },
      { lot: '반송동 113', category: '대', area: 2100, zoning: '준공업지역', officialPrice: 4100000, ownerType: '개인', note: '근린생활시설(창고)' },
      { lot: '반송동 113-2', category: '전', area: 1850, zoning: '준공업지역', officialPrice: 3200000, ownerType: '개인', note: '나대지, 주차장으로 임시 사용' },
      { lot: '반송동 114', category: '대', area: 3200, zoning: '준공업지역', officialPrice: 4300000, ownerType: '법인', note: '자동차 부품공장, 비교적 양호' },
      { lot: '반송동 114-1', category: '공장용지', area: 1600, zoning: '준공업지역', officialPrice: 3600000, ownerType: '공유', note: '소규모 공장 2개동' },
      { lot: '석우동 201', category: '대', area: 2800, zoning: '제2종일반주거지역', officialPrice: 3500000, ownerType: '개인', note: '단독주택 3채, 노후 주거지' },
      { lot: '석우동 201-3', category: '대', area: 2200, zoning: '제2종일반주거지역', officialPrice: 3300000, ownerType: '개인', note: '다가구주택 2채' },
      { lot: '석우동 202', category: '전', area: 1800, zoning: '제2종일반주거지역', officialPrice: 2800000, ownerType: '개인', note: '텃밭으로 사용 중' },
      { lot: '석우동 202-1', category: '답', area: 1500, zoning: '제2종일반주거지역', officialPrice: 2500000, ownerType: '공유', note: '휴경 상태, 배수로 인접' },
      { lot: '석우동 203', category: '대', area: 1408, zoning: '제2종일반주거지역', officialPrice: 3100000, ownerType: '개인', note: '근린생활시설(소매점)' },
      { lot: '석우동 210', category: '임', area: 1350, zoning: '자연녹지지역', officialPrice: 1800000, ownerType: '개인', note: '야산 경사지, 경사도 약 12%' },
      { lot: '석우동 210-2', category: '전', area: 1100, zoning: '자연녹지지역', officialPrice: 2000000, ownerType: '개인', note: '밭, 비닐하우스 1동' },
      { lot: '석우동 211', category: '답', area: 1200, zoning: '자연녹지지역', officialPrice: 1900000, ownerType: '공유', note: '논, 농로 인접' }
    ],

    // ───────────────────────────────────────────────
    // 3. projects - 사업유형별 타당성 분석 (7개)
    // ───────────────────────────────────────────────
    projects: [

      // ── 3-1. 물류센터 ──
      {
        name: '물류센터',
        type: '물류센터',
        grade: 'A',
        score: 85,
        roi: 18.5,
        duration: '30개월',
        verdict: '수도권 핵심 물류거점으로 동탄IC 5분 접근성과 이커머스 물류수요 폭증을 고려할 때 가장 안정적이고 시장 적합도가 높은 사업',
        recommended: true,
        summary: '동탄IC 5분, SRT동탄역 인접의 수도권 물류 핵심 입지. 준공업지역 활용으로 인허가가 유리하며, 이커머스 성장에 따른 수도권 물류센터 수요 급증에 정확히 부합하는 최적 사업유형.',

        regulatory: [
          { name: '산업입지법 적합성', status: 'ok', detail: '준공업지역 내 물류시설 건축 허용. 산업입지 및 개발에 관한 법률에 따른 입지 기준 충족.' },
          { name: '물류시설법', status: 'ok', detail: '물류시설의 개발 및 운영에 관한 법률에 따라 물류창고업 등록 가능. 일반물류터미널 기준 적합.' },
          { name: '교통영향평가', status: 'warn', detail: '연면적 1만m2 이상으로 교통영향평가 대상. 동탄IC 및 동탄대로 교통량 집중 구간으로 협의 소요 예상.' },
          { name: '환경영향평가', status: 'ok', detail: '소규모 환경영향평가 대상 (3만m2 미만). 간소화 절차 적용 가능하며 처리기간 약 2개월.' },
          { name: '건폐율/용적률', status: 'ok', detail: '준공업지역 건폐율 70% 이내, 용적률 400% 이내. 물류센터 특성상 저층 고밀도 개발 적합.' },
          { name: '소방시설법', status: 'ok', detail: '물류창고 소방시설 설치기준 충족 가능. 스프링클러, 소화용수 설비 등 설치 필요.' }
        ],

        financials: {
          landCost: 280,
          constructionCost: 420,
          designCost: 22,
          financeCost: 18,
          otherCost: 10,
          totalCost: 750,
          expectedRevenue: 980,
          revenueNote: '물류센터 매각 또는 임대 수익',
          annualRentalIncome: 68,
          rentalNote: '임대 시 연간 수익 (Cap Rate 7.8% 적용)',
          roi: 18.5,
          irr: 14.2,
          npv: 165,
          paybackYears: 6.5,
          capRate: 7.8,
          assumptions: '수도권 물류센터 임대료 월 32,000원/m2 기준, 공실률 5%, 운영비율 15%, 할인율 8% 적용. 2026년 수도권 물류시장 연 7% 성장 가정.'
        },

        timeline: [
          { name: '인허가', months: 8 },
          { name: '설계', months: 4 },
          { name: '착공 및 시공', months: 14 },
          { name: '준공 및 입주', months: 4 }
        ],

        risks: [
          { level: 'medium', title: '물류시장 공급과잉', detail: '수도권 남부 물류센터 공급 확대로 2025~2027년 공실률 상승 우려. 화성·평택·이천 지역 신규 공급 약 180만m2 예정.', mitigation: '풀필먼트, 콜드체인 등 특화 물류센터로 차별화하여 프리미엄 임대료 확보 전략 필요.' },
          { level: 'medium', title: '금리상승 리스크', detail: '기준금리 인상기 PF 조달금리 상승으로 금융비용 증가. 사업비 대비 이자비용 비중 확대 가능.', mitigation: '고정금리 PF 확보 또는 시공사 신용보강을 통한 금융비용 절감.' },
          { level: 'low', title: '교통영향심의 지연', detail: '교통영향평가 협의 과정에서 3~6개월 추가 소요 가능. 주변 교통량 증가에 따른 교통개선대책 요구 예상.', mitigation: '사전 교통영향평가 용역 조기 착수 및 관할 지자체 사전협의 진행.' }
        ],

        strengths: [
          '수도권 핵심 물류거점 입지 (동탄IC 5분, SRT동탄역 인접)',
          '이커머스 폭증에 따른 물류센터 수요 지속 증가',
          '준공업지역 특성상 물류시설 인허가 절차 간소',
          '수원·오산·평택 배후 인구 약 250만명 물류 수요',
          '대규모 필지(약 1만평) 확보로 대형 물류센터 건축 가능'
        ],

        weaknesses: [
          '준공업지역 일부 용도 전환 필요 가능성',
          '대형 초기투자 자금 약 750억원 필요',
          '자연녹지·주거지역 필지 활용 제한',
          '대형 화물차량 진출입로 정비 필요'
        ],

        verdictDetail: '동탄IC 5분 접근성과 SRT동탄역 인접이라는 교통 인프라 우위, 수도권 이커머스 물류수요 폭증이라는 시장 호재, 준공업지역 활용으로 인허가 간소화가 가능한 규제 적합성을 종합하면, 대상지에 가장 적합하고 수익 안정성이 높은 사업유형입니다. 다만 물류센터 공급 과잉에 대비한 풀필먼트·콜드체인 등 차별화 전략 수립이 선행되어야 합니다.'
      },

      // ── 3-2. 지식산업센터 ──
      {
        name: '지식산업센터',
        type: '산업단지',
        grade: 'A',
        score: 82,
        roi: 22.3,
        duration: '36개월',
        verdict: '준공업지역 특성을 최대한 활용하며, 분양 수익성이 높고 정부 정책 지원을 받을 수 있는 사업',
        recommended: true,
        summary: '산업집적활성화법 기반 준공업지역 최적 사업유형. 분양형으로 자금 회수가 빠르고, 입주기업 취득세 50% 감면 등 세제혜택으로 분양 경쟁력을 확보할 수 있는 사업. 동탄 테크노밸리 배후 IT·제조업 수요 견조.',

        regulatory: [
          { name: '산업집적활성화법', status: 'ok', detail: '준공업지역 내 지식산업센터 건축 허용. 산업집적활성화법에 따른 승인 절차 적용.' },
          { name: '건축법 적합성', status: 'ok', detail: '건폐율 60%, 용적률 400% 이내. 산업집적법 특례 적용 시 용적률 최대 500% 가능.' },
          { name: '분양법 관련', status: 'warn', detail: '선분양 시 한국산업단지공단 분양가 심사 필요. 분양가 상한 적용 가능성 있음.' },
          { name: '교통영향평가', status: 'warn', detail: '연면적 1만m2 이상 교통영향평가 대상. 대중교통 연계 방안 수립 필요.' },
          { name: '입주업종 기준', status: 'ok', detail: '제조업 30% 이상 의무 입주 기준 충족 가능. IT·지식서비스업 복합 입주 허용.' },
          { name: '환경영향평가', status: 'ok', detail: '소규모 환경영향평가 대상. 간소화 절차 적용 가능.' }
        ],

        financials: {
          landCost: 280,
          constructionCost: 550,
          designCost: 28,
          financeCost: 22,
          otherCost: 10,
          totalCost: 890,
          expectedRevenue: 1180,
          revenueNote: '분양가 평당 820만원 기준 총 분양수익',
          roi: 22.3,
          irr: 16.8,
          npv: 210,
          paybackYears: 4.2,
          capRate: 6.5,
          assumptions: '분양가 평당 820만원 (동탄 인근 지식산업센터 시세 반영), 분양률 88%(준공 시점), 건축비 평당 520만원 기준. 입주기업 취득세 50% 감면 반영.'
        },

        timeline: [
          { name: '인허가', months: 6 },
          { name: '설계', months: 5 },
          { name: '착공 및 시공', months: 18 },
          { name: '분양 및 입주', months: 7 }
        ],

        risks: [
          { level: 'medium', title: '지식산업센터 공급과잉', detail: '수도권 지식산업센터 공급 급증으로 2025년 평균 분양률 74% 수준. 동탄·화성 인근 경쟁 물건 다수 존재.', mitigation: 'IT·바이오·반도체 관련 특화 업종 유치 및 공유오피스 연계 전략으로 차별화.' },
          { level: 'medium', title: '분양가 상한 압박', detail: '한국산업단지공단 분양가 심사 시 상한 적용 가능. 인근 분양가 대비 경쟁력 있는 가격 설정 필요.', mitigation: '원가 절감 설계 및 부대시설 차별화로 분양가 경쟁력 확보.' },
          { level: 'low', title: '건설비 변동', detail: '복합용도 건축 시 구조설계 변경 등으로 건설비 10~15% 초과 가능성.', mitigation: 'CM(건설사업관리) 도입으로 원가 관리 강화.' }
        ],

        strengths: [
          '분양형으로 자금 회수 기간 단축 (약 4.2년)',
          '입주기업 취득세 50% 감면 등 세제혜택 분양 경쟁력',
          '준공업지역 특례 적용 시 용적률 최대 500% 가능',
          '산업집적법 기반 인허가 절차 간소화',
          '동탄 테크노밸리 배후 IT·제조업 수요 견조'
        ],

        weaknesses: [
          '수도권 지식산업센터 공급 과잉 심화 추세',
          '분양가 상한제 적용 시 수익률 감소 가능',
          '주거지역·자연녹지 필지는 활용 불가 (준공업만 가능)',
          '초기 분양 마케팅 비용 부담'
        ],

        verdictDetail: '준공업지역에서 가장 제도적으로 유리한 사업유형이며, 분양형으로 자금 회수가 4.2년으로 가장 빠릅니다. IRR 16.8%로 7개 사업유형 중 최고 수익률을 기록합니다. 다만 수도권 지식산업센터 공급 과잉 추세를 감안하여 반도체·바이오·IT 등 특화 업종 유치, 공유오피스 연계 등 차별화 전략이 반드시 수반되어야 합니다.'
      },

      // ── 3-3. 오피스텔 ──
      {
        name: '오피스텔',
        type: '주거단지',
        grade: 'B',
        score: 72,
        roi: 15.2,
        duration: '32개월',
        verdict: '동탄신도시 배후 1인 가구 수요에 기반하나 입지 경쟁력에서 역세권 대비 열위',
        recommended: false,
        summary: '동탄2신도시 배후 1인 가구 및 직장인 수요를 타겟으로 한 오피스텔 사업. 준공업지역 내 건축이 가능하나, 주거비율 제한(30%)과 대중교통 접근성 한계로 분양 경쟁력이 다소 부족.',

        regulatory: [
          { name: '건축법 적합성', status: 'ok', detail: '준공업지역 내 오피스텔 건축 가능. 건폐율 60%, 용적률 400% 이내.' },
          { name: '주택법 적용', status: 'warn', detail: '오피스텔 300실 이상 시 주택건설사업계획 승인 준용. 부대시설 기준 충족 필요.' },
          { name: '주차장법', status: 'warn', detail: '오피스텔 세대당 주차대수 기준 (전용 60m2 이하: 0.5대) 충족 필요. 지하주차장 확대 설계.' },
          { name: '주거비율 제한', status: 'warn', detail: '준공업지역 내 오피스텔은 주거용 비율이 전체 연면적의 30% 이내로 제한될 수 있음.' },
          { name: '교통영향평가', status: 'warn', detail: '교통영향평가 대상. 대중교통 취약 지역으로 주차장 확보 기준 강화 가능.' },
          { name: '일조권 사선제한', status: 'ok', detail: '인접 저층 주거지에 대한 일조권 사선제한 검토 필요하나, 이격거리 확보 가능.' }
        ],

        financials: {
          landCost: 280,
          constructionCost: 480,
          designCost: 25,
          financeCost: 20,
          otherCost: 15,
          totalCost: 820,
          expectedRevenue: 1010,
          revenueNote: '분양가 평당 1,150만원 기준',
          roi: 15.2,
          irr: 11.5,
          npv: 125,
          paybackYears: 7.8,
          capRate: 5.2,
          assumptions: '분양가 평당 1,150만원 (동탄 인근 오피스텔 시세), 분양률 78%, 전용률 58%. 미분양분 임대 전환 시 월 임대료 55만원/호 가정.'
        },

        timeline: [
          { name: '인허가', months: 7 },
          { name: '설계', months: 4 },
          { name: '착공 및 시공', months: 16 },
          { name: '분양 및 입주', months: 5 }
        ],

        risks: [
          { level: 'medium', title: '분양 리스크', detail: '동탄 인근 오피스텔 공급 과잉 우려. 역세권 대비 입지 열위로 분양률 목표 달성 불확실.', mitigation: '소형 평형 특화 및 풀퍼니시드 설계로 1인 가구·신혼부부 타겟 차별화.' },
          { level: 'medium', title: '임대수익률 하락', detail: '오피스텔 임대수익률 전국 평균 4.5% 수준으로 하락 추세. 관리비 부담으로 투자 매력 감소.', mitigation: '공유경제 서비스 연계, 무인 관리 시스템 도입으로 관리비 절감.' },
          { level: 'low', title: '준공업지역 이미지', detail: '준공업지역 소재 오피스텔에 대한 거주자 선호도 낮을 수 있음.', mitigation: '조경·커뮤니티 시설 강화 및 브랜드 아파텔 전략 적용.' },
          { level: 'low', title: '금리 변동', detail: '주택담보대출 금리 상승 시 오피스텔 투자 수요 감소 가능.', mitigation: '실거주 수요 중심 마케팅으로 투자 수요 의존도 축소.' }
        ],

        strengths: [
          '동탄2신도시 배후 1인 가구 및 직장인 수요 존재',
          '상대적으로 짧은 사업기간 (32개월)',
          '소형 분양으로 분양가 총액 부담 경감',
          '준공업지역 오피스텔 희소성 활용 가능'
        ],

        weaknesses: [
          '역세권 오피스텔 대비 입지 경쟁력 열위',
          '준공업지역 주거비율 제한 (30%)',
          '대중교통 접근성 보통 (버스 위주)',
          '오피스텔 임대수익률 하락 추세',
          '동탄 역세권 신규 오피스텔과의 직접 경쟁'
        ],

        verdictDetail: '동탄2신도시 배후 1인 가구 수요를 일부 흡수할 수 있으나, 역세권 오피스텔 대비 입지 경쟁력이 부족하고 준공업지역 주거비율 제한으로 사업 규모가 축소됩니다. ROI 15.2%, IRR 11.5%로 수익성이 중간 수준이며, 분양 리스크를 감안하면 물류센터나 지식산업센터 대비 사업 타당성이 낮습니다.'
      },

      // ── 3-4. 주택건설사업 ──
      {
        name: '주택건설사업',
        type: '주거단지',
        grade: 'B',
        score: 75,
        roi: 19.8,
        duration: '42개월',
        verdict: '제2종일반주거지역 부분에서만 가능하며, 화성시 주택수요는 견조하나 사업면적 축소 불가피',
        recommended: false,
        summary: '제2종일반주거지역(약 30%, 9,708m2)에서 주택건설사업 추진 가능. 화성시 인구 유입 지속과 동탄 배후 주거수요를 활용할 수 있으나, 활용 가능 면적이 전체의 30%에 불과하여 사업 규모가 제한적.',

        regulatory: [
          { name: '국토계획법 적합성', status: 'ok', detail: '제2종일반주거지역 내 공동주택 건축 허용. 건폐율 60%, 용적률 250% 이내.' },
          { name: '주택법', status: 'warn', detail: '30세대 이상 주택건설 시 사업계획 승인 필요. 주택건설기준 등에 관한 규정 충족.' },
          { name: '학교용지법', status: 'warn', detail: '300세대 이상 시 학교용지 확보 부담금 납부. 인근 학교 수용 가능 여부 확인 필요.' },
          { name: '기반시설 부담금', status: 'warn', detail: '광역교통시설 부담금, 상하수도 분담금 등 약 35억원 추정.' },
          { name: '환경영향평가', status: 'ok', detail: '소규모 환경영향평가 대상. 간이절차 적용 가능.' },
          { name: '분양가상한제', status: 'warn', detail: '민간택지 분양가상한제 적용 여부 확인 필요. 적용 시 분양가 15~20% 하락 가능.' }
        ],

        financials: {
          landCost: 280,
          constructionCost: 620,
          designCost: 32,
          financeCost: 28,
          otherCost: 20,
          totalCost: 980,
          expectedRevenue: 1280,
          revenueNote: '분양가 평당 2,100만원 기준, 약 280세대',
          roi: 19.8,
          irr: 13.5,
          npv: 195,
          paybackYears: 5.5,
          capRate: null,
          assumptions: '분양가 전용면적 평당 2,100만원 (동탄 인근 아파트 시세), 280세대 기준, 전용률 72%. 분양률 92% 가정. 기반시설부담금 포함. 준공업지역 일부 용도변경 추가비용 미포함.'
        },

        timeline: [
          { name: '인허가 및 용도변경', months: 10 },
          { name: '설계', months: 5 },
          { name: '착공 및 시공', months: 22 },
          { name: '분양 및 입주', months: 5 }
        ],

        risks: [
          { level: 'high', title: '활용면적 제한', detail: '제2종일반주거지역은 전체 면적의 30%(약 9,708m2)에 불과. 준공업지역 용도변경 없이는 대규모 주택사업 추진이 어려움.', mitigation: '제2종일반주거지역 필지 중심으로 소규모 고밀도 개발 전략 수립.' },
          { level: 'medium', title: '분양가상한제 적용', detail: '분양가상한제 적용 시 분양가 15~20% 하락. 수익률 직접적 영향.', mitigation: '자재 원가절감 및 설계 최적화로 분양가상한 내 수익성 확보.' },
          { level: 'medium', title: '기반시설 부담', detail: '학교, 도로, 공원 등 기반시설 설치 의무로 사업비 35~50억 추가 부담.', mitigation: '화성시와 기반시설 분담 협의 및 주변 기반시설 공유 방안 모색.' },
          { level: 'low', title: '주택시장 변동', detail: '금리 인상기 분양시장 위축 가능. 화성시 아파트 시세 동향 모니터링 필요.', mitigation: '분양 시기 조절 및 분양보증보험 확보.' }
        ],

        strengths: [
          '화성시 인구 유입 지속 (2025년 100만명 돌파, 연 3만명 순유입)',
          '동탄2신도시 배후 주거수요 풍부',
          '아파트 분양은 상대적으로 안정적 수요 확보',
          '주거지역 직접 활용으로 용도변경 불필요 (해당 필지)'
        ],

        weaknesses: [
          '활용 가능 면적 전체의 30%에 불과 (약 9,708m2)',
          '기반시설부담금 약 35~50억 추가 비용',
          '분양가상한제 적용 가능성',
          '준공업·자연녹지 필지는 별도 용도변경 없이 활용 불가',
          '사업기간 42개월로 비교적 장기'
        ],

        verdictDetail: '화성시 주택수요는 견조하나, 제2종일반주거지역이 전체의 30%에 불과하여 단독 주택사업으로는 규모의 경제 달성이 어렵습니다. 준공업지역 용도변경을 병행할 경우 사업 규모를 확대할 수 있으나, 인허가 불확실성과 추가 기간이 발생합니다. 복합시설의 주거 파트로 활용하는 것이 더 효율적입니다.'
      },

      // ── 3-5. 복합시설 ──
      {
        name: '복합시설',
        type: '복합쇼핑몰',
        grade: 'A',
        score: 80,
        roi: 20.5,
        duration: '40개월',
        verdict: '지식산업센터와 오피스텔을 결합해 리스크를 분산하고 수익원을 다변화할 수 있는 사업',
        recommended: true,
        summary: '지식산업센터 + 오피스텔 + 근린생활시설 복합개발. 준공업지역의 다양한 용도 허용 특성을 활용하여 업무·주거·상업을 결합함으로써 단일 용도 사업 대비 리스크를 분산하고, 시너지 효과로 수익을 극대화하는 전략.',

        regulatory: [
          { name: '국토계획법', status: 'ok', detail: '준공업지역 내 지식산업센터, 오피스텔, 근린생활시설 모두 건축 허용.' },
          { name: '건축법', status: 'warn', detail: '복합건축물 건축심의 대상. 용도별 방화구획, 피난 계획 등 심의 기준 강화.' },
          { name: '산업집적법', status: 'ok', detail: '지식산업센터 부분에 산업집적법 특례 적용 가능. 용적률 인센티브 기대.' },
          { name: '주차장법', status: 'warn', detail: '용도별 주차대수 합산 적용. 지하주차장 3층 이상 설계 필요.' },
          { name: '교통영향평가', status: 'warn', detail: '대규모 복합시설로 교통영향평가 필수. 교통개선대책 수립 비용 발생.' },
          { name: '소방시설법', status: 'warn', detail: '복합건축물 소방시설 기준 강화. 용도별 방화구획 및 피난 시설 설계 필요.' }
        ],

        financials: {
          landCost: 280,
          constructionCost: 580,
          designCost: 35,
          financeCost: 30,
          otherCost: 25,
          totalCost: 950,
          expectedRevenue: 1230,
          revenueNote: '지식산업센터 분양 + 오피스텔 분양 + 근생 임대 복합 수익',
          annualRentalIncome: 42,
          rentalNote: '근린생활시설 임대수익 (연간)',
          roi: 20.5,
          irr: 15.2,
          npv: 205,
          paybackYears: 5.8,
          capRate: 6.2,
          assumptions: '지식산업센터(50%): 분양가 평당 800만원, 오피스텔(30%): 분양가 평당 1,100만원, 근생(20%): 임대 월 85,000원/m2. 복합시설 용적률 인센티브 20% 적용 가정.'
        },

        timeline: [
          { name: '인허가', months: 9 },
          { name: '설계', months: 6 },
          { name: '착공 및 시공', months: 20 },
          { name: '분양 및 입주', months: 5 }
        ],

        risks: [
          { level: 'medium', title: '복합 인허가 복잡성', detail: '용도별 인허가 기준이 다르므로 건축심의, 소방심의 등 절차 복잡. 인허가 기간 9~12개월 예상.', mitigation: '인허가 전문 PM(Project Manager) 투입 및 관할 소방서 사전협의.' },
          { level: 'medium', title: '분양·임대 복합 리스크', detail: '지식산업센터 분양 + 오피스텔 분양 + 근생 임대 각각의 시장 리스크 복합 작용.', mitigation: '용도별 단계적 분양 전략으로 시장 상황에 대응. 근생은 앵커테넌트 사전 확보.' },
          { level: 'low', title: '설계 변경 비용', detail: '복합건축물 특성상 설계 변경 빈도 높아 추가 비용 발생 가능.', mitigation: 'BIM(건축정보모델링) 도입으로 설계 변경 최소화.' },
          { level: 'low', title: '관리 운영 복잡성', detail: '준공 후 용도별 관리체계 분리 운영 필요. 관리비 배분 분쟁 가능.', mitigation: '전문 PM회사 선임 및 관리규약 사전 수립.' }
        ],

        strengths: [
          '수익원 다변화로 단일 용도 사업 대비 리스크 분산',
          '지식산업센터 세제혜택 + 오피스텔 분양 + 근생 임대 시너지',
          '준공업지역 복합용도 허용으로 용도변경 불필요',
          '동탄 배후 업무·주거·상업 복합 수요 충족',
          '용적률 인센티브 적용 시 사업성 크게 개선'
        ],

        weaknesses: [
          '복합 인허가 절차 복잡 (건축심의, 소방심의 등)',
          '총사업비 950억으로 대규모 자금 조달 필요',
          '용도별 분양·임대 시장 동시 관리 부담',
          '사업기간 40개월로 시장 변동 노출'
        ],

        verdictDetail: '지식산업센터와 오피스텔, 근린생활시설을 결합한 복합개발은 수익원을 다변화하고 리스크를 분산하는 균형 잡힌 전략입니다. ROI 20.5%, IRR 15.2%로 수익성이 우수하며, 용적률 인센티브 적용 시 사업성이 더욱 개선됩니다. 다만 복합 인허가의 복잡성과 대규모 자금조달이 과제이므로, 인허가 경험이 풍부한 시행사와 안정적 PF 확보가 전제되어야 합니다.'
      },

      // ── 3-6. 재개발정비사업 ──
      {
        name: '재개발정비사업',
        type: '주거단지',
        grade: 'C',
        score: 55,
        roi: 25.1,
        duration: '84개월',
        verdict: '높은 수익률에도 불구하고 7년 이상의 초장기 사업으로 현실성이 낮고 리스크가 과도',
        recommended: false,
        summary: '노후 공장·주택 밀집지역 특성을 활용한 재개발정비사업. 물리적 노후도 기준은 충족하나, 화성시 정비기본계획 미포함 지역이며 정비구역 지정부터 준공까지 최소 7년 이상 소요. ROI 25.1%로 수치상 높지만 시간가치 반영 시 실질 수익률 하락.',

        regulatory: [
          { name: '정비기본계획 포함 여부', status: 'fail', detail: '현재 화성시 정비기본계획에 미포함. 정비기본계획 변경 신청 필요 (2~3년 소요).' },
          { name: '정비구역 지정', status: 'fail', detail: '정비구역 미지정 상태. 토지등소유자 75% 이상 동의, 정비계획 수립, 도시계획위원회 심의 필요.' },
          { name: '노후도 기준', status: 'ok', detail: '건축물 노후도 2/3 이상 충족 추정 (30년 이상 공장 3개소, 노후 주택 다수).' },
          { name: '조합설립 요건', status: 'warn', detail: '토지등소유자 75% 이상 동의 필요. 법인·개인·공유 혼합 (15필지)으로 동의 확보 난이도 높음.' },
          { name: '도시정비법', status: 'warn', detail: '도시및주거환경정비법 적용. 사업시행인가, 관리처분계획 등 다단계 인허가 절차.' }
        ],

        financials: {
          landCost: 0,
          constructionCost: 680,
          designCost: 35,
          financeCost: 85,
          otherCost: 40,
          totalCost: 840,
          expectedRevenue: 1350,
          revenueNote: '정비 후 아파트 분양가 평당 2,400만원 기준 (용도변경 후)',
          roi: 25.1,
          irr: 8.2,
          npv: 145,
          paybackYears: 8.5,
          assumptions: '정비구역 지정 후 용적률 300% 가정. 일반분양 55%, 조합원분양 45% 가정. 기반시설 설치비 포함. 토지비는 현물출자 가정(조합방식)으로 0원. 금융비용 85억은 7년간 이자비용.'
        },

        timeline: [
          { name: '정비기본계획 반영', months: 24 },
          { name: '정비구역 지정·조합설립', months: 18 },
          { name: '사업시행인가', months: 8 },
          { name: '관리처분계획', months: 6 },
          { name: '철거 및 시공', months: 24 },
          { name: '준공 및 입주', months: 4 }
        ],

        risks: [
          { level: 'high', title: '초장기 사업기간', detail: '정비기본계획 반영부터 준공까지 최소 84개월(7년). 통상 8~10년 소요. 시장 변동, 정책 변경 리스크 극대.', mitigation: '대안 사업유형 우선 검토. 재개발은 장기 옵션으로만 보유.' },
          { level: 'high', title: '정비구역 지정 불확실', detail: '화성시 정비기본계획 미포함 상태로 구역 지정 자체가 불확실. 화성시 정비사업 우선순위에서 후순위.', mitigation: '화성시 도시재생과 사전 면담으로 정비 가능성 확인 후 의사결정.' },
          { level: 'high', title: '토지소유자 동의 난이도', detail: '15필지, 법인·개인·공유 혼합으로 75% 동의 확보 극히 어려움. 국유지 처리 절차 별도 필요.', mitigation: '토지 매수 우선 추진 후 단독 시행 방식 검토.' },
          { level: 'medium', title: '금융비용 증가', detail: '7년 이상 장기 사업으로 금융비용 85억원 이상 발생. 금리 변동에 따른 추가 부담 가능.', mitigation: '단계별 PF 구조 설계 및 중도 매각 옵션 확보.' }
        ],

        strengths: [
          '조합 방식 시 토지비 현물출자로 초기 자금부담 경감',
          'ROI 25.1%로 수치상 높은 수익률',
          '정비 완료 시 지역 부동산 가치 대폭 상승',
          '노후 공장·주택 정비로 도시환경 개선 효과'
        ],

        weaknesses: [
          '화성시 정비기본계획 미포함, 정비구역 미지정',
          '최소 7년 이상 초장기 사업기간',
          '다단계 인허가 (정비기본계획 -> 구역지정 -> 조합설립 -> 사업시행 -> 관리처분)',
          '15필지 다수 토지소유자 동의 확보 극히 어려움',
          'IRR 8.2%로 시간가치 반영 시 실질 수익률 낮음'
        ],

        verdictDetail: 'ROI 25.1%로 수치상 수익률은 높지만, 84개월 이상의 초장기 사업기간으로 인해 IRR은 8.2%에 불과합니다. 정비기본계획 미포함, 다수 토지소유자 동의 난이도, 다단계 인허가 등 실현 가능성이 낮아 현실적인 사업유형으로 추천하기 어렵습니다. 단기~중기 사업을 우선 추진하고, 재개발은 장기 옵션으로만 검토하시기 바랍니다.'
      },

      // ── 3-7. 지구단위계획 ──
      {
        name: '지구단위계획',
        type: '산업단지',
        grade: 'B',
        score: 68,
        roi: 16.8,
        duration: '60개월',
        verdict: '용도지역 변경과 기반시설 확보를 통한 체계적 개발이 가능하나 장기 행정절차 부담',
        recommended: false,
        summary: '대상지 전체에 대한 지구단위계획을 수립하여 용도지역 변경, 기반시설 확보, 개발 밀도 상향을 체계적으로 추진하는 사업유형. 후속 개발사업의 전제 조건을 해결할 수 있으나, 행정절차가 길고 기반시설 분담금 부담이 큼.',

        regulatory: [
          { name: '도시관리계획 변경', status: 'warn', detail: '준공업+주거+자연녹지 혼합을 통합 개발하기 위한 도시관리계획 변경 필요. 도시계획위원회 심의.' },
          { name: '지구단위계획 수립', status: 'warn', detail: '주민제안 -> 입안 -> 공람 -> 심의 -> 결정 -> 고시 절차 (12~18개월). 주민공람 14일 이상 의무.' },
          { name: '기반시설 부담금', status: 'warn', detail: '도로, 공원, 학교, 상하수도 등 기반시설 설치 또는 분담금 납부. 총 사업비의 8~12% 수준.' },
          { name: '환경성 검토', status: 'warn', detail: '전략환경영향평가 대상. 자연녹지 포함으로 환경성 검토 강화 예상.' },
          { name: '경기도 승인', status: 'warn', detail: '3만m2 이상 도시관리계획 변경은 경기도 도시계획위원회 심의 대상.' },
          { name: '국토계획법 적합성', status: 'ok', detail: '국토의 계획 및 이용에 관한 법률에 따른 지구단위계획 수립 근거 존재.' }
        ],

        financials: {
          landCost: 280,
          constructionCost: 520,
          designCost: 35,
          financeCost: 45,
          otherCost: 80,
          totalCost: 960,
          expectedRevenue: 1200,
          revenueNote: '용도변경 후 복합개발 분양수익 (지구단위계획 용도별 수익 합산)',
          roi: 16.8,
          irr: 9.8,
          npv: 155,
          paybackYears: 7.5,
          assumptions: '용도변경 후 준주거지역 기준 용적률 400% 가정. 기반시설 분담금 80억 포함. 복합개발(상업+업무+주거) 수익 합산. 토지가치 상승분 반영.'
        },

        timeline: [
          { name: '기본구상 및 주민제안', months: 6 },
          { name: '지구단위계획 입안', months: 8 },
          { name: '공람 및 심의', months: 8 },
          { name: '결정·고시 및 인허가', months: 6 },
          { name: '기반시설 및 건축 시공', months: 28 },
          { name: '준공', months: 4 }
        ],

        risks: [
          { level: 'high', title: '행정절차 장기화', detail: '도시관리계획 변경 + 지구단위계획 수립에 최소 22~28개월. 도시계획위원회 심의 반려 시 추가 6개월 이상.', mitigation: '화성시 도시계획과 사전협의 및 경기도 정책 방향 확인 후 착수.' },
          { level: 'high', title: '기반시설 분담금', detail: '도로, 공원, 학교용지 등 기반시설 설치비 약 80억원. 사업비의 8% 수준으로 수익률 압박.', mitigation: '기반시설 설치 대신 분담금 납부 방식 협의로 현금 부담 분산.' },
          { level: 'medium', title: '토지소유자 합의', detail: '15필지 다수 소유자(법인·개인·공유) 간 개발 방향 합의 필요. 매수 협의 장기화 가능.', mitigation: '핵심 필지 우선 매수 후 잔여 필지 협의 병행.' },
          { level: 'medium', title: '경기도 심의 불확실', detail: '3만m2 이상으로 경기도 도시계획위원회 심의 대상. 경기도 정책에 따라 결과 변동 가능.', mitigation: '경기도 도시계획위원 자문 및 유사 사례 분석으로 심의 대응 준비.' },
          { level: 'low', title: '자연녹지 개발 제한', detail: '자연녹지지역(약 10%) 개발에 대한 환경단체 반대 및 행정 규제 강화 가능.', mitigation: '자연녹지 부분은 공원·녹지로 조성하여 환경성 확보.' }
        ],

        strengths: [
          '대상지 전체에 대한 체계적·종합적 개발 가능',
          '용도지역 변경으로 토지가치 2~3배 상승 기대',
          '기반시설 확보로 개발 후 생활 인프라 완비',
          '후속 사업(물류, 주택, 복합 등)의 전제 조건 선행 해결',
          '화성시 도시개발 정책과 부합 시 행정 지원 기대'
        ],

        weaknesses: [
          '행정 절차 22~28개월 이상 장기 소요',
          '기반시설 분담금 약 80억원 부담',
          '도시계획위원회 심의 결과 불확실',
          '15필지 다수 토지소유자 합의 필요',
          '총사업비 960억원으로 대규모 자금 조달 과제',
          '사업기간 60개월(5년)로 시장변동 리스크 노출'
        ],

        verdictDetail: '지구단위계획은 대상지 전체의 체계적 개발을 위한 기반을 마련하는 중요한 수단이지만, 단독 사업으로 추진하기보다는 물류센터·지식산업센터 등 단기 사업을 우선 추진하면서 병행 검토하는 것이 바람직합니다. 행정절차 장기화와 기반시설 분담금 부담을 감안하면, 투자 대비 시간 효율이 낮아 현 단계에서 우선 추천 대상은 아닙니다.'
      }
    ],

    // ───────────────────────────────────────────────
    // 4. matrix - 사업유형 비교 매트릭스 (레이더 차트용)
    // ───────────────────────────────────────────────
    matrix: {
      criteria: ['규제적합성', '수익성', '사업기간', '리스크', '시장수요', '인허가난이도', '자금조달', '운영안정성', '출구전략', '지역정합성'],
      rows: [
        { name: '물류센터',        scores: [5, 4, 4, 4, 5, 4, 3, 4, 4, 5] },
        { name: '지식산업센터',    scores: [5, 5, 4, 3, 4, 4, 4, 4, 5, 4] },
        { name: '오피스텔',        scores: [3, 3, 4, 3, 3, 3, 3, 3, 3, 3] },
        { name: '주택건설사업',    scores: [3, 4, 3, 3, 4, 3, 3, 4, 4, 4] },
        { name: '복합시설',        scores: [4, 4, 3, 3, 4, 3, 3, 4, 4, 4] },
        { name: '재개발정비사업',  scores: [1, 4, 1, 1, 3, 1, 2, 3, 3, 2] },
        { name: '지구단위계획',    scores: [3, 3, 2, 2, 3, 2, 2, 3, 3, 4] }
      ]
    },

    // ───────────────────────────────────────────────
    // 5. recommendation - 종합 추천
    // ───────────────────────────────────────────────
    recommendation: {
      topPicks: [
        {
          name: '물류센터',
          grade: 'A',
          reason: '동탄IC 5분 접근성과 수도권 물류수요 폭증을 고려할 때 가장 안정적이고 시장 적합도가 높은 사업'
        },
        {
          name: '지식산업센터',
          grade: 'A',
          reason: '준공업지역 특성을 최대한 활용하며, 분양 수익성이 높고 정부 정책 지원을 받을 수 있는 사업'
        },
        {
          name: '복합시설',
          grade: 'A',
          reason: '지식산업센터와 오피스텔을 결합해 리스크를 분산하고 수익원을 다변화할 수 있는 사업'
        }
      ],
      summary: '대상지는 동탄IC 5분, SRT동탄역 인접이라는 우수한 교통 인프라와 준공업지역 60%라는 개발 유연성을 갖추고 있어, 물류센터가 가장 안정적이고 시장 적합도가 높은 최우선 사업유형입니다. 지식산업센터는 분양형으로 자금 회수가 가장 빠르고 IRR이 최고 수준이므로 유력한 대안이며, 복합시설은 수익원 다변화를 통한 리스크 분산 전략으로 추천됩니다. 오피스텔과 주택건설사업은 입지 한계와 면적 제약으로 단독 추진보다는 복합시설의 일부로 활용하는 것이 효율적이며, 재개발정비사업과 지구단위계획은 장기 사업기간과 행정 불확실성으로 현 단계에서 비추천합니다.'
    },

    // ───────────────────────────────────────────────
    // 6. disclaimer - 면책 조항
    // ───────────────────────────────────────────────
    disclaimer: '본 사업 개발 타당성 분석 리포트는 공공데이터 및 시장조사를 바탕으로 작성된 참고자료이며, 실제 인허가 결과나 시장 변동에 따라 달라질 수 있습니다. 투자 및 사업 결정 시에는 반드시 관련 전문가(감정평가사, 변호사, 세무사, 건축사 등)의 자문을 받으시기 바랍니다. 본 분석에 포함된 수익률, 사업비 등 재무 수치는 추정치이며, 실제와 차이가 발생할 수 있습니다.'
  };

  // ───────────────────────────────────────────────
  // Public API
  // ───────────────────────────────────────────────

  /**
   * 데모 데이터 반환
   * @returns {Object} DEMO_DATA 전체 객체 (깊은 복사)
   */
  function getDemoData() {
    return JSON.parse(JSON.stringify(DEMO_DATA));
  }

  /**
   * 비동기 데이터 로드 (향후 API 연동용)
   * 현재는 데모 데이터를 Promise로 반환
   * @param {string} siteId - 대상지 ID (현재 미사용)
   * @returns {Promise<Object>} 분석 데이터
   */
  function fetchData(siteId) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        console.log('[FeasibilityData] 데모 데이터 로드 완료 (siteId: ' + (siteId || 'demo') + ')');
        resolve(getDemoData());
      }, 300);
    });
  }

  /**
   * 특정 사업유형 데이터 조회
   * @param {string} projectName - 사업유형 이름
   * @returns {Object|null} 사업유형 분석 데이터
   */
  function getProjectByName(projectName) {
    var data = getDemoData();
    for (var i = 0; i < data.projects.length; i++) {
      if (data.projects[i].name === projectName) {
        return data.projects[i];
      }
    }
    return null;
  }

  /**
   * 추천 사업유형만 필터링
   * @returns {Array} 추천 사업유형 목록
   */
  function getRecommendedProjects() {
    var data = getDemoData();
    return data.projects.filter(function (p) {
      return p.recommended === true;
    });
  }

  /**
   * 비교 매트릭스 데이터 조회
   * @returns {Object} matrix 데이터
   */
  function getMatrix() {
    var data = getDemoData();
    return data.matrix;
  }

  /**
   * 점수 기준 정렬된 프로젝트 목록
   * @param {string} sortBy - 정렬 기준 (score, roi)
   * @param {boolean} ascending - 오름차순 여부
   * @returns {Array} 정렬된 프로젝트 배열
   */
  function getSortedProjects(sortBy, ascending) {
    var data = getDemoData();
    var projects = data.projects.slice();
    var key = sortBy || 'score';
    projects.sort(function (a, b) {
      var diff = (a[key] || 0) - (b[key] || 0);
      return ascending ? diff : -diff;
    });
    return projects;
  }

  // Window에 공개
  window.FeasibilityData = {
    getDemoData: getDemoData,
    fetchData: fetchData,
    getProjectByName: getProjectByName,
    getRecommendedProjects: getRecommendedProjects,
    getMatrix: getMatrix,
    getSortedProjects: getSortedProjects
  };

})();
