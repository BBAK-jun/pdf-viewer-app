import * as DocumentPicker from 'expo-document-picker';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { PdfViewer } from './src/components/PdfViewer';
import type { ViewerDocument } from './src/types';

type ShelfDocument = ViewerDocument & {
  id: string;
  name: string;
};

const BOOK_COLORS = ['#1f2937', '#7c2d12', '#1d4ed8', '#065f46', '#6d28d9', '#9a3412'];

const getBookColor = (value: string) => {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
  }

  return BOOK_COLORS[Math.abs(hash) % BOOK_COLORS.length];
};

const trimPdfExtension = (value: string) => value.replace(/\.pdf$/i, '');

export default function App() {
  const { width } = useWindowDimensions();
  const viewerWidth = Math.max(280, Math.min(width - 32, 1280));

  const [activeDocument, setActiveDocument] = useState<ShelfDocument | null>(null);
  const [recentDocuments, setRecentDocuments] = useState<ShelfDocument[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageCount, setPageCount] = useState<number | null>(null);

  const showError = (message: string) => {
    if (Platform.OS === 'web' && typeof globalThis.alert === 'function') {
      globalThis.alert(message);
      return;
    }

    Alert.alert(message);
  };

  const openDocument = (nextDocument: ShelfDocument) => {
    setActiveDocument(nextDocument);
    setRecentDocuments((current) => [nextDocument, ...current.filter((document) => document.id !== nextDocument.id)].slice(0, 12));
    setCurrentPage(1);
    setPageCount(null);
  };

  const closeViewer = () => {
    setActiveDocument(null);
    setCurrentPage(1);
    setPageCount(null);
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
      const name = trimPdfExtension(asset.name || 'PDF');
      const id =
        asset.file != null
          ? `${asset.file.name}:${asset.file.lastModified}:${asset.file.size}`
          : `${asset.name}:${asset.size ?? asset.uri}`;

      openDocument({
        id,
        name,
        uri: asset.uri,
        webFile: asset.file,
      });
    } catch (error) {
      showError(error instanceof Error ? error.message : 'PDF를 선택하지 못했습니다.');
    }
  };

  const goToPreviousPage = () => {
    setCurrentPage((value) => Math.max(1, value - 1));
  };

  const goToNextPage = () => {
    if (!pageCount) {
      return;
    }

    setCurrentPage((value) => Math.min(pageCount, value + 1));
  };

  if (!activeDocument) {
    return (
      <SafeAreaView style={styles.homeSafeArea}>
        <StatusBar style="dark" />
        <View style={styles.homeScreen}>
          <Pressable onPress={pickDocument} style={({ pressed }) => [styles.homePrimaryButton, pressed && styles.pressed]}>
            <Text style={styles.homePrimaryButtonText}>파일 선택</Text>
          </Pressable>

          {recentDocuments.length > 0 ? (
            <View style={styles.shelfArea}>
              <ScrollView
                contentContainerStyle={styles.shelfContent}
                horizontal
                showsHorizontalScrollIndicator={false}
              >
                {recentDocuments.map((document, index) => (
                  <Pressable
                    key={document.id}
                    onPress={() => {
                      openDocument(document);
                    }}
                    style={({ pressed }) => [
                      styles.book,
                      {
                        backgroundColor: getBookColor(document.name),
                        height: 148 + (index % 3) * 14,
                        width: 64 + ((document.name.length + index) % 3) * 10,
                      },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text numberOfLines={5} style={styles.bookText}>
                      {document.name}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <View style={styles.shelfBoard} />
            </View>
          ) : null}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.viewerSafeArea}>
      <StatusBar style="light" />
      <View style={styles.viewerScreen}>
        <View style={styles.viewerTopBar}>
          <Pressable onPress={closeViewer} style={({ pressed }) => [styles.viewerBackButton, pressed && styles.pressed]}>
            <Text style={styles.viewerBackButtonText}>닫기</Text>
          </Pressable>
        </View>

        <View style={styles.viewerStage}>
          <PdfViewer
            document={activeDocument}
            onDocumentError={(message) => {
              showError(message);
            }}
            onDocumentReady={({ pageCount: loadedPageCount }) => {
              setCurrentPage(1);
              setPageCount(loadedPageCount ?? null);
            }}
            onPageChange={(page, numberOfPages) => {
              setCurrentPage(page);
              setPageCount(numberOfPages);
            }}
            page={currentPage}
            viewportWidth={viewerWidth}
          />
        </View>

        <View style={styles.viewerBottomBar}>
          <Pressable
            disabled={!pageCount || currentPage <= 1}
            onPress={goToPreviousPage}
            style={({ pressed }) => [
              styles.viewerNavButton,
              (!pageCount || currentPage <= 1) && styles.viewerNavButtonDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.viewerNavButtonText}>이전</Text>
          </Pressable>

          <Text style={styles.viewerPageText}>{pageCount ? `${currentPage} / ${pageCount}` : ''}</Text>

          <Pressable
            disabled={!pageCount || currentPage >= pageCount}
            onPress={goToNextPage}
            style={({ pressed }) => [
              styles.viewerNavButton,
              (!pageCount || currentPage >= pageCount) && styles.viewerNavButtonDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.viewerNavButtonText}>다음</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  homeSafeArea: {
    flex: 1,
    backgroundColor: '#f8f9fb',
  },
  homeScreen: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 28,
    backgroundColor: '#f8f9fb',
  },
  homePrimaryButton: {
    minWidth: 160,
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderRadius: 14,
    backgroundColor: '#111827',
    alignItems: 'center',
  },
  homePrimaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
  shelfArea: {
    width: '100%',
    maxWidth: 960,
  },
  shelfContent: {
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  shelfBoard: {
    height: 14,
    borderRadius: 10,
    backgroundColor: '#d6c2a6',
  },
  book: {
    justifyContent: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  bookText: {
    fontSize: 12,
    lineHeight: 14,
    fontWeight: '700',
    color: '#f9fafb',
  },
  viewerSafeArea: {
    flex: 1,
    backgroundColor: '#0b0f19',
  },
  viewerScreen: {
    flex: 1,
    backgroundColor: '#0b0f19',
  },
  viewerTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#111827',
  },
  viewerBackButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#1f2937',
  },
  viewerBackButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f9fafb',
  },
  viewerStage: {
    flex: 1,
    backgroundColor: '#0b0f19',
  },
  viewerBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#111827',
  },
  viewerPageText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: '#f9fafb',
  },
  viewerNavButton: {
    minWidth: 72,
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#1f2937',
  },
  viewerNavButtonDisabled: {
    opacity: 0.35,
  },
  viewerNavButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f9fafb',
  },
  pressed: {
    opacity: 0.72,
  },
});
