import { SitePage } from "@/components/site-page"

export default function FAQPage() {
  return (
    <SitePage title="FAQ" description="Answers to common questions about assessments and certificates.">
      <p>
        <strong>How many steps are there?</strong> Three progressive steps covering A1/A2, B1/B2, and C1/C2.
      </p>
      <p>
        <strong>Can I retake Step 1 after failing?</strong> No. Scoring below 25% on Step 1 blocks further attempts by
        default.
      </p>
      <p>
        <strong>Where is my certificate?</strong> After a passing score that awards a level, download it from your
        student dashboard.
      </p>
      <p>
        <strong>Who can access the admin tools?</strong> Users with the admin role. Supervisors have a dedicated
        monitoring dashboard.
      </p>
    </SitePage>
  )
}
