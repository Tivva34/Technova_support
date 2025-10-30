import { OllamaEmbeddings } from "@langchain/ollama";
import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import "dotenv/config";
import { fileURLToPath } from "url";

const normalize = (s = "") => s.toLowerCase().replace(/\s+/g, " ").trim();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_API_KEY = process.env.SUPABASE_API_KEY;

const embeddings = new OllamaEmbeddings({ 
model: "nomic-embed-text" 
});
const supabaseClient = createClient(
  SUPABASE_URL, 
  SUPABASE_API_KEY
);

const vectorStore = new SupabaseVectorStore(embeddings, {
  client: supabaseClient,
  tableName: "documents",
  queryName: "match_documents",
});

export function loadFaqSections() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const filePath = path.resolve(__dirname, "../../TechNova AB – FAQ & Policydokument.txt");
  const raw = fs.readFileSync(filePath, "utf-8");
  return raw.split("---").map((c) => normalize(c)).filter(Boolean);
}

export async function indexFaqSections() {
  const sections = loadFaqSections();
  const docs = sections.map((text, i) => ({
    content: text,
    pageContent: text,
    metadata: { section: i + 1 },
  }));

  try {
    await vectorStore.addDocuments(docs);
    console.log(`Indexerat ${docs.length} sektioner.`);
  } catch (err) {
    console.error("Indexering misslyckades:", err);
  }
}

export async function retreiveDocumentsWithLog({ query }) {
  const q = normalize(query || "");
  try {
    const retriever = vectorStore.asRetriever({ k: 5 });
    const results = await retriever.invoke(q);
    if (!results || results.length === 0) {
      return [{ pageContent: "Ingen relevant information hittades i FAQ." }];
    }

    const top = results.slice(0, 3);
    const contextText = top
      .map((d) => {
        const sec = d.metadata?.section ?? "?";
        const txt = (d.pageContent || d.content || "").trim();
        return `Sektion ${sec}:\n${txt}`;
      })
      .filter(Boolean)
      .join("\n\n---\n\n");

    return [{ pageContent: contextText }];
  } catch (err) {
    console.error("Hämtning misslyckades:", err?.message ?? err);
    return [{ pageContent: "Fel uppstod vid hämtning av FAQ-data." }];
  }
}
