"use client";

import { useState } from "react";
import { Container } from "@/components/Container";
import { CVDownload } from "@/components/CVDownload";
import { readProfile } from "@/lib/readProfile";
import { useLanguage } from "@/lib/LanguageContext";

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string; // honeypot — doit rester vide
}

const copy = {
  fr: {
    title: "Contact",
    intro: "Une offre de stage, une question sur un projet ou une idée à creuser : écrivez-moi, je réponds sous 24 h en semaine.",
    direct: "En direct",
    phone: "Téléphone",
    location: "Basé à",
    formTitle: "Envoyer un message",
    form: {
      nameLabel: "Nom",
      emailLabel: "Email",
      subjectLabel: "Sujet",
      subjectPlaceholder: "Stage ML/LLM, février 2027",
      messageLabel: "Message",
      success: "Message envoyé. Je vous réponds sous 24 h.",
      error: "Le message n'est pas parti. Réessayez, ou écrivez directement à l'adresse ci-contre.",
      sending: "Envoi…",
      submit: "Envoyer le message",
    },
  },
  en: {
    title: "Contact",
    intro: "An internship offer, a question about a project or an idea to explore: write to me, I reply within 24 hours on weekdays.",
    direct: "Direct",
    phone: "Phone",
    location: "Based in",
    formTitle: "Send a message",
    form: {
      nameLabel: "Name",
      emailLabel: "Email",
      subjectLabel: "Subject",
      subjectPlaceholder: "ML/LLM internship, February 2027",
      messageLabel: "Message",
      success: "Message sent. I'll reply within 24 hours.",
      error: "The message didn't go through. Try again, or write directly to the address shown.",
      sending: "Sending…",
      submit: "Send message",
    },
  },
};

export default function ContactPage() {
  const { language } = useLanguage();
  const profile = readProfile(language);
  const texts = copy[language];

  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "", // honeypot
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Honeypot : si rempli, c'est un bot — on abandonne silencieusement
    if (formData.website) return;
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitStatus('success');
        setFormData({
          name: "",
          email: "",
          subject: "",
          message: "",
          website: "",
        });
      } else {
        setSubmitStatus('error');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };


  const label = "mb-2 block text-[15px] font-medium";

  return (
    <Container>
      <header className="pb-12 pt-12 lg:pt-16">
        <h1 className="text-[clamp(2.4rem,5vw,3.8rem)] font-bold leading-none tracking-[-0.03em]">{texts.title}</h1>
        <p className="mt-5 max-w-[56ch] text-[1.15rem] text-graphite">{texts.intro}</p>
      </header>

      <div className="grid gap-12 border-t border-rule pt-12 md:grid-cols-[14rem_1fr] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-6">
          <h2 className="text-[1.55rem] font-bold">{texts.direct}</h2>
          <a href={`mailto:${profile.contact.email}`} className="link block break-all text-[1.25rem] font-semibold">
            {profile.contact.email}
          </a>
          <dl className="space-y-3 text-[15px]">
            {profile.contact.phone && (
              <div>
                <dt className="text-graphite">{texts.phone}</dt>
                <dd><a href={`tel:${profile.contact.phone.replace(/\s+/g, "")}`} className="link">{profile.contact.phone}</a></dd>
              </div>
            )}
            {profile.contact.location && (
              <div>
                <dt className="text-graphite">{texts.location}</dt>
                <dd>{profile.contact.location}</dd>
              </div>
            )}
          </dl>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
            <a href={profile.contact.linkedin} target="_blank" rel="noopener noreferrer" className="link">LinkedIn</a>
            <a href={profile.contact.github} target="_blank" rel="noopener noreferrer" className="link">GitHub</a>
          </div>
          <CVDownload variant="outline" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 md:col-span-1">
          <h2 className="text-[1.55rem] font-bold">{texts.formTitle}</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className={label}>{texts.form.nameLabel}</label>
              <input type="text" id="name" name="name" autoComplete="name" value={formData.name} onChange={handleInputChange} required className="field" />
            </div>
            <div>
              <label htmlFor="email" className={label}>{texts.form.emailLabel}</label>
              <input type="email" id="email" name="email" autoComplete="email" value={formData.email} onChange={handleInputChange} required className="field" />
            </div>
          </div>
          <div>
            <label htmlFor="subject" className={label}>{texts.form.subjectLabel}</label>
            <input type="text" id="subject" name="subject" value={formData.subject} onChange={handleInputChange} required className="field" placeholder={texts.form.subjectPlaceholder} />
          </div>
          <div>
            <label htmlFor="message" className={label}>{texts.form.messageLabel}</label>
            <textarea id="message" name="message" value={formData.message} onChange={handleInputChange} required rows={7} className="field resize-y" />
          </div>

          {/* Honeypot — invisible pour les humains, rempli par les bots */}
          <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", opacity: 0, height: 0, overflow: "hidden" }}>
            <label htmlFor="website">Ne pas remplir ce champ</label>
            <input type="text" id="website" name="website" value={formData.website} onChange={handleInputChange} tabIndex={-1} autoComplete="off" />
          </div>

          <div role="status" aria-live="polite">
            {submitStatus === "success" && <p className="border-l-2 border-exp pl-4">{texts.form.success}</p>}
            {submitStatus === "error" && <p className="border-l-2 border-proj pl-4">{texts.form.error}</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary">
            {isSubmitting ? texts.form.sending : texts.form.submit}
          </button>
        </form>
      </div>
    </Container>
  );
}
