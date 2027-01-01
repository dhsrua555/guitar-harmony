---
name: 밴드 & 화성학
description: 악기 사진 위에 유리 코드 글자 하나. 여는 순간 칠 수 있는 연습 도구.
colors:
  night: "#080A0C"
  dark-ink: "#090C0F"
  pop: "#12171D"
  text: "#FFFFFF"
  text-soft: "#E6EAEE"
  text-muted: "#BCC5CD"
  light-guitar: "#F2B44B"
  light-bass: "#6FB8FF"
  light-keys: "#4CE09B"
  light-drums: "#EE8A5B"
  light-vocal: "#56E0E8"
  paper: "#F7F8F6"
typography:
  display: { fontFamily: "Nunito, Noto Sans KR, sans-serif", fontWeight: 900 }
  headline: { fontFamily: "Noto Sans KR, sans-serif", fontSize: "1.85rem", fontWeight: 900, lineHeight: 1.2, letterSpacing: "-0.03em" }
  body: { fontFamily: "Noto Sans KR, sans-serif", fontSize: "1rem", fontWeight: 400, lineHeight: 1.6 }
  number: { fontFamily: "Barlow, Noto Sans KR, sans-serif", fontWeight: 800 }
rounded: { control: "12px", sheet: "26px", capsule: "999px" }
spacing: { side: "286px", gap: "28px" }
components:
  play-button: { backgroundColor: "{colors.light-guitar}", textColor: "{colors.dark-ink}", rounded: "{rounded.capsule}", height: "48px", padding: "0 24px" }
  window: { backgroundColor: "{colors.pop}", textColor: "{colors.text}", rounded: "{rounded.sheet}" }
---

# Design System: 밴드 & 화성학

## Overview
고른 악기를 아주 가까이 찍은 사진이 화면 전체에 깔리고, 그 위에 유리로 된 코드 글자와 유리 막대가 뜬다. 악보대 위에 세워 두고 1 m 떨어져서 읽는 화면이라, 지금 짚을 그림이 가장 크고 나머지는 물러난다. 쓰는 사람은 악기를 막 시작한 사람이다.

## Colors
- **빛 색 (`--light`)**: 악기마다 하나. 기타 호박, 베이스 파랑, 키보드 초록, 드럼 산호, 보컬 청록. 지금 · 루트 · 시작 버튼에만 쓴다.
- **밤 (`--night`)**: 사진 아래 바탕. 밝은 테마는 없다.
- **종이 (`#F7F8F6`)**: 악보에만. 종이 위의 글자와 인터벌 색은 `css/content.css` 맨 위에서 따로 정한다.
- **인터벌 색 (`--iv-*`)**: 음의 도수를 뜻한다. 꾸미는 데 쓰지 않는다.

### Named Rules
**지금 하나 규칙.** 빛 색으로 칠한 버튼은 한 화면에 하나다.

## Typography
유리 글자와 코드 이름은 Nunito 900, 숫자는 Barlow 800, 나머지는 Noto Sans KR. 본문은 노트북 15 px, 폰 14 px보다 작지 않다. 제목 위에 작은 꼬리표를 두지 않는다.

## Layout
- 머리(메뉴 네 개 · 내 악기 · 도구) / 옆 칸(제목 · 설명 · 고르는 칸) / 본문 / 아래 막대(시작 · 템포 · 넘기기).
- 어느 화면도 스크롤하지 않는다. 넘치는 내용은 다음 화면으로 넘긴다 (`js/pager.js`).
- 첫 화면에는 바로 칠 것과 누를 것. 설명은 그다음.
- 가끔 바꾸는 설정은 `data-more`: 넓은 화면은 옆 칸, 좁은 화면은 '세부 설정' 창.

## Elevation & Depth
깊이는 유리 굴절과 사진의 밝기로만 만든다. 내용 뒤는 사진이 흐려지고 어두워진다(경계 없이). 떠 있는 창만 부드러운 그림자를 갖는다.

## Shapes
막대와 버튼은 알약, 창은 26 px, 입력 칸은 12 px. 지판 · 악보 · 목록에는 상자를 두르지 않는다.

## Components
- **유리 막대** `.cap[data-glass]`: 떠 있는 조작부에만.
- **유리 글자** `data-letter="Am7"`: 지금 코드를 올려다볼 때만. 한 화면에 하나. `el.fill`(0 ~ 1)로 빛이 차오른다.
- **아래 막대** `data-pin`: 시작 버튼과 템포.

## Do's and Don'ts
- **Do** 짚을 그림을 사진보다 먼저 보이게 둔다.
- **Do** 유리를 못 그리는 기기에서는 CSS 대체 화면이 같은 자리를 지킨다 (`html.no-gl`, `html.red-trans`).
- **Don't** 운지 · 악보 · 글 뒤에 유리를 깔지 않는다.
- **Don't** 상자 속에 상자를 넣지 않는다.
- **Don't** 한쪽만 굵은 테두리, 어긋난 단단한 그림자, 이모지를 쓰지 않는다.
