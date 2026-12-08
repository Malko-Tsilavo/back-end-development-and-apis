
import express from "express";
import helmet from "helmet";
import { addMovie, deleteMovie, findByUsername, getWatchlist, updateMovie } from "./utils/db.js";
import jwt from "jsonwebtoken";
import { authenticate } from "./middleware/authenticate.js";
import { authorizeModification } from "./middleware/authorize.js";

const PORT = process.env.PORT || 3000;
const app = express();

app.use(helmet());
app.use(express.json());

const secret = process.env.JWT_SECRET || "development-secret";

app.use("/api/watchlist", authenticate)

app.get("/", (req, res) => {
  res.send("Family Movie Watchlist API");
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body ?? {};

  if (!username || !password) {
    return res.status(400).json({
      error: "Username and password required"
    });
  }

  const user = findByUsername(username);

  if (!user || password !== user._password) {
    return res.status(401).json({
      error: "Invalid username or password"
    });
  }

  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role
    },
    process.env.JWT_SECRET || "development-secret"
  );

  return res.status(200).json({ token });
});

app.get("/api/watchlist/:userId", (req, res) => {
  const watchList = getWatchlist(Number(req.params.userId));
  return res.status(200).json(watchList);
});

app.post(
  "/api/watchlist/:userId/movies",
  authorizeModification,
  (req, res) => {
    addMovie(Number(req.params.userId), req.body);
    return res.status(201).json({ message: "Movie added" });
  }
);

app.put(
  "/api/watchlist/:userId/movies/:movieId",
  authorizeModification,
  (req, res) => {
    updateMovie(
      Number(req.params.userId),
      Number(req.params.movieId),
      req.body
    );
    return res.status(200).json({ message: "Movie updated" });
  }
);

app.delete(
  "/api/watchlist/:userId/movies/:movieId",
  authorizeModification,
  (req, res) => {
    deleteMovie(
      Number(req.params.userId),
      Number(req.params.movieId)
    );
    return res.status(200).json({ message: "Movie deleted" });
  }
);
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}...`);
});
