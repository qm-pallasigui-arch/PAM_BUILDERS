import { RegistrationCard } from "../components/ContentCards";
import { InquiryCTA, WebsiteIntro } from "../components/WebsiteSections";
import { useWebsiteContent } from "../portal/content";
export function About() {
  const { content } = useWebsiteContent();
  return (
    <div>
      <WebsiteIntro
        eyebrow="About PAM Builders"
        title="A practical approach to building."
      >
        <p>
          PAM Builders Construction Corporation is a Marikina-based contractor
          providing design, construction, renovation, and project coordination.
        </p>
      </WebsiteIntro>
      <section className="site-section bg-[#f0f1ea]">
        <div className="site-container grid md:grid-cols-2 gap-6 md:gap-12">
          <article className="border-t-2 border-[#b48b20] pt-4">
            <p className="site-eyebrow">Our mission</p>
            <h2>Build with care.</h2>
            <p className="site-prose mt-3">
              To deliver well-planned construction with dependable coordination
              and careful workmanship.
            </p>
          </article>
          <article className="border-t-2 border-[#b48b20] pt-4">
            <p className="site-eyebrow">Our vision</p>
            <h2>Earn lasting trust.</h2>
            <p className="site-prose mt-3">
              To be a trusted construction partner, creating spaces that serve
              people and businesses for years to come.
            </p>
          </article>
        </div>
      </section>
      <section className="site-section">
        <div className="site-container">
          <div className="site-section-heading">
            <div>
              <p className="site-eyebrow">Our values</p>
              <h2>How we work.</h2>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              [
                "Quality",
                "Choose materials carefully and attend to workmanship.",
              ],
              [
                "Collaboration",
                "Listen to clients and work toward shared priorities.",
              ],
              ["Clarity", "Keep scope, responsibilities, and changes clear."],
              [
                "Accountability",
                "Own the work and communicate issues promptly.",
              ],
            ].map(([title, description]) => (
              <article key={title} className="border-t border-stone-300 pt-4">
                <h3>{title}</h3>
                <p className="mt-3 text-stone-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      {/* Our People is withheld until the owner finalizes the team content. */}
      {content.birUrl && (
        <section className="site-section border-t border-stone-200">
          <div className="site-container">
            <RegistrationCard url={content.birUrl} />
          </div>
        </section>
      )}
      <InquiryCTA />
    </div>
  );
}
