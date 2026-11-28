require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/db");
const { connectRedis } = require("./src/config/redis");

const PORT = process.env.PORT || 5002;

const startServer = async () => {
  try {
    await connectDB();
    await connectRedis();

    app.listen(PORT, () => {
      console.log(`Project Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Project Service startup failed:", error.message);
    process.exit(1);
  }
};

startServer();