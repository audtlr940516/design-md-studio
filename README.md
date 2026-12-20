# NRD 업무효율화 플랫폼

그룹 업무용 웹 앱 모음. 첫 화면에서 앱 아이콘을 눌러 들어감.

- 주소: https://audtlr940516.github.io/design-md-studio/

## 구성

```
index.html        첫 화면 (그룹 제목 + 앱 아이콘)
skill/            Design Hub (DESIGN.md + 템플릿 → SKILL.md 받기)
studio/           디자인 엔진 (앱은 삭제됨. skill/이 숨은 창 ?engine 으로 씀)
  index.html
  vendor/         PptxGenJS, JSZip, pdf.js (다른 앱도 같이 씀)
nukki/            배경 제거 — 사진 배경 지우기
  lib/            onnxruntime-web (wasm)
  model/          IS-Net 배경 분리 모델 (8비트, 46MB)
pdf2ppt/          PDF → PPT 변환
tour.js           단계별 사용 가이드(화면 어둡게 + 빛나는 강조 + 다음 버튼). 쓰는 법은 파일 맨 위 주석
AGENTS.md         사이트를 고치는 AI(OpenCode)용 안내
skills/            OpenCode용 스킬 (guide-making-skill = 가이드 만들기: 다른 앱에 가이드 투어 붙이기)
START-Windows.bat 인터넷 없는 PC에서 사이트 열기 (tools/serve.ps1 로컬 서버)
```

## 앱

- **Design Hub** (`skill/`): 보고서 PPT·웹 리포트 → 디자인 → 템플릿을 골라 회사 AI(OpenCode)용 SKILL.md 받기
- ~~DESIGN.md 스튜디오~~ (`studio/`): 2026-12-20 앱 삭제. 주소로 들어오면 skill/로 넘어감. 파일은 디자인 목록·템플릿·그래프를 만드는 엔진으로만 남음 (디자인 추가·템플릿 수정은 여전히 이 파일에서)
- **배경 제거** (`nukki/`): 사진을 넣으면 AI가 배경을 지움. 배경 투명·흰색·원하는 색, 가장자리 부드럽게·또렷하게, 여백 잘라내기, PNG·ZIP 받기. 모델은 처음 한 번 46MB를 받고 브라우저에 저장됨. 사진은 밖으로 나가지 않음
- **PDF → PPT** (`pdf2ppt/`): 쪽마다 슬라이드 한 장. "편집 가능"은 글자를 텍스트 상자(위치·크기·색 유지)로, 나머지를 배경 그림으로 넣고, "모양 그대로"는 쪽을 그림 한 장으로 넣음. 최대 200쪽

## 앱 추가하는 법

1. 새 폴더를 만들고 그 안에 앱의 `index.html`을 넣음 (예: `myapp/index.html`)
2. 첫 화면 `index.html`의 `<a class="app">` 블록 하나를 복사해서 `href`(폴더 이름 + `/`), `--c`(아이콘 색), 아이콘 SVG, 이름을 바꿈
3. 첫 화면과 앱의 `<meta name="build">` 값을 바꿔서 올리면 캐시된 예전 화면이 자동으로 새로고침됨

---

# DESIGN.md 스튜디오 (삭제됨 — 아래는 엔진 코드 설명용 옛 기록)

공개된 DESIGN.md(디자인 규칙 문서)를 고르고 내용을 넣으면, 그 규칙대로 **슬라이드(PPT)** 와 **웹페이지(HTML)** 를 만들어 주는 단일 페이지 도구.

- 주소: https://audtlr940516.github.io/design-md-studio/studio/
- 보고서 PPT: IBM Carbon · SAP · Oracle 스타일
- 웹 리포트: Coinbase · Al Jazeera · Cohere 스타일
- 두 화면 공통: Stripe · ClickHouse · PostHog · NVIDIA · Airtable 스타일
- 보고서·데이터용 촘촘한 레이아웃: 작은 본문, 2단 배치, 머리말·꼬리말, 작성일
- 내 DESIGN.md를 붙여넣어 적용 가능 (Google Stitch 형식의 colors / typography / rounded 읽음)

## 화면 구성

