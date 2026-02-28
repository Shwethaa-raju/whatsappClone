import Redis from 'ioredis';


async function test() {
    await redis.sadd('test_set', 'user1');
    const members = await redis.smembers('test_set');
    console.log('✅ Members of test_set:', members);
    await redis.quit();
}

test().catch(console.error);
