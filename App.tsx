import * as DocumentPicker from 'expo-document-picker';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { PdfViewer } from './src/components/PdfViewer';
import type { ViewerDocument } from './src/types';
import { formatBytes } from './src/utils/formatBytes';

const SAMPLE_PDF_URL =
  'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

const SAMPLE_DOCUMENT: ViewerDocument = {
  title: 'Sample PDF',
  uri: SAMPLE_PDF_URL,
  origin: 'remote',
};

type ViewerStatus = 'idle' | 'loading' | 'ready' | 'error';

export default function App() {
  const [urlInput, setUrlInput] = useState(SAMPLE_PDF_URL);
  const [document, setDocument] = useState<ViewerDocument>(SAMPLE_DOCUMENT);
  const [viewerStatus, setViewerStatus] = useState<ViewerStatus>('idle');
  const [statusMessage, setStatusMessage] = useState('PDF를 열 준비가 되었습니다.');
  const [pageInfo, setPageInfo] = useState<{ currentPage: number; pageCount?: number } | null>(null);

  useEffect(() => {
    return () => {
      if (document.revokeOnDispose) {
        URL.revokeObjectURL(document.uri);
      }
    };
  }, [document]);

  const activateDocument = (nextDocument: ViewerDocument) => {
    setDocument((previousDocument) => {
      if (previousDocument.revokeOnDispose) {
        URL.revokeObjectURL(previousDocument.uri);
      }

      return nextDocument;
    });
    setViewerStatus('loading');
    setStatusMessage(`${nextDocument.title} 불러오는 중`);
    setPageInfo(null);
  };

  const openSample = () => {
    setUrlInput(SAMPLE_PDF_URL);
    activateDocument(SAMPLE_DOCUMENT);
  };

  const openFromUrl = () => {
    const trimmed = urlInput.trim();

    if (!trimmed) {
      setViewerStatus('error');
      setStatusMessage('PDF URL을 입력해 주세요.');
      return;
    }

    if (!/^https?:\/\//i.test(trimmed) && !/^file:\/\//i.test(trimmed) && !/^blob:/i.test(trimmed)) {
      setViewerStatus('error');
      setStatusMessage('http(s), file, blob 스킴의 PDF 주소를 사용해 주세요.');
      return;
    }

    activateDocument({
      title: 'Remote PDF',
      uri: trimmed,
      origin: 'remote',
    });
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
        base64: false,
      });

      if (result.canceled) {
        return;
      }

      const asset = result.assets[0];
      let nextUri = asset.uri;
      let revokeOnDispose = false;

      if (Platform.OS === 'web' && asset.file) {
        nextUri = URL.createObjectURL(asset.file);
        revokeOnDispose = true;
      }

      setUrlInput(nextUri);
      activateDocument({
        title: asset.name,
        uri: nextUri,
        mimeType: asset.mimeType,
        size: asset.size,
        origin: 'local',
        revokeOnDispose,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'PDF를 선택하지 못했습니다.';
      setViewerStatus('error');
      setStatusMessage(message);

      if (Platform.OS !== 'web') {
        Alert.alert('문서를 열지 못했습니다.', message);
      }
    }
  };

  const platformLabel =
    Platform.OS === 'web' ? 'Desktop/Web ready' : Platform.OS === 'ios' ? 'iOS native' : 'Android native';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.screen}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Expo PDF Workspace</Text>
          <Text style={styles.title}>한 코드베이스에서 모바일과 데스크톱 PDF 뷰어를 시작합니다.</Text>
          <Text style={styles.subtitle}>
            네이티브는 `react-native-pdf`, 웹은 브라우저 엔진으로 렌더링합니다. 지금 상태만으로도 웹 빌드는
            데스크톱 경로로 바로 활용할 수 있습니다.
          </Text>
        </View>

        <View style={styles.toolbar}>
          <Text style={styles.fieldLabel}>PDF URL</Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            onChangeText={setUrlInput}
            placeholder="https://example.com/file.pdf"
            placeholderTextColor="#7b7b86"
            style={styles.input}
            value={urlInput}
          />

          <View style={styles.actions}>
            <Pressable onPress={openFromUrl} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
              <Text style={styles.primaryButtonText}>URL 열기</Text>
            </Pressable>
            <Pressable onPress={pickDocument} style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
              <Text style={styles.secondaryButtonText}>PDF 선택</Text>
            </Pressable>
            <Pressable onPress={openSample} style={({ pressed }) => [styles.ghostButton, pressed && styles.pressed]}>
              <Text style={styles.ghostButtonText}>샘플</Text>
            </Pressable>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{platformLabel}</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipText}>{document.origin === 'local' ? 'Local file' : 'Remote file'}</Text>
            </View>
            {document.size ? (
              <View style={styles.chip}>
                <Text style={styles.chipText}>{formatBytes(document.size)}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.viewerCard}>
          <View style={styles.viewerHeader}>
            <View>
              <Text style={styles.viewerLabel}>Active document</Text>
              <Text numberOfLines={1} style={styles.viewerTitle}>
                {document.title}
              </Text>
              <Text style={styles.viewerStatus}>{statusMessage}</Text>
            </View>

            <View style={styles.viewerInfo}>
              {viewerStatus === 'loading' ? <ActivityIndicator color="#1533ff" /> : null}
              {pageInfo?.pageCount ? (
                <Text style={styles.viewerInfoText}>
                  page {pageInfo.currentPage}/{pageInfo.pageCount}
                </Text>
              ) : (
                <Text style={styles.viewerInfoText}>{document.mimeType ?? 'application/pdf'}</Text>
              )}
            </View>
          </View>

          <View style={styles.viewerBody}>
            <PdfViewer
              document={document}
              onDocumentError={(message) => {
                setViewerStatus('error');
                setStatusMessage(message);
              }}
              onDocumentReady={({ pageCount }) => {
                setViewerStatus('ready');
                setStatusMessage(pageCount ? `${pageCount} 페이지 로드 완료` : '문서를 로드했습니다.');
                setPageInfo(pageCount ? { currentPage: 1, pageCount } : null);
              }}
              onPageChange={(currentPage, pageCount) => {
                setPageInfo({ currentPage, pageCount });
              }}
            />
          </View>

          <Text style={styles.footerNote}>
            네이티브 PDF 라이브러리를 쓰기 때문에 iOS/Android는 Expo Go 대신 개발 빌드가 필요합니다.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5efe4',
  },
  screen: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
    backgroundColor: '#f5efe4',
  },
  hero: {
    padding: 22,
    borderRadius: 28,
    backgroundColor: '#14213d',
    marginBottom: 16,
  },
  eyebrow: {
    color: '#f2c14e',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.1,
    marginBottom: 10,
  },
  title: {
    color: '#fdfaf2',
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    marginBottom: 10,
  },
  subtitle: {
    color: '#d8deed',
    fontSize: 15,
    lineHeight: 22,
  },
  toolbar: {
    padding: 18,
    borderRadius: 24,
    backgroundColor: '#fbf8f1',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ded4c4',
    gap: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4f5668',
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d4c6b4',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fffdf8',
    color: '#111827',
    fontSize: 15,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  primaryButton: {
    backgroundColor: '#1533ff',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
  },
  secondaryButton: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#14213d',
  },
  ghostButton: {
    backgroundColor: '#efe6d7',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
  },
  pressed: {
    opacity: 0.86,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryButtonText: {
    color: '#14213d',
    fontWeight: '700',
    fontSize: 14,
  },
  ghostButtonText: {
    color: '#6f4c2d',
    fontWeight: '700',
    fontSize: 14,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#efe6d7',
  },
  chipText: {
    color: '#4f5668',
    fontSize: 12,
    fontWeight: '700',
  },
  viewerCard: {
    flex: 1,
    borderRadius: 28,
    backgroundColor: '#fffdf8',
    borderWidth: 1,
    borderColor: '#ded4c4',
    overflow: 'hidden',
  },
  viewerHeader: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: '#f4ecdf',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  viewerLabel: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  viewerTitle: {
    color: '#14213d',
    fontSize: 19,
    fontWeight: '800',
    marginTop: 4,
    maxWidth: 260,
  },
  viewerStatus: {
    color: '#4f5668',
    fontSize: 13,
    marginTop: 4,
  },
  viewerInfo: {
    alignItems: 'flex-end',
    gap: 8,
  },
  viewerInfoText: {
    color: '#14213d',
    fontSize: 13,
    fontWeight: '700',
  },
  viewerBody: {
    flex: 1,
    minHeight: 320,
    backgroundColor: '#c8cedb',
  },
  footerNote: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    color: '#667085',
    fontSize: 12,
    lineHeight: 18,
    backgroundColor: '#fffaf1',
  },
});
