import DocumentManager from "../components/documents/DocumentManager";

export default function DocumentsPage() {
  return (
    <main className="min-h-dvh bg-gray-50 p-6">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-900">
          My Documents
        </h1>

        <p className="mt-2 text-gray-600">
          Manage your documents and prepare them for AI-powered search.
        </p>

        <DocumentManager />
      </div>
    </main>
  );
}