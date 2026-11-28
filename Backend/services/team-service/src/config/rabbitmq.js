const amqp = require("amqplib");

let connection;
let channel;

const EXCHANGE_NAME = "campfire.events";

const connectRabbitMQ = async () => {
  const rabbitMqUrl =
    process.env.RABBITMQ_URL ||
    "amqp://campfire:campfire123@localhost:5672";

  connection = await amqp.connect(rabbitMqUrl);
  channel = await connection.createChannel();

  await channel.assertExchange(EXCHANGE_NAME, "topic", {
    durable: true,
  });

  console.log("RabbitMQ connected");
};

const publishEvent = (routingKey, eventData) => {
  if (!channel) {
    throw new Error("RabbitMQ channel is not available.");
  }

  channel.publish(
    EXCHANGE_NAME,
    routingKey,
    Buffer.from(JSON.stringify(eventData)),
    {
      persistent: true,
    }
  );

  console.log(`RabbitMQ event published: ${routingKey}`);
};

module.exports = {
  connectRabbitMQ,
  publishEvent,
};