import mongoose from "mongoose";

const connectDB = async () => {
  const environment = process.env.ENVIRONMENT;
  const productionDBString = process.env.CONNECTION_STRING_PROD;
  const devDBString = process.env.CONNECTION_STRING_DEV;

  const connectionString =
    environment === "prod" ? productionDBString : devDBString;

  if (!connectionString) {
    throw new Error("Database connection string is missing.");
  }

  await mongoose.connect(connectionString);
};

export default connectDB;
