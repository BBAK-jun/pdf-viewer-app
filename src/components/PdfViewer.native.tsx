import Pdf from 'react-native-pdf';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import type { ViewerDocument } from '../types';

type PdfViewerProps = {
  document: ViewerDocument;
  page: number;
  viewportWidth?: number;
  onDocumentError: (message: string) => void;
  onDocumentReady: (result: { pageCount?: number }) => void;
  onPageChange: (currentPage: number, pageCount: number) => void;
};

export function PdfViewer({
  document,
  page,
  onDocumentError,
  onDocumentReady,
  onPageChange,
}: PdfViewerProps) {
  return (
    <View style={styles.container}>
      <Pdf
        enableDoubleTapZoom={false}
        enablePaging
        fitPolicy={1}
        horizontal
        onError={(error) => {
          const message = error instanceof Error ? error.message : 'PDF를 렌더링하지 못했습니다.';
          onDocumentError(message);
        }}
        onLoadComplete={(pageCount) => {
          onDocumentReady({ pageCount });
        }}
        onPageChanged={onPageChange}
        page={page}
        progressContainerStyle={styles.progressContainer}
        renderActivityIndicator={() => <ActivityIndicator color="#1533ff" size="large" />}
        scrollEnabled
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        spacing={0}
        source={{ uri: document.uri, cache: true }}
        style={styles.viewer}
        trustAllCerts={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  progressContainer: {
    backgroundColor: '#f9fafb',
  },
  viewer: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
});
