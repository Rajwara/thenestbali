import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { EMAIL } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Privacy Policy - The Nest Bali",
  description: "How The Nest Bali collects, uses and protects the personal information you share with us.",
};

const mail = <a href={`mailto:${EMAIL}`}>{EMAIL}</a>;

export default function Page() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="3 December 2026"
      intro={
        <p>
          This policy explains what personal information The Nest Bali collects when you use this website, why we collect it, and the
          choices you have. We keep it short and only collect what we need to answer your enquiry.
        </p>
      }
      sections={[
        {
          id: "who-we-are",
          title: "Who we are",
          body: (
            <p>
              The Nest Bali is a villa development in Buwit, Tabanan, Bali, created by Roam Resorts. Sales and enquiries are handled by
              ROAM International. In this policy, &ldquo;we&rdquo;, &ldquo;us&rdquo; and &ldquo;our&rdquo; refer to them. You can reach us
              about anything in this policy at {mail}.
            </p>
          ),
        },
        {
          id: "what-we-collect",
          title: "Information we collect",
          body: (
            <>
              <p>We only collect information you choose to give us, plus basic technical data needed to run the site:</p>
              <ul>
                <li>
                  <b>Waitlist and brochure forms</b> - your name, email address, phone number and whether you are interested in staying,
                  investing or both.
                </li>
                <li>
                  <b>Availability requests</b> - your preferred dates, number of guests, the villa you are interested in, the occasion,
                  any extras or notes you add, and your contact details.
                </li>
                <li>
                  <b>Emails you send us</b> - whatever you include in your message.
                </li>
                <li>
                  <b>Technical data</b> - our hosting provider automatically records standard server logs, such as your IP address,
                  browser type and the pages requested, to keep the site secure and working.
                </li>
              </ul>
              <p>We do not ask for payment details, identity documents or any sensitive personal information through this website.</p>
            </>
          ),
        },
        {
          id: "how-we-use",
          title: "How we use it",
          body: (
            <>
              <p>We use your information to:</p>
              <ul>
                <li>reply to your enquiry and check availability for the dates you asked about;</li>
                <li>send you the investment brochure or information you requested;</li>
                <li>tell you when reservations open, if you joined the waitlist;</li>
                <li>keep the website secure and fix problems.</li>
              </ul>
              <p>
                We rely on your consent when you submit a form, and on our legitimate interest in running and protecting the website. We
                will not send you unrelated marketing, and every email we send includes a way to opt out.
              </p>
            </>
          ),
        },
        {
          id: "sharing",
          title: "Who we share it with",
          body: (
            <>
              <p>We do not sell your personal information. We share it only with:</p>
              <ul>
                <li>Roam Resorts and ROAM International, so the right team can respond to you;</li>
                <li>
                  service providers who help us run the site and manage enquiries, such as website hosting and email or customer-management
                  tools, who may only use it on our behalf;
                </li>
                <li>authorities, where the law requires it.</li>
              </ul>
            </>
          ),
        },
        {
          id: "cookies",
          title: "Cookies and third-party services",
          body: (
            <p>
              This website does not use advertising or tracking cookies. Fonts are loaded from Google Fonts, which means your browser
              connects to Google and shares your IP address with it. Your browser may store small preferences locally to make the site work.
              If we add analytics in future, we will update this policy first.
            </p>
          ),
        },
        {
          id: "transfers",
          title: "International transfers",
          body: (
            <p>
              Our team and service providers may be located outside your country, including in Indonesia and other countries where our
              providers operate. When information is transferred, we take reasonable steps to make sure it stays protected.
            </p>
          ),
        },
        {
          id: "retention",
          title: "How long we keep it",
          body: (
            <p>
              We keep enquiry and waitlist details for as long as we need them to respond to you and keep you updated about The Nest, and
              for no longer than 24 months after our last contact with you, unless the law requires us to keep them longer. You can ask us
              to delete them at any time.
            </p>
          ),
        },
        {
          id: "your-rights",
          title: "Your rights",
          body: (
            <>
              <p>
                Depending on where you live - including under Indonesia&apos;s Personal Data Protection Law and, for visitors in the UK or
                EU, the GDPR - you may have the right to:
              </p>
              <ul>
                <li>access the personal information we hold about you;</li>
                <li>correct information that is wrong or incomplete;</li>
                <li>ask us to delete it, or to stop or limit how we use it;</li>
                <li>withdraw your consent, or unsubscribe from our emails, at any time;</li>
                <li>complain to your local data protection authority.</li>
              </ul>
              <p>To use any of these rights, email {mail}. We will reply within 30 days.</p>
            </>
          ),
        },
        {
          id: "security",
          title: "Security",
          body: (
            <p>
              The site is served over an encrypted (HTTPS) connection, and we limit access to your information to the people who need it to
              answer you. No method of sending data over the internet is completely secure, but we work to protect what you share with us.
            </p>
          ),
        },
        {
          id: "children",
          title: "Children",
          body: (
            <p>
              This website is not aimed at children and we do not knowingly collect information from anyone under 18. Guest numbers for
              children in an availability request are counts only.
            </p>
          ),
        },
        {
          id: "changes",
          title: "Changes and contact",
          body: (
            <p>
              We may update this policy from time to time; the date at the top shows the latest version. Questions or requests about your
              information can be sent to {mail}.
            </p>
          ),
        },
      ]}
    />
  );
}
