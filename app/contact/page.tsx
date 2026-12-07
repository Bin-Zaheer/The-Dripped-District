import {
  ArrowUpRight,
  Mail,
  MessageCircle,
} from "lucide-react";

const CONTACT_EMAIL =
  "thedrippeddistrict@gmail.com";
const WHATSAPP_GROUP_URL =
  "https://chat.whatsapp.com/KI0hjMJz0IrGChM5Pu8Ow8";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#0d0c0a] px-5 py-20 text-[#f5f1e9] sm:px-8 lg:py-28">
      <div className="mx-auto max-w-5xl">
        {/* Page heading */}
        <div className="mb-16 text-center sm:mb-20">
          <div className="mb-7 flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-[#b3b3b3]" />
            <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[#b3b3b3]">
              THE DRIPPED DISTRICT
            </p>
            <span className="h-px w-10 bg-[#b3b3b3]" />
          </div>

          <h1 className="font-serif text-5xl font-medium uppercase tracking-tight sm:text-7xl">
            Get in{" "}
            <span className="text-[#b3b3b3]">
              Touch.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/55 sm:text-base">
            Have a question or need assistance?
            Reach out to us directly through email
            or connect with our WhatsApp
            community.
          </p>
        </div>

        {/* Contact options */}
        <div className="grid gap-5 md:grid-cols-2">
          {/* Email card */}
          <div className="group flex min-h-[290px] flex-col justify-between border border-[#b3b3b3]/25 bg-[#151411] p-7 transition duration-300 hover:border-[#b3b3b3]/70 sm:p-10">
            <div>
              <div className="mb-9 flex h-12 w-12 items-center justify-center border border-[#b3b3b3]/35 text-[#b3b3b3]">
                <Mail
                  size={21}
                  strokeWidth={1.5}
                />
              </div>

              <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#b3b3b3]">
                DIRECT ENQUIRIES
              </p>

              <h2 className="mt-3 font-serif text-3xl">
                Email Us
              </h2>

              <p className="mt-3 text-sm leading-6 text-white/50">
                For orders, product enquiries or
                anything else, send us an email.
              </p>
            </div>

            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-10 flex items-center justify-between border-t border-white/10 pt-5 text-sm transition hover:text-[#b3b3b3]"
            >
              <span className="break-all">
                {CONTACT_EMAIL}
              </span>
              <ArrowUpRight
                size={19}
                className="ml-4 shrink-0 text-[#b3b3b3] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </a>
          </div>

          {/* WhatsApp card */}
          <div className="group flex min-h-[290px] flex-col justify-between border border-[#b3b3b3]/25 bg-[#151411] p-7 transition duration-300 hover:border-[#b3b3b3]/70 sm:p-10">
            <div>
              <div className="mb-9 flex h-12 w-12 items-center justify-center border border-[#b3b3b3]/35 text-[#b3b3b3]">
                <MessageCircle
                  size={21}
                  strokeWidth={1.5}
                />
              </div>

              <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#b3b3b3]">
                JOIN THE COMMUNITY
              </p>

              <h2 className="mt-3 font-serif text-3xl">
                WhatsApp Group
              </h2>

              <p className="mt-3 text-sm leading-6 text-white/50">
                Connect with The Dripped District
                community through our WhatsApp
                group.
              </p>
            </div>

            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-10 flex items-center justify-between border-t border-white/10 pt-5 text-sm transition hover:text-[#b3b3b3]"
            >
              <span>Join Our WhatsApp Group</span>
              <ArrowUpRight
                size={19}
                className="ml-4 shrink-0 text-[#b3b3b3] transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </a>
          </div>
        </div>

        {/* Bottom brand line */}
        <div className="mt-20 border-t border-[#b3b3b3]/20 pt-7 text-center">
          <p className="text-[9px] font-medium uppercase tracking-[0.35em] text-white/35">
            DRESS BETTER. LIVE BOLDER.
          </p>
        </div>
      </div>
    </main>
  );
}
