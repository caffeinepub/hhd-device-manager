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
import { Textarea } from "@/components/ui/textarea";
import { ArrowRightLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Condition, Shift } from "../backend";
import { useRecordHandover } from "../hooks/useQueries";

export function Handover() {
  const today = new Date().toISOString().split("T")[0];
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

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold text-foreground">New Handover</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Register a device handover to an employee
        </p>
      </div>

      <Card className="shadow-card border-border">
        <CardHeader className="pb-4">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <ArrowRightLeft
              className="w-4 h-4"
              style={{ color: "oklch(0.48 0.09 195)" }}
            />
            Handover Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Employee ID *</Label>
                <Input
                  data-ocid="handover_page.employeeid.input"
                  value={form.employeeId}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, employeeId: e.target.value }))
                  }
                  placeholder="EMP-001"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">
                  Device Serial No *
                </Label>
                <Input
                  data-ocid="handover_page.serial.input"
                  value={form.deviceSerial}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, deviceSerial: e.target.value }))
                  }
                  placeholder="HHD-SN-0001"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Shift *</Label>
                <Select
                  value={form.shift}
                  onValueChange={(v) => setForm((p) => ({ ...p, shift: v }))}
                >
                  <SelectTrigger data-ocid="handover_page.shift.select">
                    <SelectValue placeholder="Select shift" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="morning">Morning</SelectItem>
                    <SelectItem value="afternoon">Afternoon</SelectItem>
                    <SelectItem value="night">Night</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Department *</Label>
                <Input
                  data-ocid="handover_page.department.input"
                  value={form.department}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, department: e.target.value }))
                  }
                  placeholder="Warehouse"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Date</Label>
                <Input
                  data-ocid="handover_page.date.input"
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, date: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">
                  Condition at Handover *
                </Label>
                <Select
                  value={form.condition}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, condition: v }))
                  }
                >
                  <SelectTrigger data-ocid="handover_page.condition.select">
                    <SelectValue placeholder="Select condition" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="good">Good</SelectItem>
                    <SelectItem value="fair">Fair</SelectItem>
                    <SelectItem value="damaged">Damaged</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Notes</Label>
              <Textarea
                data-ocid="handover_page.notes.textarea"
                value={form.notes}
                onChange={(e) =>
                  setForm((p) => ({ ...p, notes: e.target.value }))
                }
                placeholder="Optional notes about this handover..."
                className="resize-none h-24"
              />
            </div>
            <Button
              data-ocid="handover_page.submit_button"
              type="submit"
              disabled={recordHandover.isPending}
              className="w-full font-semibold"
              style={{
                background: "oklch(0.48 0.09 195)",
                color: "oklch(1 0 0)",
              }}
            >
              {recordHandover.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Register Handover
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
