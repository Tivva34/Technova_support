import "./Message.css";

function Message({ content, role }) {
  const isOwnMessage = role === "user";
  /* Normalize content to string */
  const raw = typeof content === "string" ? content : String(content || "");
  /* Ta bort eventuellt bifogat FAQ-block och extrahera källhänvisning */
  let body = raw.replace(/FAQ[:\s][\s\S]*$/i, "").trim();

  /* Försök hitta en explicit 'Källa: sektion N' först, annars 'Sektion N' i slutet */
  const citeMatch = body.match(/Källa:\s*sektion\s*(\d+)\b/i) || body.match(/Sektion\s*(\d+)\b(?!:)/i);
  const source = citeMatch ? `Källa: sektion ${citeMatch[1]}` : null;

  /* Ta bort eventuella kvarvarande källrader från body så vi visar dem separat */
  if (source) {
    body = body.replace(/\n*Källa:\s*sektion\s*\d+\b\s*$/i, "").replace(/\n*Sektion\s*\d+\b\s*$/i, "").trim();
  }

  return (
    <article className={`message-row ${isOwnMessage ? "own" : "bot"}`}>
      <section className="message-bubble">
        <span className="sender">{role}</span>
        <p>{body}</p>
        {source ? <div className="message-source">{source}</div> : null}
      </section>
    </article>
  );
}

export default Message;
