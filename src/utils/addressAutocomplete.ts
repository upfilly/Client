export interface AddressSuggestion {
  id: string;
  description: string;
  source: 'google' | 'photon';
  placeId?: string;
  raw?: any;
}

export interface ResolvedAddress {
  address: string;
  city: string;
  state: string;
  country: string;
  countryCode: string;
  pincode: string;
  lat?: number;
  lng?: number;
}

let googlePlacesFailed = false;

export const loadGooglePlacesScript = (apiKey?: string) => {
  if (typeof window === 'undefined') return;
  const win = window as any;
  const prevAuthFailure = win.gm_authFailure;
  win.gm_authFailure = () => {
    googlePlacesFailed = true;
    if (typeof prevAuthFailure === 'function') prevAuthFailure();
  };

  if (win.google?.maps?.places) return;
  if (document.getElementById('google-maps-places-script')) return;
  if (!apiKey) {
    googlePlacesFailed = true;
    return;
  }

  const script = document.createElement('script');
  script.id = 'google-maps-places-script';
  script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
  script.async = true;
  script.defer = true;
  script.onerror = () => {
    googlePlacesFailed = true;
  };
  document.body.appendChild(script);
};

const fetchWithTimeout = async (url: string, timeoutMs = 4500) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return await resp.json();
  } finally {
    clearTimeout(timer);
  }
};

const fetchFallbackSuggestions = async (query: string): Promise<AddressSuggestion[]> => {
  let mapped: AddressSuggestion[] = [];

  try {
    const data = await fetchWithTimeout(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6`
    );
    const features = Array.isArray(data?.features) ? data.features : [];
    mapped = features
      .map((f: any, idx: number) => {
        const p = f.properties || {};
        const coords = Array.isArray(f.geometry?.coordinates) ? f.geometry.coordinates : [];
        const parts = [
          [p.housenumber, p.street].filter(Boolean).join(' ') || p.name,
          p.city || p.town || p.village || p.district,
          p.state,
          p.postcode,
          p.country,
        ].filter(Boolean);
        return {
          id: `photon-${p.osm_id || idx}-${idx}`,
          description: parts.join(', '),
          source: 'photon' as const,
          raw: {
            ...p,
            lng: coords[0],
            lat: coords[1],
          },
        };
      })
      .filter((item: AddressSuggestion) => Boolean(item.description));
  } catch {
    // Fall through to Nominatim
  }

  if (mapped.length === 0) {
    try {
      const nomData = await fetchWithTimeout(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&q=${encodeURIComponent(query)}`
      );
      if (Array.isArray(nomData)) {
        mapped = nomData
          .map((item: any, idx: number) => {
            const addr = item.address || {};
            return {
              id: `nom-${item.place_id || idx}-${idx}`,
              description: item.display_name,
              source: 'photon' as const,
              raw: {
                housenumber: addr.house_number,
                street: addr.road || addr.pedestrian || addr.suburb,
                name: addr.amenity || addr.building || addr.suburb || addr.neighbourhood,
                city: addr.city || addr.town || addr.village || addr.state_district,
                district: addr.county || addr.state_district,
                state: addr.state,
                postcode: addr.postcode,
                country: addr.country,
                countrycode: addr.country_code,
                lat: item.lat ? Number(item.lat) : undefined,
                lng: item.lon ? Number(item.lon) : undefined,
              },
            };
          })
          .filter((item: AddressSuggestion) => Boolean(item.description));
      }
    } catch {
      // Ignore
    }
  }

  return mapped;
};

export const fetchAddressSuggestions = (query: string): Promise<AddressSuggestion[]> => {
  return new Promise((resolve) => {
    const win = typeof window !== 'undefined' ? (window as any) : null;
    if (!googlePlacesFailed && win?.google?.maps?.places?.AutocompleteService) {
      let settled = false;
      const fallbackTimer = setTimeout(async () => {
        if (!settled) {
          settled = true;
          googlePlacesFailed = true;
          resolve(await fetchFallbackSuggestions(query));
        }
      }, 1200);

      try {
        const service = new win.google.maps.places.AutocompleteService();
        service.getPlacePredictions({ input: query }, async (predictions: any[], status: string) => {
          if (settled) return;
          settled = true;
          clearTimeout(fallbackTimer);
          if (
            status === win.google.maps.places.PlacesServiceStatus.OK &&
            Array.isArray(predictions) &&
            predictions.length > 0
          ) {
            resolve(
              predictions.map((p) => ({
                id: p.place_id,
                description: p.description,
                source: 'google' as const,
                placeId: p.place_id,
              }))
            );
          } else {
            if (status && status !== win.google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
              googlePlacesFailed = true;
            }
            resolve(await fetchFallbackSuggestions(query));
          }
        });
        return;
      } catch {
        if (!settled) {
          settled = true;
          clearTimeout(fallbackTimer);
          googlePlacesFailed = true;
        }
      }
    }

    fetchFallbackSuggestions(query).then(resolve);
  });
};

export const resolveAddressSuggestion = (suggestion: AddressSuggestion): Promise<ResolvedAddress> => {
  return new Promise((resolve) => {
    const win = typeof window !== 'undefined' ? (window as any) : null;
    if (
      suggestion.source === 'google' &&
      suggestion.placeId &&
      win?.google?.maps?.places?.PlacesService
    ) {
      const dummyDiv = document.createElement('div');
      const placesService = new win.google.maps.places.PlacesService(dummyDiv);
      placesService.getDetails(
        {
          placeId: suggestion.placeId,
          fields: ['address_components', 'formatted_address', 'geometry', 'name'],
        },
        (place: any, status: string) => {
          if (status === win.google.maps.places.PlacesServiceStatus.OK && place?.address_components) {
            const comps = place.address_components;
            const getComp = (types: string[], useShort = false) => {
              const found = comps.find((c: any) => types.some((t) => c.types.includes(t)));
              return found ? (useShort ? found.short_name : found.long_name) : '';
            };
            resolve({
              address: place.formatted_address || suggestion.description,
              city: getComp(['locality', 'postal_town', 'sublocality_level_1', 'administrative_area_level_2']),
              state: getComp(['administrative_area_level_1']),
              country: getComp(['country']),
              countryCode: getComp(['country'], true).toUpperCase(),
              pincode: getComp(['postal_code']),
              lat: place.geometry?.location?.lat?.(),
              lng: place.geometry?.location?.lng?.(),
            });
          } else {
            resolve({
              address: suggestion.description,
              city: '',
              state: '',
              country: '',
              countryCode: '',
              pincode: '',
            });
          }
        }
      );
      return;
    }

    if (suggestion.source === 'photon' && suggestion.raw) {
      const p = suggestion.raw;
      resolve({
        address: suggestion.description,
        city: p.city || p.town || p.village || p.district || p.county || '',
        state: p.state || '',
        country: p.country || '',
        countryCode: (p.countrycode || '').toUpperCase(),
        pincode: p.postcode || '',
        lat: p.lat,
        lng: p.lng,
      });
      return;
    }

    resolve({
      address: suggestion.description,
      city: '',
      state: '',
      country: '',
      countryCode: '',
      pincode: '',
    });
  });
};
