# AGENTS.md — 이 사이트를 고치는 AI(OpenCode 등)를 위한 안내

NRD 업무효율화 플랫폼: 설치·빌드 없이 브라우저에서 바로 도는 정적 웹 앱 모음.
모든 파일은 그대로 웹 서버에 올리면 됨 (npm, 빌드 단계 없음). 사용자는 코드 초보이므로 설명은 한국어로 쉽게.

## 폴더 구조

```
index.html          첫 화면 (앱 아이콘 모음)
skill/              Design Hub — 보고서 PPT/웹 리포트 → 디자인 → 템플릿 → SKILL.md 받기
  index.html        화면 + EXTRA 디자인 6종(이 파일 안 const EXTRA)
  dash.js           그래프 대시보드 템플릿(DASHKIT)
studio/index.html   디자인 엔진. 화면은 없음(앱 삭제됨). skill/이 숨은 iframe(../studio/?engine)으로 열어 window.DMS를 씀
studio/vendor/      PptxGenJS, JSZip, pdf.js (pdf2ppt도 씀)
nukki/              배경 제거 앱 (lib/ = onnxruntime-web, model/ = 46MB AI 모델)
pdf2ppt/            PDF → PPT 변환
dash/               예전 주소 → skill/#dash 로 이동만 함
tour.js             공용 "사용법 보기" 가이드 투어 (AXTour.setup)
tools/serve.ps1     인터넷 없는 PC용 로컬 서버 (START-Windows.bat 이 실행)
skills/guide-making-skill/guide_making_skill.md     가이드 만들기 — 다른 앱에 "사용법 보기" 가이드를 붙이는 스킬 (tour.js 원본 포함)
```

## 절대 지키기

1. **studio/index.html, studio/vendor/ 지우지 말 것.** 앱 화면은 없어도 Design Hub가 이 파일의 엔진(디자인 목록·템플릿·SKILL.md 조립)을 씀.
2. **배포할 때 바꾼 페이지의 `<meta name="build" content="...">` 값을 새 값으로.** 파일 안 첫 번째 것만 바꿀 것 — 아래쪽 캐시 확인 스크립트의 정규식에도 같은 글자가 있어서 전부 바꾸면 고장남.
3. **출처·라이선스 유지.** 각 디자인의 `src`/`url`/`source:`, Aurora UI(designmd.app, CC BY 4.0 — 출처 표시 필수), vendor·nukki/lib·model의 LICENSE 파일은 지우지 말 것.
4. 받는 SKILL.md는 OpenCode 형식 유지: 맨 위 YAML에 `name`(64자 이내, 영문 소문자-숫자-하이픈), `description`(따옴표 처리), `compatibility: opencode`.
5. 사용자가 지우라고 한 안내 문구(설명 hint 등)는 다시 넣지 말 것. 화면 문구는 짧게.

## 자주 하는 일

- **디자인 추가**: 둘 중 하나.
  - `studio/index.html`의 `const P={ppt:[...],html:[...]}` 배열에 `{id,name,src,desc,url,md:\`DESIGN.md 내용\`}` 항목 추가 (PPT용은 ppt, 웹용은 html).
  - 또는 `skill/index.html`의 `const EXTRA={"ppt":[...],"html":[...]}`에 `{id,name,md}` 추가.
  - 이름(`name`)은 브랜드명 말고 모양을 설명하는 쉬운 말 (예: 심플 블루, 블랙 그린).
- **템플릿 추가**: `studio/index.html`의 `const SKTPL={...}`에 항목 추가하면 Design Hub에 버튼이 자동으로 생김. 미리보기 높이는 `skill/index.html`의 `fitPv()` 표에 추가.
- **새 앱 추가**: 새 폴더에 `index.html` → 첫 화면 `index.html`의 `<a class="app">` 블록 하나 복사해 이름·주소·색 바꿈 → 두 파일 build 값 변경.
- **예시 데이터**: 반도체 설비(CVD 가동률·예지보전, 설비 정지 기록 41행)로 통일.

- **다른 앱에 가이드 붙이기**: `skills/guide-making-skill/guide_making_skill.md`(가이드 만들기)를 읽고 그대로 따라 함. 이 사이트 안의 앱이면 `tour.js`를 새로 만들지 말고 `../tour.js`를 씀.

## 확인하는 법

- 파일을 더블클릭(file://)으로 열면 Design Hub·배경 제거가 동작하지 않음(브라우저 보안). 반드시 서버로 열 것:
  - Windows: `START-Windows.bat` 더블클릭 → http://localhost:8765/
  - Python 있으면: 이 폴더에서 `python -m http.server 8765`
- 인터넷이 없어도 전부 동작함. 글꼴(Google Fonts)만 못 받아서 PC 기본 글꼴로 보임.
- 고친 뒤 확인할 것: 첫 화면 앱 3개 → Design Hub에서 디자인 카드가 뜨고 "SKILL.md 받기"가 받아지는지 → 배경 제거에 사진 하나 → PDF → PPT에 PDF 하나.
