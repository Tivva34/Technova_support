import express from "express";
import cors from "cors";
import "dotenv/config";
const app = express();
const PORT = process.env.PORT || 3000;


import askRouter from "./routes/ask.js";

app.use(express.json());
app.use(cors());

app.use("/api/ask", askRouter);

app.listen(PORT, async () => {
  console.log("Server started");
});
