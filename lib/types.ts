export type User = {
  user_id?: string;
  userId?: string;
  id?: string;
  auth_type?: string;
  authType?: string;
  name?: string | null;
  email?: string | null;
  picture?: string | null;
  is_temporary?: boolean;
  isTemporary?: boolean;
};

export type SessionPayload = {
  token: string;
  user: User;
};

export type StorageFile = {
  name: string;
  relativePath: string;
  size: number;
  updatedAt: string;
};

export type StorageListResponse = {
  ok: boolean;
  userId?: string | null;
  collectionId?: string | null;
  documentId?: string | null;
  files: StorageFile[];
};

export type QueueManifest = {
  documentId?: string;
  document_id?: string;
  originalFilename?: string;
  original_filename?: string;
  uploadedAt?: string;
  uploaded_at?: string;
  status?: string;
  text?: {
    charCount?: number;
    lineCount?: number;
  };
};

export type RagResult = {
  ok: boolean;
  answer: string;
  used_chunks?: Array<{
    document_id: string;
    chunk_index: number;
    text: string;
    score: number;
  }>;
};
