import { notFound } from "next/navigation";
import Overlay from "@/components/overlay/Overlay";
import { WIDGETS, type Widget } from "@/lib/overlay-widgets";

// One static page per OBS browser source: /overlay/<widget>/?u=<twitch login>.
// The login is read in the browser (a static export has no server), so the
// same page serves every streamer.
export function generateStaticParams() {
  return WIDGETS.map((widget) => ({ widget }));
}

export const dynamicParams = false;

export default async function OverlayPage({ params }: { params: Promise<{ widget: string }> }) {
  const { widget } = await params;
  if (!(WIDGETS as readonly string[]).includes(widget)) notFound();
  return <Overlay widget={widget as Widget} />;
}
