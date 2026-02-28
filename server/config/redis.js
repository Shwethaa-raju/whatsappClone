import dotenv from 'dotenv'
dotenv.config()

import Redis from 'ioredis';
export const redisClient = new Redis(process.env.REDIS_URI);
export const pub = redisClient.duplicate();
export const sub = redisClient.duplicate();

sub.subscribe("MESSAGES")
sub.subscribe("READ_RECEIPT");
sub.subscribe("GROUP_CREATED");


redisClient.on('error', (err) => console.error('❌ Redis error:', err));
redisClient.on('connect', () => console.log('✅ Redis connected'));

