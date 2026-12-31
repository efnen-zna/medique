import Desk from "@/components/desk";
import { notFound } from "next/navigation";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ view: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { view } = await params;
  if (
    ![
      "queue",
      "staff",
      "patients",
      "doctor",
      "patient",
      "display",
      "admin",
    ].includes(view)
  )
    notFound();
  const query = await searchParams;
  const read = (key: string) =>
    typeof query[key] === "string" ? query[key] : undefined;
  const filters = {
    doc: read("doc"),
    status: read("status"),
    payment: read("payment"),
  };
  return <Desk key={JSON.stringify(filters)} view={view} filters={filters} />;
}
