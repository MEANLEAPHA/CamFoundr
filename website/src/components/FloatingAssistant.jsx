import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Origami,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import "./floatingAssistant.css";

const initialMessages = [
  {
    id: 1,
    role: "assistant",
    text: "Hi! I’m the CDL assistant preview called Ibis. I can help you find your way around the community.",
  },
];

const suggestedPrompts = [
  "How do I create a post?",
  "Where can I ask a question?",
  "How do I join the community?",
];

function createMockReply(message) {
  const prompt = message.toLowerCase();

  if (prompt.includes("post") || prompt.includes("upload") || prompt.includes("share")) {
    return "To share something with the community, open Create from the menu and choose a post type. You can publish a regular post, ask a question, or share a confession.";
  }

  if (prompt.includes("question") || prompt.includes("ask")) {
    return "You can ask the community from the question composer. Add a clear title and enough context to help people give useful answers.";
  }

  if (prompt.includes("join") || prompt.includes("account") || prompt.includes("register")) {
    return "You can create an account from the Sign up page. Once registered, you can take part in discussions and connect with the community.";
  }

  if (prompt.includes("rule") || prompt.includes("safe") || prompt.includes("privacy")) {
    return "Please keep discussions respectful, protect personal information, and share accurate content. You can find the full community guidelines in the site menu.";
  }

  return "Thanks for asking! This is a mock assistant for now, so I can only answer a few common questions. Once the server-side DeepSeek connection is ready, I’ll be able to help with more.";
}

export default function FloatingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(initialMessages);
  const [isReplying, setIsReplying] = useState(false);
  const conversationRef = useRef(null);
  const inputRef = useRef(null);
  const replyTimerRef = useRef(null);

  useEffect(() => () => window.clearTimeout(replyTimerRef.current), []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    inputRef.current?.focus();
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    conversationRef.current?.scrollTo({
      top: conversationRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isReplying, isOpen]);

  const sendMessage = (event) => {
    event.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage || isReplying) return;

    setMessages((current) => [
      ...current,
      { id: Date.now(), role: "user", text: trimmedMessage },
    ]);
    setMessage("");
    setIsReplying(true);

    replyTimerRef.current = window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, role: "assistant", text: createMockReply(trimmedMessage) },
      ]);
      setIsReplying(false);
    }, 650);
  };

  const resetConversation = () => {
    window.clearTimeout(replyTimerRef.current);
    setMessages(initialMessages);
    setMessage("");
    setIsReplying(false);
  };

  return (
    <div className="floating-assistant">
      {isOpen && (
        <section
          className="floating-assistant__panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="floating-assistant-title"
        >
          <header className="floating-assistant__header">
            <div className="floating-assistant__identity">
              <span className="floating-assistant__avatar" aria-hidden="true">
                <Origami size={21} style={{color:'white'}}/>
              </span>
              <div>
                <h2 id="floating-assistant-title">Ibis</h2>
                <span className="floating-assistant__availability">
                  <span aria-hidden="true" />
                  Preview mode
                </span>
              </div>
            </div>
            <div className="floating-assistant__header-actions">
              <button
                type="button"
                className="floating-assistant__icon-button"
                onClick={resetConversation}
                aria-label="Start a new conversation"
                title="New conversation"
              >
                <RotateCcw size={17} />
              </button>
              <button
                type="button"
                className="floating-assistant__icon-button"
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
                title="Close"
              >
                <X size={20} />
              </button>
            </div>
          </header>

          {/* <div className="floating-assistant__preview-note">
            <Sparkles size={14} aria-hidden="true" />
            Replies are mock responses. AI chat isn’t connected yet.
          </div> */}

          <div
            className="floating-assistant__conversation"
            ref={conversationRef}
            aria-live="polite"
            aria-label="Conversation"
          >
            {messages.map((item) => (
              <div
                className={`floating-assistant__message floating-assistant__message--${item.role}`}
                key={item.id}
              >
                {item.text}
              </div>
            ))}
            {isReplying && (
              <div className="floating-assistant__message floating-assistant__message--assistant floating-assistant__typing">
                <span />
                <span />
                <span />
                <span className="floating-assistant__sr-only">Assistant is replying</span>
              </div>
            )}
            {messages.length === 1 && (
              <div className="floating-assistant__suggestions" aria-label="Suggested questions">
                {suggestedPrompts.map((prompt) => (
                  <button
                    type="button"
                    key={prompt}
                    onClick={() => setMessage(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form className="floating-assistant__form" onSubmit={sendMessage}>
            <label className="floating-assistant__sr-only" htmlFor="floating-assistant-message">
              Message the assistant
            </label>
            <input
              id="floating-assistant-message"
              ref={inputRef}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask me something..."
              maxLength={1000}
              autoComplete="off"
            />
            <button type="submit" disabled={!message.trim() || isReplying} aria-label="Send message">
              <Send size={18} aria-hidden="true" style={{color:'white'}}/>
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`floating-assistant__launcher${isOpen ? " floating-assistant__launcher--open" : ""}`}
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Close CamFoundr Assistant" : "Open CamFoundr Assistant"}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={23} style={{color:'white'}}/> : <Origami size={23} style={{color:'white'}}/>}
        
      </button>
    </div>
  );
}
