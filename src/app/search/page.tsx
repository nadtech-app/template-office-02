import type { Metadata } from "next";
import { CatalogSearch } from "@/components/sites/buffmaker3d/Catalog";

type Props = { searchParams: Promise<{ s?: string | string[] }> };

async function getQuery(searchParams: Props["searchParams"]) {
  const { s } = await searchParams;
  return (Array.isArray(s) ? s[0] : s)?.trim() ?? "";
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const query = await getQuery(searchParams);
  return { title: query ? `Kết quả tìm kiếm cho: ${query}` : "Tìm kiếm" };
}

export default async function Page({ searchParams }: Props) {
  return <CatalogSearch query={await getQuery(searchParams)} />;
}
