import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./style.css";
import "./reader.css";
import "./guides.css";
import { t } from "./messages";

export const metadata = { description: t.description };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
