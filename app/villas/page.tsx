import type { Metadata } from "next";
import VillasPage from "@/components/VillasPage";

export const metadata: Metadata = {
  title: "The Villas - The Nest Bali",
  description:
    "Explore all eleven villa designs at The Nest, Buwit, Tabanan - filter by bedrooms, bathrooms, setting, living space and price.",
  openGraph: {
    title: "The Villas - The Nest Bali",
    description: "Eleven distinct designs, from hillside lofts to riverside sanctuaries.",
    images: ["/img/villa-riverside-lux.jpg"],
    type: "website",
  },
};

export default function Page() {
  return <VillasPage />;
}
