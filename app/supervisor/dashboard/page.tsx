"use client"

import { useEffect, useMemo, useState } from "react"
import { Award, BookOpen, Search, Users } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { authFetch, logoutAndRedirect } from "@/lib/client-auth"

interface StudentRow {
  id: string
  firstName: string
  lastName: string
  email: string
  currentLevel: string
  assessmentsCompleted: number
  status: string
}

interface AssessmentRow {
  id: string
  userName: string
  step: number
  score: number
  level: string
  status: string
  completedAt: string
}

export default function SupervisorDashboard() {
  const [students, setStudents] = useState<StudentRow[]>([])
  const [assessments, setAssessments] = useState<AssessmentRow[]>([])
  const [stats, setStats] = useState({ totalUsers: 0, totalAssessments: 0, averageScore: 0, totalCertificates: 0 })
  const [search, setSearch] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      try {
        const response = await authFetch("/api/admin/overview")
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || "Failed to load supervisor data")
        setStats(data.stats)
        setStudents((data.users || []).filter((u: StudentRow & { role: string }) => u.role === "student"))
        setAssessments(data.assessments || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data")
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const filtered = useMemo(
    () =>
      students.filter((s) =>
        `${s.firstName} ${s.lastName} ${s.email}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [students, search],
  )

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">Test_School Supervisor</span>
            </div>
            <Button variant="outline" size="sm" onClick={logoutAndRedirect}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Supervisor Dashboard</h1>
        <p className="text-gray-600 mb-8">Monitor student progress and recent assessment activity</p>

        {error && <div className="mb-6 text-red-600">{error}</div>}

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Students</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold flex items-center gap-2">
                <Users className="h-5 w-5" />
                {students.length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Assessments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                {stats.totalAssessments}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Avg Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageScore}%</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Certificates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold flex items-center gap-2">
                <Award className="h-5 w-5" />
                {stats.totalCertificates}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Students</CardTitle>
              <CardDescription>Search and review student competency progress</CardDescription>
              <div className="relative pt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  className="pl-10"
                  placeholder="Search students..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead>Assessments</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.slice(0, 20).map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div className="font-medium">
                          {student.firstName} {student.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{student.email}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{student.currentLevel}</Badge>
                      </TableCell>
                      <TableCell>{student.assessmentsCompleted}</TableCell>
                      <TableCell>
                        <Badge>{student.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Assessments</CardTitle>
              <CardDescription>Latest submissions across the platform</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Step</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Level</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assessments.slice(0, 15).map((a) => (
                    <TableRow key={a.id}>
                      <TableCell>{a.userName}</TableCell>
                      <TableCell>Step {a.step}</TableCell>
                      <TableCell>{a.score}%</TableCell>
                      <TableCell>
                        <Badge variant="outline">{a.level}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
