"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Award,
  BookOpen,
  Download,
  Filter,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  TrendingUp,
  Users,
} from "lucide-react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { authFetch, logoutAndRedirect } from "@/lib/client-auth"

interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  role: "student" | "supervisor" | "admin"
  currentLevel: string
  lastActive: string
  status: string
  assessmentsCompleted: number
}

interface Assessment {
  id: string
  userId: string
  userName: string
  step: number
  score: number
  level: string
  completedAt: string
  status: "passed" | "failed"
}

interface DashboardStats {
  totalUsers: number
  totalAssessments: number
  totalCertificates: number
  averageScore: number
  activeUsers: number
  completionRate: number
}

interface SettingsState {
  assessmentMinutesPerQuestion: number
  questionsPerAssessment: number
  allowStep1Retake: boolean
  supportEmail: string
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalAssessments: 0,
    totalCertificates: 0,
    averageScore: 0,
    activeUsers: 0,
    completionRate: 0,
  })
  const [users, setUsers] = useState<User[]>([])
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [levelDistribution, setLevelDistribution] = useState<Array<{ level: string; count: number }>>([])
  const [stepDistribution, setStepDistribution] = useState<Array<{ step: string; count: number }>>([])
  const [settings, setSettings] = useState<SettingsState>({
    assessmentMinutesPerQuestion: 1,
    questionsPerAssessment: 44,
    allowStep1Retake: false,
    supportEmail: "support@testschool.com",
  })
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRole, setFilterRole] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)
  const [message, setMessage] = useState("")
  const [showAddUser, setShowAddUser] = useState(false)
  const [newUser, setNewUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "student",
  })

  const loadDashboard = async () => {
    const response = await authFetch("/api/admin/overview")
    const data = await response.json()
    if (!response.ok) throw new Error(data.message || "Failed to load admin data")
    setStats(data.stats)
    setUsers(data.users || [])
    setAssessments(data.assessments || [])
    setLevelDistribution(data.analytics?.levelDistribution || [])
    setStepDistribution(data.analytics?.stepDistribution || [])
  }

  const loadSettings = async () => {
    const response = await authFetch("/api/settings")
    const data = await response.json()
    if (response.ok) setSettings(data)
  }

  useEffect(() => {
    const load = async () => {
      try {
        await Promise.all([loadDashboard(), loadSettings()])
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Failed to load dashboard")
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const filteredUsers = useMemo(
    () =>
      users.filter((user) => {
        const matchesSearch = `${user.firstName} ${user.lastName} ${user.email}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
        const matchesRole = filterRole === "all" || user.role === filterRole
        return matchesSearch && matchesRole
      }),
    [users, searchTerm, filterRole],
  )

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage))
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const exportUsers = () => {
    const header = "firstName,lastName,email,role,currentLevel,status,assessmentsCompleted\n"
    const rows = filteredUsers
      .map(
        (u) =>
          `${u.firstName},${u.lastName},${u.email},${u.role},${u.currentLevel},${u.status},${u.assessmentsCompleted}`,
      )
      .join("\n")
    const blob = new Blob([header + rows], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "test_school_users.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  const createUser = async () => {
    const response = await authFetch("/api/admin/users", {
      method: "POST",
      body: JSON.stringify(newUser),
    })
    const data = await response.json()
    if (!response.ok) {
      setMessage(data.message || "Failed to create user")
      return
    }
    setMessage("User created successfully")
    setShowAddUser(false)
    setNewUser({ firstName: "", lastName: "", email: "", password: "", role: "student" })
    await loadDashboard()
  }

  const deleteUser = async (id: string) => {
    const response = await authFetch(`/api/admin/users?id=${id}`, { method: "DELETE" })
    const data = await response.json()
    if (!response.ok) {
      setMessage(data.message || "Failed to delete user")
      return
    }
    setMessage("User deleted")
    await loadDashboard()
  }

  const saveSettings = async () => {
    const response = await authFetch("/api/settings", {
      method: "PUT",
      body: JSON.stringify(settings),
    })
    const data = await response.json()
    if (!response.ok) {
      setMessage(data.message || "Failed to save settings")
      return
    }
    setMessage("Settings saved")
    setSettings(data.settings)
  }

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
              <span className="text-xl font-bold text-gray-900">Test_School Admin</span>
            </div>
            <Button variant="outline" size="sm" onClick={logoutAndRedirect}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage users, assessments, and monitor platform performance</p>
          {message && <p className="mt-2 text-sm text-blue-700">{message}</p>}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">{stats.activeUsers} active users</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Assessments</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalAssessments.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">{stats.completionRate}% pass rate</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Certificates</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCertificates.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Issued certificates</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageScore}%</div>
              <p className="text-xs text-muted-foreground">Platform average</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="users" className="space-y-6">
          <TabsList>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="assessments">Assessments</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center gap-4 flex-wrap">
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>Manage platform users and their permissions</CardDescription>
                  </div>
                  <Button onClick={() => setShowAddUser((v) => !v)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add User
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {showAddUser && (
                  <div className="grid md:grid-cols-5 gap-3 mb-6 p-4 border rounded-lg bg-gray-50">
                    <Input
                      placeholder="First name"
                      value={newUser.firstName}
                      onChange={(e) => setNewUser((p) => ({ ...p, firstName: e.target.value }))}
                    />
                    <Input
                      placeholder="Last name"
                      value={newUser.lastName}
                      onChange={(e) => setNewUser((p) => ({ ...p, lastName: e.target.value }))}
                    />
                    <Input
                      placeholder="Email"
                      value={newUser.email}
                      onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))}
                    />
                    <Input
                      placeholder="Password"
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))}
                    />
                    <div className="flex gap-2">
                      <Select value={newUser.role} onValueChange={(role) => setNewUser((p) => ({ ...p, role }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="student">Student</SelectItem>
                          <SelectItem value="supervisor">Supervisor</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button onClick={createUser}>Save</Button>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value)
                        setCurrentPage(1)
                      }}
                      className="pl-10"
                    />
                  </div>
                  <Select
                    value={filterRole}
                    onValueChange={(v) => {
                      setFilterRole(v)
                      setCurrentPage(1)
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-48">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Filter by role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="student">Students</SelectItem>
                      <SelectItem value="supervisor">Supervisors</SelectItem>
                      <SelectItem value="admin">Admins</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" onClick={exportUsers}>
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Current Level</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Last Active</TableHead>
                        <TableHead>Assessments</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="font-medium">
                              {user.firstName} {user.lastName}
                            </div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                          </TableCell>
                          <TableCell>
                            <Badge>{user.role}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{user.currentLevel}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge>{user.status}</Badge>
                          </TableCell>
                          <TableCell>{new Date(user.lastActive).toLocaleDateString()}</TableCell>
                          <TableCell>{user.assessmentsCompleted}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem className="text-red-600" onClick={() => deleteUser(user.id)}>
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete User
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex items-center justify-between mt-6">
                  <div className="text-sm text-gray-500">
                    Showing {filteredUsers.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to{" "}
                    {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length} users
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="assessments">
            <Card>
              <CardHeader>
                <CardTitle>Assessment Management</CardTitle>
                <CardDescription>Monitor recent platform assessments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Step</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Level</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Completed</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {assessments.slice(0, 20).map((assessment) => (
                        <TableRow key={assessment.id}>
                          <TableCell>{assessment.userName}</TableCell>
                          <TableCell>
                            <Badge variant="outline">Step {assessment.step}</Badge>
                          </TableCell>
                          <TableCell>{assessment.score}%</TableCell>
                          <TableCell>
                            <Badge variant="outline">{assessment.level}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge>{assessment.status}</Badge>
                          </TableCell>
                          <TableCell>{new Date(assessment.completedAt).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Level Distribution</CardTitle>
                  <CardDescription>Current competency levels across users</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={levelDistribution}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="level" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#2563eb" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Assessments by Step</CardTitle>
                  <CardDescription>Volume of submissions for each assessment step</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stepDistribution}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="step" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#059669" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Platform Settings</CardTitle>
                <CardDescription>Configure assessment timing and support details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 max-w-xl">
                <div className="space-y-2">
                  <Label htmlFor="minutes">Minutes per question</Label>
                  <Input
                    id="minutes"
                    type="number"
                    min={1}
                    value={settings.assessmentMinutesPerQuestion}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, assessmentMinutesPerQuestion: Number(e.target.value) }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="questions">Questions per assessment</Label>
                  <Input
                    id="questions"
                    type="number"
                    min={1}
                    value={settings.questionsPerAssessment}
                    onChange={(e) => setSettings((p) => ({ ...p, questionsPerAssessment: Number(e.target.value) }))}
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <Label htmlFor="retake">Allow Step 1 retake</Label>
                    <p className="text-sm text-gray-500">When enabled, failed Step 1 learners may retry</p>
                  </div>
                  <Switch
                    id="retake"
                    checked={settings.allowStep1Retake}
                    onCheckedChange={(checked) => setSettings((p) => ({ ...p, allowStep1Retake: checked }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="supportEmail">Support email</Label>
                  <Input
                    id="supportEmail"
                    type="email"
                    value={settings.supportEmail}
                    onChange={(e) => setSettings((p) => ({ ...p, supportEmail: e.target.value }))}
                  />
                </div>
                <Button onClick={saveSettings}>Save Settings</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
