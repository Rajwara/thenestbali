import type { Metadata } from "next";
import ContactPage from "@/components/ContactPage";

export const metadata: Metadata = {
  title: "Contact - The Nest Bali",
  description: "Get in touch with The Nest Bali about staying, owning a villa, or anything else. Our team replies within 24 hours.",
  openGraph: {
    title: "Contact - The Nest Bali",
    description: "Talk to us about staying at or owning a villa at The Nest, Buwit, Tabanan, Bali.",
    images: ["/img/villa-lakeside.jpg"],
    type: "website",
  },
};

export default function Page() {
  return <ContactPage />;
}
