import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, ".env") });

const { default: app } = await import("./src/app.js");
const { default: connectDB } = await import("./src/config/db.js");

const PORT = process.env.PORT || 3000;

// Initialize database connection on startup
connectDB()
    .then(() => {
        console.log("Database initialized successfully.");
    })
    .catch((err) => {
        console.error("Database initialization failed:", err.message);
    });

// Start listening in local development or full-stack hosting (Render, Railway, etc.)
if (process.env.NODE_ENV !== "production" || !process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

// Export app for Vercel Serverless Functions
export default app;
