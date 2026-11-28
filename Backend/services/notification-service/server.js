require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/db");
const { connectRabbitMQ } = require("./src/config/rabbitmq");
const {
  consumeTeamMemberAddedEvents,
} = require("./src/consumers/teamEventConsumer");

const PORT = process.env.PORT || 5004;

const startServer = async () => {
  try {
    await connectDB();
    await connectRabbitMQ();
    await consumeTeamMemberAddedEvents();

    app.listen(PORT, () => {
      console.log(`Notification Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error(
      "Notification Service startup failed:",
      error.message
    );
    process.exit(1);
  }
};

startServer();