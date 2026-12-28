"use client";

import { useEffect, useState } from "react";
import { Alert, Button, Field, TextArea, TextInput } from "@skuy-cv/ui";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

export function RequestModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { lang } = useI18n();
  const isEn = lang === "en";
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    if (isOpen) {
      document.documentElement.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const handleClose = () => {
    setSuccess(false);
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await api(
        "/public/feedback",
        {
          method: "POST",
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
          }),
        },
        { skipAuth: true },
      );
      setName("");
      setEmail("");
      setMessage("");
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
          ? "Failed to send message. Please try again."
          : "Gagal mengirim pesan. Silakan coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-[var(--line)] bg-white p-6 sm:p-8 shadow-2xl transition-all dark:bg-[var(--surface)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-5 top-5 h-8 w-8 rounded-full border border-[var(--line)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface)] transition cursor-pointer"
          aria-label={isEn ? "Close modal" : "Tutup modal"}
        >
          ✕
        </button>

        {success ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              ✓
            </div>
            <h3 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
              {isEn ? "Message Received" : "Pesan Terkirim"}
            </h3>
            <p className="text-sm text-[var(--muted)] max-w-sm mx-auto">
              {isEn
                ? "Thank you for your feedback. The Skuy_CV team will review your message shortly."
                : "Terima kasih atas masukannya. Tim Skuy_CV akan meninjau pesan Anda secepatnya."}
            </p>
            <Button onClick={handleClose} className="mt-4">
              {isEn ? "Done" : "Selesai"}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <p className="eyebrow mb-1">{isEn ? "Contact Us" : "Hubungi Kami"}</p>
              <h2 id="feedback-modal-title" className="text-2xl font-bold tracking-tight text-[var(--ink)]">
                {isEn ? "Send Feedback" : "Kirim Umpan Balik"}
              </h2>
              <p className="text-xs text-[var(--muted)] mt-1">
                {isEn
                  ? "Have template suggestions, questions, or bug reports? We'd love to hear from you."
                  : "Ada saran template baru, pertanyaan, atau kendala? Kami siap mendengarkan."}
              </p>
            </div>

            {error && <Alert tone="error">{error}</Alert>}

            <Field label={isEn ? "Full Name" : "Nama Lengkap"} required>
              <TextInput
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isEn ? "Your Name" : "Nama Anda"}
                minLength={2}
                required
              />
            </Field>

            <Field label="Email" required>
              <TextInput
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                required
              />
            </Field>

            <Field label={isEn ? "Message or Suggestion" : "Pesan atau Saran"} required>
              <TextArea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={isEn ? "Write your message here..." : "Tuliskan pesan Anda di sini..."}
                rows={4}
                minLength={5}
                required
              />
            </Field>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={handleClose}>
                {isEn ? "Cancel" : "Batal"}
              </Button>
              <Button type="submit" loading={loading}>
                {isEn ? "Send Message →" : "Kirim Pesan →"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
