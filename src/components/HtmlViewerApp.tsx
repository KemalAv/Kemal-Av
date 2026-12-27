import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink, FileUp, FolderOpen, Maximize2, Monitor, X } from 'lucide-react';

interface HtmlSource {
  value: string;
  label: string;
}

const MAX_HTML_FILE_SIZE = 100 * 1024 * 1024;
const HTML_MATERIALS_FOLDER_URL =
  'https://drive.google.com/drive/u/0/folders/1kzqsYbw-i1CRGrbXobdpfM-yu_nY_wMJ';

interface HtmlViewerAppProps {
  onBackToHome: () => void;
}

export default function HtmlViewerApp({ onBackToHome }: HtmlViewerAppProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [source, setSource] = useState<HtmlSource | null>(null);
  const [error, setError] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMaterialsModalOpen, setIsMaterialsModalOpen] = useState(false);

  useEffect(() => {
    const updateFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === iframeRef.current);
    };

    document.addEventListener('fullscreenchange', updateFullscreen);
    return () => document.removeEventListener('fullscreenchange', updateFullscreen);
  }, []);

  useEffect(() => {
    if (!source) return;

    const objectUrl = source.value;
    return () => URL.revokeObjectURL(objectUrl);
  }, [source]);

  useEffect(() => {
    if (!isMaterialsModalOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMaterialsModalOpen(false);
    };

    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [isMaterialsModalOpen]);

  const openFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    if (!/\.html?$/i.test(file.name)) {
      setError('Pilih file dengan ekstensi .html atau .htm.');
      return;
    }

    if (file.size > MAX_HTML_FILE_SIZE) {
      setError('Ukuran file HTML maksimal 100 MB.');
      return;
    }

    try {
      const objectUrl = URL.createObjectURL(file);
      setSource({ value: objectUrl, label: file.name });
      setError('');
    } catch {
      setError(`File "${file.name}" tidak dapat dibaca.`);
    }
  };

  const toggleFullscreen = async () => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    try {
      if (document.fullscreenElement === iframe) {
        await document.exitFullscreen();
      } else {
        await iframe.requestFullscreen();
      }
      setError('');
    } catch {
      setError('Mode layar penuh tidak dapat dibuka di browser ini.');
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f8fafc] px-4 py-5 text-slate-900 sm:px-8 sm:py-8">
      <div className="pointer-events-none absolute inset-0 geometric-bg opacity-40" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/80 via-transparent to-blue-50/50" />

      <div className="relative mx-auto flex max-w-7xl flex-col gap-5 sm:gap-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-3 text-sm font-bold text-slate-600 shadow-sm backdrop-blur-xl transition hover:border-blue-200 hover:text-blue-600 sm:px-4"
            >
              <ArrowLeft size={18} />
              <span className="hidden sm:inline">Kembali</span>
            </button>
            <div className="min-w-0">
              <div className="mb-1 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.55)]" />
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">
                  HTML Viewer
                </span>
              </div>
              <h1 className="font-display text-xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Pratinjau Materi
              </h1>
              <p className="mt-1 hidden text-sm text-slate-500 sm:block">
                Unggah file HTML hingga 100 MB dari perangkat.
              </p>
            </div>
          </div>
        </header>

        <section className="rounded-2xl border border-slate-200/80 bg-white/75 p-3 shadow-[0_12px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl sm:p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <label className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">
              <FileUp size={18} />
              Unggah file HTML (maks. 100 MB)
              <input
                type="file"
                accept=".html,.htm,text/html"
                onChange={openFile}
                className="sr-only"
              />
            </label>
            <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => setIsMaterialsModalOpen(true)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-5 text-sm font-bold text-blue-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-100"
              >
                <FolderOpen size={18} />
                Materi Belajar
              </button>
              <p role="note" className="max-w-md text-xs font-medium text-amber-700 sm:text-right">
                Peringatan: HTML berjalan tanpa sandbox. Unggah hanya file yang dipercaya; script-nya dapat mengakses data dan sesi situs ini.
              </p>
            </div>
          </div>
          {error && (
            <p role="alert" className="mt-3 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">
              {error}
            </p>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_16px_50px_rgba(15,23,42,0.08)]">
          <div className="flex min-h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 py-2.5 sm:px-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Monitor size={16} />
              </span>
              <p className="min-w-0 truncate text-xs font-semibold text-slate-600 sm:text-sm">
              {source?.label ?? 'Pratinjau HTML akan tampil di sini'}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleFullscreen}
              disabled={!source}
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Maximize2 size={16} />
              <span className="hidden sm:inline">
                {isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
              </span>
            </button>
          </div>
          {source ? (
            <iframe
              ref={iframeRef}
              key={source.value}
              title={`Pratinjau ${source.label}`}
              src={source.value}
              allowFullScreen
              className="h-[62vh] min-h-[360px] w-full bg-white sm:h-[70vh] sm:min-h-[420px]"
            />
          ) : (
            <div className="relative flex h-[62vh] min-h-[360px] items-center justify-center overflow-hidden px-6 text-center sm:h-[70vh] sm:min-h-[420px]">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.10)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.10)_1px,transparent_1px)] bg-[size:24px_24px]" />
              <div className="relative max-w-sm">
                <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-600 shadow-sm">
                  <Monitor size={26} />
                </span>
                <p className="font-bold text-slate-700">Belum ada halaman yang dibuka</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Unggah file <span className="font-mono text-slate-500">.html</span> atau <span className="font-mono text-slate-500">.htm</span> hingga 100 MB untuk mulai melihat materi.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      {isMaterialsModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsMaterialsModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="materials-dialog-title"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_24px_80px_rgba(15,23,42,0.25)] sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <FolderOpen size={22} />
                </span>
                <div>
                  <h2 id="materials-dialog-title" className="font-display text-xl font-bold text-slate-950">
                    Materi Belajar HTML
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    Buka folder Google Drive untuk melihat atau mengunduh file HTML belajar.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMaterialsModalOpen(false)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Tutup"
              >
                <X size={18} />
              </button>
            </div>

            <a
              href={HTML_MATERIALS_FOLDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
            >
              Buka Google Drive
              <ExternalLink size={17} />
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
