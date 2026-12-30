import { getMessages } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { Work } from "@/screens/Work";

const { title, description } = getMessages("en").meta.work;
export const metadata = pageMetadata("en", "/work", title, description);

export default function Page() {
  return <Work locale="en" />;
}
