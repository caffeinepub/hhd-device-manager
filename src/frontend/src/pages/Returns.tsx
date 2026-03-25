import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { AlertTriangle, Loader2, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { HandoverRecord } from "../backend";
import type { Condition } from "../backend";
import { useActiveHandovers, useMarkReturn } from "../hooks/useQueries";

const shiftLabel: Record<string, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  night: "Night",
};

export function Returns() {
  const { data: activeHandovers = [], isLoading } = useActiveHandovers();
  const markReturn = useMarkReturn();

  const [selectedHandover, setSelectedHandover] =
    useState<HandoverRecord | null>(null);
  const [returnForm, setReturnForm] = useState({ condition: "", notes: "" });

  async function handleReturn(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedHandover || !returnForm.condition) {
      toast.error("Please select return condition");
      return;
    }
    try {
      await markReturn.mutateAsync({
        handoverId: selectedHandover.id,
        condition: returnForm.condition as Condition,
        returnNotes: returnForm.notes || null,
        returnedAt: new Date().toISOString().split("T")[0],
      });
      toast.success("Device return recorded successfully");
      setSelectedHandover(null);
      setReturnForm({ condition: "", notes: "" });
    } catch (err) {
      toast.error(`Failed: ${err}`);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Returns</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Process device returns from employees
        </p>
      </div>

      <Card className="shadow-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <AlertTriangle
              className="w-4 h-4"
              style={{ color: "oklch(0.58 0.19 26)" }}
            />
            Pending Returns ({activeHandovers.length})
            {activeHandovers.length > 0 && (
              <Badge
                className="ml-auto text-[10px]"
                style={{
                  background: "oklch(0.95 0.05 26)",
                  color: "oklch(0.45 0.15 26)",
                }}
              >
                {activeHandovers.length} outstanding
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div
              data-ocid="returns.loading_state"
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
                  <TableHead className="text-xs py-2">Serial No</TableHead>
                  <TableHead className="text-xs py-2">Employee ID</TableHead>
                  <TableHead className="text-xs py-2">Department</TableHead>
                  <TableHead className="text-xs py-2">Shift</TableHead>
                  <TableHead className="text-xs py-2">Date</TableHead>
                  <TableHead className="text-xs py-2">Condition</TableHead>
                  <TableHead className="text-xs py-2">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeHandovers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center text-xs text-muted-foreground py-8"
                      data-ocid="returns.empty_state"
                    >
                      All devices have been returned ✓
                    </TableCell>
                  </TableRow>
                ) : (
                  activeHandovers.map((h, i) => (
                    <TableRow
                      key={String(h.id)}
                      data-ocid={`returns.item.${i + 1}`}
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
                      <TableCell className="text-xs py-2 capitalize">
                        {h.conditionAtHandover}
                      </TableCell>
                      <TableCell className="py-2">
                        <Button
                          data-ocid={`returns.return_button.${i + 1}`}
                          size="sm"
                          className="h-7 text-xs font-semibold"
                          style={{
                            background: "oklch(0.48 0.09 195)",
                            color: "oklch(1 0 0)",
                          }}
                          onClick={() => {
                            setSelectedHandover(h);
                            setReturnForm({ condition: "", notes: "" });
                          }}
                        >
                          <RotateCcw className="w-3 h-3 mr-1" />
                          Return
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Return Modal */}
      <Dialog
        open={!!selectedHandover}
        onOpenChange={(open) => !open && setSelectedHandover(null)}
      >
        <DialogContent data-ocid="returns.dialog">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">
              Process Device Return
            </DialogTitle>
          </DialogHeader>
          {selectedHandover && (
            <div className="space-y-1 text-sm text-muted-foreground mb-2">
              <p>
                <span className="font-medium text-foreground">Serial:</span>{" "}
                {selectedHandover.deviceSerial}
              </p>
              <p>
                <span className="font-medium text-foreground">Employee:</span>{" "}
                {selectedHandover.employeeId}
              </p>
              <p>
                <span className="font-medium text-foreground">Department:</span>{" "}
                {selectedHandover.department}
              </p>
            </div>
          )}
          <form onSubmit={handleReturn} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Return Condition *</Label>
              <Select
                value={returnForm.condition}
                onValueChange={(v) =>
                  setReturnForm((p) => ({ ...p, condition: v }))
                }
              >
                <SelectTrigger data-ocid="returns.condition.select">
                  <SelectValue placeholder="Select condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="fair">Fair</SelectItem>
                  <SelectItem value="damaged">Damaged</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Return Notes</Label>
              <Textarea
                data-ocid="returns.notes.textarea"
                value={returnForm.notes}
                onChange={(e) =>
                  setReturnForm((p) => ({ ...p, notes: e.target.value }))
                }
                placeholder="Notes about device condition on return..."
                className="resize-none h-20"
              />
            </div>
            <DialogFooter>
              <Button
                data-ocid="returns.cancel_button"
                type="button"
                variant="outline"
                onClick={() => setSelectedHandover(null)}
              >
                Cancel
              </Button>
              <Button
                data-ocid="returns.confirm_button"
                type="submit"
                disabled={markReturn.isPending}
                style={{
                  background: "oklch(0.48 0.09 195)",
                  color: "oklch(1 0 0)",
                }}
              >
                {markReturn.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Confirm Return
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
