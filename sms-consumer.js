const amqp = require('amqplib');

const EXCHANGE = 'notifications';
const QUEUE = 'queue.sms';

async function main() {
  const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
  const channel = await connection.createChannel();

  await channel.assertExchange(EXCHANGE, 'fanout', { durable: false });
  await channel.assertQueue(QUEUE, { durable: false });
  await channel.bindQueue(QUEUE, EXCHANGE, '');

  console.log('[sms-consumer] waiting for notifications...');

  channel.consume(QUEUE, (msg) => {
    if (!msg) return;
    const data = JSON.parse(msg.content.toString());
    console.log(`[sms-consumer] >> sending SMS for "${data.title}" (id=${data.id})`);
    channel.ack(msg);
  });
}

main().catch((err) => {
  console.error('[sms-consumer] error:', err);
  process.exit(1);
});
