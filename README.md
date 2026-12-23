# fourcirclevenndiagram.github.io

## 실험실에 작품을 추가하거나 교체할 때

1. 작품 파일과 썸네일을 넣고 `catalog.js`에 등록합니다. 기존 작품의 ID는 찜과 최근 본 작품에 쓰이므로 유지합니다.
2. `python3 tools/sync-lab-nav.py`를 실행하면 등록한 HTML에 공통 메뉴가 연결됩니다. 빌드 도구 없이 편집할 때는 아래 태그의 ID를 작품 ID로 바꿔 `</head>` 앞에 한 번 넣어도 됩니다.
3. `python3 tools/sync-lab-nav.py --check`로 누락 여부를 확인하고 변경한 HTML까지 함께 커밋합니다. 설치형 웹 앱은 이전 HTML이 캐시에 남지 않도록 서비스 워커의 버전도 확인합니다.

```html
<script defer src="/lab-nav.js" data-work="temp-05"></script>
```

메뉴는 `lab-nav.js`에서 관리합니다. 콘텐츠 보안 정책을 쓰는 페이지는 같은 출처의 `/lab-nav.js`와 `/catalog.js` 로딩을 허용해야 합니다.

## 등록일과 업데이트순

작품을 등록하거나 패치하면 `main`에서 **Sync lab dates**가 실행됩니다. Git 기록에서 한국 시간으로 날짜와 시각을 읽고, 변경된 날짜가 있으면 `catalog.js`만 커밋한 뒤 Pages를 다시 빌드합니다.

- `added`는 기존 등록일을 보존합니다. 비어 있으면 작품 파일이 처음 올라온 날을 씁니다. 파일을 새 이름으로 교체할 때는 기존 ID와 등록일을 유지하고 `updated`에 교체일을 기록합니다.
- `updated`는 패치한 작품에만 표시합니다. 등록 당일 수정도 포함합니다. 같은 날에는 `updatedTime` 또는 `addedTime`으로 정렬합니다. 날짜는 YYYY-MM-DD, 시각은 HH:MM:SS입니다.
- 단일 HTML은 해당 파일을, 폴더형 작품은 폴더 전체를 추적합니다. 폴더 주소나 하위 폴더의 `index.html`은 자동으로 인식합니다. 다른 진입 파일을 사용하는 전용 폴더는 `"trackFolder": true`로 지정합니다.
- 공통 메뉴만 일괄 수정하는 커밋 제목에 `[lab-nav-only]`를 넣으면 작품 패치에서 제외합니다. 목록 설명과 썸네일만 수정해도 순서는 바뀌지 않습니다.

로컬에서 작품 변경을 커밋한 다음 전체 이력이 있는 저장소에서 `python3 tools/sync-lab-dates.py`로 동기화하거나 `python3 tools/sync-lab-dates.py --check`로 검사할 수 있습니다.
