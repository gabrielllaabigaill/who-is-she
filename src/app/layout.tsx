import "./globals.css";
export const metadata = { title: "WHO IS SHE? | Gabriella Abigail Lizzy" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Allura&family=Cormorant+Garamond:ital@1&family=Playfair+Display:wght@500;800&family=Plus+Jakarta+Sans:wght@400;600&display=swap" /></head><body>{children}</body></html>;
}
