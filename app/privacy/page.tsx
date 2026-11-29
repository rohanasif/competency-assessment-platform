import { SitePage } from "@/components/site-page"

export default function PrivacyPage() {
  return (
    <SitePage title="Privacy Policy" description="How Test_School handles account and assessment data.">
      <p>
        We store account details (name, email, role), authentication credentials (hashed passwords), assessment
        answers/scores, and progress records in our database to operate the platform.
      </p>
      <p>
        Access tokens are short-lived JWTs stored in your browser. We do not sell personal data. Contact
        support@testschool.com for data access or deletion requests.
      </p>
    </SitePage>
  )
}
