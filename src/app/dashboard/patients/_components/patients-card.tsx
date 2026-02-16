"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

const patients = [
    { id: "P-001", name: "Ahmed Khan", age: 45, gender: "Male", lastVisit: "2024-02-15", status: "stable" },
    { id: "P-002", name: "Sara Ali", age: 28, gender: "Female", lastVisit: "2024-02-16", status: "follow-up" },
    { id: "P-003", name: "Rizwan Shah", age: 52, gender: "Male", lastVisit: "2024-02-10", status: "urgent" },
    { id: "P-004", name: "Fatima Noor", age: 34, gender: "Female", lastVisit: "2024-02-14", status: "stable" },
    { id: "P-005", name: "Bilal Ahmed", age: 19, gender: "Male", lastVisit: "2024-02-15", status: "stable" },
]

const PatientsCard = () => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Patients</CardTitle>
                <CardDescription>Manage and view all your registered patients</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Age</TableHead>
                            <TableHead>Gender</TableHead>
                            <TableHead>Last Visit</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {patients.map((patient) => (
                            <TableRow key={patient.id}>
                                <TableCell className="font-mono font-medium">{patient.id}</TableCell>
                                <TableCell>{patient.name}</TableCell>
                                <TableCell>{patient.age}</TableCell>
                                <TableCell>{patient.gender}</TableCell>
                                <TableCell>{patient.lastVisit}</TableCell>
                                <TableCell>
                                    <Badge variant={
                                        patient.status === 'urgent' ? 'destructive' :
                                            patient.status === 'follow-up' ? 'secondary' : 'outline'
                                    }>
                                        {patient.status}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}

export default PatientsCard
