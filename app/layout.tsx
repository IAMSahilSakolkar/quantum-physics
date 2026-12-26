import "./globals.css";
export const metadata = { title: "Quantum Field", description: "An interactive introduction to quantum physics." };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
