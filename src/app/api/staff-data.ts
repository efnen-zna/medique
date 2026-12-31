import { currentSession } from "@/lib/staff-session";
import { getWorkspaces } from "@/lib/staff-access";
import { selectWorkspace } from "@/types/role.types";
import { listDoctors, listQueue } from "@/db/queries/staff";

export async function staffData(
  request: Request,
  resource: "doctor" | "queue",
) {
  const session = await currentSession();
  const headers = { "Cache-Control": "private, no-store" };
  if (!session) return new Response(null, { status: 401, headers });
  const ids = new URL(request.url).searchParams.getAll("hospital");
  const scope = selectWorkspace(
    await getWorkspaces(session.user.id),
    ids.length > 1 ? ids : ids[0],
  );
  if (!scope || scope.role === "super_admin")
    return new Response(null, { status: 403, headers });
  const data =
    resource === "doctor" ? await listDoctors(scope) : await listQueue(scope);
  return Response.json({ success: true, data }, { headers });
}
