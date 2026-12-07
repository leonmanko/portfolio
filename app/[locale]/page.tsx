import { notFound } from "next/navigation";
import About from "@/components/About";
import Contact from "@/components/Contact";
import Experience from "@/components/Experience";
import Footer from "@/components/Footer";
import Grain from "@/components/Grain";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import MobileBar from "@/components/MobileBar";
import Motion from "@/components/Motion";
import Projects from "@/components/Projects";
import Stack from "@/components/Stack";
import { getDictionary, isLocale, profileLinks, siteUrl } from "@/lib/i18n";
import styles from "./page.module.css";

type Props = { params: Promise<{ locale: string }> };

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const { github, linkedin } = profileLinks(dict);

  // Données structurées (DESIGN.md § 12), tirées uniquement des contenus.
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
      <Header locale={locale} nav={dict.nav} />
      <main id="main" tabIndex={-1} className={styles.main}>
        <Hero dict={dict} />
        <Marquee words={dict.marquee} />
        <About about={dict.about} />
        <Experience experience={dict.experience} />
        <Projects projects={dict.projects} newTabLabel={dict.a11y.newTab} />
        <Stack stack={dict.stack} />
        <Contact locale={locale} contact={dict.contact} newTabLabel={dict.a11y.newTab} />
      </main>
      <Footer footer={dict.footer} />
      <MobileBar contact={dict.contact} newTabLabel={dict.a11y.newTab} />
      <Grain />
      <Motion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
