import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./style.css";
export const metadata = {
  title: "Study Coach · AWS GenAI",
  description:
    "Allenamento per AWS Certified Generative AI Developer – Professional (AIP-C01)",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
