import type { AppRole, PengurusTitle } from "@/types/database";

export function canSearchAllPayments(
  role: AppRole | null,
  title: PengurusTitle | null,
  hasFinanceAccess: boolean,
  actionPermissions: readonly string[] = [],
  hasAdminDelegation = false,
): boolean {
  return (
    role === "admin" ||
    title === "menteri_sisdigi" ||
    hasAdminDelegation ||
    actionPermissions.includes("payments.view_all") ||
    actionPermissions.includes("payments.verify") ||
    actionPermissions.includes("payments.manage") ||
    actionPermissions.includes("payments.export") ||
    actionPermissions.includes("finance.manage") ||
    (role === "pengurus" && hasFinanceAccess)
  );
}

export function getUnpaidHouseIds(
  houseIds: string[],
  payments: Array<{ house_id: string; status: string | null }>,
): string[] {
  const paidHouseIds = new Set(payments.filter((payment) => payment.status === "paid").map((payment) => payment.house_id));
  return houseIds.filter((houseId) => !paidHouseIds.has(houseId));
}