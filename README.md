# fourcirclevenndiagram.github.io

## 실험실에 작품을 추가하거나 교체할 때

1. 작품 파일과 썸네일을 넣고 `catalog.js`에 등록합니다. 기존 작품의 ID는 찜과 최근 본 작품에 쓰이므로 유지합니다.
2. `python3 tools/sync-lab-nav.py`를 실행하면 등록한 HTML에 공통 메뉴가 연결됩니다. 빌드 도구 없이 편집할 때는 아래 태그의 ID를 작품 ID로 바꿔 `</head>` 앞에 한 번 넣어도 됩니다.
3. `python3 tools/sync-lab-nav.py --check`로 누락 여부를 확인하고 변경한 HTML까지 함께 커밋합니다. 설치형 웹 앱은 이전 HTML이 캐시에 남지 않도록 서비스 워커의 버전도 확인합니다.

```html
<script defer src="/lab-nav.js" data-work="temp-05"></script>
```

메뉴는 `lab-nav.js`에서 관리합니다. 콘텐츠 보안 정책을 쓰는 페이지는 같은 출처의 `/lab-nav.js`와 `/catalog.js` 로딩을 허용해야 합니다.
