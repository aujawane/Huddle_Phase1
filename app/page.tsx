import { SiteHeader } from "@/components/site-header";
import { HuddleSite } from "@/components/huddle-site";

export default function Home() {
  return <HuddleSite header={<SiteHeader />} />;
}
