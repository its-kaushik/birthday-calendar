import { UploadForm } from "./UploadForm";

export default function UploadPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Upload Excel</h1>
        <p className="text-sm text-zinc-600">
          Upload a .xlsx file with four columns in order: Employee ID, Name,
          Email, Birthday (MM/DD/YYYY). No header row.
        </p>
      </div>
      <UploadForm />
    </div>
  );
}
