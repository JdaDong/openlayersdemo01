import type { Map as OlMap, Geolocation as OlGeolocation } from 'ol';

declare global {
  interface Window {
    olMap?: OlMap;
    olGeolocation?: OlGeolocation;
  }
}

export {};
