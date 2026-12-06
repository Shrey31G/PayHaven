import { getBalance, getUserId } from "../../lib/data";
import { PageHeader } from "../../../components/PageHeader";
import { FlowSteps } from "../../../components/FlowSteps";
import { AddMoneyForm } from "../../../components/AddMoneyForm";

const ADD_STEPS = ["Amount and bank", "Approve at the bank", "Webhook confirms", "Done"];

export default async function AddMoneyPage() {
  const userId = (await getUserId())!;
  const balance = await getBalance(userId);
  return (
    <div className="max-w-[640px]">
      <PageHeader title="Add money" sub="Top up your wallet from the simulated bank. No real money moves." />
      <FlowSteps steps={ADD_STEPS} current={0} label="Add money steps" />
      <div className="mt-6">
        <AddMoneyForm balance={balance.amount} />
      </div>
    </div>
  );
}
