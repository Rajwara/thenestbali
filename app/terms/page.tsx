import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { EMAIL } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Terms of Use - The Nest Bali",
  description: "The terms that apply when you use The Nest Bali website.",
};

const mail = <a href={`mailto:${EMAIL}`}>{EMAIL}</a>;

export default function Page() {
  return (
    <LegalPage
      title="Terms of Use"
      updated="3 December 2026"
      intro={
        <p>
          These terms apply to your use of The Nest Bali website. By using the site you agree to them. If you do not agree, please do not
          use the site.
        </p>
      }
      sections={[
        {
          id: "about",
          title: "About this website",
          body: (
            <p>
              This website is operated for The Nest Bali, a villa development in Buwit, Tabanan, Bali, created by Roam Resorts. Sales and
              enquiries are handled by ROAM International. It is provided to share information about the project and to receive
              enquiries.
            </p>
          ),
        },
        {
          id: "information",
          title: "Information only",
          body: (
            <>
              <p>The Nest is still in development, so the content on this site is a guide only:</p>
              <ul>
                <li>
                  Images, renderings, floor areas and specifications are for illustration and may change as the design develops.
                </li>
                <li>Prices, payment terms and availability are indicative and may change without notice.</li>
                <li>
                  Projected rental returns and other figures are estimates, not promises. They are not financial, legal or tax advice, and
                  you should take independent advice before making any decision.
                </li>
              </ul>
              <p>Nothing on this site is an offer or a contract. Any purchase is governed only by a separate written agreement.</p>
            </>
          ),
        },
        {
          id: "reservations",
          title: "Availability requests and reservations",
          body: (
            <p>
              Reservations at The Nest open in 2027. Submitting a &ldquo;Book your stay&rdquo; availability request or joining the waitlist
              does not create a booking, hold dates or commit you to anything. Our team will contact you, and any stay will be confirmed
              only under the booking terms we provide at that time.
            </p>
          ),
        },
        {
          id: "use",
          title: "Using the site",
          body: (
            <>
              <p>You agree not to:</p>
              <ul>
                <li>use the site for anything unlawful, or submit false or someone else&apos;s details;</li>
                <li>try to gain unauthorised access to the site, or disrupt or overload it;</li>
                <li>copy or scrape the site&apos;s content in bulk, or send spam through its forms.</li>
              </ul>
            </>
          ),
        },
        {
          id: "ip",
          title: "Intellectual property",
          body: (
            <p>
              The names, logos, text, images, renderings and design of this website belong to Roam Resorts or its licensors. You may view
              and share pages for personal, non-commercial purposes, but you may not reuse them otherwise without our written permission.
            </p>
          ),
        },
        {
          id: "links",
          title: "Links to other sites",
          body: (
            <p>
              The site may link to other websites, such as social media. We do not control them and are not responsible for their content or
              privacy practices.
            </p>
          ),
        },
        {
          id: "liability",
          title: "Liability",
          body: (
            <p>
              We work to keep the site accurate and available, but it is provided &ldquo;as is&rdquo; without guarantees. To the extent the
              law allows, we are not liable for any loss arising from your use of the site or your reliance on its content. Nothing in these
              terms limits liability that cannot be limited by law.
            </p>
          ),
        },
        {
          id: "privacy",
          title: "Privacy",
          body: (
            <p>
              How we handle the information you share with us is explained in our <a href="/privacy">Privacy Policy</a>.
            </p>
          ),
        },
        {
          id: "law",
          title: "Governing law",
          body: <p>These terms are governed by the laws of the Republic of Indonesia.</p>,
        },
        {
          id: "changes",
          title: "Changes and contact",
          body: (
            <p>
              We may update these terms from time to time; the date at the top shows the latest version. Questions about them can be sent
              to {mail}.
            </p>
          ),
        },
      ]}
    />
  );
}
