import { useEffect, useRef, useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { assistantApi } from "../../services/api.js";
import "../../styles/AiAssistant.css";

const MAX_HISTORY_MESSAGES = 6;
const MAX_HISTORY_CHARS = 250;
const ASSISTANT_REQUEST_TIMEOUT_MS = 105000;

function renderInlineMarkdown(text) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

function MarkdownMessage({ text }) {
  const blocks = [];
  const lines = text.split(/\r?\n/);
  let paragraph = [];
  let listItems = [];
  let listType = "";

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push(<p key={`p-${blocks.length}`}>{renderInlineMarkdown(paragraph.join(" "))}</p>);
      paragraph = [];
    }
  };
  const flushList = () => {
    if (listItems.length) {
      const List = listType === "ordered" ? "ol" : "ul";
      blocks.push(<List key={`list-${blocks.length}`}>{listItems.map((item, index) => <li key={index}>{renderInlineMarkdown(item)}</li>)}</List>);
      listItems = [];
      listType = "";
    }
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    const unordered = trimmed.match(/^[-*]\s+(.+)$/);
    const ordered = trimmed.match(/^\d+[.)]\s+(.+)$/);

    if (!trimmed) {
      flushParagraph();
      flushList();
    } else if (heading) {
      flushParagraph();
      flushList();
      blocks.push(<h4 key={`h-${blocks.length}`}>{renderInlineMarkdown(heading[2])}</h4>);
    } else if (unordered || ordered) {
      flushParagraph();
      const nextType = ordered ? "ordered" : "unordered";
      if (listType && listType !== nextType) flushList();
      listType = nextType;
      listItems.push((unordered || ordered)[1]);
    } else {
      flushList();
      paragraph.push(trimmed);
    }
  });

  flushParagraph();
  flushList();
  return <div className="ai-markdown">{blocks}</div>;
}

function getErrorKey(message = "") {
  const normalized = message.toLowerCase();
  if (normalized.includes("free usage limit")) return "assistant.errorQuota";
  if (normalized.includes("not configured")) return "assistant.errorNotConfigured";
  if (normalized.includes("privacy") || normalized.includes("personal record")) return "assistant.errorPrivacy";
  if (normalized.includes("too many assistant requests")) return "assistant.errorRateLimit";
  if (normalized.includes("timed out")) return "assistant.errorTimeout";
  if (normalized.includes("temporarily unavailable") || normalized.includes("google is temporarily unavailable")) return "assistant.errorProviderUnavailable";
  return "assistant.errorGeneric";
}

