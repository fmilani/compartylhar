import { redirect } from "next/navigation";
import { findGuestByToken, rememberGuest } from "@/lib/party";

/** A guest's personal link: signs this browser in as them, then opens the party. */
export async function GET(_request: Request, ctx: RouteContext<"/p/[id]/k/[token]">) {
  const { id, token } = await ctx.params;
  if (await findGuestByToken(id, token)) await rememberGuest(id, token);
  redirect(`/p/${id}`);
}
