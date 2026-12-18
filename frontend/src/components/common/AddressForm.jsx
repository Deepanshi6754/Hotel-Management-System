import Input from './Input';

export default function AddressForm({ value = {}, onChange, errors = {} }) {
  const updateField = (field, val) => {
    onChange?.({ ...value, [field]: val });
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Input
          label="Street Address"
          value={value.street || ''}
          onChange={(e) => updateField('street', e.target.value)}
          placeholder="420 Market Street, Suite 100"
          error={errors.street}
        />
      </div>
      <Input
        label="City"
        value={value.city || ''}
        onChange={(e) => updateField('city', e.target.value)}
        placeholder="San Francisco"
        error={errors.city}
      />
      <Input
        label="State / Province"
        value={value.state || ''}
        onChange={(e) => updateField('state', e.target.value)}
        placeholder="CA"
        error={errors.state}
      />
      <Input
        label="Country"
        value={value.country || ''}
        onChange={(e) => updateField('country', e.target.value)}
        placeholder="United States"
        error={errors.country}
      />
      <Input
        label="Postal Code"
        value={value.postalCode || ''}
        onChange={(e) => updateField('postalCode', e.target.value)}
        placeholder="94105"
        error={errors.postalCode}
      />
    </div>
  );
}
