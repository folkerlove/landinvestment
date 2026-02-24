interface ReportData {
  caseId: string;
  contactName: string;
  ownerType: string;
  purpose: string;
  addressText: string;
  pnu?: string;
  generatedAt: string;
  snapshotDate: string;
}

const PURPOSE_LABELS: Record<string, string> = {
  lease: '임대',
  sale: '매각',
  self_development: '자체개발',
  other: '기타',
};

const OWNER_LABELS: Record<string, string> = {
  individual: '개인',
  corporation: '법인',
};

export function generateReportHtml(data: ReportData): string {
  const purposeLabel = PURPOSE_LABELS[data.purpose] || data.purpose;
  const ownerLabel = OWNER_LABELS[data.ownerType] || data.ownerType;

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>토지 개발 가능성 리포트</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Pretendard Variable', -apple-system, sans-serif;
      color: #1e293b;
      line-height: 1.6;
      padding: 40px;
      max-width: 800px;
      margin: 0 auto;
    }
    .header {
      text-align: center;
      border-bottom: 3px solid #16a34a;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .header h1 { font-size: 24px; color: #14532d; }
    .header p { font-size: 14px; color: #64748b; margin-top: 4px; }
    .section { margin-bottom: 30px; }
    .section h2 {
      font-size: 18px;
      color: #166534;
      border-left: 4px solid #22c55e;
      padding-left: 12px;
      margin-bottom: 16px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .info-item { background: #f0fdf4; padding: 12px; border-radius: 8px; }
    .info-item .label { font-size: 12px; color: #64748b; }
    .info-item .value { font-size: 15px; font-weight: 600; margin-top: 2px; }
    .summary-box {
      background: #ecfdf5;
      border: 1px solid #bbf7d0;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 30px;
    }
    .summary-box h3 { color: #166534; margin-bottom: 12px; }
    .summary-box ul { padding-left: 20px; }
    .summary-box li { margin-bottom: 8px; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 12px;
    }
    th, td {
      border: 1px solid #e2e8f0;
      padding: 10px 12px;
      text-align: left;
      font-size: 13px;
    }
    th { background: #f0fdf4; color: #166534; font-weight: 600; }
    .status-ok { color: #16a34a; font-weight: 600; }
    .status-warn { color: #ea580c; font-weight: 600; }
    .status-check { color: #dc2626; font-weight: 600; }
    .next-steps {
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 12px;
      padding: 20px;
    }
    .next-steps h3 { color: #92400e; margin-bottom: 12px; }
    .next-steps ol { padding-left: 20px; }
    .next-steps li { margin-bottom: 8px; }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e2e8f0;
      font-size: 11px;
      color: #94a3b8;
    }
    .disclaimer {
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 8px;
      padding: 16px;
      margin-top: 30px;
      font-size: 12px;
      color: #991b1b;
    }
    @media print {
      body { padding: 20px; }
      .page-break { page-break-before: always; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>토지 개발 가능성/리스크 리포트</h1>
    <p>사전점검 보고서 | 생성일: ${data.generatedAt}</p>
  </div>

  <!-- 1. 요약 -->
  <div class="section">
    <h2>1. 요약</h2>
    <div class="info-grid">
      <div class="info-item">
        <div class="label">대상지</div>
        <div class="value">${data.addressText}</div>
      </div>
      <div class="info-item">
        <div class="label">PNU</div>
        <div class="value">${data.pnu || '미입력'}</div>
      </div>
      <div class="info-item">
        <div class="label">소유자</div>
        <div class="value">${ownerLabel}</div>
      </div>
      <div class="info-item">
        <div class="label">목적</div>
        <div class="value">${purposeLabel}</div>
      </div>
    </div>

    <div class="summary-box">
      <h3>핵심 결론</h3>
      <ul>
        <li><strong>가능성:</strong> 해당 토지의 ${purposeLabel} 가능성에 대한 상세 분석이 필요합니다.</li>
        <li><strong>핵심 리스크:</strong> 용도지역/지구 규제 및 개발행위허가 요건 확인이 필요합니다.</li>
        <li><strong>다음 액션 Top 3:</strong> ① 관할 시/군/구청 사전상담 ② 토지이용계획확인서 발급 ③ 현장 확인</li>
      </ul>
    </div>
  </div>

  <!-- 2. 규제/리스크 체크리스트 -->
  <div class="section">
    <h2>2. 규제/리스크 체크리스트</h2>
    <table>
      <thead>
        <tr>
          <th>항목</th>
          <th>결과</th>
          <th>근거출처</th>
          <th>확인 필요기관</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>용도지역</td>
          <td class="status-check">확인 필요</td>
          <td>토지이용규제정보서비스</td>
          <td>관할 시/군/구청</td>
        </tr>
        <tr>
          <td>용도지구</td>
          <td class="status-check">확인 필요</td>
          <td>토지이용계획확인서</td>
          <td>관할 시/군/구청</td>
        </tr>
        <tr>
          <td>개발행위허가</td>
          <td class="status-warn">조건부</td>
          <td>국토계획법</td>
          <td>관할 시/군/구청 도시과</td>
        </tr>
        <tr>
          <td>농지전용</td>
          <td class="status-check">확인 필요</td>
          <td>농지법</td>
          <td>관할 농지관리위원회</td>
        </tr>
        <tr>
          <td>산지전용</td>
          <td class="status-check">확인 필요</td>
          <td>산지관리법</td>
          <td>관할 산림부서</td>
        </tr>
        <tr>
          <td>도로접근</td>
          <td class="status-warn">현장확인</td>
          <td>건축법(접도의무)</td>
          <td>관할 건축과</td>
        </tr>
        <tr>
          <td>상/하수도</td>
          <td class="status-check">확인 필요</td>
          <td>하수도법</td>
          <td>상하수도사업소</td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- 3. 다음 단계 가이드 -->
  <div class="section">
    <h2>3. 다음 단계 가이드</h2>
    <div class="next-steps">
      <h3>지자체 사전협의 시 질문 리스트</h3>
      <ol>
        <li>해당 토지의 정확한 용도지역/용도지구는 무엇인가요?</li>
        <li>${purposeLabel} 목적으로 개발행위허가를 받을 수 있나요?</li>
        <li>개발 시 필요한 인허가 절차와 소요기간은?</li>
        <li>인근 도로/상하수도 연결 가능 여부와 비용은?</li>
        <li>환경영향평가/교통영향평가 대상인가요?</li>
      </ol>
    </div>

    <div class="next-steps" style="margin-top: 16px;">
      <h3>추가로 준비할 서류</h3>
      <ol>
        <li>토지이용계획확인서 (정부24 또는 시/군/구청)</li>
        <li>토지(임야)대장 (정부24)</li>
        <li>등기부등본 (인터넷등기소)</li>
        <li>지적도/임야도</li>
        <li>현장 사진 (정면, 도로접근, 주변환경)</li>
      </ol>
    </div>
  </div>

  <div class="disclaimer">
    <strong>⚠️ 고지사항</strong><br>
    본 리포트는 공개 데이터 및 입력 정보를 기반으로 한 <strong>참고자료</strong>이며,
    최종 인허가/법률 판단은 관할 기관 확인이 필요합니다.
    본 리포트의 내용을 근거로 한 의사결정에 대해 서비스 제공자는 법적 책임을 지지 않습니다.
  </div>

  <div class="footer">
    <p>기준일: ${data.snapshotDate}</p>
    <p>출처: 공공데이터포털 토지이용규제정보서비스, 국토교통부 토지이용계획정보</p>
    <p>© LandInvestment Report Service</p>
  </div>
</body>
</html>`;
}
