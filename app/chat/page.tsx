"use client";

import { useState } from "react";
import { Container } from "@/components/Container";
import { SmartButtons } from "@/components/SmartButtons";
import { generateSmartButtons, cleanText } from "@/lib/smartButtons";
import { Send } from "lucide-react";
import { readProfile } from "@/lib/readProfile";
import { useLanguage } from "@/lib/LanguageContext";

interface Message {
  id: string;
  content: string;
  sender: "user" | "bot";
  timestamp: Date;
}

export default function ChatPage() {
  const { language } = useLanguage();
  const profile = readProfile(language);
  const firstName = profile.name.split(' ')[0];
  const texts = {
    fr: {
      initialMessage: (name: string) =>
        `Salut ! Je suis l'assistant IA de ${name}. Je peux répondre à vos questions sur son parcours, ses projets, ses compétences, ou tout autre sujet lié à son profil. Que souhaitez-vous savoir ?`,
      error: "Le message n'a pas abouti. Réessayez, ou écrivez à Rayan depuis la page contact.",
      assistant: "Assistant",
      tooMany: "Trop de messages d'affilée. Attendez quelques secondes avant de reposer une question.",
      headerTitle: (name: string) => `Chat avec ${name}`,
      headerSubtitle: "Un assistant qui répond à partir de mon profil (RAG sur mes expériences, projets et compétences). Il peut se tromper : pour un échange sérieux, passez par la page contact.",
      suggestedLabel: "Pour commencer",
      you: "Vous",
      send: "Envoyer",
      suggestions: (name: string) => [
        `Quel est le parcours académique de ${name} ?`,
        "Quelles sont ses compétences techniques ?",
        "Peux-tu me parler de ses projets ?",
        "Comment le contacter ?",
        `Quelle est son expérience en IA ?`,
      ],
      placeholder: (name: string) => `Posez une question sur ${name}...`,
      thinking: "L'assistant réfléchit…",
    },
    en: {
      initialMessage: (name: string) =>
        `Hi! I'm ${name}'s AI assistant. I can answer questions about his background, projects, skills, or anything else related to his profile. What would you like to know?`,
      error: "The message didn't go through. Try again, or write to Rayan from the contact page.",
      assistant: "Assistant",
      tooMany: "Too many messages in a row. Wait a few seconds before asking again.",
      headerTitle: (name: string) => `Chat with ${name}`,
      headerSubtitle: "An assistant that answers from my profile (RAG over my experience, projects and skills). It can be wrong: for anything serious, use the contact page.",
      suggestedLabel: "To get started",
      you: "You",
      send: "Send",
      suggestions: (name: string) => [
        `What is ${name}'s academic background?`,
        "What are his technical skills?",
        "Can you tell me about his projects?",
        "How can I contact him?",
        `What is his experience in AI?`,
      ],
      placeholder: (name: string) => `Ask a question about ${name}...`,
      thinking: "The assistant is thinking…",
    },
  }[language];

  // The greeting is rendered from `texts`, not stored, so it follows a language switch
  const greeting: Message = { id: "greeting", content: texts.initialMessage(profile.name), sender: "bot", timestamp: new Date(0) };
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || isLoading) return;

    setMessages((prev) => [...prev, { id: Date.now().toString(), content: question, sender: "user", timestamp: new Date() }]);
    setInput("");
    setIsLoading(true);

    let reply = texts.error;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, language }),
      });
      if (response.ok) reply = (await response.json()).message ?? texts.error;
      else if (response.status === 429) reply = texts.tooMany;
    } catch (error) {
      console.error("Erreur API:", error);
    }
    setMessages((prev) => [...prev, { id: (Date.now() + 1).toString(), content: reply, sender: "bot", timestamp: new Date() }]);
    setIsLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    send(input);
  };
  const suggestedQuestions = texts.suggestions(firstName);

  return (
    <Container>
      <div className="mx-auto max-w-3xl pb-10 pt-12 lg:pt-16">
        <h1 className="text-[clamp(2.2rem,4.6vw,3.4rem)] font-bold leading-none tracking-[-0.03em]">{texts.headerTitle(firstName)}</h1>
        <p className="mt-5 max-w-[62ch] text-graphite">{texts.headerSubtitle}</p>

        <div className="mt-10 flex h-[min(640px,calc(100vh-14rem))] min-h-[420px] flex-col rounded-md border border-rule">
          <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6" aria-live="polite">
            {[greeting, ...messages].map((message) => (
              <div key={message.id} className={message.sender === "user" ? "flex justify-end" : ""}>
                <div className={message.sender === "user" ? "max-w-[85%] rounded-md bg-ink px-4 py-3 text-paper" : "max-w-[62ch]"}>
                  <p className={`mb-1 text-[13px] ${message.sender === "user" ? "text-paper/70" : "flex items-center gap-2 text-graphite"}`}>
                    {message.sender === "bot" && <span className="dot bg-exp" />}
                    {message.sender === "user" ? texts.you : texts.assistant}
                  </p>
                  <p className="whitespace-pre-line">{cleanText(message.content)}</p>
                  {message.sender === "bot" && <SmartButtons buttons={generateSmartButtons(message.content, language)} className="mt-3" />}
                </div>
              </div>
            ))}
            {isLoading && (
              <p className="flex items-center gap-2 text-graphite">
                <span className="dot animate-pulse bg-exp motion-reduce:animate-none" />
                {texts.thinking}
              </p>
            )}
          </div>

          {messages.length === 0 && (
            <div className="border-t border-rule p-4 sm:px-6">
              <p className="mb-3 text-[14px] text-graphite">{texts.suggestedLabel}</p>
              <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                {suggestedQuestions.map((question) => (
                  <button key={question} onClick={() => send(question)} disabled={isLoading} className="shrink-0 whitespace-nowrap rounded-md border border-rule px-3 py-1.5 text-left text-[14px] hover:border-ink sm:whitespace-normal">
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-3 border-t border-rule p-4 sm:px-6">
            <label htmlFor="chat-input" className="sr-only">{texts.placeholder(firstName)}</label>
            <input
              id="chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={texts.placeholder(firstName)}
              className="field"
              disabled={isLoading}
              maxLength={500}
            />
            <button type="submit" disabled={!input.trim() || isLoading} className="btn-primary px-4" aria-label={texts.send}>
              <Send className="h-4 w-4" aria-hidden />
            </button>
          </form>
        </div>
      </div>
    </Container>
  );
}
