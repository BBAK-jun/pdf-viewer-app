import type { CSSProperties } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { ViewerDocument } from '../types';

type PdfViewerProps = {
  document: ViewerDocument;
  onDocumentError: (message: string) => void;
  onDocumentReady: (result: { pageCount?: number }) => void;
  onPageChange: (currentPage: number, pageCount: number) => void;
};

const frameStyle: CSSProperties = {
  flex: 1,
  width: '100%',
  height: '100%',
  border: 'none',
  backgroundColor: '#c8cedb',
};

const linkStyle: CSSProperties = {
  color: '#1533ff',
  fontWeight: 700,
  textDecoration: 'none',
};

export function PdfViewer({ document, onDocumentError, onDocumentReady }: PdfViewerProps) {
  return (
    <View style={styles.container}>
      <iframe
        key={document.uri}
        onError={() => {
          onDocumentError('브라우저에서 PDF를 불러오지 못했습니다.');
        }}
        onLoad={() => {
          onDocumentReady({});
        }}
        src={document.uri}
        style={frameStyle}
        title={document.title}
      />
      <View style={styles.footer}>
        <Text style={styles.footerText}>웹/데스크톱은 브라우저 엔진으로 렌더링합니다.</Text>
        <a href={document.uri} rel="noreferrer" style={linkStyle} target="_blank">
          새 탭으로 열기
        </a>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#c8cedb',
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f4ecdf',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerText: {
    color: '#4f5668',
    fontSize: 12,
    fontWeight: '600',
  },
});
