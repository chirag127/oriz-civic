import { Badge } from '@chirag127/oriz-shell/ui/badge';
import { Input } from '@chirag127/oriz-shell/ui/input';
import { Label } from '@chirag127/oriz-shell/ui/label';
import { NativeSelect, NativeSelectOption } from '@chirag127/oriz-shell/ui/native-select';
import { useMemo, useState } from 'react';

export interface Scheme {
  id: string;
  name: string;
  ministry: string;
  benefit: string;
  who: string;
  min_age: number | null;
  max_age: number | null;
  max_annual_income_inr: number | null;
  states: string[] | null;
  occupations: string[] | null;
  source_url: string;
  source_name: string;
  as_of: string;
}

const STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
];

const OCCUPATIONS: Record<string, string> = {
  farmer: 'Farmer',
  artisan: 'Artisan or craftsperson',
  entrepreneur: 'Entrepreneur or business owner',
  shopkeeper: 'Shopkeeper or trader',
  student: 'Student',
  livestock: 'Livestock keeper or dairy farmer',
};

/** A scheme is hidden only when a value the source states clearly rules the person out. */
function matches(s: Scheme, age: number | null, income: number | null, state: string, occ: string) {
  if (age !== null) {
    if (s.min_age !== null && age < s.min_age) return false;
    if (s.max_age !== null && age > s.max_age) return false;
  }
  if (income !== null && s.max_annual_income_inr !== null && income > s.max_annual_income_inr) return false;
  if (state && s.states !== null && !s.states.includes(state)) return false;
  if (occ && s.occupations !== null && !s.occupations.includes(occ)) return false;
  return true;
}

export default function SchemeFinder({ schemes, asOf }: { schemes: Scheme[]; asOf: string }) {
  const [age, setAge] = useState('');
  const [income, setIncome] = useState('');
  const [state, setState] = useState('');
  const [occ, setOcc] = useState('');

  const ageN = age.trim() === '' ? null : Number(age);
  const incomeN = income.trim() === '' ? null : Number(income);
  const ageBad = ageN !== null && (!Number.isFinite(ageN) || ageN < 0 || ageN > 120);
  const incomeBad = incomeN !== null && (!Number.isFinite(incomeN) || incomeN < 0);

  const hits = useMemo(
    () => schemes.filter((s) => matches(s, ageBad ? null : ageN, incomeBad ? null : incomeN, state, occ)),
    [schemes, ageN, incomeN, ageBad, incomeBad, state, occ],
  );
  const reset = () => { setAge(''); setIncome(''); setState(''); setOcc(''); };

  return (
    <div>
      <form className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={(e) => e.preventDefault()} aria-label="Scheme filters">
        <div className="grid gap-1.5">
          <Label htmlFor="f-age">Your age</Label>
          <Input id="f-age" type="number" inputMode="numeric" min={0} max={120} value={age} onChange={(e) => setAge(e.target.value)} aria-invalid={ageBad} aria-describedby={ageBad ? 'f-age-err' : undefined} />
          {ageBad ? <p id="f-age-err" className="text-sm text-destructive">Enter an age from 0 to 120.</p> : null}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="f-income">Yearly family income (Rs)</Label>
          <Input id="f-income" type="number" inputMode="numeric" min={0} value={income} onChange={(e) => setIncome(e.target.value)} aria-invalid={incomeBad} aria-describedby={incomeBad ? 'f-income-err' : undefined} />
          {incomeBad ? <p id="f-income-err" className="text-sm text-destructive">Enter an amount of 0 or more.</p> : null}
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="f-state">State or union territory</Label>
          <NativeSelect id="f-state" className="w-full" value={state} onChange={(e) => setState(e.target.value)}>
            <NativeSelectOption value="">Any</NativeSelectOption>
            {STATES.map((s) => <NativeSelectOption key={s} value={s}>{s}</NativeSelectOption>)}
          </NativeSelect>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="f-occ">Occupation</Label>
          <NativeSelect id="f-occ" className="w-full" value={occ} onChange={(e) => setOcc(e.target.value)}>
            <NativeSelectOption value="">Any</NativeSelectOption>
            {Object.entries(OCCUPATIONS).map(([k, v]) => <NativeSelectOption key={k} value={k}>{v}</NativeSelectOption>)}
          </NativeSelect>
        </div>
        <div className="sm:col-span-2 lg:col-span-4">
          <button type="button" onClick={reset} className="h-10 rounded-md border px-4 text-base hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2">Clear filters</button>
        </div>
      </form>

      <p className="mt-4 text-base" role="status" aria-live="polite">
        {hits.length} of {schemes.length} schemes shown. Data as of {asOf}.
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        A scheme is hidden only when its official page clearly rules you out. If the page states no limit, the scheme stays in the list. Always confirm on the official site.
      </p>

      <ul className="mt-4 grid gap-4 lg:grid-cols-2">
        {hits.map((s) => (
          <li key={s.id} className="rounded-lg border p-4">
            <h2 className="text-xl font-semibold">{s.name}</h2>
            <p className="text-sm text-muted-foreground">{s.ministry}</p>
            <p className="mt-3"><span className="font-medium">Benefit: </span>{s.benefit}</p>
            <p className="mt-2"><span className="font-medium">Who can apply: </span>{s.who}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="secondary">Min age: {s.min_age ?? 'not stated'}</Badge>
              <Badge variant="secondary">Income cap: {s.max_annual_income_inr === null ? 'not stated' : `Rs ${s.max_annual_income_inr.toLocaleString('en-IN')}`}</Badge>
              <Badge variant="secondary">States: {s.states === null ? 'not stated' : s.states.join(', ')}</Badge>
            </div>
            <p className="mt-3 text-sm">
              Source: <a className="underline underline-offset-4" href={s.source_url} rel="noopener noreferrer" target="_blank">{s.source_name}<span className="sr-only"> (opens in a new tab)</span></a>. Read on {s.as_of}.
            </p>
          </li>
        ))}
      </ul>
      {hits.length === 0 ? <p className="mt-4 text-lg">No scheme in this list matches. Try clearing a filter.</p> : null}
    </div>
  );
}
