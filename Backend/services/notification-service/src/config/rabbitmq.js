const amqp = require("amqplib");

let connection;
let channel;

const EXCHANGE_NAME = "campfire.events";
const QUEUE_NAME = "notification.team.member.added";
const ROUTING_KEY = "team.member.added";

const connectRabbitMQ = async () => {
  const rabbitMqUrl =
    process.env.RABBITMQ_URL ||
    "amqp://campfire:campfire123@localhost:5672";

  connection = await amqp.connect(rabbitMqUrl);
  channel = await connection.createChannel();

  await channel.assertExchange(EXCHANGE_NAME, "topic", {
    durable: true,
  });

  await channel.assertQueue(QUEUE_NAME, {
    durable: true,
  });

  await channel.bindQueue(
    QUEUE_NAME,
    EXCHANGE_NAME,
    ROUTING_KEY
  );

  console.log("RabbitMQ connected for Notification Service");
};

const getChannel = () => {
  if (!channel) {
    throw new Error("RabbitMQ channel is not available.");
  }

  return channel;
};

module.exports = {
  connectRabbitMQ,
  getChannel,
  QUEUE_NAME,
};