function AiAssistant() {
  const { t, dir } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorKey, setErrorKey] = useState("");
  const [failedRequest, setFailedRequest] = useState(null);
  const conversationRef = useRef(null);
  const formRef = useRef(null);
  const textareaRef = useRef(null);

  const suggestions = [
    t("assistant.suggestionLifestyle"),
    t("assistant.suggestionSleep"),
    t("assistant.suggestionWater"),
    t("assistant.suggestionStress"),
  ];

  useEffect(() => {
    conversationRef.current?.scrollTo({ top: conversationRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading]);

  function buildHistory(source = messages) {
    return source
      .filter((message) => !message.isWelcome && ["user", "assistant"].includes(message.sender))
      .slice(-MAX_HISTORY_MESSAGES)
      .map(({ sender, text }) => ({
        role: sender,
        text: text.slice(-MAX_HISTORY_CHARS),
      }));
  }

  async function requestReply(message, history, appendUserMessage = true) {
    setErrorKey("");
    setFailedRequest(null);
    setIsLoading(true);

    if (appendUserMessage) {
      setMessages((current) => [...current, { id: crypto.randomUUID(), sender: "user", text: message }]);
    }

    try {
      const response = await assistantApi.post("/assistant/chat", { message, history }, { timeoutMs: ASSISTANT_REQUEST_TIMEOUT_MS });
      const reply = response.data?.reply;
      if (typeof reply !== "string" || !reply.trim()) throw new Error("Invalid assistant response");
      setMessages((current) => [...current, { id: crypto.randomUUID(), sender: "assistant", text: reply.trim() }]);
      setInput("");
    } catch (requestError) {
      setErrorKey(getErrorKey(requestError?.message));
      setFailedRequest({ message, history });
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const message = input.trim();
    if (!message || isLoading) return;
    requestReply(message, buildHistory());
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  }

  function clearConversation() {
    setMessages([]);
    setInput("");
    setErrorKey("");
    setFailedRequest(null);
  }

  const isEmpty = messages.length === 0;

  return (
    <div className="ai-assistant-page" dir={dir}>
      <PageHeader title={t("menu.assistant")} subtitle={t("assistant.subtitle")} />

      <div className="ai-safety-notice" role="note">
        <span className="ai-safety-icon" aria-hidden="true"><i className="bi bi-shield-exclamation" /></span>
        <div>
          <strong>{t("assistant.noticeTitle")}</strong>
          <p>{t("assistant.noticeBody")}</p>
          <p className="ai-privacy-copy">{t("assistant.privacyNotice")}</p>
          <p className="ai-emergency-copy">{t("assistant.emergencyNotice")}</p>
        </div>
      </div>

      <section className="ai-chat-card" aria-label={t("assistant.brandTitle")}>
        <header className="ai-chat-header">
          <div className="ai-brand">
            <div className="ai-brand-icon" aria-hidden="true"><i className="bi bi-stars" /></div>
            <div>
              <h2>{t("assistant.brandTitle")}</h2>
              <div className="ai-status-line"><span className="ai-status-dot" />{t("assistant.category")}</div>
            </div>
          </div>
          <button type="button" className="ai-clear-button" onClick={clearConversation} disabled={isLoading || isEmpty}>
            <i className="bi bi-trash3" aria-hidden="true" />
            <span>{t("assistant.clear")}</span>
          </button>
        </header>

        <div className="ai-conversation" ref={conversationRef} aria-live="polite" aria-relevant="additions text">
          {isEmpty && (
            <div className="ai-welcome">
              <div className="ai-welcome-icon" aria-hidden="true"><i className="bi bi-heart-pulse" /></div>
              <h3>{t("assistant.welcomeTitle")}</h3>
              <p>{t("assistant.greeting")}</p>
              <span>{t("assistant.sessionNotice")}</span>
            </div>
          )}

          {messages.map((message) => {
            const isUser = message.sender === "user";
            return (
              <article key={message.id} className={`ai-message ${isUser ? "ai-message-user" : "ai-message-assistant"}`}>
                {!isUser && <div className="ai-avatar ai-avatar-assistant" aria-hidden="true"><i className="bi bi-stars" /></div>}
                <div className="ai-message-content">
                  <span className="ai-message-label">{isUser ? t("assistant.you") : t("assistant.brandTitle")}</span>
                  <div className="ai-bubble">
                    {isUser ? <p>{message.text}</p> : <MarkdownMessage text={message.text} />}
                  </div>
                </div>
                {isUser && <div className="ai-avatar ai-avatar-user" aria-hidden="true"><i className="bi bi-person-fill" /></div>}
              </article>
            );
          })}

          {isLoading && (
            <div className="ai-message ai-message-assistant" role="status" aria-label={t("assistant.thinking")}>
              <div className="ai-avatar ai-avatar-assistant" aria-hidden="true"><i className="bi bi-stars" /></div>
              <div className="ai-message-content">
                <span className="ai-message-label">{t("assistant.brandTitle")}</span>
                <div className="ai-bubble ai-typing"><span /><span /><span /><em>{t("assistant.thinking")}</em></div>
              </div>
            </div>
          )}
        </div>

        {isEmpty && (
          <div className="ai-suggestions">
            <p>{t("assistant.suggestionsLabel")}</p>
            <div>
              {suggestions.map((suggestion) => (
                <button key={suggestion} type="button" onClick={() => { setInput(suggestion); textareaRef.current?.focus(); }} disabled={isLoading}>
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {errorKey && (
          <div className="ai-error" role="alert">
            <i className="bi bi-exclamation-circle" aria-hidden="true" />
            <span>{t(errorKey)}</span>
            {failedRequest && <button type="button" onClick={() => requestReply(failedRequest.message, failedRequest.history, false)} disabled={isLoading}>{t("assistant.retry")}</button>}
          </div>
        )}

        <form ref={formRef} className="ai-composer" onSubmit={handleSubmit}>
          <label className="visually-hidden" htmlFor="assistant-message">{t("assistant.placeholder")}</label>
          <textarea
            id="assistant-message"
            ref={textareaRef}
            value={input}
            maxLength={500}
            rows={2}
            placeholder={t("assistant.placeholder")}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          />
          <div className="ai-composer-footer">
            <span>{t("assistant.inputHint")}</span>
            <button type="submit" disabled={!input.trim() || isLoading} aria-label={isLoading ? t("assistant.thinking") : t("assistant.send")}>
              {isLoading ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : <i className="bi bi-send-fill" aria-hidden="true" />}
              <span>{isLoading ? t("assistant.thinking") : t("assistant.send")}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default AiAssistant;
