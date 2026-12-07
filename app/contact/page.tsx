import {
  ArrowUpRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";

const BUSINESS_NAME = "The Dripped District";

const BUSINESS_ADDRESS =
  "338 Easterly Road, Leeds, LS8 3AT, United Kingdom";

const CONTACT_EMAIL =
  "thedrippeddistrict@gmail.com";

const CONTACT_PHONE = "+44 7908 109637";
const WHATSAPP_NUMBER = "447908109637";

const WHATSAPP_GROUP_URL =
  "https://chat.whatsapp.com/KI0hjMJz0IrGChM5Pu8Ow8";

const WHATSAPP_DIRECT_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi, I'm contacting The Dripped District. I have an enquiry.",
)}`;

const MAP_EMBED_URL = `https://www.google.com/maps?q=${encodeURIComponent(
  BUSINESS_ADDRESS,
)}&output=embed`;

const MAP_DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  BUSINESS_ADDRESS,
)}`;

const BUSINESS_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ClothingStore",
  name: BUSINESS_NAME,
  url: "https://www.thedrippeddistrict.com",
  email: CONTACT_EMAIL,
  telephone: CONTACT_PHONE,
  address: {
    "@type": "PostalAddress",
    streetAddress: "338 Easterly Road",
    addressLocality: "Leeds",
    postalCode: "LS8 3AT",
    addressCountry: "GB",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer support",
    telephone: CONTACT_PHONE,
    email: CONTACT_EMAIL,
  },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#ffffff] text-[#191A17]">
      {/* Structured business information for search engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(BUSINESS_SCHEMA),
        }}
      />

      <div className="mx-auto max-w-[1350px] px-5 sm:px-8 lg:px-12">
        {/* Top editorial label */}
        {/* <div className="flex items-center justify-between border-b border-[#191A17]/15 py-5">
          <p className="text-[9px] font-bold uppercase tracking-[0.2em]">
            THE DRIPPED DISTRICT
          </p>

          <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-black/45">
            CUSTOMER CARE / LEEDS, UK
          </p>
        </div> */}

        {/* Hero */}
        <section className="grid gap-8 border-b border-[#191A17]/15  lg:grid-cols-12 lg:items-end lg:gap-10 py-6">
          <div className="lg:col-span-7">
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-8 bg-[#747D63]" />

              <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#000000]">
                WE'RE HERE FOR YOU
              </p>
            </div>

            <h1 className="font-serif text-[clamp(3.5rem,9vw,8rem)] font-normal leading-[0.88] tracking-[-0.065em]">
              LET&apos;S
              <br />
              TALK
              <span className="text-[#000000]">
                .
              </span>
            </h1>
          </div>

          <div className="lg:col-span-5 lg:pb-2">
            <p className="max-w-md text-[13px] leading-7 text-[#65665D] sm:text-sm">
              Have a question about an order, a
              product or delivery? Our team is
              here to help. Choose your preferred
              way to contact The Dripped District.
            </p>

            <p className="mt-6 text-[9px] font-bold uppercase tracking-[0.18em] text-[#000000]">
              DISTINCTIVE STYLE. PERSONAL SERVICE.
            </p>
          </div>
        </section>

        {/* Contact options */}
        <section className="py-14 sm:py-20">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#000000]">
                GET IN TOUCH
              </p>

              <h2 className="mt-3 font-serif text-3xl font-normal tracking-[-0.04em] sm:text-4xl">
                How can we help?
              </h2>
            </div>

            <span className="hidden text-[9px] font-medium uppercase tracking-[0.16em] text-black sm:block">
              THREE WAYS TO CONNECT
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {/* Email */}
            <div className="group flex min-h-[245px] flex-col justify-between border border-[#DCD9CF] bg-[#ffffff] p-6 transition-colors duration-300 hover:border-[#78816B] sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold tracking-[0.16em] text-black">
                    01 / EMAIL
                  </span>

                  <Mail
                    size={19}
                    strokeWidth={1.3}
                    className="text-[#000000]"
                  />
                </div>

                <h3 className="mt-9 font-serif text-2xl">
                  Write to us.
                </h3>

                <p className="mt-3 text-[11px] leading-6 text-black">
                  For orders, product questions
                  and general enquiries.
                </p>
              </div>

              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="mt-8 flex items-center justify-between border-t border-black/10 pt-5 text-[11px] font-medium"
              >
                <span className="break-all">
                  {CONTACT_EMAIL}
                </span>

                <ArrowUpRight
                  size={17}
                  className="ml-3 shrink-0 text-[#000000] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </a>
            </div>

            {/* Direct WhatsApp */}
            <div className="group flex min-h-[245px] flex-col justify-between border border-[#DCD9CF] bg-[#ffffff] p-6 transition-colors duration-300 hover:border-[#78816B] sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold tracking-[0.16em] text-black">
                    02 / DIRECT CONTACT
                  </span>

                  <MessageCircle
                    size={19}
                    strokeWidth={1.3}
                    className="text-[#000000]"
                  />
                </div>

                <h3 className="mt-9 font-serif text-2xl">
                  Message our team.
                </h3>

                <p className="mt-3 text-[11px] leading-6 text-black">
                  Contact us directly on WhatsApp
                  for product and order enquiries.
                </p>
              </div>

              <a
                href={WHATSAPP_DIRECT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 flex items-center justify-between border-t border-black/10 pt-5 text-[11px] font-medium"
              >
                <span>+44 7908 109637</span>

                <ArrowUpRight
                  size={17}
                  className="ml-3 shrink-0 text-[#000000] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </a>
            </div>

            {/* WhatsApp community */}
            <div className="group flex min-h-[245px] flex-col justify-between border border-[#DCD9CF] bg-[#ffffff] p-6 transition-colors duration-300 hover:border-[#78816B] sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold tracking-[0.16em] text-black">
                    03 / COMMUNITY
                  </span>

                  <MessageCircle
                    size={19}
                    strokeWidth={1.3}
                    className="text-[#000000]"
                  />
                </div>

                <h3 className="mt-9 font-serif text-2xl">
                  Join the community.
                </h3>

                <p className="mt-3 text-[11px] leading-6 text-black">
                  Stay connected with our WhatsApp
                  community for store updates and
                  announcements.
                </p>
              </div>

              <a
                href={WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 flex items-center justify-between border-t border-black/10 pt-5 text-[11px] font-medium"
              >
                <span>Join WhatsApp Group</span>

                <ArrowUpRight
                  size={17}
                  className="ml-3 shrink-0 text-[#000000] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </a>
            </div>
          </div>
        </section>

        {/* Business information and map */}
        <section
          aria-label="Business contact information"
          itemScope
          itemType="https://schema.org/ClothingStore"
          className="border-t border-[#191A17]/15 py-14 sm:py-20"
        >
          <div className="mb-9 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#000000]">
                FIND US
              </p>

              <h2 className="mt-3 font-serif text-3xl tracking-[-0.04em] sm:text-4xl">
                Business information.
              </h2>
            </div>

            <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-black/40">
              OFFICIAL BUSINESS DETAILS
            </p>
          </div>

          <div className="grid overflow-hidden border border-[#DCD9CF] bg-[#ffffff] lg:grid-cols-[0.82fr_1.18fr]">
            {/* Business details */}
            <div className="p-7 sm:p-10">
              <div className="border-b border-black/10 pb-7">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#000000]">
                  BUSINESS NAME
                </p>

                <h3
                  itemProp="name"
                  className="mt-3 font-serif text-2xl tracking-[-0.025em]"
                >
                  The Dripped District
                </h3>

                <meta
                  itemProp="url"
                  content="https://www.thedrippeddistrict.com"
                />
              </div>

              {/* Address */}
              <div
                itemProp="address"
                itemScope
                itemType="https://schema.org/PostalAddress"
                className="border-b border-black/10 py-7"
              >
                <div className="flex items-center gap-2">
                  <MapPin
                    size={15}
                    strokeWidth={1.5}
                    className="text-[#000000]"
                  />

                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#000000]">
                    BUSINESS ADDRESS
                  </p>
                </div>

                <address className="mt-4 not-italic text-[12px] leading-7 text-black/65">
                  <span itemProp="streetAddress">
                    338 Easterly Road
                  </span>
                  <br />

                  <span itemProp="addressLocality">
                    Leeds
                  </span>
                  {", "}
                  <span itemProp="postalCode">
                    LS8 3AT
                  </span>
                  <br />

                  <span itemProp="addressCountry">
                    United Kingdom
                  </span>
                </address>

                <a
                  href={MAP_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.14em] text-[#000000] transition-colors hover:text-black"
                >
                  Get directions
                  <ArrowUpRight size={13} />
                </a>
              </div>

              {/* Phone */}
              <div className="border-b border-black/10 py-7">
                <div className="flex items-center gap-2">
                  <Phone
                    size={14}
                    strokeWidth={1.5}
                    className="text-[#000000]"
                  />

                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#000000]">
                    BUSINESS PHONE
                  </p>
                </div>

                <a
                  href="tel:+447908109637"
                  itemProp="telephone"
                  className="mt-3 inline-block text-[12px] text-black/70 transition-colors hover:text-black"
                >
                  +44 7908 109637
                </a>
              </div>

              {/* Email */}
              <div className="pt-7">
                <div className="flex items-center gap-2">
                  <Mail
                    size={14}
                    strokeWidth={1.5}
                    className="text-[#000000]"
                  />

                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#000000]">
                    CUSTOMER SUPPORT EMAIL
                  </p>
                </div>

                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  itemProp="email"
                  className="mt-3 inline-block break-all text-[12px] text-black/70 transition-colors hover:text-black"
                >
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>

            {/* Google Map */}
            <div className="relative min-h-[340px] border-t border-[#DCD9CF] bg-[#E8E6DE] lg:min-h-full lg:border-l lg:border-t-0">
              <div className="absolute left-4 top-4 z-10 bg-[#ffffff] px-4 py-3 shadow-sm">
                <p className="text-[8px] font-bold uppercase tracking-[0.17em] text-[#000000]">
                  OUR LOCATION
                </p>

                <p className="mt-1 text-[10px] font-medium text-black/70">
                  Leeds, United Kingdom
                </p>
              </div>

              <iframe
                src={MAP_EMBED_URL}
                title="The Dripped District business location in Leeds, United Kingdom"
                width="100%"
                height="100%"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="absolute inset-0 h-full min-h-[340px] w-full border-0 grayscale-[0.65]"
              />
            </div>
          </div>
        </section>

        {/* Closing statement */}
        <section className="border-t border-[#191A17]/15 py-10 text-center sm:py-14">
          <p className="font-serif text-2xl tracking-[-0.02em] sm:text-3xl">
            Good style. Good service.
          </p>

          <p className="mt-3 text-[8px] font-bold uppercase tracking-[0.24em] text-black/40">
            THE DRIPPED DISTRICT / LEEDS, UK
          </p>
        </section>
      </div>
    </main>
  );
}
