import Link from "next/link"
import { SitePage } from "@/components/site-page"
import { Button } from "@/components/ui/button"

export default function AboutPage() {
  return (
    <SitePage
      title="About Test_School"
      description="A progressive digital competency assessment platform that certifies skills from A1 to C2."
    >
      <p>
        Test_School evaluates digital literacy through a secure 3-step assessment flow. Learners start at Step 1
        (A1/A2), unlock Step 2 (B1/B2) with strong performance, and can reach Step 3 (C1/C2) for advanced
        certification.
      </p>
      <p>
        Administrators monitor progress, supervisors oversee cohorts, and students earn downloadable certificates as
        they advance.
      </p>
      <div className="pt-4">
        <Link href="/auth/register">
          <Button>Start Assessment</Button>
        </Link>
      </div>
    </SitePage>
  )
}
