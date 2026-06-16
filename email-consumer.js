const amqp = require('amqplib');

const EXCHANGE = 'notifications';
const QUEUE = 'queue.email';

async function main() {
  const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
  const channel = await connection.createChannel();

  // Declare the same exchange the producer uses. Safe to assert from both sides.
  await channel.assertExchange(EXCHANGE, 'fanout', { durable: false });

  // Each consumer has its OWN queue. That's the key to pub/sub:
  // both queues are bound to the same exchange, so both get every message.
  await channel.assertQueue(QUEUE, { durable: false });
  await channel.bindQueue(QUEUE, EXCHANGE, '');

  console.log('[email-consumer] waiting for notifications...');

  channel.consume(QUEUE, (msg) => {
    if (!msg) return;
    const data = JSON.parse(msg.content.toString());
    console.log(`[email-consumer] >> sending EMAIL for "${data.title}" (id=${data.id})`);
    channel.ack(msg); // tell broker we handled it; it can drop the message
  });
}

main().catch((err) => {
  console.error('[email-consumer] error:', err);
  process.exit(1);
});
