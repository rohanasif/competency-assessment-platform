"use client"

import { jsPDF } from "jspdf"

export function downloadCertificate(level: string, fullName = "Student") {
  const issued = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "letter",
  })

  const width = doc.internal.pageSize.getWidth()
  const height = doc.internal.pageSize.getHeight()
  const margin = 36

  // Outer border
  doc.setDrawColor(29, 78, 216)
  doc.setLineWidth(6)
  doc.rect(margin, margin, width - margin * 2, height - margin * 2)

  // Inner border
  doc.setLineWidth(1.5)
  doc.rect(margin + 12, margin + 12, width - (margin + 12) * 2, height - (margin + 12) * 2)

  doc.setTextColor(30, 58, 138)
  doc.setFont("times", "bold")
  doc.setFontSize(32)
  doc.text("Test_School", width / 2, 110, { align: "center" })

  doc.setFont("times", "normal")
  doc.setFontSize(14)
  doc.setTextColor(71, 85, 105)
  doc.text("Digital Competency Assessment Platform", width / 2, 136, { align: "center" })

  doc.setFont("times", "bold")
  doc.setFontSize(26)
  doc.setTextColor(15, 23, 42)
  doc.text("Certificate of Achievement", width / 2, 190, { align: "center" })

  doc.setFont("times", "italic")
  doc.setFontSize(14)
  doc.setTextColor(51, 65, 85)
  doc.text("This certifies that", width / 2, 230, { align: "center" })

  doc.setFont("times", "bold")
  doc.setFontSize(28)
  doc.setTextColor(15, 23, 42)
  doc.text(fullName, width / 2, 275, { align: "center" })

  doc.setFont("times", "normal")
  doc.setFontSize(14)
  doc.setTextColor(51, 65, 85)
  doc.text("has successfully achieved competency level", width / 2, 310, { align: "center" })

  // Level badge
  const badgeWidth = 96
  const badgeHeight = 36
  const badgeX = width / 2 - badgeWidth / 2
  const badgeY = 330
  doc.setFillColor(219, 234, 254)
  doc.roundedRect(badgeX, badgeY, badgeWidth, badgeHeight, 18, 18, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(16)
  doc.setTextColor(29, 78, 216)
  doc.text(level, width / 2, badgeY + 24, { align: "center" })

  doc.setFont("times", "normal")
  doc.setFontSize(12)
  doc.setTextColor(71, 85, 105)
  doc.text(`Issued on ${issued}`, width / 2, height - 80, { align: "center" })

  doc.save(`Test_School_Certificate_${level}.pdf`)
}
