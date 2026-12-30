import { getMessages } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { Projects } from "@/screens/Projects";

const { title, description } = getMessages("en").meta.projects;
export const metadata = pageMetadata("en", "/projects", title, description);

export default function Page() {
  return <Projects locale="en" />;
}
