import { createClient } from "redis"

export let redis = null

async function getRedis(){
    try {
        redis = createClient({
            url: process.env.REDIS_URL
        })

        redis.on("error", (err) => {//console.error("Redis error:", err)
            if(err){
                console.warn("Redis non disponible, cache désactivé.")
                return redis=null 
            }   
        })

        await redis.connect()
    } catch (err) {
        console.warn("Redis non disponible, cache désactivé. Error")
        return
    }
}
getRedis()
export async function cacheMiddleware(req, res, next) {
  if(!redis) return next();
  const key = process.env.RENDER_URL+req.originalUrl;
  console.log(key)
  const cached = await redis.get(key);
  if (cached){
    return res.status(200).json(JSON.parse(cached));
  }
  next();
}
export const setCache= async (key,data) => {
  if(!redis) return
  console.log('setting')
  await redis.set(key, JSON.stringify(data),{EX: 259200}); // 72 heures
};
