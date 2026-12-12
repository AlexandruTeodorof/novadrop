import { getMyCodes } from "@/lib/server/actions";
import { CodesClient } from "./codes-client";

export default async function CodesPage() {
  const result = await getMyCodes();
  const codes = result.ok ? result.data : { dropCodes: [], challengeCodes: [] };
  return <CodesClient initialCodes={codes} />;
}
