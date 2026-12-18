export default function PageContainer({ children, className = '' }) {
  return <div className={`mx-auto w-full max-w-[1400px] space-y-6 animate-fade-up ${className}`}>{children}</div>;
}
