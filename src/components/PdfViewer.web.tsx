import { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Document, Page, pdfjs } from 'react-pdf';

import type { ViewerDocument } from '../types';

type PdfViewerProps = {
  document: ViewerDocument;
  page: number;
  viewportWidth?: number;
  onDocumentError: (message: string) => void;
  onDocumentReady: (result: { pageCount?: number }) => void;
  onPageChange: (currentPage: number, pageCount: number) => void;
};

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export function PdfViewer({
  document,
  page,
  viewportWidth,
  onDocumentError,
  onDocumentReady,
}: PdfViewerProps) {
  const file = useMemo(() => document.webFile ?? document.uri, [document.uri, document.webFile]);
  const pageWidth = Math.max(240, Math.floor((viewportWidth ?? 800) - 40));

  return (
    <View style={styles.container}>
      <Document
        file={file}
        loading={<ActivityIndicator color="#111827" size="large" />}
        onLoadError={(error) => {
          onDocumentError(error.message);
        }}
        onLoadSuccess={(pdf) => {
          onDocumentReady({ pageCount: pdf.numPages });
        }}
      >
        <View style={styles.pageContainer}>
          <Page
            key={`${document.uri}:${page}`}
            loading={<ActivityIndicator color="#111827" size="large" />}
            onLoadError={(error) => {
              onDocumentError(error.message);
            }}
            pageNumber={page}
            renderAnnotationLayer={false}
            renderTextLayer={false}
            width={pageWidth}
          />
        </View>
      </Document>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  pageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
});
