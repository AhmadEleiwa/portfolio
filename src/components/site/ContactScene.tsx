import type { ContactConfig } from "@/lib/validation/schemas";

interface ContactSceneProps {
  contact: ContactConfig;
  siteName: string;
  label?: string;
}

export function ContactScene({
  contact,
  siteName,
  label = "Find me",
}: ContactSceneProps) {
  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="scene flex flex-col justify-between bg-[var(--inverse-bg)] px-6 py-24 text-[var(--inverse-text)]"
    >
      <div className="mx-auto my-auto w-full max-w-3xl">
        <p
          id="contact-heading"
          className="mb-6 font-mono text-xs uppercase tracking-[0.14em] opacity-70"
        >
          {label}
        </p>

        <a
          href={`mailto:${contact.email}`}
          className="inline-block break-all font-heading text-2xl font-medium tracking-tight underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--inverse-text)] sm:text-4xl"
        >
          {contact.email}
        </a>

        {contact.showPhone && contact.phone ? (
          <p className="mt-4 font-mono text-sm opacity-80">{contact.phone}</p>
        ) : null}

        {contact.links.length > 0 ? (
          <nav aria-label="External links" className="mt-10">
            <ul className="flex flex-wrap items-center gap-x-8 gap-y-3">
              {contact.links.map((item) => (
                <li key={`${item.label}-${item.url}`}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-sm underline-offset-4 opacity-85 hover:underline hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--inverse-text)]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>

      <div className="mx-auto flex w-full max-w-3xl items-center justify-between border-t border-white/15 pt-6 font-mono text-xs opacity-60">
        <span>{siteName}</span>
        <span>Jenin, Palestine</span>
      </div>
    </footer>
  );
}
