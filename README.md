# PDF Viewer App

Expo 기반 PDF 뷰어 앱입니다.

## 현재 구성

- iOS / Android: `react-native-pdf` 기반 네이티브 뷰어
- Web: 브라우저 PDF 렌더링
- Desktop 확장 경로: 현재 웹 빌드를 Electron 또는 Tauri 셸로 감싸면 바로 데스크톱 앱으로 확장 가능

## 실행

```bash
pnpm install
pnpm prebuild
pnpm ios
pnpm android
pnpm web
```

## 메모

- 네이티브 PDF 라이브러리를 사용하므로 모바일은 Expo Go 대신 개발 빌드가 필요합니다.
- 웹 빌드는 데스크톱용 UI 검증 경로로 바로 사용할 수 있습니다.
