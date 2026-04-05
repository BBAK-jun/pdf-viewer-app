import Pdf from 'react-native-pdf';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import type { ViewerDocument } from '../types';

type PdfViewerProps = {
  document: ViewerDocument;
  onDocumentError: (message: string) => void;
  onDocumentReady: (result: { pageCount?: number }) => void;
  onPageChange: (currentPage: number, pageCount: number) => void;
};

export function PdfViewer({
  document,
  onDocumentError,
  onDocumentReady,
  onPageChange,
}: PdfViewerProps) {
  return (
    <View style={styles.container}>
      <Pdf
        enableDoubleTapZoom
        fitPolicy={0}
        onError={(error) => {
          const message = error instanceof Error ? error.message : 'PDF를 렌더링하지 못했습니다.';
          onDocumentError(message);
        }}
        onLoadComplete={(pageCount) => {
          onDocumentReady({ pageCount });
        }}
        onPageChanged={onPageChange}
        progressContainerStyle={styles.progressContainer}
        renderActivityIndicator={() => <ActivityIndicator color="#1533ff" size="large" />}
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
    backgroundColor: '#c8cedb',
  },
  progressContainer: {
    backgroundColor: '#f4ecdf',
  },
  viewer: {
    flex: 1,
    backgroundColor: '#c8cedb',
  },
});
