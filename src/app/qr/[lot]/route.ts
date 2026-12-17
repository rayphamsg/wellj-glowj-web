import { handleQrScan } from "../../../lib/qr.ts";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ lot: string }> }): Promise<Response> {
  const { lot } = await context.params;
  return handleQrScan(request, lot);
}
