import { getMessages } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { About } from "@/screens/About";

const { title, description } = getMessages("en").meta.about;
export const metadata = pageMetadata("en", "/about", title, description);

export default function Page() {
  return <About locale="en" />;
}
