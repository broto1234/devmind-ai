
export default function DemoAccountInfo() {
  return (
    <div className="mt-6 rounded-lg border border-blue-100 bg-blue-50 p-4">
      <h2 className="mb-2 font-semibold text-gray-900">
        Want to explore DevMind AI?
      </h2>

      <p className="mb-3 text-sm text-gray-600">
        Use these demo credentials to explore the application.
      </p>

      <div className="space-y-2 text-sm">
        <p className="text-gray-700">
          <span className="font-medium">Email:</span>{" "}
          demo@devmind.ai
        </p>

        <p className="text-gray-700">
          <span className="font-medium">Password:</span>{" "}
          demopassword123
        </p>
      </div>

      <p className="mt-3 text-xs text-gray-500">
        This is a shared demo account containing sample data.
      </p>
    </div>
  );
}