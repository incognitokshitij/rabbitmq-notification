const amqp = require('amqplib');

const EXCHANGE = 'notifications';

async function main() {
  // 1. Connect to the broker (default guest/guest on localhost)
  const connection = await amqp.connect('amqp://guest:guest@localhost:5672');
  const channel = await connection.createChannel();

  // 2. Declare a fanout exchange.
  //    "fanout" = broadcast: every queue bound to it gets a copy of each message.
  //    durable:false means the exchange is wiped if the broker restarts (fine for learning).
  await channel.assertExchange(EXCHANGE, 'fanout', { durable: false });

  let counter = 1;
  setInterval(() => {
    const notification = {
      id: counter++,
      title: 'New order placed',
      body: `Order #${1000 + counter} needs attention`,
      ts: new Date().toISOString(),
    };

    // 3. Publish to the exchange. Routing key is '' because fanout ignores it.
    channel.publish(EXCHANGE, '', Buffer.from(JSON.stringify(notification)));
    console.log(`[producer] sent notification #${notification.id}`);
  }, 2000);
}

main().catch((err) => {
  console.error('[producer] error:', err);
  process.exit(1);
});