- **처음**: 보고서 PPT와 웹 리포트 중 무엇을 만들지 먼저 고르는 첫 화면. 넣은 내용은 두 화면이 같이 씀
- **보고서 PPT / 웹 리포트**: 첫 화면에서 고른 뒤 들어가는 작업 화면. 디자인을 고르고 내용을 넣어 결과물 만들기 (`← 처음으로`로 돌아감)
- **내 프로젝트**: 색·서체·모서리를 골라 나만의 DESIGN.md를 만들거나 .md 파일을 가져와 편집. 이 브라우저(localStorage)에만 저장되고, 백업은 디자인마다 `.md 받기`
- **공개 갤러리**: VoltAgent/awesome-design-md의 공개 DESIGN.md 130여 개를 검색·미리보기하고 내 프로젝트로 가져오기. 파일은 각자 브라우저가 GitHub 원본에서 직접 불러오며, 이 저장소에는 이름·분류·대표 색만 들어 있음
  - MIT 파일: 자유롭게 사용·수정·공유
  - getdesign.md 라이선스 파일: 개인·사내 프로젝트에서 사용·수정 가능, 파일 자체를 공개 재배포하거나 공개 저장소에 올리면 안 됨

## 사용법

1. 첫 화면에서 보고서 PPT 또는 웹 리포트를 고름
2. 위쪽 한 줄에서 좌우로 넘기며 DESIGN.md 카드 하나를 고름
3. 왼쪽 위 **파일 첨부**로 엑셀(.xlsx) · 파워포인트(.pptx) · PDF · CSV를 넣음 (화면에 끌어다 놓아도 됨, 안 넣으면 예시 데이터로 보임)
4. 첨부 목록 아래 **변환하기**를 누르면 고른 디자인으로 만들어짐 (변환한 뒤에는 디자인을 바꾸면 바로 바뀜)
5. `.pptx 받기` / `.html 받기` / `HTML 복사`
6. **편집**을 누르면 미리보기에서 바로 고칠 수 있음: 글자 누르고 고치기(Enter 확정, Esc 취소), 표 칸·그래프 숫자 고치기, 블록 누르면 뜨는 도구로 행·열·항목 추가/삭제, ↑↓ 순서, ◀▶ 다른 슬라이드로, ⠿ 끌어서 옮기기, 블록·슬라이드 추가/복제/삭제. 되돌리기·다시 실행 가능하고, 고친 내용은 .pptx·.html에 그대로 들어감
   - **크기 조절**: 블록을 누르면 아래쪽 파란 손잡이를 위아래로 끌어 높이를 바꿈(본문 높이의 %로 저장). 도구 막대의 `가−`/`가+`로 블록 글씨 크기, `⇔ 반폭`/`⇔ 넓게`로 너비(절반·전체), `↺ 크기`로 자동으로 되돌림
7. PPT 자동 배치: 남는 공간은 글씨를 키우고 그래프·표·그림·카드를 늘려서 채움. 한 장을 넘치는 내용은 `(계속)` 슬라이드로 넘김 (표는 행, 목록은 항목 단위로 나눔)

### AI로 더 좋게 만들기 (SKILL.md)

규칙 변환만으로는 요약·구성이 아쉬울 때, 회사에서 쓰는 AI를 같이 씀. 키나 서버가 필요 없음.

