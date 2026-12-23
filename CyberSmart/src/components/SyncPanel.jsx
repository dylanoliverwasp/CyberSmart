import React, { useState, useRef } from 'react';
import {
  Cloud,
  CloudOff,
  Check,
  Copy,
  RefreshCw,
  Link2,
  Unlink,
  Trash2,
  Download,
  Upload,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { formatSyncCode } from '../utils/sync.js';
import { ConfirmDialog } from './ui/ConfirmDialog.jsx';

function formatRelativeTime(iso) {
  if (!iso) return 'Not synced yet';
  const ms = Date.now() - Date.parse(iso);
  if (Number.isNaN(ms) || ms < 0) return 'Just now';
  const secs = Math.floor(ms / 1000);
  if (secs < 45) return 'Just now';
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function SyncPanel({ sync, mode = 'adults' }) {
  const isKids = mode === 'kids';
  const [linkInput, setLinkInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [busyAction, setBusyAction] = useState(null); // null | 'enable' | 'link' | 'sync' | 'delete'
  const [notice, setNotice] = useState(null);
  const [localError, setLocalError] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const fileInputRef = useRef(null);

  const showNotice = (msg) => {
    setNotice(msg);
    setLocalError(null);
    window.setTimeout(() => setNotice(null), 4000);
  };

  const handleCopy = async () => {
    if (!sync.code) return;
    try {
      await navigator.clipboard.writeText(sync.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setLocalError('Could not copy automatically — please highlight and copy the code.');
    }
  };

  const handleEnable = async () => {
    setBusyAction('enable');
    setLocalError(null);
    try {
      await sync.enable();
      showNotice('Cross-device sync is on! Save your sync code somewhere private.');
    } catch (err) {
      setLocalError(err?.message || 'Could not enable sync.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleLink = async (e) => {
    e.preventDefault();
    setBusyAction('link');
    setLocalError(null);
    try {
      await sync.link(linkInput);
      setLinkInput('');
      showNotice('Devices linked! Your progress and badges have been merged safely.');
    } catch (err) {
      setLocalError(err?.message || 'Could not link with that sync code.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSyncNow = async () => {
    setBusyAction('sync');
    setLocalError(null);
    try {
      await sync.syncNow();
      showNotice('Progress synced across your devices.');
    } catch (err) {
      setLocalError(err?.message || 'Could not sync right now.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteCloud = async () => {
    setConfirmDeleteOpen(false);
    setBusyAction('delete');
    setLocalError(null);
    try {
      await sync.deleteCloud();
      showNotice('Cloud copy deleted. Your progress stays saved on this device.');
    } catch (err) {
      setLocalError(err?.message || 'Could not delete cloud copy.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleExport = () => {
    const json = sync.exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cybersmart-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Backup file downloaded.');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        sync.importBackupJson(String(reader.result || ''));
        showNotice('Backup imported and merged with this device!');
      } catch (err) {
        setLocalError(err?.message || 'Could not read that backup file.');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const activeError = localError || sync.error;

  return (
    <section
      className={`p-5 sm:p-6 border space-y-4 ${
        isKids
          ? 'rounded-3xl bg-white border-2 border-sky-200 shadow-kids'
          : 'rounded-2xl bg-white border-slate-200 shadow-card'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              sync.code
                ? 'bg-emerald-100 text-emerald-700'
                : sync.configured
                ? 'bg-sky-100 text-sky-700'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            {sync.configured ? <Cloud size={20} /> : <CloudOff size={20} />}
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-base">Cross-Device Sync</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-snug">
              Keep your progress, streaks and badges in sync using a random code — no email, name
              or password required.
            </p>
          </div>
        </div>

        {sync.code && (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
              sync.status === 'syncing'
                ? 'bg-sky-50 text-sky-700 border-sky-200'
                : sync.status === 'error'
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}
          >
            <RefreshCw
              size={12}
              className={sync.status === 'syncing' ? 'animate-spin' : ''}
            />
            {sync.status === 'syncing'
              ? 'Syncing…'
              : sync.status === 'error'
              ? 'Offline — saved locally'
              : `Synced · ${formatRelativeTime(sync.lastSyncedAt)}`}
          </span>
        )}
      </div>

      {notice && (
        <div
          role="status"
          className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-semibold flex items-center gap-2"
        >
          <Check size={16} className="shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {activeError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-semibold flex items-start gap-2"
        >
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span>{activeError}</span>
        </div>
      )}

      {/* Case 1: Supabase env vars not configured yet */}
      {!sync.configured && (
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs sm:text-sm text-slate-600">
          <p className="font-bold text-slate-800">Cloud sync needs your Supabase keys</p>
          <p className="leading-relaxed">
            Run <code className="bg-slate-200/80 px-1.5 py-0.5 rounded font-mono text-xs">supabase/schema.sql</code> in
            your Supabase project, then add <code className="bg-slate-200/80 px-1.5 py-0.5 rounded font-mono text-xs">VITE_SUPABASE_URL</code> and{' '}
            <code className="bg-slate-200/80 px-1.5 py-0.5 rounded font-mono text-xs">VITE_SUPABASE_ANON_KEY</code> to{' '}
            <code className="bg-slate-200/80 px-1.5 py-0.5 rounded font-mono text-xs">.env</code> (and your hosting provider’s environment variables).
          </p>
        </div>
      )}

      {/* Case 2: Cloud sync configured & NOT linked yet */}
      {sync.configured && !sync.code && (
        <div className="space-y-4 pt-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleEnable}
              className={`touch-target inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm text-white transition-colors disabled:opacity-60 ${
                isKids ? 'bg-violet-600 hover:bg-violet-700' : 'bg-slate-900 hover:bg-slate-800'
              }`}
            >
              <Cloud size={17} />
              {busyAction === 'enable' ? 'Creating code…' : 'Turn on sync & get a code'}
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Already have a sync code from another device?
            </p>
            <form onSubmit={handleLink} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={linkInput}
                onChange={(e) => setLinkInput(formatSyncCode(e.target.value))}
                placeholder="ABCD-EFGH-JKLM-NPQR"
                aria-label="Enter 16-character sync code"
                maxLength={19}
                className="touch-target flex-1 px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-sky-500 font-mono text-sm uppercase tracking-wider bg-slate-50"
              />
              <button
                type="submit"
                disabled={busyAction !== null || linkInput.replace(/[^A-Z0-9]/gi, '').length < 16}
                className="touch-target inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm shrink-0"
              >
                <Link2 size={16} />
                {busyAction === 'link' ? 'Linking…' : 'Link device'}
              </button>
            </form>
          </div>

          {isKids && (
            <p className="text-xs text-slate-500 flex items-start gap-1.5">
              <ShieldCheck size={15} className="text-emerald-600 shrink-0 mt-0.5" />
              Ask a parent or trusted adult to keep your sync code safe — don’t post it online!
            </p>
          )}
        </div>
      )}

      {/* Case 3: Cloud sync ACTIVE */}
      {sync.configured && sync.code && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-0.5">
                Your private sync code
              </p>
              <p className="font-mono font-extrabold text-lg sm:text-xl text-slate-900 tracking-wider select-all">
                {sync.code}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="touch-target inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-bold text-sm shrink-0"
            >
              {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
              {copied ? 'Copied!' : 'Copy code'}
            </button>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Enter this code on your phone, tablet or laptop to keep progress synced automatically.
            Only a SHA-256 hash of the code is stored in the database.
          </p>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleSyncNow}
              className="touch-target inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm"
            >
              <RefreshCw size={15} className={busyAction === 'sync' ? 'animate-spin' : ''} />
              Sync now
            </button>

            <button
              type="button"
              onClick={() => {
                sync.unlink();
                showNotice('This device is unlinked. Local progress stays here.');
              }}
              className="touch-target inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm"
            >
              <Unlink size={15} />
              Unlink device
            </button>

            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="touch-target inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-xs sm:text-sm"
            >
              <Trash2 size={15} />
              Delete cloud copy
            </button>
          </div>
        </div>
      )}

      {/* Always-available zero-server JSON backup */}
      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-semibold text-slate-500 mr-1">Backup file:</span>
        <button
          type="button"
          onClick={handleExport}
          className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs"
        >
          <Download size={14} /> Export JSON
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs"
        >
          <Upload size={14} /> Import JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportFile}
          className="hidden"
        />
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        destructive={true}
        title="Delete your cloud backup?"
        description="This permanently removes your synced copy from Supabase and unlinks this device. Your local progress on this device will NOT be deleted."
        confirmLabel="Yes, delete cloud copy"
        cancelLabel="Cancel"
        onConfirm={handleDeleteCloud}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </section>
  );
}
