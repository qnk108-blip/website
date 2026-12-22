import { AtSign, MessageCircle, Phone, Send } from "lucide-react";
import type { ReactNode } from "react";
import { getSiteContent } from "@/lib/content";
import { whatsappUrl } from "@/lib/url";

export async function Contact() {
  const { text } = await getSiteContent();
  const tel = (number: string) => `tel:${number.replace(/[^\d+]/g, "")}`;

  return (
    <section id="contact" className="night circuit-grid bg-page text-fg">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="text-3xl font-extrabold">{text.contact_title}</h2>
          <p className="mt-3 max-w-lg text-muted">{text.contact_description}</p>
          {text.contact_whatsapp && (
            <a
              href={whatsappUrl(
                text.contact_whatsapp,
                `مرحباً ${text.brand_name}، أريد الاستفسار عن خدماتكم.`,
              )}
              target="_blank"
              rel="noopener"
              className="btn btn-primary mt-7"
            >
              <MessageCircle aria-hidden className="size-5" />
              راسلنا على واتساب
            </a>
          )}
        </div>
        <ul className="flex flex-wrap gap-px overflow-hidden rounded-2xl border border-line bg-line">
          {text.contact_whatsapp && (
            <Channel icon={<MessageCircle />} name="واتساب" href={whatsappUrl(text.contact_whatsapp)}>
              +{text.contact_whatsapp}
            </Channel>
          )}
          {text.contact_phone && (
            <Channel icon={<Phone />} name="هاتف" href={tel(text.contact_phone)}>
              {text.contact_phone}
            </Channel>
          )}
          {text.contact_telegram && (
            <Channel icon={<Send />} name="تيليجرام" href={`https://t.me/${text.contact_telegram}`}>
              @{text.contact_telegram}
            </Channel>
          )}
          {text.contact_email && (
            <Channel icon={<AtSign />} name="البريد" href={`mailto:${text.contact_email}`}>
              {text.contact_email}
            </Channel>
          )}
          {text.contact_complaints && (
            <Channel icon={<Phone />} name="الشكاوى" href={tel(text.contact_complaints)}>
              {text.contact_complaints}
            </Channel>
          )}
        </ul>
      </div>
    </section>
  );
}

function Channel({
  icon,
  name,
  href,
  children,
}: {
  icon: ReactNode;
  name: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <li className="flex grow basis-60 items-center gap-4 bg-surface p-5">
      <span aria-hidden className="text-gold">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-sm text-muted">{name}</p>
        <a href={href} dir="ltr" className="font-bold break-all hover:text-link">
          {children}
        </a>
      </div>
    </li>
  );
}
