const getStrength = (password = '') => {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
};

const LABELS = ['Too weak', 'Weak', 'Fair', 'Strong', 'Very strong'];
const COLORS = ['bg-slate-200', 'bg-red-500', 'bg-amber-500', 'bg-[#84917D]', 'bg-emerald-600'];

export default function PasswordStrength({ password = '' }) {
  if (!password) return null;
  const score = getStrength(password);

  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              score >= step ? COLORS[score] : 'bg-[#E9E7E2]'
            }`}
          />
        ))}
      </div>
      <p className="text-[11px] font-medium text-[#777777]">
        Password strength: <span className="text-[#252525]">{LABELS[score]}</span>
      </p>
    </div>
  );
}
