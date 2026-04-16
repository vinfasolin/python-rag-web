"use client";

import { useEffect, useMemo, useState } from "react";
import { Bot, FileText, Library, LogOut, MessageSquare, UploadCloud } from "lucide-react";
import { Badge, Button, Input, Panel, Textarea } from "@/components/ui";
import { fetchJson, formatBytes, formatDate, sanitizePreview } from "@/lib/utils";
import type { RagResult, StorageFile, User } from "@/lib/types";

function getDocumentIdFromQueue(file: StorageFile) {
  return file.name.replace(/\.json$/i, "");
}

export function WorkspaceClient({ user }: { user: User | null }) {
  const [collectionId, setCollectionId] = useState("");
  const [queueFiles, setQueueFiles] = useState<StorageFile[]>([]);
  const [documentFiles, setDocumentFiles] = useState<StorageFile[]>([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState<string>("");
  const [preview, setPreview] = useState("");
  const [query, setQuery] = useState("Quais são os principais pontos do documento?");
  const [openaiApiKey, setOpenaiApiKey] = useState("");
  const [answer, setAnswer] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const last = window.localStorage.getItem("rag:lastCollectionId");
    if (last) setCollectionId(last);
  }, []);

  useEffect(() => {
    if (collectionId.trim()) {
      window.localStorage.setItem("rag:lastCollectionId", collectionId);
    }
  }, [collectionId]);

  const selectedDocumentLabel = useMemo(
    () => selectedDocumentId || "Nenhum documento selecionado",
    [selectedDocumentId],
  );

  async function loadLibrary(nextDocumentId?: string) {
    if (!collectionId.trim()) {
      setQueueFiles([]);
      setDocumentFiles([]);
      setSelectedDocumentId("");
      setPreview("");
      setError("Informe uma coleção para carregar a biblioteca.");
      return;
    }

    setLoadingLibrary(true);
    setError(null);

    try {
      const queue = await fetchJson<any>(
        `/api/storage/list?collectionId=${encodeURIComponent(collectionId)}`
      );
      setQueueFiles(queue.files ?? []);

      const docId =
        nextDocumentId ??
        selectedDocumentId ??
        (queue.files?.[0] ? getDocumentIdFromQueue(queue.files[0]) : "");

      if (!docId) {
        setSelectedDocumentId("");
        setDocumentFiles([]);
        setPreview("");
        return;
      }

      setSelectedDocumentId(docId);

      const doc = await fetchJson<any>(
        `/api/storage/document?documentId=${encodeURIComponent(docId)}`
      );
      setDocumentFiles(doc.files ?? []);
      await loadPreview(docId);
    } catch (err: any) {
      setError(err.message || "Falha ao carregar biblioteca.");
    } finally {
      setLoadingLibrary(false);
    }
  }

  async function loadPreview(docId: string) {
    setLoadingPreview(true);

    try {
      const data = await fetchJson<{ text: string }>(
        `/api/storage/text?documentId=${encodeURIComponent(docId)}`
      );
      setPreview(sanitizePreview(data.text || ""));
    } catch (err: any) {
      setPreview("");
      setError(err.message || "Falha ao carregar preview.");
    } finally {
      setLoadingPreview(false);
    }
  }

  async function handleUpload(file: File) {
    if (!collectionId.trim()) {
      setError("Informe uma coleção antes de enviar o arquivo.");
      return;
    }

    const form = new FormData();
    form.append("collectionId", collectionId);
    form.append("file", file);

    setUploading(true);
    setError(null);

    try {
      const res = await fetch("/api/files/process-upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || data?.detail || "Upload falhou.");
      }

      await loadLibrary(data.document_id);
    } catch (err: any) {
      setError(err.message || "Upload falhou.");
    } finally {
      setUploading(false);
    }
  }

  async function handleAsk() {
    if (!selectedDocumentId) {
      setError("Selecione um documento antes de perguntar.");
      return;
    }

    setAsking(true);
    setError(null);

    try {
      const data = await fetchJson<RagResult>("/api/rag/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collectionId,
          documentIds: [selectedDocumentId],
          query,
          openaiApiKey,
        }),
      });

      setAnswer(data.answer || "Sem resposta.");
    } catch (err: any) {
      setError(err.message || "Falha ao consultar o RAG.");
    } finally {
      setAsking(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  useEffect(() => {
    if (collectionId.trim()) {
      void loadLibrary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionId]);

  return (
    <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
      <div className="space-y-6">
        <Panel className="p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-muted">Sessão ativa</p>
              <h2 className="text-xl font-semibold">{user?.name || user?.email || "Usuário"}</h2>
            </div>
            <Button variant="ghost" onClick={handleLogout} aria-label="Sair">
              <LogOut className="size-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>{user?.auth_type || user?.authType || "session"}</Badge>
            {user?.is_temporary || user?.isTemporary ? <Badge>temporário</Badge> : <Badge>persistente</Badge>}
          </div>
        </Panel>

        <Panel className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Library className="size-4 text-accent" />
            <h3 className="font-semibold">Coleção</h3>
          </div>
          <Input
            value={collectionId}
            onChange={(e) => setCollectionId(e.target.value)}
            placeholder="Ex.: contratos-2026"
          />
          <div className="mt-3 flex gap-2">
            <Button
              className="flex-1"
              variant="secondary"
              onClick={() => loadLibrary()}
              disabled={loadingLibrary || !collectionId.trim()}
            >
              {loadingLibrary ? "Atualizando..." : "Atualizar"}
            </Button>
          </div>
          <label className="mt-4 flex cursor-pointer items-center justify-center rounded-2xl border border-dashed border-line bg-panel2 px-4 py-6 text-center">
            <div>
              <UploadCloud className="mx-auto mb-3 size-6 text-accent" />
              <p className="text-sm font-medium">{uploading ? "Enviando arquivo..." : "Enviar arquivo"}</p>
              <p className="mt-1 text-xs text-muted">TXT, MD, PDF ou outros formatos suportados pelo backend</p>
            </div>
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleUpload(file);
                e.currentTarget.value = "";
              }}
            />
          </label>
        </Panel>

        <Panel className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <FileText className="size-4 text-accent" />
            <h3 className="font-semibold">Biblioteca</h3>
          </div>
          <div className="space-y-2">
            {queueFiles.length === 0 ? (
              <p className="text-sm text-muted">Nenhum documento nesta coleção.</p>
            ) : (
              queueFiles.map((file) => {
                const docId = getDocumentIdFromQueue(file);
                const active = docId === selectedDocumentId;

                return (
                  <button
                    key={file.relativePath}
                    className={`w-full rounded-xl border px-3 py-3 text-left transition ${
                      active ? "border-accent bg-accent/10" : "border-line bg-panel2 hover:bg-white/5"
                    }`}
                    onClick={() => {
                      setSelectedDocumentId(docId);
                      void loadLibrary(docId);
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">{docId}</span>
                      <span className="text-xs text-muted">{formatBytes(file.size)}</span>
                    </div>
                    <div className="mt-1 text-xs text-muted">{formatDate(file.updatedAt)}</div>
                  </button>
                );
              })
            )}
          </div>
        </Panel>
      </div>

      <div className="space-y-6">
        <Panel className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted">Documento ativo</p>
              <h2 className="text-xl font-semibold">{selectedDocumentLabel}</h2>
            </div>
            <Badge>{documentFiles.length} artefatos</Badge>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {documentFiles.map((file) => (
              <div key={file.relativePath} className="rounded-xl border border-line bg-panel2 p-3">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="mt-1 text-xs text-muted">{formatBytes(file.size)}</p>
                <p className="mt-1 text-xs text-muted">{formatDate(file.updatedAt)}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <MessageSquare className="size-4 text-accent" />
            <h3 className="font-semibold">Preview + chat na mesma experiência</h3>
          </div>
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="rounded-2xl border border-line bg-panel2 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-medium">Preview limpo</p>
                <Badge>{loadingPreview ? "carregando" : "BOM removido"}</Badge>
              </div>
              <pre className="max-h-[480px] overflow-auto whitespace-pre-wrap break-words text-sm leading-6 text-zinc-200">
                {loadingPreview ? "Carregando preview..." : preview || "Sem preview disponível."}
              </pre>
            </div>

            <div className="space-y-3 rounded-2xl border border-line bg-panel2 p-4">
              <div className="flex items-center gap-2">
                <Bot className="size-4 text-accent" />
                <p className="font-medium">Pergunte ao documento</p>
              </div>
              <Textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Digite sua pergunta"
              />
              <Input
                type="password"
                value={openaiApiKey}
                onChange={(e) => setOpenaiApiKey(e.target.value)}
                placeholder="OpenAI API Key (não é salva no front)"
              />
              <Button onClick={handleAsk} disabled={asking || !query.trim()}>
                {asking ? "Consultando..." : "Perguntar"}
              </Button>
              <div className="rounded-xl border border-line bg-black/20 p-3">
                <p className="mb-2 text-xs uppercase tracking-wide text-muted">Resposta</p>
                <p className="whitespace-pre-wrap text-sm leading-6 text-zinc-100">
                  {answer || "A resposta aparecerá aqui."}
                </p>
              </div>
            </div>
          </div>
          {error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}
        </Panel>
      </div>
    </div>
  );
}