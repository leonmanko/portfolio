import "../globals.css";

// Mise en page de la seule page hors langue : « / », qui renvoie vers /fr.
export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
