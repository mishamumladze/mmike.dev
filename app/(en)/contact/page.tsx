import { getMessages } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { Contact } from "@/screens/Contact";

const { title, description } = getMessages("en").meta.contact;
export const metadata = pageMetadata("en", "/contact", title, description);

export default function Page() {
  return <Contact locale="en" />;
}
