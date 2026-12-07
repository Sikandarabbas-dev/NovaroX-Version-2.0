import Image from "next/image";
import { getTeam } from "@/lib/cms/public";
import { PROFILE_PLATFORMS } from "@/lib/cms/collections/team";

const platformLabel = (p: string) => PROFILE_PLATFORMS.find((x) => x.value === p)?.label ?? "Profile";

/** The team section; content is managed in CMS → Team. */
export async function Team() {
  const { data } = await getTeam();
  const { heading, members } = data;
  return (
    <section id="team" className="relative overflow-hidden bg-ink py-24 text-white lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(150,185,255,0.12),transparent_70%)]"
      />

      <div className="wrap relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="eyebrow text-white/45">
              <span className="h-1.5 w-1.5 rounded-full bg-flame" />
              {heading.eyebrow}
            </p>
            <h2 className="mt-5 font-tech text-[clamp(2.1rem,3.6vw,3.4rem)] font-normal leading-[1.04] tracking-[-0.015em]">
              {heading.title}
              {heading.subtitle || heading.subtitleAccent ? (
                <span className="mt-2 block text-[0.7em] leading-[1.12]">
                  {heading.subtitle && heading.subtitleAccent ? `${heading.subtitle} ` : heading.subtitle}
                  {heading.subtitleAccent ? <em className="text-peach">{heading.subtitleAccent}</em> : null}
                </span>
              ) : null}
            </h2>
          </div>
          {heading.intro ? (
            <p className="max-w-md text-[14px] leading-relaxed text-white/50 lg:col-span-5 lg:ml-auto">{heading.intro}</p>
          ) : null}
        </div>

        <div className="mt-14 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-16 lg:grid-cols-3 lg:gap-6">
          {members.map((member, i) => (
            <article
              key={`${member.name}-${i}`}
              className="group relative flex flex-col overflow-hidden rounded-lg border border-white/10 bg-white/[0.03] transition-[border-color,background-color,transform,box-shadow] duration-500 hover:-translate-y-1 hover:border-flame/30 hover:bg-white/[0.05] hover:shadow-[0_30px_60px_-40px_rgba(0,0,0,0.9)]"
            >
              <div className="relative aspect-square overflow-hidden">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(150,185,255,0.16),rgba(7,14,31,0)_72%)]"
                />
                {member.photo.src ? (
                  <Image
                    src={member.photo.src}
                    alt={member.photo.alt}
                    fill
                    quality={90}
                    sizes="(max-width: 640px) 46vw, (max-width: 1024px) 31vw, 30vw"
                    className="object-cover object-[50%_16%] transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                ) : null}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink via-ink/65 to-transparent"
                />
              </div>

              <div className="relative -mt-8 flex flex-1 flex-col px-4 pb-5 sm:px-5 sm:pb-6">
                <h3 className="font-display text-[16px] font-semibold leading-tight tracking-[-0.01em] text-white sm:text-[19px]">
                  {member.name}
                </h3>
                <p className="mt-1.5 text-[9.5px] font-semibold uppercase leading-snug tracking-[0.16em] text-peach sm:text-[10.5px]">
                  {member.role}
                </p>
                {member.responsibilities.length ? (
                  <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-3.5">
                    {member.responsibilities.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-[10.5px] leading-snug text-white/50 sm:text-[12px]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[6px] h-px w-3 shrink-0 bg-flame/70"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {member.bio ? (
                  <p className="mt-3.5 text-[11px] leading-relaxed text-white/55 sm:text-[12.5px]">{member.bio}</p>
                ) : null}
                {member.links.length ? (
                  <ul className="mt-auto flex flex-wrap gap-x-3 gap-y-1 pt-3.5" aria-label={`${member.name} online`}>
                    {member.links.map((l) => (
                      <li key={l.url}>
                        <a
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/60 underline-offset-4 transition-colors hover:text-white hover:underline sm:text-[11px]"
                        >
                          {platformLabel(l.platform)}
                          <span className="sr-only"> profile of {member.name} (opens in a new tab)</span>
                          <span aria-hidden="true"> ↗</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
