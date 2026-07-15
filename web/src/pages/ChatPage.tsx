import { Button } from "@nous-research/ui/ui/components/button";
import {
  AlertCircle,
  Bot,
  Loader2,
  MessageSquarePlus,
  RefreshCw,
  Send,
  Square,
  User,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useSearchParams } from "react-router-dom";

import { ChatSessionList } from "@/components/ChatSessionList";
import { Markdown } from "@/components/Markdown";
import { usePageHeader } from "@/contexts/usePageHeader";
import { useProfileScope } from "@/contexts/useProfileScope";
import { api, type SessionMessage } from "@/lib/api";
import {
  GatewayClient,
  type ConnectionState,
  type GatewayEvent,
} from "@/lib/gatewayClient";
import { cn } from "@/lib/utils";
import { PluginSlot } from "@/plugins";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  streaming?: boolean;
  error?: boolean;
}

interface SessionCreateResponse {
  session_id: string;
  stored_session_id?: string | null;
}

interface SessionResumeResponse {
  session_id: string;
}

function messageId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function toChatMessages(messages: SessionMessage[]): ChatMessage[] {
  return messages.flatMap((message, index) => {
    if (message.role !== "user" && message.role !== "assistant" && message.role !== "system") {
      return [];
    }
    const content = message.content?.trim();
    if (!content) return [];
    return [
      {
        id: `stored-${index}-${message.timestamp ?? 0}`,
        role: message.role,
        content,
      } satisfies ChatMessage,
    ];
  });
}

function eventText(event: GatewayEvent): string {
  const payload = event.payload as Record<string, unknown> | undefined;
  const value = payload?.text ?? payload?.rendered ?? payload?.message;
  return typeof value === "string" ? value : "";
}

