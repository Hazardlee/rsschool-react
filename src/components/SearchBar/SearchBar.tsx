import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { Units } from '../../types';

type SearchBarProps = {
  onSearch: (city: string, units: Units) => void;
};

function isUnits(value: string): value is Units {
  return value === 'metric' || value === 'imperial';
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [input, setInput] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [error, setError] = useState<string | null>(null);

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    setInput(event.target.value);
    setError(null);
  }

  function handleUnitsChange(event: ChangeEvent<HTMLSelectElement>) {
    const { value } = event.target;
    if (isUnits(value)) {
      setUnits(value);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const city = input.trim();
    if (city === '') {
      setError('Please enter a city name.');
      return;
    }

    setError(null);
    onSearch(city, units);
    setInput('');
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="city-input">City</label>
      <input
        id="city-input"
        type="text"
        value={input}
        onChange={handleInputChange}
        placeholder="e.g. Paris"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'city-error' : undefined}
      />

      <label htmlFor="units-select">Units</label>
      <select id="units-select" value={units} onChange={handleUnitsChange}>
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>

      <button type="submit">Search</button>

      {error && (
        <p id="city-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
