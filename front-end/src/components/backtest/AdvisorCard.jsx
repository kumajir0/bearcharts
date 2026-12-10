import { Bot, Send, Sparkles, Square, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import { Link, useLocation } from "react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAdvisorStatus } from "@/hooks/useAdvisor";
import { useAuth } from "@/hooks/useAuth";
import { streamAnswer } from "@/lib/aiStream";
import { cn } from "@/lib/utils";

const MAX_QUESTION = 500;

function suggestions(result) {
  const main = result.withTriggers ?? result.plain;
  return [
    main.summary.roi < 0 ? "Why did this strategy lose money?" : "Why did this strategy make money?",
    "What does my max drawdown mean?",
    result.withTriggers ? "Did my take-profit or stop-loss help?" : "What would a take-profit rule change?",
  ];
}

function Message({ role, content, streaming }) {
  const mine = role === "user";
  return (
    <div className={cn("flex gap-3", mine && "flex-row-reverse")}>
      <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", mine ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
        {mine ? <User className="size-4" /> : <Bot className="size-4" />}
      </div>
      <div className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed", mine ? "bg-primary text-primary-foreground" : "bg-muted")}>
        {mine ? (
          <p className="whitespace-pre-wrap">{content}</p>
        ) : (
          // react-markdown never renders raw HTML, so model output stays text.
          <div className="advisor-markdown space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold">
            <Markdown>{content || "…"}</Markdown>
            {streaming && <span className="inline-block h-4 w-1.5 animate-pulse bg-foreground/60 align-middle" aria-hidden />}
          </div>
        )}
      </div>
    </div>
  );
}

// A chat about the backtest on screen. The page gives it a new key for every
// run, so a new backtest starts a new chat and old answers never describe
// the wrong result.
export function AdvisorCard({ config, result }) {
  const { user } = useAuth();
  const location = useLocation();
  const status = useAdvisorStatus();
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");
  const [streaming, setStreaming] = useState(false);
  const controller = useRef(null);
  const listEnd = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    listEnd.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);
  useEffect(() => {
    if (location.hash === "#advisor" && !status.isPending) cardRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [location.hash, status.isPending]);

  if (status.isPending) return null;

  async function ask(text) {
    const q = text.trim();
    if (!q || streaming) return;
    if (q.length > MAX_QUESTION) return setError(`Use ${MAX_QUESTION} characters or fewer.`);
    const history = messages.slice(-6);
    setError("");
    setQuestion("");
    setMessages([...messages, { role: "user", content: q }, { role: "assistant", content: "" }]);
    setStreaming(true);
    controller.current = new AbortController();
    const append = (piece) =>
      setMessages((list) => [...list.slice(0, -1), { role: "assistant", content: list.at(-1).content + piece }]);
    try {
      await streamAnswer({ config, question: q, history, signal: controller.current.signal, onToken: append });
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message);
      // Drop an answer that never started, so it is not sent back as history.
      setMessages((list) => (list.at(-1).content ? list : list.slice(0, -2)));
    } finally {
      setStreaming(false);
      controller.current = null;
    }
  }

  return (
    <Card id="advisor" ref={cardRef} className="scroll-mt-20">
      <CardHeader className="border-b border-border">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Sparkles className="size-5 text-primary" />
          AI Advisor
        </CardTitle>
        <CardDescription>
          Ask about this backtest. Answers use only these results and are not financial advice.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        {!status.data ? (
          <p className="text-sm text-muted-foreground">
            The AI advisor is not available right now.
            {import.meta.env.DEV && " To turn it on, set OPENAI_API_KEY in back-end/.env and restart the server."}
          </p>
        ) : !user ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">Log in to use the advisor.</p>
            <div className="flex gap-3">
              <Button asChild><Link to="/log-in" state={{ from: location }}>Log in</Link></Button>
              <Button asChild variant="outline"><Link to="/sign-up" state={{ from: location }}>Create account</Link></Button>
            </div>
          </div>
        ) : (
          <>
            {messages.length === 0 ? (
              <div className="flex flex-wrap gap-2">
                {suggestions(result).map((s) => (
                  <Button key={s} variant="outline" size="sm" className="h-auto whitespace-normal text-left" onClick={() => ask(s)}>
                    {s}
                  </Button>
                ))}
              </div>
            ) : (
              <div className="max-h-[420px] overflow-y-auto space-y-4 pr-1" aria-live="polite">
                {messages.map((m, i) => (
                  <Message key={i} {...m} streaming={streaming && i === messages.length - 1} />
                ))}
                <div ref={listEnd} />
              </div>
            )}

            {error && <p className="text-sm text-destructive" role="alert">{error}</p>}

            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(question); }}>
              <Input
                aria-label="Your question" placeholder="Ask about this backtest…" value={question} maxLength={MAX_QUESTION}
                onChange={(e) => { setQuestion(e.target.value); setError(""); }} disabled={streaming}
              />
              {streaming ? (
                <Button type="button" variant="outline" onClick={() => controller.current?.abort()}>
                  <Square className="size-4" /> Stop
                </Button>
              ) : (
                <Button type="submit" disabled={!question.trim()}>
                  <Send className="size-4" /> Ask
                </Button>
              )}
            </form>
          </>
        )}
      </CardContent>
    </Card>
  );
}
