import { RunnableSequence } from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatOllama } from "@langchain/ollama";
import { retreiveDocumentsWithLog as retreiveDocuments } from "../service/setupRetreiver.js";
import { answerTemplate } from "./promptTemplates.js";

const llm = new ChatOllama({ 
  model: "llama3.1:8b", 
  temperature: 0.0 
});

const combineDocuments = (docs) => (Array.isArray(docs) ? docs.map((d) => d.pageContent).join("\n\n") : "");

const retreiveDocumentsChain = RunnableSequence.from([
  (data) => ({ query: data.query || "" }),
  retreiveDocuments,
  combineDocuments,
]);

const answerChain = RunnableSequence.from([
  (data) => ({ question: data.originalQuestion?.question || "", history: data.history || "", context: data.context || "" }),
  answerTemplate,
  llm,
  new StringOutputParser(),
]);


export const chain = RunnableSequence.from([
  async (input) => {
    return { originalQuestion: input.originalQuestion, history: input.history };
  },

  async (input) => {
  const retrievalQuery = input.originalQuestion?.question || "";
  const context = await retreiveDocumentsChain.invoke({ query: retrievalQuery });
    if (!context || (typeof context === "string" && context.trim().length < 50)) {
      return { ...input, context: "", safetyAnswer: "Jag vet inte. Jag kan bara svara utifrån TechNova AB:s FAQ och policydokument." };
    }
    return { ...input, context };
  },

  async (input) => {
    if (input.safetyAnswer) return input.safetyAnswer;
    const result = await answerChain.invoke({ originalQuestion: input.originalQuestion, history: input.history, context: input.context });
    const contextText = input.context || "";

    let cleaned = result || "";

    const match = (contextText || "").match(/Sektion\s*(\d+)/i);
    const citation = match ? `\n\nKälla: sektion ${match[1]}` : "";
    return `${cleaned}${citation}`;
  },
]);

export async function runChain(question, history = "") {
  const result = await chain.invoke({ originalQuestion: { question }, history, context: "" });
  return { answer: result };
}
