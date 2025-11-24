# nodejs-board

간단한 게시판(자유게시판, 공지사항) 예제 프로젝트입니다. 로컬에서 실행하고 DB 스키마를 적용하는 방법을 아래에 정리합니다.

## 요구사항
- Node.js (권장: 16 이상)
- MySQL 서버

## 프로젝트 구조 (주요)
- `src/app.js` - 앱 진입점
- `src/config/db.js` - MySQL 연결 설정
- `src/routes/posts.js` - 게시판 기능 라우트
- `src/views/` - EJS 템플릿
- `src/public/css/` - 스타일
- `schema.sql` - DB 스키마 및 샘플 데이터

## 설정 및 데이터베이스 적용
1. MySQL에 접속 가능한 계정 정보를 확인하세요. 기본 연결 설정은 `src/config/db.js`에 있으며 기본값은:

```js
host: 'localhost',
user: 'root',
password: '1234',
database: 'noticeboard'
```

2. 필요하면 `src/config/db.js`의 값을 환경에 맞게 수정하거나 환경변수로 관리하도록 변경하세요.

3. 스키마 파일(`schema.sql`)을 실행해 데이터베이스와 테이블을 생성합니다. 예:

Windows PowerShell:
```powershell
mysql -u root -p < "C:/Users/wlstj/work/workdb/nodejs-board/schema.sql"
```

또는 MySQL 클라이언트에서:
```sql
SOURCE C:/Users/wlstj/work/workdb/nodejs-board/schema.sql;
```

4. 스키마가 성공적으로 적용되면 `noticeboard` 데이터베이스에 `users`, `todos`, `posts` 등의 테이블이 생성되고 샘플 데이터가 추가됩니다.

## 설치 및 실행
1. 프로젝트 루트에서 의존성 설치:

```powershell
cd C:/Users/wlstj/work/workdb/nodejs-board
npm install
```

2. 서버 시작:

```powershell
npm start
```

3. 브라우저에서 열기: `http://localhost:3000`

## 주요 기능 요약
- 자유게시판: `GET /posts?board=free`
- 공지사항: `GET /posts?board=notice` (공지 작성은 관리자만 가능)
- 글 보기: `GET /posts/view/:id` (조회수 자동 증가)
- 글 작성: `GET /posts/new?board=free`, `POST /posts/new` (로그인 필요)
- 글 수정/삭제: 작성자 또는 관리자만 가능
- 목록에서 제목 검색: `q` 파라미터 사용 (`/posts?board=free&q=검색어`)
- 페이지 네비게이션: `page` 파라미터 사용

## 권장 후속 작업
- 비밀번호 암호화 (현재는 평문 저장입니다 — 반드시 개선하세요)
- 입력값 검사 및 XSS 방어(HTML 이스케이프)
- 환경변수(.env)로 DB 자격증명 관리
- 자동화 테스트(엔드투엔드, 단위 테스트)

문제가 있으면 알려주세요. 로컬에서 테스트해보고 추가 수정 도와드리겠습니다.
