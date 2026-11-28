require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/db");
const { connectRabbitMQ } = require("./src/config/rabbitmq");

const PORT = process.env.PORT || 5003;

const startServer = async () => {
  try {
    await connectDB();
    await connectRabbitMQ();

    app.listen(PORT, () => {
      console.log(`Team Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Team Service startup failed:", error.message);
    process.exit(1);
  }
};

startServer();