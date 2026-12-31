import { StaffDashboard, type Search } from "./staff-dashboard";

export default async function Page({ searchParams }: { searchParams: Search }) {
  return <StaffDashboard query={await searchParams} />;
}
