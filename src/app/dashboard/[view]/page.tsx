import { StaffDashboard, type Search } from "../staff-dashboard";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ view: string }>;
  searchParams: Search;
}) {
  return (
    <StaffDashboard view={(await params).view} query={await searchParams} />
  );
}
