import express from "express";
import "dotenv/config";
import mongoose from "mongoose";

// instantiate express
const app = express();

// config ejs
app.set("view engine", "ejs");

// Serve static files from the "public" directory
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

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

// const todos = [
//   {
//     _id: "1",
//     title: "Some title",
//     description: "Some description",
//     date: new Date().toLocaleDateString(),
//   },
//   {
//     _id: "2",
//     title: "Some title",
//     description: "Some description",
//     date: new Date().toLocaleDateString(),
//   },
//   {
//     _id: "3",
//     title: "Some title",
//     description: "Some description",
//     date: new Date().toLocaleDateString(),
//   },
//   {
//     _id: "4",
//     title: "Some title",
//     description: "Some description",
//     date: new Date().toLocaleDateString(),
//   },
//   {
//     _id: "5",
//     title: "Some title",
//     description: "Some description",
//     date: new Date().toLocaleDateString(),
//   },
// ];

// // api endpoints
// app.get("/", (req, res) => {
//   res.render("home", { todos });
// });

// app.post("/todo/:id", (req, res) => {
//   // console.log(req.params.id);
//   // console.log(req.body)

//   const todo = todos.find((t) => t._id === req.params.id);

//   todo.title = req.body.title?.trim();
//   todo.description = req.body.description?.trim();

//   res.redirect("/");
// });

// app.delete("/todo/:id", (req, res) => {
//   console.log(req.params.id);
//   const index = todos.findIndex((todo) => todo._id === req.params.id);

//   if (index !== -1) {
//     todos.splice(index, 1);
//   }
//   res.status(200).json({ success: true });
// });



// app.get("/", async (req, res) => {
//   // const makeTodo = {title: "I am todo", description: "I am description"}
//   // await Todo.create(makeTodo);
//   const todos = await Todo.find();
//   res.render("home", {todos})
// })

// 1. Read All

// api endpoints
app.get("/", async (req, res) => {
  const todos = await Todo.find();
  res.render("home", { todos });
});

app.get("/create", async (req, res) => {
  const todo = {
    title: req.body.title,
    description: "somedescription....",
  };

  await Todo.create(todo);
  res.json("todo created");
}); 



// 2. Create
app.post("/todo", async (req, res) => {
  await Todo.create({
    title: req.body.title?.trim(),
    description: req.body.description?.trim(),
  });
  res.redirect("/");
});

// Update Todo
app.post("/todo/:id", async (req, res) => {
  try {
    await Todo.findByIdAndUpdate(req.params.id, {
      title: req.body.title?.trim(),
      description: req.body.description?.trim(),
    });
    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating todo");
  }
});

// Delete Todo
app.delete("/todo/:id", async (req, res) => {
  try {
    await Todo.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("connected to database");

    app.listen(4000, () =>
      console.log(`Server is running at http://localhost:4000`),
    );
  })
  .catch((e) => console.error(`${e}: error while connecting to database`));
