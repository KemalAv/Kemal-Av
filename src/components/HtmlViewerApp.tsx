import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink, FileUp, Maximize2 } from 'lucide-react';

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
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-white sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/10"
            >
              <ArrowLeft size={18} />
              Kembali
            </button>
            <div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl">HTML Viewers</h1>
              <p className="mt-1 text-sm text-slate-400">
                Buka materi HTML dari tautan atau file di perangkat.
              </p>
            </div>
          </div>
          <a
            href={LEARNING_HTML_FOLDER}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold hover:bg-blue-500"
          >
            Materi HTML Pembelajaran
            <ExternalLink size={16} />
          </a>
        </header>

        <section className="grid gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 md:grid-cols-[1fr_auto]">
          <form onSubmit={openUrl} className="flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="html-viewer-url">Tautan HTML</label>
            <input
              id="html-viewer-url"
              type="url"
              value={urlInput}
              onChange={(event) => setUrlInput(event.target.value)}
              placeholder="Tempel tautan halaman HTML (https://...)"
              className="min-w-0 flex-1 rounded-lg border border-white/15 bg-slate-900 px-4 py-3 text-sm outline-none placeholder:text-slate-500 focus:border-blue-400"
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold hover:bg-blue-500"
            >
              Buka tautan
            </button>
          </form>
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-bold hover:bg-white/10">
            <FileUp size={18} />
            Unggah file HTML
            <input
              type="file"
              accept=".html,.htm,text/html"
              onChange={openFile}
              className="sr-only"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm font-medium text-rose-300 md:col-span-2">
              {error}
            </p>
          )}
        </section>

        <section className="overflow-hidden rounded-xl border border-white/10 bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
            <p className="min-w-0 truncate text-sm text-slate-300">
              {source?.label ?? 'Pratinjau HTML akan tampil di sini'}
            </p>
            <button
              type="button"
              onClick={toggleFullscreen}
              disabled={!source}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-bold hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Maximize2 size={16} />
              {isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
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
              className="h-[70vh] min-h-[420px] w-full bg-white"
            />
          ) : (
            <div className="flex h-[70vh] min-h-[420px] items-center justify-center px-6 text-center text-sm text-slate-500">
              Masukkan tautan atau unggah file .html/.htm untuk mulai melihat halaman.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
