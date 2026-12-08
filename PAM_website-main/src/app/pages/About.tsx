import { LeadershipCard, RegistrationCard } from "../components/ContentCards";
import { InquiryCTA, WebsiteIntro } from "../components/WebsiteSections";
import { useWebsiteContent } from "../portal/content";
export function About() {
  const { content, loading, error } = useWebsiteContent();
  return (
    <div>
      <WebsiteIntro
        eyebrow="About PAM Builders"
        title="A practical approach to building."
      >
        <p>
          Design, construction, and project coordination for the places people
          call home and the spaces where they work.
        </p>
      </WebsiteIntro>
      <section className="site-section">
        <div className="site-container grid md:grid-cols-2 gap-10 md:gap-20">
          <div>
            <p className="site-eyebrow">Who we are</p>
            <h2>
              Planning and building,
              <br />
              with purpose.
            </h2>
          </div>
          <div className="site-prose">
            <p>
              PAM Builders Construction Corporation is a general contractor and
              construction management company based in Marikina City. We work
              across design and build, building plans, general construction,
              renovations, and specialist finishing work.
            </p>
            <p>
              Every project starts with a different set of needs. Our approach
              is to understand those needs, define the work, and coordinate the
              steps that bring the plan together.
            </p>
          </div>
        </div>
      </section>
      <section className="site-section bg-[#f0f1ea]">
        <div className="site-container grid md:grid-cols-2 gap-10 md:gap-20">
          <article className="border-t-2 border-[#b48b20] pt-6">
            <p className="site-eyebrow">Our mission</p>
            <h2>Build with care.</h2>
            <p className="site-prose mt-5">
              To deliver thoughtful construction solutions through careful
              planning, dependable coordination, and attention to the quality of
              the finished work.
            </p>
          </article>
          <article className="border-t-2 border-[#b48b20] pt-6">
            <p className="site-eyebrow">Our vision</p>
            <h2>Earn lasting trust.</h2>
            <p className="site-prose mt-5">
              To become a trusted construction partner for people and
              businesses, creating spaces that serve them well for years to
              come.
            </p>
          </article>
        </div>
      </section>
      <section className="site-section">
        <div className="site-container">
          <div className="site-section-heading">
            <div>
              <p className="site-eyebrow">What matters to us</p>
              <h2>Standards that guide our work.</h2>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              [
                "Quality",
                "Pay attention to materials, workmanship, and the details of the agreed scope.",
              ],
              [
                "Collaboration",
                "Listen to the client and keep decisions connected to their priorities.",
              ],
              [
                "Clarity",
                "Discuss scope, responsibilities, and changes so expectations stay clear.",
              ],
              [
                "Accountability",
                "Take responsibility for the work and communicate when issues need attention.",
              ],
            ].map(([title, description]) => (
              <article key={title} className="border-t border-stone-300 pt-6">
                <h3>{title}</h3>
                <p className="mt-4 text-stone-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      {!loading && !error && content.leadership.length > 0 && (
        <section className="site-section border-t border-stone-200">
          <div className="site-container">
            <div className="site-section-heading">
              <div>
                <p className="site-eyebrow">Our people</p>
                <h2>The team behind PAM.</h2>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-6 max-w-3xl">
              {content.leadership.map((member) => (
                <LeadershipCard key={member.id} member={member} />
              ))}
            </div>
          </div>
        </section>
      )}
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
