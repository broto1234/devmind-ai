
"use client";

import { useEffect, useState } from "react";

type Document = {
  id: string;
  name: string;
  createdAt: string;
  fileType?: string | null;
  fileSize?: number | null;
};

type DocumentPreview = {
  id: string;
  name: string;
  createdAt: string;
  content: string;
};

export default function DocumentManager() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Upload form state
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  // Preview state
  const [selectedDocument, setSelectedDocument] =
    useState<DocumentPreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");

  // Delete state
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function fetchDocuments() {
    try {
      const response = await fetch("/api/documents");

      if (!response.ok) {
        throw new Error("Failed to load documents.");
      }

      const data = await response.json();
      setDocuments(data.documents);
    } catch {
      setError("Could not load your documents.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // Intentional: fetch data asynchronously when the component mounts.
    // State updates happen after the network request completes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchDocuments();
  }, []);

  async function handleUpload(
    event: React.SubmitEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!file) {
      setError("Please select a file.");
      return;
    }

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const formData = new FormData();

      formData.append("name", name);
      formData.append("file", file);

      const response = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Document upload failed.",
        );
      }

      setName("");
      setFile(null);
      setShowUploadForm(false);

      setSuccess("Document uploaded and indexed successfully.");

      await fetchDocuments();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleViewDocument(documentId: string) {
    setSelectedDocument(null);
    setPreviewError("");
    setPreviewLoading(true);

    try {
      const response = await fetch(
        `/api/documents/${documentId}`,
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Could not load document.",
        );
      }

      setSelectedDocument(data.document);
    } catch (error) {
      setPreviewError(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleDeleteDocument(documentId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document? This will also delete its indexed content and original file.",
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingId(documentId);

    try {
      const response = await fetch(
        `/api/documents/${documentId}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Could not delete document.",
        );
      }

      if (selectedDocument?.id === documentId) {
        setSelectedDocument(null);
      }

      setSuccess("Document deleted successfully.");

      await fetchDocuments();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mt-8 space-y-8">
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">
              Your knowledge base
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Upload documents to make them searchable by AI.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowUploadForm((previous) => !previous);
              setError("");
              setSuccess("");
            }}
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            {showUploadForm ? "Cancel" : "+ Add Document"}
          </button>
        </div>

        {showUploadForm && (
          <form
            onSubmit={handleUpload}
            className="mt-6 space-y-4 rounded-lg border border-gray-200 p-5"
          >
            <h3 className="font-semibold">
              Upload a new document
            </h3>

            <div>
              <label
                htmlFor="document-name"
                className="mb-2 block text-sm font-medium"
              >
                Document name
              </label>

              <input
                id="document-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={200}
                placeholder="e.g. My CV"
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div>
              <label
                htmlFor="document-file"
                className="mb-2 block text-sm font-medium"
              >
                Choose a file
              </label>

              <input
                id="document-file"
                type="file"
                accept=".pdf,.txt,.docx"
                required
                onChange={(event) =>
                  setFile(event.target.files?.[0] ?? null)
                }
                className="w-full rounded-lg border border-gray-300 p-3 text-sm"
              />

              <p className="mt-2 text-xs text-gray-500">
                Supported formats: PDF, TXT and DOCX. Maximum size: 10 MB.
              </p>
            </div>

            {file && (
              <p className="text-sm text-gray-600">
                Selected file: {file.name}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Uploading and indexing..." : "Upload Document"}
            </button>
          </form>
        )}

        {success && (
          <p className="mt-4 text-sm text-green-700">
            {success}
          </p>
        )}

        {error && (
          <p className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

        {loading ? (
          <p className="mt-6 text-gray-500">
            Loading documents...
          </p>
        ) : documents.length === 0 ? (
          <p className="mt-6 text-gray-500">
            You haven&apos;t added any documents yet. Click Add Document to get started.
          </p>
        ) : (
          <ul className="mt-6 space-y-3">
            {documents.map((document) => (
              <li
                key={document.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-gray-200 p-4"
              >
                <div className="min-w-0">
                  <p className="wrap-break-word font-medium">
                    {document.name}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {document.fileType
                      ? document.fileType.split("/").pop()?.toUpperCase()
                      : "Text document"}
                    {" · "}
                    {new Date(document.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => handleViewDocument(document.id)}
                    className="rounded-lg border border-blue-600 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                  >
                    View
                  </button>

                  {document.fileType && (
                    <a
                      href={`/api/documents/${document.id}/download`}
                      className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Download
                    </a>
                  )}

                  <button
                    type="button"
                    disabled={deletingId === document.id}
                    onClick={() => handleDeleteDocument(document.id)}
                    className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === document.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {(previewLoading || previewError || selectedDocument) && (
        <section className="rounded-xl border border-gray-200 bg-white p-8">
          {previewLoading ? (
            <p className="text-gray-500">
              Loading document preview...
            </p>
          ) : previewError ? (
            <p className="text-sm text-red-600">
              {previewError}
            </p>
          ) : selectedDocument ? (
            <>
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-semibold">
                  {selectedDocument.name}
                </h2>

                <button
                  type="button"
                  onClick={() => setSelectedDocument(null)}
                  className="text-sm text-gray-500 hover:text-gray-900"
                >
                  Close
                </button>
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Created:{" "}
                {new Date(
                  selectedDocument.createdAt,
                ).toLocaleDateString()}
              </p>

              <div className="mt-5 whitespace-pre-wrap rounded-lg bg-gray-50 p-5 text-sm leading-7 text-gray-700">
                {selectedDocument.content ||
                  "This document has no indexed content."}
              </div>
            </>
          ) : null}
        </section>
      )}
    </div>
  );
}