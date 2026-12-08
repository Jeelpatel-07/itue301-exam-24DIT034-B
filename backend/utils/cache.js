import NodeCache from 'node-cache';

export const DOCTORS_CACHE_KEY = 'doctors:all';
export const CACHE_TTL_SECONDS = 60;

const cache = new NodeCache({ stdTTL: CACHE_TTL_SECONDS });

export default cache;
