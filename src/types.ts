export type ViewerDocument = {
  title: string;
  uri: string;
  origin: 'local' | 'remote';
  mimeType?: string;
  size?: number;
  revokeOnDispose?: boolean;
};
