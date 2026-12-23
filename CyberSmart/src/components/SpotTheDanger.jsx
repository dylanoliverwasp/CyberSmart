import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Lock,
  Mail,
  QrCode,
  ShieldCheck,
  Search,
  Globe,
  MessageSquareWarning,
  Info,
} from 'lucide-react';
import { Mascot } from './Mascot.jsx';
import { playSound } from '../utils/sound.js';

export function SpotTheDanger({
  block,
  mode = 'adults',
  soundEnabled = false,
  onCompleteChange,
}) {
  const isKids = mode === 'kids';
  const artifact = block.artifact || {};
  const hotspots = artifact.hotspots || [];
  const safeItems = artifact.safeItems || [];
  const safeDecoy = artifact.safeDecoy || null;

  const [foundIds, setFoundIds] = useState([]);
  const [checkedSafeIds, setCheckedSafeIds] = useState([]);
  const [activeFeedback, setActiveFeedback] = useState(null);

  const totalRedFlags = hotspots.length;
  const allFound = totalRedFlags > 0 && foundIds.length >= totalRedFlags;

  const handleHotspotClick = (spot) => {
    const isNew = !foundIds.includes(spot.id);
    if (isNew) {
      const next = [...foundIds, spot.id];
      setFoundIds(next);
      playSound('correct', soundEnabled);
      if (onCompleteChange && next.length >= totalRedFlags) {
        onCompleteChange(true);
      }
    } else {
      playSound('tap', soundEnabled);
    }

    setActiveFeedback({
      kind: spot.severity === 'check' ? 'check' : 'strong',
      title: spot.title,
      explanation: spot.explanation,
      snippet: spot.text,
    });
  };

  const handleSafeClick = (id, text, explanation) => {
    if (!checkedSafeIds.includes(id)) {
      setCheckedSafeIds((prev) => [...prev, id]);
    }
    playSound('tap', soundEnabled);
    setActiveFeedback({
      kind: 'safe',
      title: 'Good check — this part looks normal',
      explanation,
      snippet: text,
    });
  };

  const renderHotspotButton = (spot, variant = 'inline') => {
    const found = foundIds.includes(spot.id);
    const isCheck = spot.severity === 'check';
    const isQr = spot.target === 'qr';

    const stateClass = found
      ? isCheck
        ? 'bg-sky-50 border-sky-500 text-sky-950 ring-2 ring-sky-200'
        : 'bg-amber-50 border-amber-500 text-amber-950 ring-2 ring-amber-200'
      : 'bg-white border-slate-300 hover:border-sky-500 hover:bg-sky-50/40 text-slate-900 border-dashed';

    return (
      <button
        key={spot.id}
        type="button"
        onClick={() => handleHotspotClick(spot)}
        aria-pressed={found}
        className={`hotspot-btn touch-target w-full text-left flex items-start justify-between gap-3 px-4 py-3 rounded-xl border-2 ${stateClass} ${
          variant === 'cta' ? 'font-bold justify-center sm:justify-between' : ''
        }`}
      >
        <div className="flex items-start gap-2.5 min-w-0">
          {isQr && <QrCode size={18} className="shrink-0 mt-0.5 text-slate-600" />}
          <span
            className={`text-sm sm:text-base leading-snug break-words ${
              spot.target === 'sender' || spot.target === 'url' || spot.target === 'link'
                ? 'font-mono text-[13px] sm:text-sm font-semibold'
                : 'font-medium'
            }`}
          >
            {spot.text}
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 border ${
            found
              ? isCheck
                ? 'bg-sky-100 text-sky-800 border-sky-300'
                : 'bg-amber-100 text-amber-900 border-amber-300'
              : 'bg-slate-100 text-slate-600 border-slate-200'
          }`}
        >
          {found ? (
            <>
              {isCheck ? <Info size={12} /> : <AlertTriangle size={12} />}
              {isCheck ? 'Check clue' : 'Red flag'}
            </>
          ) : (
            <>
              <Search size={11} />
              Tap
            </>
          )}
        </span>
      </button>
    );
  };

  const renderArtifact = () => {
    const kind = artifact.kind || 'email';

    if (kind === 'website') {
      const urlSpots = hotspots.filter((h) => h.target === 'url');
      const bodySpots = hotspots.filter((h) => h.target === 'body');
      const ctaSpots = hotspots.filter((h) => h.target === 'cta');

      return (
        <div className="rounded-2xl overflow-hidden border-2 border-slate-300 bg-white shadow-card">
          {/* Fake browser bar */}
          <div className="bg-slate-800 px-3.5 py-2.5 flex items-center gap-2">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
            </div>
            <div className="flex-1 bg-slate-700/80 rounded-lg px-3 py-1 flex items-center gap-1.5 min-w-0">
              {artifact.hasPadlock && <Lock size={13} className="text-emerald-400 shrink-0" />}
              <span className="font-mono text-xs text-slate-100 truncate">
                {artifact.url}
              </span>
            </div>
            <Globe size={15} className="text-slate-400 shrink-0 hidden sm:block" />
          </div>

          <div className="p-4 sm:p-5 space-y-3 bg-slate-50">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {artifact.brandNote}
              </span>
              <span className="text-sm font-extrabold text-slate-900">{artifact.subject}</span>
            </div>

            {urlSpots.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Web address
                </p>
                {urlSpots.map((s) => renderHotspotButton(s))}
              </div>
            )}

            {bodySpots.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Page details
                </p>
                {bodySpots.map((s) => renderHotspotButton(s))}
              </div>
            )}

            {ctaSpots.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Checkout option
                </p>
                {ctaSpots.map((s) => renderHotspotButton(s, 'cta'))}
              </div>
            )}

            {safeDecoy && (
              <button
                type="button"
                onClick={() => handleSafeClick('decoy', safeDecoy.text, safeDecoy.explanation)}
                className={`touch-target w-full text-left flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border-2 border-dashed transition-colors ${
                  checkedSafeIds.includes('decoy')
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : 'bg-white border-slate-200 hover:border-slate-400 text-slate-700'
                }`}
              >
                <span className="text-sm font-medium">{safeDecoy.text}</span>
                <span className="text-[11px] font-bold text-slate-500 shrink-0">
                  {checkedSafeIds.includes('decoy') ? 'Checked' : 'Tap to check'}
                </span>
              </button>
            )}
          </div>
        </div>
      );
    }

    if (kind === 'links' || kind === 'social') {
      return (
        <div className="rounded-2xl overflow-hidden border-2 border-slate-300 bg-white shadow-card">
          <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <MessageSquareWarning size={18} className="text-sky-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-slate-300 font-semibold truncate">
                  {artifact.senderName}
                </p>
                <p className="text-sm font-bold truncate">{artifact.subject}</p>
              </div>
            </div>
            <span className="text-[11px] font-semibold bg-slate-800 px-2.5 py-1 rounded-full text-slate-300 shrink-0">
              {artifact.brandNote}
            </span>
          </div>

          <div className="p-4 sm:p-5 space-y-2.5 bg-slate-50">
            {hotspots.map((s) => renderHotspotButton(s))}

            {safeItems.map((item) => {
              const checked = checkedSafeIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSafeClick(item.id, item.text, item.explanation)}
                  className={`touch-target w-full text-left flex items-start justify-between gap-3 px-4 py-3 rounded-xl border-2 transition-colors ${
                    checked
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : 'bg-white border-slate-300 border-dashed hover:border-emerald-400 text-slate-800'
                  }`}
                >
                  <span className="font-mono text-[13px] sm:text-sm font-semibold break-words">
                    {item.text}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 border ${
                      checked
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {checked ? (
                      <>
                        <CheckCircle2 size={12} /> Looks okay
                      </>
                    ) : (
                      <>
                        <Search size={11} /> Tap
                      </>
                    )}
                  </span>
                </button>
              );
            })}

            {safeDecoy && (
              <button
                type="button"
                onClick={() => handleSafeClick('decoy', safeDecoy.text, safeDecoy.explanation)}
                className={`touch-target w-full text-left flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border-2 border-dashed transition-colors ${
                  checkedSafeIds.includes('decoy')
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : 'bg-white border-slate-200 hover:border-slate-400 text-slate-700'
                }`}
              >
                <span className="text-sm font-medium">{safeDecoy.text}</span>
                <span className="text-[11px] font-bold text-slate-500 shrink-0">
                  {checkedSafeIds.includes('decoy') ? 'Checked' : 'Tap to check'}
                </span>
              </button>
            )}
          </div>
        </div>
      );
    }

    // Default: Email / Voicemail card
    const senderSpots = hotspots.filter((h) => h.target === 'sender');
    const bodySpots = hotspots.filter((h) => h.target === 'body');
    const ctaSpots = hotspots.filter((h) => h.target === 'cta');

    return (
      <div className="rounded-2xl overflow-hidden border-2 border-slate-300 bg-white shadow-card">
        {/* Email header */}
        <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Mail size={17} className="text-sky-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold truncate">{artifact.subject}</span>
          </div>
          <span className="text-[11px] font-semibold bg-slate-800 px-2.5 py-1 rounded-full text-slate-300 shrink-0">
            {artifact.brandNote}
          </span>
        </div>

        <div className="p-4 sm:p-5 space-y-3 bg-slate-50">
          {/* From row */}
          <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
              <span className="font-bold text-slate-500">From:</span>
              <span className="font-bold text-slate-900">{artifact.senderName}</span>
            </div>
            {senderSpots.length > 0 ? (
              <div className="space-y-1.5">{senderSpots.map((s) => renderHotspotButton(s))}</div>
            ) : (
              <p className="font-mono text-xs text-slate-500">{artifact.senderAddress}</p>
            )}
          </div>

          {/* Body hotspots */}
          <div className="space-y-2">
            {bodySpots.map((s) => renderHotspotButton(s))}
          </div>

          {/* CTA button hotspot */}
          {ctaSpots.length > 0 && (
            <div className="pt-1 space-y-2">
              {ctaSpots.map((s) => renderHotspotButton(s, 'cta'))}
            </div>
          )}

          {/* Optional safe decoy */}
          {safeDecoy && (
            <button
              type="button"
              onClick={() => handleSafeClick('decoy', safeDecoy.text, safeDecoy.explanation)}
              className={`touch-target w-full text-left flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border-2 border-dashed transition-colors ${
                checkedSafeIds.includes('decoy')
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : 'bg-white border-slate-200 hover:border-slate-400 text-slate-600'
              }`}
            >
              <span className="text-xs sm:text-sm font-medium">{safeDecoy.text}</span>
              <span className="text-[11px] font-bold text-slate-500 shrink-0">
                {checkedSafeIds.includes('decoy') ? 'Checked' : 'Tap to check'}
              </span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & progress pill */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-200 mb-2">
            <Eye size={13} />
            Spot-the-Danger
          </div>
          <h2
            className={`font-extrabold text-slate-900 ${
              isKids ? 'font-display text-2xl' : 'text-xl sm:text-2xl'
            }`}
          >
            {block.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            {block.instruction || 'Tap anything that seems suspicious.'}
          </p>
        </div>

        <div
          aria-live="polite"
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border-2 text-sm font-extrabold shrink-0 self-start sm:self-center ${
            allFound
              ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
              : 'bg-white border-slate-200 text-slate-800'
          }`}
        >
          {allFound ? <CheckCircle2 size={18} /> : <Search size={17} className="text-sky-600" />}
          <span>
            {foundIds.length} of {totalRedFlags} clues spotted
          </span>
        </div>
      </div>

      {/* Interactive fictional artifact */}
      {renderArtifact()}

      {/* Immediate explanation feedback */}
      {activeFeedback && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-2xl p-4 sm:p-5 border-2 animate-pop-in ${
            activeFeedback.kind === 'safe'
              ? 'bg-emerald-50 border-emerald-300'
              : activeFeedback.kind === 'check'
              ? 'bg-sky-50 border-sky-300'
              : 'bg-amber-50 border-amber-300'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                activeFeedback.kind === 'safe'
                  ? 'bg-emerald-200 text-emerald-800'
                  : activeFeedback.kind === 'check'
                  ? 'bg-sky-200 text-sky-800'
                  : 'bg-amber-200 text-amber-900'
              }`}
            >
              {activeFeedback.kind === 'safe' ? (
                <ShieldCheck size={20} />
              ) : activeFeedback.kind === 'check' ? (
                <Info size={20} />
              ) : (
                <AlertTriangle size={20} />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-extrabold text-slate-900 text-sm sm:text-base">
                  {activeFeedback.title}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    activeFeedback.kind === 'safe'
                      ? 'bg-emerald-200 text-emerald-900'
                      : activeFeedback.kind === 'check'
                      ? 'bg-sky-200 text-sky-900'
                      : 'bg-amber-200 text-amber-900'
                  }`}
                >
                  {activeFeedback.kind === 'safe'
                    ? 'Looks normal'
                    : activeFeedback.kind === 'check'
                    ? 'Clue to check'
                    : 'Strong evidence'}
                </span>
              </div>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {activeFeedback.explanation}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Completion state & safety takeaway */}
      {allFound && (
        <div
          className={`rounded-2xl p-5 border-2 border-emerald-400 bg-emerald-50 animate-pop-in ${
            isKids ? 'shadow-kids' : ''
          }`}
        >
          {isKids ? (
            <Mascot
              mood="celebrate"
              size={64}
              message={`You spotted all ${totalRedFlags} clues! ${block.safetyTakeaway}`}
            />
          ) : (
            <div className="flex items-start gap-3">
              <CheckCircle2 size={24} className="text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-emerald-900 mb-1">
                  All {totalRedFlags} warning signs identified
                </p>
                <p className="text-sm sm:text-base text-emerald-900/90 leading-relaxed">
                  <strong>Safety takeaway:</strong> {block.safetyTakeaway}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {!allFound && (
        <p className="text-xs text-slate-500 text-center">
          Tip: tap every suspicious line to unlock the full takeaway — or continue whenever you’re
          ready.
        </p>
      )}
    </div>
  );
}
