# SIlv 캐릭터 서류 보관함

## GitHub Pages에 올리기
1. GitHub에서 공개 저장소를 새로 만듭니다. 이름을 `아이디.github.io`로 하면 주소가 그대로 `https://아이디.github.io`가 됩니다.
2. 이 폴더 안의 파일을 전부 끌어다 올립니다. `index.html`이 맨 바깥에 있어야 합니다.
3. Settings > Pages에서 Branch를 `main`으로 고릅니다. 몇 분 뒤에 열립니다.

## 새 작품 추가
1. `files/sample-one.js`나 `files/sample-many.js`를 복사해 새 이름으로 저장합니다.
2. `id`, `no`, `name`, `group`과 내용을 바꿉니다. `id`는 영문 소문자, 숫자, 하이픈만 씁니다.
3. `site.js`의 `files` 목록에 파일 이름을 한 줄 추가합니다. 다이얼과 폴더 속 가지는 자동으로 생깁니다.
4. 견본을 숨기려면 `files` 목록에서 `sample-one`, `sample-many`를 지웁니다.

## 첫 화면 다이얼
작품은 `site.js`의 분류 순서대로 자동으로 꽂힙니다. 가운데 그림은 작품 표지 그림(cover의 img)입니다.
종이 질감은 `img/paper.webp`이고, 약하게 하려면 `style.css`의 `body::after`에 `opacity:.6`을 더합니다.

## 블록 종류 (순서 자유, 여러 번 써도 되고 빼도 됩니다)
- cover: 표지. img 줄을 지우면 글자만 나옵니다. `adult: true`면 19 표시가 붙습니다.
- form: 서류 표. `pen: true`는 손글씨, `wide: true`는 한 줄 전체, `live`는 노래에 따라 바뀌는 칸입니다.
- note: 긴 글이나 대사
- tapes: 노래. `src`가 없으면 빈 테이프입니다. 곡의 `live` 값이 form의 `live` 칸에 들어갑니다.
- callout: 그림에 설명선 달기. x, y는 그림 안 위치(%)입니다.
- flip: 누르면 두 번째 그림으로 바뀌는 사진. a가 앞, b가 뒤입니다.
- people: 인물 여러 명
- photos: 클립 꽂은 사진, B컷
- draft: 폐기 설정. `==형광펜==`, `~~취소선~~`
- film: 필름 연표
- stamps: site.js의 기념 에셋 중 이 작품 것만 모아 보여줍니다.
- links: 플레이 링크. `{ t: "우마이에서 보기", url: "https://..." }`

## 노래
mp3를 `audio` 폴더에 넣습니다. m4a는 쓰지 않습니다.
