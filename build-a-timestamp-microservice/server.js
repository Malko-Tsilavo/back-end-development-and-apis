import express from "express";
import cors from "cors";

const app = express();

app.use(cors({ optionsSuccessStatus: 200 }));

app.use(express.static("public"));

app.get("/", (_req, res) => {
  res.sendFile(import.meta.dirname + "/views/index.html");
});

// Do not change code above this line

// Route that accepts an optional date parameter
app.get("/api{/:date}", (_req, res) => {
  const dateParam = _req.params.date;
  let date;

  // If no date is provided, return the current date and time
  if (dateParam === undefined) {
    date = new Date();

  // If the parameter is numeric, interpret it as a Unix timestamp in milliseconds
  } else if (!isNaN(dateParam)) {
    date = new Date(Number(dateParam));

  // Otherwise, attempt to parse the parameter as a date string
  } else {
    date = new Date(dateParam);
  }

  // Check whether the resulting Date object represents a valid date
  // getTime() returns NaN when the date is invalid
  if (isNaN(date.getTime())) {
    return res.status(400).json({ error: "Invalid Date" });
  }

  res.status(200).json({
    // Unix timestamp in milliseconds since January 1, 1970
    unix: Math.floor(date.getTime()),

    // Convert the date to the UTC string format
    // Example: "Fri, 25 Dec 2015 00:00:00 GMT"
    utc: date.toUTCString()
  });
});

// Do not change code below this line

const PORT = 8000;
const listener = app.listen(PORT, function () {
  console.log("Your app is listening on port " + listener.address().port);
});
