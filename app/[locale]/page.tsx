import { notFound } from "next/navigation";
import About from "@/components/About";
import Contact from "@/components/Contact";
import Experience from "@/components/Experience";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import MobileBar from "@/components/MobileBar";
import Projects from "@/components/Projects";
import Reveal from "@/components/Reveal";
import Stack from "@/components/Stack";
import { getDictionary, isLocale, profileLinks, siteUrl } from "@/lib/i18n";
import styles from "./page.module.css";

type Props = { params: Promise<{ locale: string }> };

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const { github, linkedin } = profileLinks(dict);

  // Données structurées, tirées uniquement des contenus.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: dict.hero.fullName,
    jobTitle: dict.hero.role,
    description: dict.meta.description,
    url: `${siteUrl}/${locale}`,
    email: `mailto:${dict.contact.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Lubumbashi", addressCountry: "CD" },
    sameAs: [github, linkedin].filter(Boolean),
  };

  return (
    <>
      <a href="#main" className={styles.skip}>
        {dict.a11y.skipLink}
      </a>
      <Header locale={locale} nav={dict.nav} name={dict.hero.fullName} />
      <main id="main" tabIndex={-1} className={styles.main}>
        <Hero dict={dict} />
        <About about={dict.about} />
        <Experience experience={dict.experience} />
        <Projects projects={dict.projects} newTabLabel={dict.a11y.newTab} firstWire={dict.experience.items.length} />
        <Stack stack={dict.stack} />
        <Contact locale={locale} contact={dict.contact} newTabLabel={dict.a11y.newTab} />
      </main>
      <Footer footer={dict.footer} />
      <MobileBar contact={dict.contact} newTabLabel={dict.a11y.newTab} />
      <Reveal />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
