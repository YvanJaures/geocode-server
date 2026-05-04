import axios from "axios";

const BASE_URL = 'https://photon.komoot.io';

async function geocode(address, options = {}) {
  const { limit = 5, lang = 'fr', lat, lon } = options;

  const params = { q: address, limit, lang };

  if (lat && lon) {
    params.lat = lat;
    params.lon = lon;
  }

  const { data } = await axios.get(`${BASE_URL}/api`, { params });

  return data.features.map(feature => ({
    lat: feature.geometry.coordinates[1],
    lon: feature.geometry.coordinates[0],
    displayName: buildDisplayName(feature.properties),
    type: feature.properties.type,
    country: feature.properties.country,
    city: feature.properties.city,
    street: feature.properties.street,
    postcode: feature.properties.postcode
  }));
}

async function reverse(lat, lon, options = {}) {
  const { lang = 'fr', radius = 1 } = options;

  const { data } = await axios.get(`${BASE_URL}/reverse`, {
    params: { lat, lon, lang, radius }
  });

  if (!data.features || data.features.length === 0) {
    throw new Error('Aucun résultat pour ces coordonnées');
  }

  const feature = data.features[0];

  return {
    lat: feature.geometry.coordinates[1],
    lon: feature.geometry.coordinates[0],
    displayName: buildDisplayName(feature.properties),
    address: {
      street: feature.properties.street,
      houseNumber: feature.properties.housenumber,
      city: feature.properties.city,
      postcode: feature.properties.postcode,
      country: feature.properties.country,
      countryCode: feature.properties.countrycode
    }
  };
}

function buildDisplayName(props) {
  return [
    props.name,
    props.street,
    props.housenumber,
    props.city,
    props.postcode,
    props.country
  ]
    .filter(Boolean)
    .join(', ');
}

export default { geocode, reverse };