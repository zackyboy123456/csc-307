import express from "express";
import cors from "cors";
import mongoose from "mongoose";

const app = express();
const port = 8000;

app.use(cors());
app.use(express.json());

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    job: {
      type: String,
      required: true,
      trim: true,
      validate(value) {
        if (value.length < 2) {
          throw new Error("Invalid job, must be at least 2 characters.");
        }
      },
    },
  },
  { collection: "users_list" }
);

const userModel = mongoose.model("User", UserSchema);

mongoose.set("debug", true);

mongoose
  .connect("mongodb://localhost:27017/users")
  .then(() => console.log("Connected to MongoDB"))
  .catch((error) => console.log(error));

function getUsers(name, job) {
  let promise;

  if (name === undefined && job === undefined) {
    promise = userModel.find();
  } else if (name && !job) {
    promise = findUserByName(name);
  } else if (job && !name) {
    promise = findUserByJob(job);
  } else if (name && job) {
    promise = findUserByNameAndJob(name, job);
  }

  return promise;
}

function findUserById(_id) {
  return userModel.findById(_id);
}

function addUser(user) {
  const userToAdd = new userModel(user);
  return userToAdd.save();
}

function findUserByName(name) {
  return userModel.find({ name: name });
}

function findUserByJob(job) {
  return userModel.find({ job: job });
}

function findUserByNameAndJob(name, job) {
  return userModel.find({ name: name, job: job });
}

function deleteUserById(id) {
  return userModel.findByIdAndDelete(id);
}

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.get("/users", async (req, res) => {
  try {
    const name = req.query.name;
    const job = req.query.job;

    const result = await getUsers(name, job);
    res.send({ users_list: result });
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.get("/users/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const result = await findUserById(id);

    if (result === null) {
      res.status(404).send("Resource not found.");
    } else {
      res.send(result);
    }
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.post("/users", async (req, res) => {
  try {
    const userToAdd = req.body;
    const newUser = {
      name: userToAdd.name,
      job: userToAdd.job,
    };

    const savedUser = await addUser(newUser);
    res.status(201).send(savedUser);
  } catch (error) {
    res.status(400).send(error.message);
  }
});

app.delete("/users/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const deletedUser = await deleteUserById(id);

    if (!deletedUser) {
      res.status(404).send("Resource not found.");
    } else {
      res.send();
    }
  } catch (error) {
    res.status(500).send(error.message);
  }
});

app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});