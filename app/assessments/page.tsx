import Link from "next/link"
import { SitePage } from "@/components/site-page"
import { Button } from "@/components/ui/button"

export default function AssessmentsPage() {
  return (
    <SitePage title="Assessments" description="Learn how the 3-step digital competency assessment works.">
      <p>Step 1 covers A1/A2 fundamentals. Score 75%+ to unlock Step 2.</p>
      <p>Step 2 covers B1/B2 intermediate skills. Score 75%+ to unlock Step 3.</p>
      <p>Step 3 covers C1/C2 advanced competencies, with C2 as the highest certification.</p>
      <div className="pt-4">
        <Link href="/auth/login">
          <Button>Go to Login</Button>
        </Link>
      </div>
    </SitePage>
  )
}
