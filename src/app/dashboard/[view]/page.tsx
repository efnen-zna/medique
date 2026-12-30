import Desk from "@/components/desk";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ view: string }>;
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
  return <Desk view={view} />;
}
