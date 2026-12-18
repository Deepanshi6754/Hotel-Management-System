import { ShieldCheck, Building2, Sparkles } from 'lucide-react';
import { BRAND } from '../../constants/brand';

const benefits = [
  {
    icon: Building2,
    title: 'Multi-Property Control',
    description: 'Manage room types, live floor grids, and reservations across all properties.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Hospitality Security',
    description: 'Granular access for owners, general managers, front desk, housekeeping, and accounting.',
  },
  {
    icon: Sparkles,
    title: 'Real-Time Operations Sync',
    description: 'Instant check-in/check-out, housekeeping readiness, and automated billing.',
  },
];

export default function AuthBranding() {
  return (
    <div className="flex w-full flex-col justify-between p-10 xl:p-14">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C89B3C] text-base font-bold text-[#0F1E36] shadow-xs">
          H
        </div>
        <div>
          <span className="text-lg font-bold tracking-tight text-white">{BRAND.name}</span>
          <span className="ml-2 rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-[#C89B3C]">
            HMS Cloud
          </span>
        </div>
      </div>

      <div className="my-10 space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-[#C89B3C]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C89B3C]" />
          Intelligent Hotel Operations
        </div>

        <h1 className="text-3xl leading-tight font-bold tracking-tight text-white xl:text-4xl">
          {BRAND.tagline}
        </h1>

        <p className="max-w-md text-sm leading-relaxed text-slate-300">
          Orchestrate front desk check-ins, room availability, housekeeping dispatch, maintenance, and guest billing in one unified platform.
        </p>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
          <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
            <span>Hotel Operations Architecture</span>
            <span className="text-[#C89B3C]">Real-Time Sync</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <p className="text-[11px] text-slate-400">Roles</p>
              <p className="mt-1 text-lg font-semibold text-white">9 RBAC</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <p className="text-[11px] text-slate-400">Front Desk</p>
              <p className="mt-1 text-lg font-semibold text-[#C89B3C]">Live Grid</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <p className="text-[11px] text-slate-400">Isolation</p>
              <p className="mt-1 text-lg font-semibold text-emerald-400">Multi-Hotel</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t border-white/10 pt-6">
        {benefits.map(({ icon: Icon, title, description }) => (
          <div key={title} className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-[#C89B3C]">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{title}</p>
              <p className="text-xs text-slate-400">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
