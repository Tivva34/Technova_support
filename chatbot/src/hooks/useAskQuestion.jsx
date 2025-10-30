import { useState } from "react";

const API_URL = "http://localhost:3000/api/ask";

export function useAskQuestion() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  async function askQuestion(question, history = "") {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        body: JSON.stringify({ question, history }),
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (jsonErr) {
        // JSON-parsefel fångat
        setError("Kunde inte tolka svaret från servern.");
        return jsonErr;
      }
      return data;
    } catch (error) {
      setError(error.message || "Kunde inte få ett svar, försök igen senare.");
      return error;
    } finally {
      setLoading(false);
    }
  }

  return { askQuestion, loading, error };
}
