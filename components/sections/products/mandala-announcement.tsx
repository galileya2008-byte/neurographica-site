import { getSiteCopy } from "@/lib/content/site-copy";
import { AnnouncementView } from "./announcement-view";

export function MandalaAnnouncement() {
  return <AnnouncementView values={getSiteCopy()} />;
}
