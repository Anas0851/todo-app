
import express from "express";
import "dotenv/config";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
// EJS configuration
app.set("view engine", "ejs");

// Middleware
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

// MongoDB connection for local and Vercel
app.use(async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log("MongoDB connected");
    }
    next();
  } catch (error) {
    console.error("MongoDB connection error:", error);
    res.status(500).send("Database connection failed. Check MONGO_URI.");
  }
});
// MongoDB connection
let mongoConnectionPromise;

mongoose.connection.on("disconnected", () => {
  mongoConnectionPromise = null;
});

async function connectDB(req, res, next) {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from environment variables");
    }

    if (mongoose.connection.readyState !== 1) {
      if (!mongoConnectionPromise) {
        mongoConnectionPromise = mongoose
          .connect(process.env.MONGO_URI)
          .catch((error) => {
            mongoConnectionPromise = null;
            throw error;
          });
      }

      await mongoConnectionPromise;
    }

    next();
  } catch (error) {
    console.error("MongoDB connection error:", error);
    res.status(500).send("Database connection failed. Check MONGO_URI.");
  }
}

// Ensure database connection before API routes
app.use(connectDB);

// Todo Schema
const todoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    default: "",
    trim: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

const Todo = mongoose.model("Todo", todoSchema);

// 1. Read All Todos
app.get("/", async (req, res) => {
  try {
    const todos = await Todo.find();
    res.render("home", { todos });
  } catch (error) {
    console.error(error);
    res.status(500).send("Unable to load todos.");
  }
});

// 2. Create Todo
app.post("/todo", async (req, res) => {
  try {
    await Todo.create({
      title: req.body.title?.trim(),
      description: req.body.description?.trim(),
    });

    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.status(500).send("Unable to create todo.");
  }
});

// 3. Update Todo
app.post("/todo/:id", async (req, res) => {
  try {
    await Todo.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title?.trim(),
        description: req.body.description?.trim(),
      },
      { runValidators: true }
    );

    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.status(500).send("Unable to update todo.");
  }
});

// 4. Delete Todo
app.delete("/todo/:id", async (req, res) => {
  try {
    await Todo.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false });
  }
});

// Local development only
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 4000;

  app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

// Export Express app for Vercel
export default app;

// Run server locally only
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 4000;

  app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}
