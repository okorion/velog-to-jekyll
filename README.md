# Velog to Jekyll 변환기

Velog GraphQL API를 통해 특정 사용자의 공개 글을 모두 가져와 Jekyll 포맷의 마크다운과 로컬 이미지로 변환합니다. Node.js ES Module 기반입니다. 시리즈 전체 + 단독 글을 모두 수집합니다.

## 요구 사항

- Node.js 18+ 권장
- 종속성: `node-fetch`, `axios`, `dayjs`

## 설치

```bash
npm install
```

## 환경 변수 설정

`VELOG_USERNAME`을 환경 변수로 지정하거나 `src/config.js`의 기본값을 수정하세요.

```bash
export VELOG_USERNAME="velog-username"
```

## 실행

```bash
npm start
```

실행 흐름: 시리즈 목록 조회 → 각 시리즈 글 수집 → 단독 글 수집(posts, pagination) → slug 중복 제거 → 본문(HTML인 경우 자동 Markdown 변환) → 본문 내 이미지 다운로드 및 경로 치환 → Jekyll 마크다운 저장.

## 결과물

- 변환된 포스트: `_posts/YYYY-MM-DD-slug.md`
- 다운로드된 이미지: `assets/images/<slug>/`

## 설정 파일

- `src/config.js`: 사용자명, GraphQL 엔드포인트, 출력 경로 등 기본 설정.

## 주의사항

- `.gitignore`에 `_posts/*.md`와 `assets/images/velog/*`가 기본 포함되어 있습니다. 변환 결과를 버전에 포함하려면 .gitignore에서 관련 항목을 제거하세요.
- GraphQL API 스펙이나 Velog 정책 변경 시 스크립트가 동작하지 않을 수 있습니다.
- 2025-12-07 기준: Velog v2 GraphQL 엔드포인트(`https://v2.velog.io/graphql`) 사용. 시리즈 글은 `user(input:{username}) { series_list }` → `series(username, url_slug) { series_posts }` 경로로, 단독 글은 `user_posts(username, cursor, limit<=30)`로 페이지네이션합니다.
- 일부 응답의 body가 HTML일 경우 turndown으로 Markdown 변환을 시도합니다. HTML/Markdown 혼합 케이스는 최선으로 변환되지만 수동 검토가 필요할 수 있습니다.
