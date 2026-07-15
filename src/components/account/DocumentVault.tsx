import { Download, FileCheck2, FileText, UploadCloud } from 'lucide-react';
import type { ChangeEvent, DragEvent } from 'react';
import { useRef, useState } from 'react';

type DocumentStatus = 'Pending Review' | 'Verified' | 'Rejected';
type VaultDocument = { id: string; name: string; type: string; size: string; status: DocumentStatus; file?: File };

const initialDocuments: VaultDocument[] = [
  { id: 'national-id', name: 'National ID', type: 'PDF', size: '1.2 MB', status: 'Verified' },
  { id: 'transcript', name: 'Prior Academic Transcript', type: 'PDF', size: '2.8 MB', status: 'Pending Review' },
  { id: 'payment', name: 'Proof of Payment', type: 'JPG', size: '840 KB', status: 'Rejected' },
];

const statusClasses: Record<DocumentStatus, string> = {
  'Pending Review': 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-300/20',
  Verified: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-200 dark:ring-emerald-300/20',
  Rejected: 'bg-red-50 text-red-800 ring-red-200 dark:bg-red-400/10 dark:text-red-200 dark:ring-red-300/20',
};

function formatFileSize(bytes: number) {
  return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`;
}

function DocumentRow({ document, onDownload }: { document: VaultDocument; onDownload: (document: VaultDocument) => void }) {
  return (
    <li className="flex flex-col gap-4 rounded-lg border border-slate-200/80 p-4 sm:flex-row sm:items-center dark:border-white/10">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700 dark:bg-emerald-400/10 dark:text-emerald-200"><FileText className="h-5 w-5" /></span>
      <div className="min-w-0 flex-1"><p className="truncate font-semibold text-slate-900 dark:text-white">{document.name}</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{document.type} • {document.size}</p></div>
      <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${statusClasses[document.status]}`}>{document.status}</span>
      <button type="button" onClick={() => onDownload(document)} className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800 focus:outline-none focus:ring-4 focus:ring-brand-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/[0.05]" aria-label={`Download ${document.name}`} title={`Download ${document.name}`}>
        <Download className="h-4 w-4" aria-hidden="true" />
      </button>
    </li>
  );
}

export function DocumentVault() {
  const [documents, setDocuments] = useState(initialDocuments);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function addFiles(files: File[]) {
    const accepted = files.filter((file) => ['application/pdf', 'image/jpeg', 'image/png'].includes(file.type));
    if (accepted.length !== files.length) setError('Only PDF, JPG, and PNG documents are supported.');
    else setError(null);
    setDocuments((current) => [...accepted.map((file) => ({ id: `${file.name}-${file.lastModified}`, name: file.name.replace(/\.[^.]+$/, ''), type: file.name.split('.').pop()?.toUpperCase() || 'FILE', size: formatFileSize(file.size), status: 'Pending Review' as const, file })), ...current]);
  }

  function handleInput(event: ChangeEvent<HTMLInputElement>) { addFiles(Array.from(event.target.files ?? [])); event.target.value = ''; }
  function handleDrop(event: DragEvent<HTMLDivElement>) { event.preventDefault(); setDragging(false); addFiles(Array.from(event.dataTransfer.files)); }

  function downloadDocument(document: VaultDocument) {
    if (!document.file) {
      setNotice(`${document.name} is a mock record. Connect its Supabase Storage URL to enable downloading.`);
      return;
    }

    const downloadUrl = URL.createObjectURL(document.file);
    const link = window.document.createElement('a');
    link.href = downloadUrl;
    link.download = document.file.name;
    link.click();
    URL.revokeObjectURL(downloadUrl);
    setNotice(`${document.file.name} downloaded successfully.`);
  }
  return (
    <section className="rounded-xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-white/[0.06] dark:bg-[#161F30]">
      <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-brand-700 dark:bg-emerald-400/10 dark:text-emerald-200"><FileCheck2 className="h-5 w-5" /></span><div><h2 className="text-lg font-semibold text-slate-950 dark:text-white">Document Vault</h2><p className="text-sm text-slate-500 dark:text-slate-400">Securely manage official application and academic documents.</p></div></div>
      <div onDragEnter={() => setDragging(true)} onDragLeave={() => setDragging(false)} onDragOver={(event) => event.preventDefault()} onDrop={handleDrop} className={`mt-5 rounded-xl border-2 border-dashed p-6 text-center transition ${dragging ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 bg-slate-50/70 dark:border-white/15 dark:bg-white/[0.03]'}`}>
        <UploadCloud className="mx-auto h-8 w-8 text-emerald-600" /><p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">Drop documents here or choose files</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">PDF, JPG, or PNG</p>
        <input ref={inputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={handleInput} className="sr-only" />
        <button type="button" onClick={() => inputRef.current?.click()} className="mt-4 rounded-md bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100">Choose files</button>
      </div>
      {error ? <p className="mt-3 text-sm font-medium text-red-700 dark:text-red-300" role="alert">{error}</p> : null}
      {notice ? <p className="mt-3 rounded-md bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 dark:bg-white/[0.04] dark:text-slate-300" role="status">{notice}</p> : null}
      <ul className="mt-5 grid gap-3">{documents.map((document) => <DocumentRow key={document.id} document={document} onDownload={downloadDocument} />)}</ul>
    </section>
  );
}
