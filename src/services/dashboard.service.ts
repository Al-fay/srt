import { api } from "@/lib/api";

interface DashboardItem {
  userid: string;
  inbox: number;
  sent: number;
}

interface DashboardResponses {
  success: boolean;
  data: DashboardItem[];
  timestamp: string;
}

export async function getDashboard(
  xthn: string,
  pass_id: string,
): Promise<DashboardResponses> {
  return api(`/dashboard`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ xthn, pass_id }),
  });
}
