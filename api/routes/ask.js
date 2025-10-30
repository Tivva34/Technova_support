import express from "express";
import { runChain } from "../langchain/chains.js";
import { isAllowedQuestion } from "../controllers/askQuestion.js";
const router = express.Router();

router.post("/", async (req, res) => {
  const { question, history } = req.body;
  if (!isAllowedQuestion(question)) {
    return res.json({ answer: "Jag kan tyvärr bara svara på frågor om TechNova AB, produkter, leveranser, garantier och information från företagets FAQ- och policydokument." });
  }
  const result = await runChain(question, history);
  res.json(result);
});

export default router;
