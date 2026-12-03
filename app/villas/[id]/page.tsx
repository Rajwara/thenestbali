import type { Metadata } from "next";
import { notFound } from "next/navigation";
import VillaDetail from "@/components/VillaDetail";
import { VILLAS } from "@/lib/villas";

const HOMES = VILLAS.filter((v) => !v.clubhouse);

/* One static page per villa, built ahead of time */
export const dynamicParams = false;
export function generateStaticParams() {
  return HOMES.map((v) => ({ id: v.id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const v = HOMES.find((h) => h.id === id);
  if (!v) return {};
  const title = `${v.name} - ${v.beds} bedroom villa | The Nest Bali`;
  return {
    title,
    description: `${v.desc} From ${v.price}.`,
    openGraph: { title, description: v.feat, images: [v.img], type: "website" },
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  if (!HOMES.some((h) => h.id === id)) notFound();
  return <VillaDetail id={id} />;
}
