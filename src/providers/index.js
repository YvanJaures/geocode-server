import { setCache } from '../middleware/cache.js';
import nominatim from './nominatim.js';
import photon from './photon.js';

const providers = [nominatim , photon];
async function geocodeWithFallback(address) {
  const geocodeLink=process.env.RENDER_URL+"/api/geocode?address="+address
  for (const provider of providers) {
    try {
      const results = await provider.geocode(address);
      if (results && results.length > 0){ 
        setCache(geocodeLink,results)
        return results;
    }
    } catch (err) {
      console.warn(`Provider failed:`, err.message);
    }
  }
  throw new Error('Tous les providers ont échoué');
}

async function reverseWithFallback(lat, lon) {
  const reverseLink=process.env.RENDER_URL+"/api/reverse?lat="+lat+"&lon="+lon
  for (const provider of providers) {
    try {
      const result = await provider.reverse(lat, lon);
      if (result){ 
        setCache(reverseLink,result)
        return result;
    }
    } catch (err) {
      console.warn(`Provider failed:`, err.message);
    }
  }
  throw new Error('Tous les providers ont échoué');
}

export default { geocodeWithFallback, reverseWithFallback };