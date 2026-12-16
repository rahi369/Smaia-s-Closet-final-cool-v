import { useMemo, useState } from 'react';
import {
  Download,
  FileCode2,
  CheckCircle2,
  Package,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import themeManifest from '../data/themeManifest.json';
import { PLUGIN_INTEGRATIONS } from '../data/storeCatalog';

interface ManifestFile {
  package?: string;
  path: string;
  size: number;
  content: string | null;
}

export function ThemePackageStudio() {
  const files = (themeManifest.files || []) as ManifestFile[];
  const [packageFilter, setPackageFilter] = useState<'all' | 'samias-closet' | 'samias-closet-core'>('all');
  const [selectedPath, setSelectedPath] = useState<string>(
    files[0]?.path || 'samias-closet/style.css'
  );
  const [filterText, setFilterText] = useState('');

  const filteredFiles = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return files.filter((f) => {
      if (packageFilter !== 'all' && f.package !== packageFilter) return false;
      if (q && !f.path.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [files, filterText, packageFilter]);

  const activeFile = useMemo(
    () => files.find((f) => f.path === selectedPath) || filteredFiles[0] || files[0],
    [files, filteredFiles, selectedPath]
  );

  const themeZipKb = Math.round(((themeManifest.zipSize || 0) / 1024) * 10) / 10;
  const pluginZipKb = Math.round(((themeManifest.pluginZipSize || 0) / 1024) * 10) / 10;

  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-12">
      <div className="border-b border-[#F4F3EE]/12 pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6BB0A1]">
            WordPress Theme + Companion Plugin Deliverables
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#F4F3EE]">
            SAMIA&apos;S CLOSET Installable Packages
          </h1>
          <p className="text-sm sm:text-base text-[#B3B4AE] leading-relaxed">
            Separated modular architecture: Presentation, Official Brand Logo &amp; Noir/Rose/Teal Visual System, and WooCommerce templates live in the Theme ({themeManifest.themePhpCount} PHP / {themeManifest.themeTotalCount} files), while Birthday Club, Loyalty, Web Push, Style Profiles, and the Owner Control Center live in the Companion Plugin ({themeManifest.pluginPhpCount} PHP / {themeManifest.pluginTotalCount} files).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href="/downloads/samias-closet.zip"
            download="samias-closet.zip"
            className="inline-flex items-center gap-2 bg-[#C1155B] hover:bg-[#D61F69] text-[#F4F3EE] px-5 py-3.5 text-xs font-semibold tracking-[0.08em] uppercase transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Theme ZIP ({themeZipKb} KB)</span>
          </a>
          <a
            href="/downloads/samias-closet-core.zip"
            download="samias-closet-core.zip"
            className="inline-flex items-center gap-2 border border-[#F4F3EE]/25 hover:border-[#6BB0A1] hover:text-[#6BB0A1] text-[#F4F3EE] px-5 py-3.5 text-xs font-semibold tracking-[0.08em] uppercase transition-colors whitespace-nowrap"
          >
            <Package className="w-4 h-4" />
            <span>Companion Plugin ZIP ({pluginZipKb} KB)</span>
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#6BB0A1]">
            <CheckCircle2 className="w-4 h-4" />
            <span>1. Installation Sequence</span>
          </div>
          <ol className="text-xs text-[#B3B4AE] space-y-1.5 list-decimal list-inside">
            <li>Install &amp; activate WooCommerce 8.0+ (HPOS supported).</li>
            <li>Upload <code className="text-[#F4F3EE]">samias-closet.zip</code> under Appearance → Themes.</li>
            <li>Upload <code className="text-[#F4F3EE]">samias-closet-core.zip</code> under Plugins → Add New.</li>
            <li>Visit Settings → Permalinks and click Save to flush 13 My Account endpoints.</li>
          </ol>
        </div>

        <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#6BB0A1]">
            <ShieldCheck className="w-4 h-4" />
            <span>2. External Push &amp; Email Setup</span>
          </div>
          <ul className="text-xs text-[#B3B4AE] space-y-1.5">
            <li><strong>Web Push (VAPID/FCM):</strong> Requires HTTPS plus <code className="text-[#F4F3EE]">SAMIAS_CLOSET_VAPID_PUBLIC</code> / <code className="text-[#F4F3EE]">SAMIAS_CLOSET_FCM_KEY</code> in <code className="text-[#F4F3EE]">wp-config.php</code> or Admin Settings.</li>
            <li><strong>Direct VAPID Payload Encryption:</strong> Attach <code className="text-[#F4F3EE]">minishlink/web-push</code> via <code className="text-[#F4F3EE]">samias_closet_dispatch_vapid_push</code> if not using FCM.</li>
            <li><strong>SMTP Email:</strong> Configure WP Mail SMTP (SES/Postmark) for transactional order &amp; birthday receipts.</li>
          </ul>
        </div>

        <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-6 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#C1155B]">
            <AlertTriangle className="w-4 h-4" />
            <span>3. Verification &amp; Known Limitations</span>
          </div>
          <ul className="text-xs text-[#B3B4AE] space-y-1.5">
            <li><strong>Static PHP Audit:</strong> {themeManifest.themePhpCount + themeManifest.pluginPhpCount} PHP files ({themeManifest.themePhpCount} Theme + {themeManifest.pluginPhpCount} Plugin) checked for syntax balance, <code className="text-[#F4F3EE]">ABSPATH</code> guards, escaping, and nonces (no <code className="text-[#F4F3EE]">php</code> binary in this container, so live WordPress DB runtime testing must run on staging WP).</li>
            <li><strong>Push Provider Gate:</strong> Campaigns remain in <code className="text-[#F4F3EE]">provider_required</code> until live HTTPS + VAPID/FCM keys are configured by owner Md. Humaun Husen Rahi.</li>
          </ul>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl text-[#F4F3EE]">
          WooCommerce &amp; Integration Architecture
        </h2>
        <div className="bg-[#18181B] border border-[#F4F3EE]/12 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#F4F3EE]/12 bg-[#111111] text-[11px] uppercase tracking-[0.1em] text-[#B3B4AE]">
                <th className="py-3.5 px-4 font-semibold">Capability</th>
                <th className="py-3.5 px-4 font-semibold">Engine / Plugin</th>
                <th className="py-3.5 px-4 font-semibold">Hook Status</th>
                <th className="py-3.5 px-4 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody>
              {PLUGIN_INTEGRATIONS.map((row) => (
                <tr key={row.capability} className="border-b border-[#F4F3EE]/10 last:border-b-0">
                  <td className="py-3.5 px-4 font-medium text-[#F4F3EE]">{row.capability}</td>
                  <td className="py-3.5 px-4 text-[#6BB0A1]">{row.integration}</td>
                  <td className="py-3.5 px-4 text-[#B3B4AE]">{row.status}</td>
                  <td className="py-3.5 px-4 text-xs text-[#B3B4AE] max-w-md">{row.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#F4F3EE]">
              Package Source Explorer ({filteredFiles.length} Files)
            </h2>
            <div className="flex border border-[#F4F3EE]/15 bg-[#18181B] text-xs">
              {[
                { id: 'all', label: 'All' },
                { id: 'samias-closet', label: 'Theme' },
                { id: 'samias-closet-core', label: 'Companion Plugin' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPackageFilter(opt.id as typeof packageFilter)}
                  className={`px-3 py-1.5 font-medium ${
                    packageFilter === opt.id ? 'bg-[#C1155B] text-[#F4F3EE]' : 'text-[#B3B4AE]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter files (e.g. push, birthday, loyalty, checkout)…"
            className="w-full md:w-80 px-3.5 py-2 text-sm bg-[#18181B] border border-[#F4F3EE]/15 text-[#F4F3EE] focus:outline-none focus:border-[#6BB0A1]"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#F4F3EE]/12 bg-[#18181B] min-h-[520px]">
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#F4F3EE]/12 max-h-[520px] overflow-y-auto divide-y divide-[#F4F3EE]/10">
            {filteredFiles.map((file) => {
              const isSelected = activeFile?.path === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-2 text-xs transition-colors ${
                    isSelected
                      ? 'bg-[#C1155B] text-[#F4F3EE]'
                      : 'hover:bg-[#111111] text-[#F4F3EE]'
                  }`}
                >
                  <span className="truncate font-mono">{file.path}</span>
                  <span className={`tabular-nums shrink-0 ${isSelected ? 'text-[#F4F3EE]/85' : 'text-[#B3B4AE]'}`}>
                    {(file.size / 1024).toFixed(1)} KB
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 flex flex-col max-h-[520px]">
            <div className="px-4 py-3 border-b border-[#F4F3EE]/12 bg-[#111111] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono text-[#F4F3EE] truncate">
                <FileCode2 className="w-4 h-4 text-[#6BB0A1] shrink-0" />
                <span className="truncate">{activeFile?.path}</span>
              </div>
              <span className="text-[11px] uppercase tracking-[0.08em] text-[#B3B4AE] tabular-nums shrink-0">
                {activeFile?.size} bytes
              </span>
            </div>

            <div className="flex-1 overflow-auto p-4 bg-[#0C0C0E] text-[#F4F3EE]">
              {activeFile?.content !== null && activeFile?.content !== undefined ? (
                <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                  {activeFile.content}
                </pre>
              ) : (
                <p className="text-xs text-[#6BB0A1]">
                  Binary asset ({activeFile?.path}). Included inside the installable archive.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
