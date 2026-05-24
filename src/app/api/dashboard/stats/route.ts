import { jsonOk, requireApiSession } from "@/lib/api";
import { getDashboardStats } from "@/services/dashboard";

export async function GET() {
  const { session, response } = await requireApiSession();

  if (response) {
    return response;
  }

  return jsonOk(await getDashboardStats(session));
}
