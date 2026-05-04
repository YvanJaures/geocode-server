import axios from 'axios';

const BASE_URL = 'https://nominatim.openstreetmap.org';

// ⚠️ Nominatim exige un User-Agent identifiable
const HEADERS = {
  'User-Agent': process.env.APP_NAME || 'MonAppGeocodage/1.0'
};

async function geocode(address) {
  const { data } = await get(`${BASE_URL}/search`, {
    headers: HEADERS,
    params: {
      q: address,
      format: 'json',
      limit: 5,
      addressdetails: 1
    }
  });

  return data.map(item => ({
    lat: parseFloat(item.lat),
    lon: parseFloat(item.lon),
    displayName: item.display_name,
    type: item.type,
    importance: item.importance
  }));
}

async function reverse(lat, lon) {
  const { data } = await get(`${BASE_URL}/reverse`, {
    headers: HEADERS,
    params: { lat, lon, format: 'json', addressdetails: 1 }
  });

  return {
    lat: parseFloat(data.lat),
    lon: parseFloat(data.lon),
    displayName: data.display_name,
    address: data.address
  };
}

export default { geocode, reverse };