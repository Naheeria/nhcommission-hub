# nhcommission-hub

글 커미션 안내 페이지 — Vite + React 18 + Firebase (Firestore & Auth)

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경변수 설정

`.env.local.example`을 `.env.local`로 복사한 뒤 Firebase 프로젝트 값을 채워 넣으세요.

```bash
cp .env.local.example .env.local
```

| 변수 | 설명 |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase 웹 API 키 |
| `VITE_FIREBASE_AUTH_DOMAIN` | `<project>.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase 프로젝트 ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | `<project>.appspot.com` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Cloud Messaging 발신자 ID |
| `VITE_FIREBASE_APP_ID` | Firebase 앱 ID |
| `VITE_ADMIN_UID` | 관리자로 인정할 Firebase Auth 유저 UID |

### 3. 개발 서버 실행

```bash
npm run dev
```

### 4. 초기 데이터 시딩

1. Firebase Auth에 관리자 계정을 만들고, 해당 UID를 `VITE_ADMIN_UID`에 설정합니다.
2. 사이트에서 관리자 이메일/비밀번호로 로그인합니다.
3. 상단 ⚙ 버튼 → **사이트 설정** → 하단의 **초기 샘플 데이터 넣기** 버튼을 클릭합니다.
4. 각 컬렉션(guide, samples, contact)이 비어있을 때만 시드 데이터가 삽입됩니다.

## Firestore 보안 규칙

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // 사이트 설정: 누구나 읽기, 관리자만 쓰기
    match /config/{doc} {
      allow read: if true;
      allow write: if request.auth != null
                   && request.auth.uid == '<ADMIN_UID>';
    }

    // guide, samples, contact 컬렉션: 누구나 읽기, 관리자만 쓰기
    match /{collection}/{doc} {
      allow read: if collection in ['guide', 'samples', 'contact'];
      allow write: if collection in ['guide', 'samples', 'contact']
                   && request.auth != null
                   && request.auth.uid == '<ADMIN_UID>';
    }
  }
}
```

> `<ADMIN_UID>` 부분을 실제 관리자 UID로 교체하세요.

## 빌드

```bash
npm run build
```

`dist/` 폴더가 생성됩니다. 정적 호스팅(Firebase Hosting, Vercel 등)에 배포하면 됩니다.
