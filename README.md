# Velog to Jekyll 변환기

Velog GraphQL API를 통해 특정 사용자의 공개 글을 모두 가져와 Jekyll 포맷의 마크다운과 로컬 이미지로 변환합니다. Node.js ES Module 기반입니다.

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

실행 흐름: 전체 글 목록 조회 → 각 글 본문 조회 → 본문 내 이미지 다운로드 및 경로 치환 → Jekyll 마크다운 저장.

## 결과물

- 변환된 포스트: `_posts/YYYY-MM-DD-slug.md`
- 다운로드된 이미지: `assets/images/velog/`

## 설정 파일

- `src/config.js`: 사용자명, GraphQL 엔드포인트, 출력 경로 등 기본 설정.

## 주의사항

- `.gitignore`에 `_posts/*.md`와 `assets/images/velog/*`가 기본 포함되어 있습니다. 변환 결과를 버전에 포함하려면 .gitignore에서 관련 항목을 제거하세요.
- GraphQL API 스펙이나 Velog 정책 변경 시 스크립트가 동작하지 않을 수 있습니다.
- 2025-12-07 기준 Velog GraphQL `posts` 쿼리는 `limit` 최대 100이며 `cursor` 기반 페이지네이션을 요구합니다. 코드에 반영되어 있지만 정책이 바뀌면 재확인이 필요합니다.
