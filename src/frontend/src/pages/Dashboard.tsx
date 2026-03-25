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
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle,
  CheckCircle,
  Loader2,
  Plus,
  Smartphone,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Condition, Shift } from "../backend";
import type { Page } from "../components/Sidebar";
import {
  useActiveHandovers,
  useAllDevices,
  useAllHandovers,
  useRecordHandover,
} from "../hooks/useQueries";

const shiftLabel: Record<string, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  night: "Night",
};

const conditionColors: Record<string, string> = {
  good: "oklch(0.72 0.20 145)",
  fair: "oklch(0.78 0.15 72)",
  damaged: "oklch(0.58 0.19 26)",
};

interface DashboardProps {
  onNavigate: (page: Page) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const today = new Date().toISOString().split("T")[0];
  const { data: allHandovers = [], isLoading: allLoading } = useAllHandovers();
  const { data: activeHandovers = [] } = useActiveHandovers();
  const { data: allDevices = [] } = useAllDevices();
  const recordHandover = useRecordHandover();

  const [form, setForm] = useState({
    employeeId: "",
    deviceSerial: "",
    shift: "",
    department: "",
    date: today,
    condition: "",
    notes: "",
  });

  const totalDevices = allDevices.length;
  const handedOut = allDevices.filter((d) => d.status === "handedOut").length;
  const unreturned = activeHandovers.length;
  const activeEmployees = new Set(activeHandovers.map((h) => h.employeeId))
    .size;
  const todayHandovers = allHandovers.filter((h) => h.date === today);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !form.employeeId ||
      !form.deviceSerial ||
      !form.shift ||
      !form.department ||
      !form.condition
    ) {
      toast.error("Please fill all required fields");
      return;
    }
    try {
      await recordHandover.mutateAsync({
        id: 0n,
        date: form.date,
        isReturned: false,
        shift: form.shift as Shift,
        employeeId: form.employeeId,
        department: form.department,
        deviceSerial: form.deviceSerial,
        conditionAtHandover: form.condition as Condition,
        returnNotes: form.notes || undefined,
      });
      toast.success("Handover recorded successfully");
      setForm({
        employeeId: "",
        deviceSerial: "",
        shift: "",
        department: "",
        date: today,
        condition: "",
        notes: "",
      });
    } catch (err) {
      toast.error(`Failed: ${err}`);
    }
  }

  const statCards = [
    {
      label: "Total Devices",
      value: totalDevices,
      icon: Smartphone,
      color: "oklch(0.48 0.09 195)",
      bg: "oklch(0.93 0.03 200)",
    },
    {
      label: "Devices Handed Out",
      value: handedOut,
      icon: CheckCircle,
      color: "oklch(0.72 0.20 145)",
      bg: "oklch(0.95 0.05 145)",
    },
    {
      label: "Unreturned Devices",
      value: unreturned,
      icon: AlertTriangle,
      color: "oklch(0.58 0.19 26)",
      bg: "oklch(0.95 0.05 26)",
    },
    {
      label: "Active Employees",
      value: activeEmployees,
      icon: Users,
      color: "oklch(0.48 0.09 195)",
      bg: "oklch(0.93 0.03 200)",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Welcome, Administrator{" "}
          <span className="mx-1.5 text-muted-foreground/50">•</span>
          {
            shiftLabel[
              new Date().getHours() < 12
                ? "morning"
                : new Date().getHours() < 18
                  ? "afternoon"
                  : "night"
            ]
          }{" "}
          Shift
          <span className="mx-1.5 text-muted-foreground/50">•</span>
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.label}
              data-ocid={`stat.card.${i + 1}`}
              className="shadow-card border-border"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      {card.label}
                    </p>
                    <p
                      className="text-3xl font-bold mt-1"
                      style={{ color: card.color }}
                    >
                      {allLoading ? (
                        <Loader2 className="w-6 h-6 animate-spin inline" />
                      ) : (
                        card.value
                      )}
                    </p>
                  </div>
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: card.bg }}
                  >
                    <Icon className="w-5 h-5" style={{ color: card.color }} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <h2 className="text-lg font-semibold text-foreground">
        Daily Device Overview
      </h2>

      {/* Two column layout */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        {/* Handover Form */}
        <Card className="xl:col-span-2 shadow-card border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Plus
                className="w-4 h-4"
                style={{ color: "oklch(0.48 0.09 195)" }}
              />
              Log New Handover
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-medium">Employee ID *</Label>
                  <Input
                    data-ocid="handover.employeeid.input"
                    value={form.employeeId}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, employeeId: e.target.value }))
                    }
                    placeholder="EMP-001"
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-medium">
                    Device Serial No *
                  </Label>
                  <Input
                    data-ocid="handover.serial.input"
                    value={form.deviceSerial}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, deviceSerial: e.target.value }))
                    }
                    placeholder="HHD-SN-0001"
                    className="h-8 text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-medium">Shift *</Label>
                  <Select
                    value={form.shift}
                    onValueChange={(v) => setForm((p) => ({ ...p, shift: v }))}
                  >
                    <SelectTrigger
                      data-ocid="handover.shift.select"
                      className="h-8 text-xs"
                    >
                      <SelectValue placeholder="Select shift" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="morning">Morning</SelectItem>
                      <SelectItem value="afternoon">Afternoon</SelectItem>
                      <SelectItem value="night">Night</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-medium">Department *</Label>
                  <Input
                    data-ocid="handover.department.input"
                    value={form.department}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, department: e.target.value }))
                    }
                    placeholder="Warehouse"
                    className="h-8 text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-medium">Date</Label>
                  <Input
                    data-ocid="handover.date.input"
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, date: e.target.value }))
                    }
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-medium">Condition *</Label>
                  <Select
                    value={form.condition}
                    onValueChange={(v) =>
                      setForm((p) => ({ ...p, condition: v }))
                    }
                  >
                    <SelectTrigger
                      data-ocid="handover.condition.select"
                      className="h-8 text-xs"
                    >
                      <SelectValue placeholder="Condition" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="fair">Fair</SelectItem>
                      <SelectItem value="damaged">Damaged</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Notes</Label>
                <Textarea
                  data-ocid="handover.notes.textarea"
                  value={form.notes}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, notes: e.target.value }))
                  }
                  placeholder="Optional notes..."
                  className="text-xs resize-none h-16"
                />
              </div>
              <Button
                data-ocid="handover.submit_button"
                type="submit"
                disabled={recordHandover.isPending}
                className="w-full h-9 text-xs font-semibold"
                style={{
                  background: "oklch(0.48 0.09 195)",
                  color: "oklch(1 0 0)",
                }}
              >
                {recordHandover.isPending ? (
                  <Loader2 className="w-3 h-3 animate-spin mr-2" />
                ) : null}
                Register Handover
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Recent Handover Log */}
        <Card className="xl:col-span-3 shadow-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">
              Recent Handover Log (Today)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="text-xs py-2">Serial No</TableHead>
                    <TableHead className="text-xs py-2">Employee</TableHead>
                    <TableHead className="text-xs py-2">Dept</TableHead>
                    <TableHead className="text-xs py-2">Shift</TableHead>
                    <TableHead className="text-xs py-2">Condition</TableHead>
                    <TableHead className="text-xs py-2">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {todayHandovers.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center text-xs text-muted-foreground py-8"
                        data-ocid="handover.log.empty_state"
                      >
                        No handovers recorded today
                      </TableCell>
                    </TableRow>
                  ) : (
                    todayHandovers.slice(0, 8).map((h, i) => (
                      <TableRow
                        key={String(h.id)}
                        data-ocid={`handover.log.item.${i + 1}`}
                        className="border-border"
                      >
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
                        <TableCell className="text-xs py-2">
                          <span
                            className="font-medium"
                            style={{
                              color: conditionColors[h.conditionAtHandover],
                            }}
                          >
                            {h.conditionAtHandover}
                          </span>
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
                                    background: "oklch(0.95 0.03 200)",
                                    color: "oklch(0.41 0.08 195)",
                                  }
                            }
                          >
                            {h.isReturned ? "Returned" : "Active"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Unreturned Devices Summary */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <AlertTriangle
              className="w-4 h-4"
              style={{ color: "oklch(0.58 0.19 26)" }}
            />
            Unreturned Devices Summary (Overdue)
            {unreturned > 0 && (
              <Badge
                style={{
                  background: "oklch(0.95 0.05 26)",
                  color: "oklch(0.45 0.15 26)",
                }}
                className="text-[10px] ml-auto"
              >
                {unreturned} pending
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border">
                <TableHead className="text-xs py-2">Serial No</TableHead>
                <TableHead className="text-xs py-2">Employee ID</TableHead>
                <TableHead className="text-xs py-2">Department</TableHead>
                <TableHead className="text-xs py-2">Shift</TableHead>
                <TableHead className="text-xs py-2">Date</TableHead>
                <TableHead className="text-xs py-2">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeHandovers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center text-xs text-muted-foreground py-8"
                    data-ocid="unreturned.empty_state"
                  >
                    All devices have been returned ✓
                  </TableCell>
                </TableRow>
              ) : (
                activeHandovers.slice(0, 5).map((h, i) => (
                  <TableRow
                    key={String(h.id)}
                    data-ocid={`unreturned.item.${i + 1}`}
                    className="border-border"
                  >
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
                    <TableCell className="text-xs py-2">{h.date}</TableCell>
                    <TableCell className="text-xs py-2">
                      <button
                        type="button"
                        onClick={() => onNavigate("returns")}
                        className="text-xs font-medium px-2 py-1 rounded"
                        style={{
                          color: "oklch(0.48 0.09 195)",
                          background: "oklch(0.93 0.03 200)",
                        }}
                      >
                        Process Return
                      </button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
