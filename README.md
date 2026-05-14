# BrainAI 결제 서버 배포 가이드

## 파일 구조
```
brainai-payment/
├── api/
│   └── confirm.js        ← 결제 승인 API (핵심)
├── public/
│   ├── success.html      ← 결제 성공 페이지
│   └── fail.html         ← 결제 실패 페이지
├── vercel.json           ← Vercel 설정
└── package.json
```

---

## 배포 순서

### 1단계: GitHub 업로드
1. https://github.com 접속 → 로그인
2. "New repository" 클릭
3. 이름: `brainai-payment` → Create repository
4. 이 폴더 전체를 업로드 (Upload files 클릭 or git 사용)

### 2단계: Vercel 배포
1. https://vercel.com 접속 → GitHub으로 로그인
2. "Add New Project" 클릭
3. `brainai-payment` 저장소 선택 → Import
4. **Environment Variables** 섹션에서 추가:
   - Key: `TOSS_SECRET_KEY`
   - Value: `test_sk_...` (토스페이먼츠 테스트 시크릿 키)
5. Deploy 클릭
6. 배포 완료 후 URL 확인 (예: `https://brainai-payment.vercel.app`)

### 3단계: Carrd 결제 버튼 코드 수정
Carrd의 Embed 코드에서 successUrl과 failUrl을 수정:

```javascript
// 변경 전
successUrl: window.location.origin + "/success",
failUrl: window.location.origin + "/fail",

// 변경 후 (본인 Vercel URL로 교체)
successUrl: "https://brainai-payment.vercel.app/success",
failUrl: "https://brainai-payment.vercel.app/fail",
```

---

## 결제 흐름 최종 구조
```
[Carrd 랜딩 페이지]
    ↓ "신청하기" 버튼 클릭
[토스페이먼츠 결제창] (클라이언트키로 열림)
    ↓ 카드 입력 → 결제 승인 요청
[Vercel /success?paymentKey=...&orderId=...&amount=...]
    ↓ /api/confirm 호출 (시크릿키로 최종 승인)
[결제 완료 페이지] 주문번호/금액 표시
```

---

## 테스트 카드 번호 (토스페이먼츠 테스트 모드)
- 카드번호: 아무 16자리나 입력 가능
- 유효기간: 아무 미래 날짜
- CVC: 아무 3자리
- 비밀번호: 아무 2자리

---

## 실서비스 전환 시
1. 토스페이먼츠 대시보드에서 라이브 키 발급
2. Vercel 환경변수 `TOSS_SECRET_KEY`를 실제 키로 교체
3. Carrd 코드의 `clientKey`도 실제 키로 교체
