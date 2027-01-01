export const roles = {
  super_admin: { label: "Super admin", views: ["admin"] },
  hospital_admin: {
    label: "Hospital admin",
    views: [
      "overview",
      "queue",
      "staff",
      "departments",
      "schedule",
      "patients",
      "display",
    ],
  },
  doctor: { label: "Doctor", views: ["doctor", "schedule"] },
} as const;
export type Role = keyof typeof roles;
export type Workspace = { user: number; name: string } & (
  | { role: "super_admin"; hospital: null }
  | { role: "doctor" | "hospital_admin"; hospital: number }
);
export function canView(workspace: Workspace, view: string) {
  return roles[workspace.role].views.some((value) => value === view);
}
export function workspaceKey(workspace: Workspace) {
  return workspace.hospital?.toString() ?? "platform";
}
export function selectWorkspace(
  workspaces: Workspace[],
  key: string | string[] | undefined,
) {
  if (key === undefined) return workspaces[0];
  return workspaces.find((item) => workspaceKey(item) === key);
}
