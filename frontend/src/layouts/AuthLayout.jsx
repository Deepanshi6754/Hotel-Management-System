import { Outlet } from 'react-router-dom';
import AuthBranding from '../components/auth/AuthBranding';
import { BRAND } from '../constants/brand';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#1E293B]">
      <div className="mx-auto grid min-h-screen lg:grid-cols-12">
        <div className="hidden bg-[#0F1E36] text-white lg:col-span-5 lg:flex xl:col-span-6">
          <AuthBranding />
        </div>

        <div className="flex flex-col justify-between px-4 py-6 sm:px-8 lg:col-span-7 lg:px-14 lg:py-10 xl:col-span-6">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F1E36] font-display text-sm font-bold text-[#C89B3C]">
                HE
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold tracking-tight text-[#0F1E36]">{BRAND.name}</p>
                <p className="truncate text-[11px] text-[#64748B]">Hotel Operations Platform</p>
              </div>
            </div>
            <span className="shrink-0 rounded-full border border-[#E6E1D6] bg-white px-2.5 py-1 text-[11px] font-medium text-[#64748B]">
              HMS Cloud
            </span>
          </div>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
            <div className="rounded-2xl border border-[#E6E1D6] bg-white p-5 shadow-[0_8px_24px_rgba(15,30,54,0.05)] sm:p-8">
              <Outlet />
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-[#64748B]">
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
