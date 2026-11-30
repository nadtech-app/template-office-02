import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Catalog from "@/components/sites/buffmaker3d/Catalog";
import Editorial from "@/components/sites/buffmaker3d/Editorial";
import { Cart } from "@/components/sites/buffmaker3d/StoreControls";
import catalog from "@/data/catalog.json";
import editorial from "@/data/editorial.json";

const cartPath = "/gio-hang.html";
const catalogPages: Record<string, { title: string }> = catalog;
const editorialPages: Record<string, { title: string }> = editorial;
const pages: Record<string, { title: string }> = { ...catalogPages, ...editorialPages, [cartPath]: { title: "Giỏ hàng" } };
type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(pages).map((path) => ({ slug: path.slice(1).split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = "/" + (await params).slug.join("/");
  return { title: pages[path]?.title };
}

export default async function Page({ params }: Props) {
  const path = "/" + (await params).slug.join("/");
  if (path === cartPath) return <Cart />;
  if (Object.hasOwn(catalogPages, path)) return <Catalog path={path} />;
  if (Object.hasOwn(editorialPages, path)) return <Editorial path={path} />;
  notFound();
}
