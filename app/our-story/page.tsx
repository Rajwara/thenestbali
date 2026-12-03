import type { Metadata } from "next";
import StoryPage from "@/components/StoryPage";

export const metadata: Metadata = {
  title: "Our Story - The Nest Bali",
  description:
    "The story behind The Nest - a private villa sanctuary for slow, intentional living among the rice fields and river jungle of Buwit, Tabanan, Bali.",
  openGraph: {
    title: "Our Story - The Nest Bali",
    description: "A private villa sanctuary for slow, intentional living in Buwit, Tabanan, Bali.",
    images: ["/img/hero-mist.jpg"],
    type: "website",
  },
};

export default function Page() {
  return <StoryPage />;
}
