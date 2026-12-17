import { handleQrScan } from "../../lib/qr.ts";

// Every scan reaches the server: it is logged and always gets the current destination.
export const dynamic = "force-dynamic";

export function GET(request: Request): Response {
  return handleQrScan(request);
}
