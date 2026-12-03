# N.F (노스텔지어 필름 · Nostalgia Film)

클래식 아날로그 필름 카메라의 감성과 실시간 WebGL 필름 셰이더, 나만의 필름 레시피 연구실을 담은 모바일 웹 앱(PWA)입니다.

**라이브 주소**: https://cleanroomai.github.io/nostalgia-film/

## 주요 기능

- **실시간 카메라 촬영 & 데모 뷰파인더**: HTTPS 환경(GitHub Pages)에서 스마트폰 전/후면 카메라 실시간 필름 촬영 지원 (`3:2`, `3:4`, `4:3`, `1:1`, `16:9` 비율, `35mm / 70mm` 화각)
- **8종 아날로그 필름 스톡**: Kodak Portra 400, Gold 200, Fuji Superia 400, CineStill 800T (할레이션 블룸), Provia 100F, Ilford HP5 Plus (흑백), Lomo Chrome 92, Ektar 100
- **필름 효과 & 쿼츠 날짜 스탬프**: 빛샘(`WARM` / `PRISM` / `AMBER`), 필름 입자(Grain), 할레이션, 비네팅, `'YY MM DD` 날짜 스탬프, Web Audio 기계식 셔터 사운드
- **나만의 필름 레시피 연구실 (`RECIPE LAB`)**: 노출·대비·색온도·틴트·채도·매트 페이드·입자·할레이션·비네팅을 직접 조합해 커스텀 필름으로 저장
- **암실(Darkroom) 필름 롤**: 촬영 사진 IndexedDB 저장, 원본 비교(Before / After), 고화질 JPG 다운로드, 전체 내보내기 및 원본 정리

## v1.1 업데이트

- **화이트 & 크림 필름 스튜디오 라이트 테마**: Google Stitch + `stitch-skills` 기반으로 클래식 라이트 바디 UI 적용
- **적응형 할레이션 프리뷰**: 실시간 뷰파인더 프레임 타임(`EMA`)을 감지해 저사양 모바일에서는 4방향 에코 프리뷰로 전환하고, 최종 1600px 셔터 저장 시에는 항상 16탭 고화질 렌더링 유지
- **iOS Safari 저장 공간 보호**: 암실 내 IndexedDB 사용량 표시, iOS Safari 용량 압박 안내, 전체 일괄 내보내기(`전체 내보내기`), 비교용 원본 정리(`원본 정리`) 지원

## 스마트폰에 앱처럼 설치하기 (PWA)

1. 스마트폰 브라우저에서 https://cleanroomai.github.io/nostalgia-film/ 에 접속합니다.
2. **Android (Chrome)**: 우측 상단 메뉴(`⋮`) → **홈 화면에 추가** 또는 **앱 설치**
3. **iPhone (Safari)**: 하단 공유 버튼(`□↑`) → **홈 화면에 추가**
4. 홈 화면의 **N.F** 아이콘을 누르면 주소창 없는 전체 화면 필름 카메라 앱처럼 실행됩니다.
