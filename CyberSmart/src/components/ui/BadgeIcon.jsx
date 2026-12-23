import React from 'react';
import {
  KeyRound,
  MailWarning,
  Link2,
  Fingerprint,
  ShoppingBag,
  LifeBuoy,
  Lock,
  Download,
  Clock,
  Wifi,
  Sparkles,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react';

const ICON_MAP = {
  key: KeyRound,
  mail: MailWarning,
  link: Link2,
  footprint: Fingerprint,
  shopping: ShoppingBag,
  lifebuoy: LifeBuoy,
  lock: Lock,
  download: Download,
  clock: Clock,
  wifi: Wifi,
  ai: Sparkles,
  heart: HeartHandshake,
  shield: ShieldCheck,
};

const COLOUR_MAP = {
  sky: { bg: 'bg-sky-100', border: 'border-sky-300', icon: 'text-sky-600', solid: 'bg-sky-500' },
  violet: { bg: 'bg-violet-100', border: 'border-violet-300', icon: 'text-violet-600', solid: 'bg-violet-500' },
  mint: { bg: 'bg-emerald-100', border: 'border-emerald-300', icon: 'text-emerald-600', solid: 'bg-emerald-500' },
  sun: { bg: 'bg-amber-100', border: 'border-amber-300', icon: 'text-amber-600', solid: 'bg-amber-500' },
  rose: { bg: 'bg-pink-100', border: 'border-pink-300', icon: 'text-pink-600', solid: 'bg-pink-500' },
  cyan: { bg: 'bg-cyan-100', border: 'border-cyan-300', icon: 'text-cyan-700', solid: 'bg-cyan-600' },
};

export function BadgeIcon({
  icon = 'shield',
  colour = 'sky',
  mode = 'adults',
  earned = true,
  size = 'md',
}) {
  const Icon = ICON_MAP[icon] || ShieldCheck;
  const palette = COLOUR_MAP[colour] || COLOUR_MAP.sky;
  const isKids = mode === 'kids';

  const dim =
    size === 'lg'
      ? 'w-20 h-20'
      : size === 'sm'
      ? 'w-10 h-10'
      : 'w-14 h-14';
  const iconSize = size === 'lg' ? 38 : size === 'sm' ? 20 : 28;

  if (!earned) {
    return (
      <div
        className={`${dim} ${
          isKids ? 'rounded-2xl border-2 border-dashed border-slate-300' : 'rounded-xl border border-dashed border-slate-300'
        } bg-slate-100 flex items-center justify-center text-slate-400 shrink-0`}
      >
        <Icon size={iconSize} strokeWidth={1.8} />
      </div>
    );
  }

  if (isKids) {
    return (
      <div
        className={`${dim} rounded-2xl ${palette.bg} border-4 border-white ring-2 ${palette.border} shadow-md flex items-center justify-center ${palette.icon} shrink-0`}
      >
        <Icon size={iconSize} strokeWidth={2.4} />
      </div>
    );
  }

  return (
    <div
      className={`${dim} rounded-xl ${palette.bg} border ${palette.border} flex items-center justify-center ${palette.icon} shrink-0`}
    >
      <Icon size={iconSize} strokeWidth={2} />
    </div>
  );
}
