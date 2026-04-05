# PDF Viewer App

Expo 기반 PDF 뷰어 앱입니다.

## 현재 구성

- iOS / Android: `react-native-pdf` 기반 네이티브 뷰어
- Web: 브라우저 PDF 렌더링
- Desktop: Tauri가 Expo web 결과물을 감싸는 네이티브 데스크톱 앱

## 실행

```bash
pnpm install
pnpm prebuild
pnpm ios
pnpm android
pnpm web
pnpm web:export
pnpm desktop
pnpm desktop:build
```

## EAS 배포

```bash
pnpm eas:device:create
pnpm eas:build:ios:preview
pnpm eas:build:ios:production
pnpm eas:submit:ios
```

## 메모

- 네이티브 PDF 라이브러리를 사용하므로 모바일은 Expo Go 대신 개발 빌드가 필요합니다.
- `preview` 프로필은 내부 배포용입니다. iOS는 등록된 기기 UDID가 있어야 설치됩니다.
- `production` 프로필은 App Store / TestFlight 제출용입니다.
- `pnpm desktop`은 Expo web dev server를 띄운 뒤 Tauri 창으로 앱을 엽니다.
- `pnpm desktop:build`는 먼저 `dist/`를 생성한 뒤 macOS `.app` 번들을 빌드합니다.
- Tauri 데스크톱 앱은 현재 `src-tauri/` 아래에 구성되어 있습니다.
- DMG 설치 파일이 필요하면 나중에 `pnpm exec tauri build --bundles dmg`로 별도 시도하면 됩니다.