1. 파일을 첨부한 뒤 **AI에게 보낼 글 복사**를 누름 (지시문 + 앱이 뽑은 원본 내용, 그림 ID 포함)
2. 회사 AI 채팅에 붙여넣음. 원본 파일도 같이 올리면 더 정확함
3. AI 답을 통째로 복사해서 **AI 결과 붙여넣기**에 넣으면 고른 디자인으로 바로 만들어짐 (앞뒤 인사말·``` 표시는 자동으로 뺌, 마음에 안 들면 되돌리기)

지시문 원본은 [studio/skill/SKILL.md](studio/skill/SKILL.md). Claude처럼 스킬을 등록할 수 있는 AI에는 **SKILL.md 받기**로 받은 파일을 한 번 등록해 두면 매번 복사하지 않아도 됨. 지시문을 고치면 이 파일만 바꾸면 됨.

### Design Hub (skill/)

첫 화면의 **Design Hub** 앱. 보고서 PPT / 웹 리포트 → 디자인(기본 디자인, 스튜디오에서 만든 내 디자인, 또는 DESIGN.md 파일 올리기) → 템플릿을 고르고 **SKILL.md 받기**를 누르면, 디자인이 입혀진 완성 템플릿(HTML) + 쓰는 법 + DESIGN.md 원문을 합친 파일 하나가 바로 받아짐. 회사 AI에 스킬로 설치해 두고 "이 자료로 보고서 만들어 줘"라고 하면 AI는 CSS를 새로 쓰지 않고 템플릿에 글만 채움.

- 서버나 AI 없이 브라우저에서 글을 이어 붙이기만 하므로, 미리 만들어 둔 파일과 결과가 똑같음
- 디자인 해석은 스튜디오 엔진을 숨은 창으로 열어 그대로 씀(`studio/index.html`의 `window.DMS`). 템플릿 추가는 스튜디오의 `SKTPL`에 항목 하나만 넣으면 skill/ 화면에 버튼이 자동으로 생김(미리보기 높이만 skill/index.html의 `fitPv`에 추가)
- 템플릿 종류
  - **자동 (추천, 기본 선택)**: PPT·웹 모두 있음. 모양별 예시가 하나씩 들어 있고, AI가 장(섹션)마다 내용을 보고 모양을 고름(결론→한 장 요약, 숫자·그래프→대시보드, 비교→2분할, 짧은 주제 여러 개→4분할)
  - PPT: **1장 1주제**(발표용) / **4분할**(인쇄·요약) / **2분할**(전후·A/B 비교) / **대시보드**(큰 숫자 4개 + 그래프 3개) / **한 장 요약**(결론·근거·다음 할 일, 임원 보고)
  - 웹: **긴 보고서**(목차+섹션) / **대시보드**(숫자 카드 + 그래프 카드 격자) / **한 페이지 요약**(결론 먼저, 근거·추이·다음 할 일)
- 그래프: 모든 템플릿에 그래프 칸(`<div class="ch" data-type="col|bar|line|donut|stack" data-x="..." data-s="계열:값,값">`)이 들어 있음. AI는 숫자만 쓰고, 템플릿 안 스크립트가 디자인 색으로 그림. 정렬·비율·합계·"기타" 묶기(`data-top`)·강조(`data-hl`)도 스크립트가 함. 스킬에 데이터 종류별 그래프 고르는 규칙과 데이터가 많을 때 줄이는 규칙이 들어감
- 4분할: 한 장을 2x2 네 칸으로 나누고 칸마다 예전 슬라이드 한 장 분량. 칸 사이 선 없음, 본문 12pt · 칸 제목 18pt 고정(넘칠 때만 그 칸을 10pt까지 줄임)

### 그래프 대시보드 템플릿 (skill/ 안, `skill/dash.js`)

**Design Hub**에서 보고서 PPT·웹 리포트 각각의 템플릿 중 **그래프 대시보드**(예전 "대시보드" 템플릿 자리)를 고르면 됨. 예전 주소 dash/는 skill/#dash(웹 리포트 + 그래프 대시보드)로 넘어감. **SKILL.md 받기**를 누르면 대시보드용 스킬 파일이 바로 받아짐. 회사 AI에 설치하고 엑셀·CSV를 주며 "대시보드 만들어 줘"라고 하면 됨.

- 핵심: AI는 그래프를 그리지도, 숫자를 계산하지도 않음. 원본 표를 템플릿의 `<script type="text/csv" id="raw">`에 그대로 붙이고, 칸마다 열 이름만 씀(`data-from="raw" data-x="지역" data-y="매출" data-f="sum"` 등). 묶기·합계·평균·비중·증감·상위 N+기타·날짜 묶기(`data-per="month"`)는 템플릿 안 스크립트(skill/dash.js의 `DATAJS`)가 하고, 그리기는 스튜디오의 그래프 스크립트(CHJS)가 함
- 문장 속 숫자도 숫자 칸(`<b data-f="top">`)이라 계산 실수가 없음. 열 이름이 틀리면 화면에 ⚠가 뜸
- 만든 대시보드 오른쪽 아래 **데이터 바꾸기**: 엑셀 표를 붙여 넣거나 CSV(UTF-8/EUC-KR)를 고르면 다시 계산하고, **이 데이터로 저장**으로 새 파일을 받음(인쇄 때는 숨김)
- 디자인·공통 CSS·그래프 스크립트는 스튜디오 엔진의 `window.DMS.page`를 씀

### 내용 형식

텍스트(.txt / .md) 파일을 첨부할 때 아래 형식을 따르면 표지·섹션·블록으로 나뉨. 전체 문법은 [docs/CONTENT-FORMAT.md](docs/CONTENT-FORMAT.md).

```
# [키커] 제목            → 표지
제목 아래 문장            → 부제
## [라벨] 섹션 제목       → 슬라이드 1장 / 페이지 섹션 1개
- 항목                  → 불릿
> 문장                  → 강조 문구
! 81% | 라벨             → 핵심 수치 카드
bar: A=10, B=20         → 막대 비교
| 머리 | 머리 |           → 표
![캡션](img:ID)          → 그림 (첨부에서 뽑은 그림)
flow: 수집 > 전처리 > 판정 → 단계 흐름
timeline: 1월=착수 | 3월=확대 → 타임라인
compare: AS-IS=a; b | TO-BE=c; d → 비교 카드
```

### 원본 구조 살리기 (AI 없이 규칙으로)

- **그림**: PPTX의 사진·그림(로고처럼 반복되는 작은 그림 제외), PDF의 도식·차트·사진·표 영역을 잘라서 그대로 넣음. `그림 1.` 같은 캡션은 자동으로 붙음.
- **도형 배치**: 화살표로 이은 상자 줄 → 단계 흐름, 나란한 상자(머리말+내용) → 비교 카드, 큰 숫자+설명 상자 → 수치 카드. PDF는 상자 단위로 읽어서 열이 섞이지 않음.
- **글 패턴**: 날짜로 시작하는 줄 → 타임라인, `STEP 1`·`1단계`·`①` → 흐름, `AS-IS:`/`TO-BE:`·`기존`/`개선` → 비교, `설명 값` 꼴 짧은 줄 → 수치 카드.
- AI로 한 번 더 다듬는 방법은 [docs/AI-GUIDE.md](docs/AI-GUIDE.md) (나중에 OpenCode 스킬로 만들 초안).

## 데이터 처리

- 첨부한 파일과 입력한 내용은 **브라우저 안에서만** 처리되고 어디에도 업로드되지 않음.
- 입력 내용은 같은 브라우저의 localStorage에만 임시 저장됨.
- 엑셀은 시트마다, 파워포인트는 슬라이드마다, PDF는 제목 크기로 나눈 단락마다 섹션 하나가 됨. 스캔한 이미지 PDF나 암호 걸린 PDF는 못 읽음.
- 첨부에서 뽑은 그림은 같은 브라우저의 IndexedDB에만 저장됨.
- 'AI로 형식 맞추기' 버튼은 claude.ai 안에서 열었을 때만 보임 (이 GitHub Pages 버전에는 없음).
- 서체는 Google Fonts에서 불러옴. 네트워크에서 막혀 있으면 시스템 서체로 대체됨.

## 출처와 라이선스

DESIGN.md 프리셋은 아래 자료에서 색·서체·레이아웃 규칙만 옮겨 요약한 것이며, 원문을 그대로 싣지 않음. 전용 서체는 공개 서체(IBM Plex Sans KR, Inter, Roboto, Noto Sans/Serif KR 등)로 대체함. 브랜드 이름은 각 소유자의 것이며 이 도구는 해당 회사와 무관함.

- IBM · SAP · Oracle · Coinbase · Al Jazeera · Cohere · Stripe · ClickHouse · PostHog · NVIDIA · Airtable 스타일 — [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) (MIT, Copyright (c) 2026 VoltAgent, 비공식 분석 자료)
- DESIGN.md 형식 — [google-labs-code/design.md](https://github.com/google-labs-code/design.md)

포함한 라이브러리 (`vendor/`):

- [PptxGenJS](https://github.com/gitbrent/PptxGenJS) 3.12.0 — MIT
- [JSZip](https://github.com/Stuk/jszip) 3.10.1 — MIT 또는 GPLv3 중 선택, 여기서는 MIT
- [pdf.js](https://github.com/mozilla/pdf.js) 3.11.174 (`pdf.min.js`, `pdf.worker.min.js`, 한글 CMap을 묶은 `pdf-cmaps-ko.js`) — Apache-2.0
- [onnxruntime-web](https://github.com/microsoft/onnxruntime) 1.20.1 (`nukki/lib/`) — MIT
- IS-Net 배경 분리 모델 ([xuebinqin/DIS](https://github.com/xuebinqin/DIS), Apache-2.0) — [rembg](https://github.com/danielgatis/rembg)의 ONNX 변환본을 8비트로 줄임 (`nukki/model/README.txt`)

## 배포 메모

- `studio/index.html`의 `<meta name="build" content="...">` 값을 바꿔서 올리면, 예전 버전이 캐시에 남은 브라우저도 들어올 때 새 버전을 확인하고 한 번 자동으로 새로고침함 (GitHub Pages는 10분 캐시).
