import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink, FileUp, Globe2, Maximize2, Monitor } from 'lucide-react';

const LEARNING_HTML_FOLDER =
  'https://drive.google.com/drive/folders/1kzqsYbw-i1CRGrbXobdpfM-yu_nY_wMJ?usp=drive_link';

type HtmlSource =
  | { type: 'url'; value: string; label: string }
  | { type: 'file'; value: string; label: string };

interface HtmlViewerAppProps {
  onBackToHome: () => void;
}

export default function HtmlViewerApp({ onBackToHome }: HtmlViewerAppProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [urlInput, setUrlInput] = useState('');
  const [source, setSource] = useState<HtmlSource | null>(null);
  const [error, setError] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const updateFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === iframeRef.current);
    };

    document.addEventListener('fullscreenchange', updateFullscreen);
    return () => document.removeEventListener('fullscreenchange', updateFullscreen);
  }, []);

  const openUrl = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const parsedUrl = new URL(urlInput.trim());
      if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        throw new Error('Gunakan tautan dengan protokol http atau https.');
      }

      setSource({ type: 'url', value: parsedUrl.href, label: parsedUrl.href });
      setError('');
    } catch (urlError) {
      setError(urlError instanceof Error ? urlError.message : 'Tautan tidak valid.');
    }
  };

  const openFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    if (!/\.html?$/i.test(file.name)) {
      setError('Pilih file dengan ekstensi .html atau .htm.');
      return;
    }

    try {
      const html = await file.text();
      setSource({ type: 'file', value: html, label: file.name });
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
                Buka materi HTML dari tautan atau file di perangkat.
              </p>
            </div>
          </div>
          <a
            href={LEARNING_HTML_FOLDER}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white shadow-[0_8px_24px_rgba(37,99,235,0.20)] transition hover:-translate-y-0.5 hover:bg-blue-700"
          >
            Materi Pembelajaran
            <ExternalLink size={16} />
          </a>
        </header>

        <section className="rounded-2xl border border-slate-200/80 bg-white/75 p-3 shadow-[0_12px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl sm:p-4">
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <form onSubmit={openUrl} className="flex min-w-0 flex-col gap-2 sm:flex-row">
              <label className="relative min-w-0 flex-1" htmlFor="html-viewer-url">
                <span className="sr-only">Tautan HTML</span>
                <Globe2 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  id="html-viewer-url"
                  type="url"
                  value={urlInput}
                  onChange={(event) => setUrlInput(event.target.value)}
                  placeholder="Tempel tautan halaman HTML"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-11 pr-4 text-sm text-slate-800 outline-none placeholder:text-slate-400 transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </label>
              <button
                type="submit"
                className="h-12 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-600"
              >
                Buka tautan
              </button>
            </form>
            <label className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">
            <FileUp size={18} />
            Unggah file HTML
            <input
              type="file"
              accept=".html,.htm,text/html"
              onChange={openFile}
              className="sr-only"
            />
            </label>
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
              key={`${source.type}:${source.label}`}
              title={`Pratinjau ${source.label}`}
              src={source.type === 'url' ? source.value : undefined}
              srcDoc={source.type === 'file' ? source.value : undefined}
              sandbox="allow-scripts allow-forms allow-modals allow-presentation"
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
                  Masukkan tautan atau unggah file <span className="font-mono text-slate-500">.html</span> untuk mulai melihat materi.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
