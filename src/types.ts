export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  // per-location, chosen at search time
  units: Units;
  // cached result
  weather?: { tempC: number; code: number; fetchedAt: number };
  // per-item fetch lifecycle
  status: Status;
  error?: string;
}
