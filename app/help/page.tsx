import { SitePage } from "@/components/site-page"

export default function HelpPage() {
  return (
    <SitePage title="Help Center" description="Quick guidance for using the Test_School platform.">
      <p>
        <strong>Create an account:</strong> Register with your email, verify the OTP code from the server logs/email,
        then sign in.
      </p>
      <p>
        <strong>Take an assessment:</strong> Open your student dashboard and start the available step. Answer questions
        before the timer ends, then submit.
      </p>
      <p>
        <strong>Certificates:</strong> Passed levels appear on your dashboard with a downloadable certificate file.
      </p>
      <p>
        <strong>Need more help?</strong> Visit the Contact page or email support@testschool.com.
      </p>
    </SitePage>
  )
}
