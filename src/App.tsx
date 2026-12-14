import { useState } from 'react';
import { SearchBar } from './components/SearchBar/SearchBar';
import { WeatherCard } from './components/WeatherCard/WeatherCard';
import { useWeatherSearch, type SearchQuery } from './hooks/useWeatherSearch';

export function App() {
  // In state so the object keeps its identity and only changes on submit.
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const search = useWeatherSearch(query);

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={(city, units) => setQuery({ city, units })} />
      <WeatherCard state={search} units={query?.units ?? 'metric'} />
    </main>
  );
}
