import "./App.css";
import { useRef, useState } from "react";

import { useAskQuestion } from "./hooks/useAskQuestion";

import Message from "./components/Message";
import Loading from "./components/Loading";

function App() {
  const inputRef = useRef();
  const [messages, setMessages] = useState([]);
  const { askQuestion, loading, error } = useAskQuestion();

  function addMessage(role, content) {
    setMessages((prev) => [...prev, { role, content }]);
  }

  async function sendAnswer(event) {
    event.preventDefault();

    if (event.type === "click" || event.key === "Enter") {
      const question = inputRef.current.value;
      inputRef.current.value = "";

      addMessage("user", question);

      const HISTORY_TURNS = 6;
      const tempMessages = [...messages, { role: "user", content: question }];
      const sanitize = (text) => {
        if (!text) return "";
        return text.replace(/FAQ[:\s][\s\S]*$/i, "").replace(/Källa:\s*sektion\s*\d+/i, "").trim();
      };

      const recent = tempMessages
        .slice(-HISTORY_TURNS)
        .map((m) => `${m.role}: ${sanitize(m.content)}`)
        .filter((s) => s.length > 0);

      const historyStr = recent.join("\n");

      const response = await askQuestion(question, historyStr);
      if (response instanceof Error) {
        addMessage("assistant", response.message || "Ett fel uppstod.");
      } else if (response && typeof response.answer === "string") {
        addMessage("assistant", response.answer);
      } else {
        addMessage("assistant", JSON.stringify(response));
      }
    }
  }

  const messageComponents = messages.map((message, index) => {
    return (
      <Message content={message.content} role={message.role} key={index} />
    );
  });

  return (
    <>
      <header className="app-header">
        <h1>TechNova Kundtjänst</h1>
      </header>
      <main className="chat">
        <section className="chat__messages">
          {messageComponents}
          {loading ? <Loading /> : ""}
          {error ? <p>{error}</p> : ""}
        </section>
        <form className="chat__form">
          <input type="text" ref={inputRef} />
          <button onClick={sendAnswer} onKeyUp={sendAnswer}>
            Fråga
          </button>
        </form>
      </main>
    </>
  );
}

export default App;
