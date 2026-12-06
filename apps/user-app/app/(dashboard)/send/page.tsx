import { getBalance, getContacts, getUserId } from "../../lib/data";
import { PageHeader } from "../../../components/PageHeader";
import { SendFlow } from "../../../components/SendFlow";

export default async function SendPage() {
  const userId = (await getUserId())!;
  const [balance, contacts] = await Promise.all([getBalance(userId), getContacts(userId, 4)]);
  return (
    <div className="max-w-[640px]">
      <PageHeader title="Send money" sub="Pay another PayHaven user with their phone number." />
      <SendFlow balance={balance.amount} contacts={contacts} />
    </div>
  );
}