export default function ChatPage({ isActive = true }: { isActive?: boolean }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const resumeId = searchParams.get("resume")?.trim() || null;
  const { profile } = useProfileScope();
  const { setEnd, setTitle } = usePageHeader();
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("closed");
  const [runtimeSessionId, setRuntimeSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("正在连接…");
  const [error, setError] = useState<string | null>(null);
  const [connectionVersion, setConnectionVersion] = useState(0);
  const [sessionListVersion, setSessionListVersion] = useState(0);
  const gatewayRef = useRef<GatewayClient | null>(null);
  const sessionRef = useRef<string | null>(null);
  const streamingMessageRef = useRef<string | null>(null);
  const transcriptRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    sessionRef.current = runtimeSessionId;
  }, [runtimeSessionId]);

  useEffect(() => {
    if (!isActive) return;
    setTitle("Chat");
    setEnd(null);
  }, [isActive, setEnd, setTitle]);

  const appendAssistantDelta = useCallback((text: string) => {
    if (!text) return;
    const currentId = streamingMessageRef.current;
    setMessages((previous) => {
      if (currentId && previous.some((message) => message.id === currentId)) {
        return previous.map((message) =>
          message.id === currentId
            ? { ...message, content: message.content + text, streaming: true }
            : message,
        );
      }
      const id = messageId("assistant");
      streamingMessageRef.current = id;
      return [
        ...previous,
        { id, role: "assistant", content: text, streaming: true },
      ];
    });
  }, []);

  const completeAssistant = useCallback((finalText: string) => {
    const currentId = streamingMessageRef.current;
    setMessages((previous) => {
      if (currentId && previous.some((message) => message.id === currentId)) {
        return previous.map((message) =>
          message.id === currentId
            ? {
                ...message,
                content: finalText || message.content,
                streaming: false,
              }
            : message,
        );
      }
      return finalText
        ? [
            ...previous,
            {
              id: messageId("assistant"),
              role: "assistant",
              content: finalText,
            },
          ]
        : previous;
    });
    streamingMessageRef.current = null;
    setBusy(false);
    setStatus("就绪");
    setSessionListVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const gateway = new GatewayClient();
    gatewayRef.current = gateway;
    streamingMessageRef.current = null;

    setError(null);
    setBusy(false);
    setRuntimeSessionId(null);
    setMessages([]);
    setStatus("正在连接…");

    const offState = gateway.onState((state) => {
      if (!cancelled) setConnectionState(state);
    });
    const offStart = gateway.on("message.start", () => {
      if (cancelled) return;
      streamingMessageRef.current = null;
      setBusy(true);
      setStatus("Hermes 正在思考…");
    });
    const offDelta = gateway.on("message.delta", (event) => {
      if (!cancelled) appendAssistantDelta(eventText(event));
    });
    const offComplete = gateway.on("message.complete", (event) => {
      if (!cancelled) completeAssistant(eventText(event));
    });
    const offStatus = gateway.on("status.update", (event) => {
      if (cancelled) return;
      const text = eventText(event);
      if (text) setStatus(text);
    });
    const offToolStart = gateway.on("tool.start", (event) => {
      if (cancelled) return;
      const payload = event.payload as Record<string, unknown> | undefined;
      const tool = payload?.tool_name ?? payload?.name;
      setStatus(typeof tool === "string" ? `正在使用 ${tool}…` : "正在使用工具…");
    });
    const offError = gateway.on("error", (event) => {
      if (cancelled) return;
      const text = eventText(event) || "Hermes 返回了未知错误";
      streamingMessageRef.current = null;
      setBusy(false);
      setStatus("出错");
      setError(text);
      setMessages((previous) => [
        ...previous,
        {
          id: messageId("error"),
          role: "system",
          content: text,
          error: true,
        },
      ]);
    });

    void (async () => {
      try {
        await gateway.connect();
        if (cancelled) return;

        let activeId: string;
        if (resumeId) {
          const [history, resumed] = await Promise.all([
            api.getSessionMessages(resumeId, profile ?? ""),
            gateway.request<SessionResumeResponse>("session.resume", {
              session_id: resumeId,
              cols: 100,
              source: "web",
              ...(profile ? { profile } : {}),
            }),
          ]);
          if (cancelled) return;
          activeId = resumed.session_id;
          setMessages(toChatMessages(history.messages));
        } else {
          const created = await gateway.request<SessionCreateResponse>(
            "session.create",
            {
              cols: 100,
              source: "web",
              ...(profile ? { profile } : {}),
            },
          );
          if (cancelled) return;
          activeId = created.session_id;
        }

        sessionRef.current = activeId;
        setRuntimeSessionId(activeId);
        setStatus("就绪");
        requestAnimationFrame(() => textareaRef.current?.focus());
      } catch (cause) {
        if (cancelled) return;
        const message = cause instanceof Error ? cause.message : String(cause);
        setError(message);
        setStatus("连接失败");
      }
    })();

    return () => {
      cancelled = true;
      offState();
      offStart();
      offDelta();
      offComplete();
      offStatus();
      offToolStart();
      offError();
      gateway.close();
      if (gatewayRef.current === gateway) gatewayRef.current = null;
    };
  }, [
    appendAssistantDelta,
    completeAssistant,
    connectionVersion,
    profile,
    resumeId,
  ]);

  useEffect(() => {
    const element = transcriptRef.current;
    if (!element) return;
    element.scrollTo({ top: element.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  const sendMessage = useCallback(async () => {
    const text = draft.trim();
    const gateway = gatewayRef.current;
    const sessionId = sessionRef.current;
    if (!text || busy || !gateway || !sessionId || connectionState !== "open") {
      return;
    }

    setDraft("");
    setError(null);
    setBusy(true);
    setStatus("正在发送…");
    streamingMessageRef.current = null;
    setMessages((previous) => [
      ...previous,
      { id: messageId("user"), role: "user", content: text },
    ]);

    try {
      await gateway.request("prompt.submit", { session_id: sessionId, text });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      setBusy(false);
      setStatus("发送失败");
      setError(message);
      setMessages((previous) => [
        ...previous,
        {
          id: messageId("error"),
          role: "system",
          content: message,
          error: true,
        },
      ]);
    }
  }, [busy, connectionState, draft]);

  const interrupt = useCallback(async () => {
    const gateway = gatewayRef.current;
    const sessionId = sessionRef.current;
    if (!gateway || !sessionId) return;
    try {
      await gateway.request("session.interrupt", { session_id: sessionId });
      setStatus("已停止");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  }, []);

  const newChat = useCallback(() => {
    const next = new URLSearchParams(searchParams);
    next.delete("resume");
    setSearchParams(next, { replace: true });
    if (!resumeId) setConnectionVersion((version) => version + 1);
  }, [resumeId, searchParams, setSearchParams]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        void sendMessage();
      }
    },
    [sendMessage],
  );

  const activeStoredSessionId = resumeId;
  const canSend =
    connectionState === "open" && !!runtimeSessionId && !!draft.trim() && !busy;
  const connectionLabel = useMemo(() => {
    if (connectionState === "open") return status;
    if (connectionState === "connecting") return "正在连接…";
    return "连接已断开";
  }, [connectionState, status]);

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", !isActive && "hidden")}>
      <PluginSlot name="chat:top" />
      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="flex min-h-[32rem] min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    connectionState === "open" ? "bg-success" : "bg-warning",
                  )}
                />
                Hermes
              </div>
              <p className="truncate text-xs text-text-secondary">{connectionLabel}</p>
            </div>
            <div className="flex items-center gap-2">
              {busy ? (
                <Button size="sm" outlined onClick={() => void interrupt()} prefix={<Square />}>
                  停止
                </Button>
              ) : null}
              <Button size="sm" outlined onClick={newChat} prefix={<MessageSquarePlus />}>
                新对话
              </Button>
              {connectionState !== "open" ? (
                <Button
                  size="sm"
                  outlined
                  onClick={() => setConnectionVersion((version) => version + 1)}
                  prefix={<RefreshCw />}
                >
                  重连
                </Button>
              ) : null}
            </div>
          </header>

          {error ? (
            <div className="mx-4 mt-3 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="wrap-break-word">{error}</span>
            </div>
          ) : null}

          <div
            ref={transcriptRef}
            className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-6 sm:px-8"
          >
            {messages.length === 0 ? (
              <div className="m-auto flex max-w-md flex-col items-center gap-3 text-center">
                <div className="rounded-full border border-border bg-background p-4 text-accent">
                  <Bot className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-base font-medium text-text-primary">开始与 Hermes 对话</h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    输入问题并发送。回复会以普通消息形式实时显示，不再使用终端界面。
                  </p>
                </div>
              </div>
            ) : (
              messages.map((message) => {
                const user = message.role === "user";
                return (
                  <article
                    key={message.id}
                    className={cn("flex gap-3", user && "flex-row-reverse")}
                  >
                    <div
                      className={cn(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                        user
                          ? "border-accent bg-accent text-text-on-accent"
                          : "border-border bg-background text-text-secondary",
                        message.error && "border-destructive text-destructive",
                      )}
                    >
                      {user ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                    </div>
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6",
                        user
                          ? "rounded-tr-sm bg-accent text-text-on-accent"
                          : "rounded-tl-sm border border-border bg-background text-text-primary",
                        message.error && "border-destructive/50 bg-destructive/10 text-destructive",
                      )}
                    >
                      {user ? (
                        <p className="whitespace-pre-wrap wrap-break-word">{message.content}</p>
                      ) : (
                        <Markdown content={message.content} />
                      )}
                      {message.streaming ? (
                        <span className="ml-1 inline-block h-4 w-1 animate-pulse bg-current align-middle" />
                      ) : null}
                    </div>
                  </article>
                );
              })
            )}
            {busy && !streamingMessageRef.current ? (
              <div className="flex items-center gap-3 text-sm text-text-secondary">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-border bg-background px-4 py-3">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {status}
                </div>
              </div>
            ) : null}
          </div>

          <footer className="border-t border-border bg-background/70 p-3 sm:p-4">
            <div className="flex items-end gap-2 rounded-xl border border-border bg-card p-2 focus-within:border-accent">
              <textarea
                ref={textareaRef}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onKeyDown}
                rows={2}
                placeholder={
                  connectionState === "open" ? "输入消息…（Enter 发送，Shift+Enter 换行）" : "正在连接 Chat…"
                }
                disabled={connectionState !== "open" || !runtimeSessionId}
                className="max-h-40 min-h-12 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-text-primary outline-none placeholder:text-text-tertiary disabled:cursor-not-allowed"
              />
              <Button
                size="sm"
                onClick={() => void sendMessage()}
                disabled={!canSend}
                prefix={<Send />}
                aria-label="发送消息"
              >
                发送
              </Button>
            </div>
            <p className="mt-2 text-center text-xs text-text-tertiary">
              Hermes 可能会出错，请核对重要信息。
            </p>
          </footer>
        </section>

        <aside className="hidden min-h-0 overflow-y-auto rounded-xl border border-border bg-card p-3 lg:block">
          <ChatSessionList
            key={`${profile ?? "default"}-${sessionListVersion}`}
            activeSessionId={activeStoredSessionId}
            profile={profile}
            onNewChat={newChat}
          />
        </aside>
      </div>
      <PluginSlot name="chat:bottom" />
    </div>
  );
}
