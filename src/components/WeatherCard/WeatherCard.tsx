import type { WeatherSearchState } from '../../hooks/useWeatherSearch';
import type { Units } from '../../types';
import { describeWeatherCode, formatTemperature } from '../../utils/weather';

type WeatherCardProps = {
  state: WeatherSearchState;
  units: Units;
};

export function WeatherCard({ state, units }: WeatherCardProps) {
  switch (state.status) {
    case 'idle':
      return <p>Search for a city to see its weather.</p>;

    case 'loading':
      return <output>Loading…</output>;

    case 'error':
      return <p role="alert">{state.error ?? 'Something went wrong. Please try again.'}</p>;

    case 'success': {
      const { data } = state;
      if (data === null) {
        return null;
      }

      return (
        <article aria-label={`Weather in ${data.name}`}>
          <h2>{data.name}</h2>
          <p>{formatTemperature(data.weather.tempC, units)}</p>
          <p>{describeWeatherCode(data.weather.code)}</p>
        </article>
      );
    }
  }
}
