import { notFound } from "next/navigation";
import { managerSession } from "@/lib/manager";
import { demoSetupEnabled, demoSetupInventory } from "@/lib/demo-setup";
import { DemoSetup } from "@/components/demo-setup";
export default async function DemoSetupPage(){
  if(!demoSetupEnabled()) notFound();
  const session=await managerSession();
  if(!session) notFound();
  return <DemoSetup inventory={demoSetupInventory()} />;
}
