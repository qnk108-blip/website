import Link from "next/link";
import { Contact } from "@/components/contact";
import { HeroCircuit } from "@/components/hero-circuit";
import { SiteImage } from "@/components/site-image";
import { TemplateBrowser } from "@/components/template-browser";
import { getSiteContent, type ContentItem } from "@/lib/content";
import { formatPrice } from "@/lib/format";

export default async function HomePage() {
  const { text, image, services, templates, steps } = await getSiteContent();

  return (
    <>
      <section className="night circuit-grid overflow-hidden bg-page text-fg">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-14 sm:px-6 lg:min-h-[34rem] lg:grid-cols-[1.05fr_1fr] lg:py-10">
          <div>
            <h1 className="text-4xl leading-tight font-extrabold sm:text-5xl xl:text-6xl">
              {text.hero_title}
              {text.hero_highlight && <span className="block text-gold">{text.hero_highlight}</span>}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">{text.hero_description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#templates" className="btn btn-primary px-7">
                {text.hero_cta}
              </Link>
              <Link href="/order" className="btn btn-quiet px-7">
                {text.hero_cta_order}
              </Link>
            </div>
          </div>
          <HeroCircuit>
            <SiteImage
              src={image.hero_image || "/brand/logo.webp"}
              alt={text.brand_name}
              width={572}
              height={315}
              sizes="(min-width: 1024px) 400px, 60vw"
              preload
              className="relative max-h-[60%] w-[62%] object-contain"
            />
          </HeroCircuit>
        </div>
      </section>

      {templates.length > 0 && (
        <section id="templates" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20">
          <h2 className="text-3xl font-extrabold">{text.templates_title}</h2>
          <p className="mt-3 max-w-2xl text-muted">{text.templates_description}</p>
          <TemplateBrowser
            cards={templates.map((item) => ({
              id: item.id,
              category: item.category,
              searchText: `${item.title} ${item.body} ${item.category}`,
              node: <TemplateCard item={item} />,
            }))}
          />
        </section>
      )}

      {services.length > 0 && (
        <section id="services" className="border-y border-line bg-surface">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <div>
              <h2 className="text-3xl font-extrabold">{text.services_title}</h2>
              <p className="mt-3 text-muted">{text.services_description}</p>
            </div>
            <ul className="grid gap-x-12 sm:grid-cols-2">
              {services.map((service) => (
                <li key={service.id} className="flex flex-col border-t border-line py-6">
                  <h3 className="text-lg font-extrabold">{service.title}</h3>
                  <p className="mt-2 grow text-muted">{service.body}</p>
                  <p className="mt-4 flex items-baseline justify-between gap-4">
                    <Link
                      href={`/order?item=${service.key}`}
                      className="font-bold text-link underline-offset-4 hover:underline"
                    >
                      اطلب هذه الخدمة
                    </Link>
                    {service.price !== null && (
                      <span className="text-sm text-muted">
                        من <span className="font-bold text-fg">{formatPrice(service.price)}</span>
                      </span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {steps.length > 0 && (
        <section id="steps" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20">
          <h2 className="text-3xl font-extrabold">{text.steps_title}</h2>
          <ol className="trace mt-10 [--node:var(--gold)] [--surface:var(--page)]">
            {steps.map((step) => (
              <li key={step.id}>
                <h3 className="text-lg font-extrabold">{step.title}</h3>
                <p className="mt-1.5 max-w-xs text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <Contact />
    </>
  );
}

function TemplateCard({ item }: { item: ContentItem }) {
  return (
    <li className="panel group flex flex-col overflow-hidden">
      <div className="relative aspect-3/2 overflow-hidden bg-raised">
        {item.image_url && (
          <SiteImage
            src={item.image_url}
            alt=""
            fill
            sizes="(min-width: 1280px) 300px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        {item.price !== null && (
          <span className="absolute end-3 top-3 rounded-full bg-action px-3 py-0.5 text-sm font-bold text-white">
            من {formatPrice(item.price)}
          </span>
        )}
      </div>
      <div className="flex grow flex-col p-5">
        <h3 className="text-lg font-extrabold">{item.title}</h3>
        <p className="mt-1.5 grow text-sm text-muted">{item.body}</p>
        <div className="mt-5 flex gap-2">
          <Link href={`/order?item=${item.key}`} className="btn btn-primary grow">
            اطلب هذا القالب
          </Link>
          {item.link_url && (
            <a href={item.link_url} target="_blank" rel="noopener" className="btn btn-quiet px-4">
              معاينة
            </a>
          )}
        </div>
      </div>
    </li>
  );
}
