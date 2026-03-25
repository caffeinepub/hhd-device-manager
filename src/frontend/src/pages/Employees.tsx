import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Plus, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAddEmployee, useEmployeesByDepartment } from "../hooks/useQueries";

const DEPARTMENTS = [
  "Warehouse",
  "Logistics",
  "Operations",
  "IT",
  "Security",
  "HR",
];

interface EmployeesProps {
  searchValue: string;
}

export function Employees({ searchValue }: EmployeesProps) {
  const [selectedDept, setSelectedDept] = useState(DEPARTMENTS[0]);
  const { data: employees = [], isLoading } =
    useEmployeesByDepartment(selectedDept);
  const addEmployee = useAddEmployee();
  const [form, setForm] = useState({
    employeeId: "",
    name: "",
    department: selectedDept,
  });

  const filtered = employees.filter(
    (e) =>
      e.employeeId.toLowerCase().includes(searchValue.toLowerCase()) ||
      e.name.toLowerCase().includes(searchValue.toLowerCase()),
  );

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.employeeId || !form.name || !form.department) {
      toast.error("All fields are required");
      return;
    }
    try {
      await addEmployee.mutateAsync(form);
      toast.success("Employee added successfully");
      setForm((p) => ({ ...p, employeeId: "", name: "" }));
    } catch (err) {
      toast.error(`Failed: ${err}`);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Employees</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage employee records by department
        </p>
      </div>

      {/* Department tabs */}
      <div className="flex gap-2 flex-wrap">
        {DEPARTMENTS.map((dept) => (
          <button
            type="button"
            key={dept}
            data-ocid={`employees.${dept.toLowerCase()}.tab`}
            onClick={() => {
              setSelectedDept(dept);
              setForm((p) => ({ ...p, department: dept }));
            }}
            className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all"
            style={
              selectedDept === dept
                ? { background: "oklch(0.48 0.09 195)", color: "oklch(1 0 0)" }
                : {
                    background: "oklch(0.93 0.03 200)",
                    color: "oklch(0.41 0.08 195)",
                  }
            }
          >
            {dept}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Add Employee Form */}
        <Card className="xl:col-span-1 shadow-card border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Plus
                className="w-4 h-4"
                style={{ color: "oklch(0.48 0.09 195)" }}
              />
              Add Employee
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs font-medium">Employee ID *</Label>
                <Input
                  data-ocid="employee.id.input"
                  value={form.employeeId}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, employeeId: e.target.value }))
                  }
                  placeholder="EMP-001"
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Full Name *</Label>
                <Input
                  data-ocid="employee.name.input"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="John Smith"
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Department</Label>
                <Input
                  data-ocid="employee.department.input"
                  value={form.department}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, department: e.target.value }))
                  }
                  placeholder="Warehouse"
                  className="h-8 text-xs"
                />
              </div>
              <Button
                data-ocid="employee.add_button"
                type="submit"
                disabled={addEmployee.isPending}
                className="w-full h-9 text-xs font-semibold"
                style={{
                  background: "oklch(0.48 0.09 195)",
                  color: "oklch(1 0 0)",
                }}
              >
                {addEmployee.isPending ? (
                  <Loader2 className="w-3 h-3 animate-spin mr-2" />
                ) : null}
                Add Employee
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Employee List */}
        <Card className="xl:col-span-3 shadow-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Users
                className="w-4 h-4"
                style={{ color: "oklch(0.48 0.09 195)" }}
              />
              {selectedDept} Department ({filtered.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div
                data-ocid="employees.loading_state"
                className="flex justify-center py-12"
              >
                <Loader2
                  className="w-6 h-6 animate-spin"
                  style={{ color: "oklch(0.48 0.09 195)" }}
                />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="text-xs py-2">Employee ID</TableHead>
                    <TableHead className="text-xs py-2">Name</TableHead>
                    <TableHead className="text-xs py-2">Department</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        className="text-center text-xs text-muted-foreground py-8"
                        data-ocid="employees.empty_state"
                      >
                        No employees in {selectedDept}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((emp, i) => (
                      <TableRow
                        key={emp.employeeId}
                        data-ocid={`employees.item.${i + 1}`}
                        className="border-border"
                      >
                        <TableCell className="text-xs font-mono py-2">
                          {emp.employeeId}
                        </TableCell>
                        <TableCell className="text-xs font-medium py-2">
                          {emp.name}
                        </TableCell>
                        <TableCell className="text-xs py-2">
                          {emp.department}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
