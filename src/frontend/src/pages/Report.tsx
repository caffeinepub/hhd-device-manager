import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FileBarChart, Loader2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useAllHandovers } from "../hooks/useQueries";

const shiftLabel: Record<string, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  night: "Night",
};

const DEPARTMENTS = [
  "",
  "Warehouse",
  "Logistics",
  "Operations",
  "IT",
  "Security",
  "HR",
];

export function Report() {
  const { data: allHandovers = [], isLoading } = useAllHandovers();
  const [filterDate, setFilterDate] = useState("");
  const [filterShift, setFilterShift] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const filtered = useMemo(() => {
    return allHandovers.filter((h) => {
      if (filterDate && h.date !== filterDate) return false;
      if (filterShift && h.shift !== filterShift) return false;
      if (filterDept && h.department !== filterDept) return false;
      if (filterStatus === "returned" && !h.isReturned) return false;
      if (filterStatus === "active" && h.isReturned) return false;
      return true;
    });
  }, [allHandovers, filterDate, filterShift, filterDept, filterStatus]);

  function clearFilters() {
    setFilterDate("");
    setFilterShift("");
    setFilterDept("");
    setFilterStatus("");
  }

  const hasFilters = filterDate || filterShift || filterDept || filterStatus;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Report</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Full handover history with filters
        </p>
      </div>

      {/* Filters */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <FileBarChart
              className="w-4 h-4"
              style={{ color: "oklch(0.48 0.09 195)" }}
            />
            Filter Records
            {hasFilters && (
              <Button
                data-ocid="report.clear_filter.button"
                variant="ghost"
                size="sm"
                className="ml-auto h-6 text-xs"
                onClick={clearFilters}
              >
                <X className="w-3 h-3 mr-1" /> Clear
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Date</Label>
              <Input
                data-ocid="report.date.input"
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Shift</Label>
              <Select value={filterShift} onValueChange={setFilterShift}>
                <SelectTrigger
                  data-ocid="report.shift.select"
                  className="h-8 text-xs"
                >
                  <SelectValue placeholder="All shifts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All shifts</SelectItem>
                  <SelectItem value="morning">Morning</SelectItem>
                  <SelectItem value="afternoon">Afternoon</SelectItem>
                  <SelectItem value="night">Night</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Department</Label>
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger
                  data-ocid="report.department.select"
                  className="h-8 text-xs"
                >
                  <SelectValue placeholder="All departments" />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d || "All departments"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger
                  data-ocid="report.status.select"
                  className="h-8 text-xs"
                >
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All statuses</SelectItem>
                  <SelectItem value="active">Active (Unreturned)</SelectItem>
                  <SelectItem value="returned">Returned</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">
            Results ({filtered.length} records)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div
              data-ocid="report.loading_state"
              className="flex justify-center py-12"
            >
              <Loader2
                className="w-6 h-6 animate-spin"
                style={{ color: "oklch(0.48 0.09 195)" }}
              />
            </div>
          ) : (
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="text-xs py-2">ID</TableHead>
                    <TableHead className="text-xs py-2">Date</TableHead>
                    <TableHead className="text-xs py-2">Serial No</TableHead>
                    <TableHead className="text-xs py-2">Employee</TableHead>
                    <TableHead className="text-xs py-2">Department</TableHead>
                    <TableHead className="text-xs py-2">Shift</TableHead>
                    <TableHead className="text-xs py-2">Condition</TableHead>
                    <TableHead className="text-xs py-2">Status</TableHead>
                    <TableHead className="text-xs py-2">Return Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={9}
                        className="text-center text-xs text-muted-foreground py-8"
                        data-ocid="report.empty_state"
                      >
                        No records match the selected filters
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((h, i) => (
                      <TableRow
                        key={String(h.id)}
                        data-ocid={`report.item.${i + 1}`}
                        className="border-border"
                        style={
                          !h.isReturned
                            ? { background: "oklch(0.98 0.01 26)" }
                            : {}
                        }
                      >
                        <TableCell className="text-xs font-mono py-2">
                          {String(h.id)}
                        </TableCell>
                        <TableCell className="text-xs py-2">{h.date}</TableCell>
                        <TableCell className="text-xs font-mono py-2">
                          {h.deviceSerial}
                        </TableCell>
                        <TableCell className="text-xs py-2">
                          {h.employeeId}
                        </TableCell>
                        <TableCell className="text-xs py-2">
                          {h.department}
                        </TableCell>
                        <TableCell className="text-xs py-2">
                          {shiftLabel[h.shift]}
                        </TableCell>
                        <TableCell className="text-xs py-2 capitalize">
                          {h.conditionAtHandover}
                        </TableCell>
                        <TableCell className="text-xs py-2">
                          <Badge
                            className="text-[10px] font-semibold"
                            style={
                              h.isReturned
                                ? {
                                    background: "oklch(0.95 0.05 145)",
                                    color: "oklch(0.4 0.15 145)",
                                  }
                                : {
                                    background: "oklch(0.95 0.05 26)",
                                    color: "oklch(0.45 0.15 26)",
                                  }
                            }
                          >
                            {h.isReturned ? "Returned" : "Unreturned"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs py-2">
                          {h.returnedAt || "—"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
