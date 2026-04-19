import { UploadForm } from "./UploadForm";

export default function UploadPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-rose-600">
          Admin · Upload
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
          Upload Excel
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Four columns in order: Employee ID, Name, Email, Birthday (MM/DD/YYYY).
          No header row.
        </p>
      </div>
      <UploadForm />
    </div>
  );
}
