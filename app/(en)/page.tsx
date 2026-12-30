import { getMessages } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { Home } from "@/screens/Home";

const { title, description } = getMessages("en").meta.home;
export const metadata = pageMetadata("en", "/", title, description);

export default function Page() {
  return <Home locale="en" />;
}
