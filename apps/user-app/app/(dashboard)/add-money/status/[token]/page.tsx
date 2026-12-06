import { notFound } from "next/navigation";
import { getBalance, getOnramp, getUserId } from "../../../../lib/data";
import { OnrampStatus } from "../../../../../components/OnrampStatus";

export default async function OnrampStatusPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  const [{ token }, { result }] = await Promise.all([params, searchParams]);
  const userId = (await getUserId())!;
  const onramp = await getOnramp(userId, token);
  if (!onramp) notFound();
  const balance = await getBalance(userId);

  return (
    <div className="max-w-[640px]">
      <OnrampStatus initial={{ ...onramp, balance: balance.amount }} bankResult={result === "declined" || result === "failed" ? result : null} />
    </div>
  );
}
