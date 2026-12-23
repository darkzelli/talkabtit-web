import { SERVICES } from "@/lib/services";
import "./service-roadmap.css";

// Homepage band between the feature rows and Watch Party: where you can
// comment today, and which services are next. Driven by lib/services.ts.
export default function ServiceRoadmap() {
  const liveCount = SERVICES.filter((s) => s.live).length;
  return (
    <section className="svc-road-band" aria-labelledby="svc-road-title">
      <div className="wrap">
        <div className="svc-road">
          <h2 id="svc-road-title" className="svc-road-label">Where you can comment</h2>
          <ol className="svc-road-track">
            {SERVICES.map((s) => (
              <li key={s.slug} className={`svc-road-stop ${s.live ? "is-live" : "is-soon"}`}>
                <span className="svc-road-node" aria-hidden="true">
                  {s.live && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  )}
                </span>
                <a className="svc-road-logo" href={`/${s.slug}/`}>
                  <img src={s.logo} alt={s.name} style={{ height: s.logoH }} loading="lazy" decoding="async" />
                </a>
                <span className="svc-road-status">{s.live ? "Live now" : "Coming soon"}</span>
              </li>
            ))}
          </ol>
          {/* phones: one label per group instead of one under every logo */}
          <div className="svc-road-groups" aria-hidden="true" style={{ gridTemplateColumns: `${liveCount}fr ${SERVICES.length - liveCount}fr` }}>
            <span className="is-live">Live now</span>
            <span>Coming soon</span>
          </div>
        </div>
      </div>
    </section>
  );
}
