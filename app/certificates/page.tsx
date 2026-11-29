import Link from "next/link"
import { SitePage } from "@/components/site-page"
import { Button } from "@/components/ui/button"

export default function CertificatesPage() {
  return (
    <SitePage title="Certificates" description="Earn downloadable certificates as you progress through A1–C2.">
      <p>
        Certificates are issued automatically when assessment scoring awards a level. Open your student dashboard to
        download certificate files for each earned level.
      </p>
      <div className="pt-4">
        <Link href="/student/dashboard">
          <Button>Open Student Dashboard</Button>
        </Link>
      </div>
    </SitePage>
  )
}
