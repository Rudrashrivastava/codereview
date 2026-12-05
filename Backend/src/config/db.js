import mongoose from "mongoose";

let cachedConnection = null;

/**
 * Connect to MongoDB using Mongoose with connection reuse for serverless/local runs.
 */
const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (cachedConnection) {
        return cachedConnection;
    }

    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!uri) {
        throw new Error("MONGO_URI is not defined in environment variables.");
    }

    cachedConnection = mongoose
        .connect(uri, {
            maxPoolSize: 100,
            minPoolSize: 5,
            serverSelectionTimeoutMS: 5000,
        })
        .then((conn) => {
            console.log(`MongoDB connected: ${conn.connection.host}`);
            return conn.connection;
        })
        .catch((err) => {
            cachedConnection = null;
            throw err;
        });

    return cachedConnection;
};

export default connectDB;
