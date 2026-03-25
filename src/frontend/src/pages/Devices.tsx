import { Badge } from "@/components/ui/badge";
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
import { Loader2, Plus, Smartphone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAddDevice, useAllDevices } from "../hooks/useQueries";

const statusColors: Record<
  string,
  { bg: string; text: string; label: string }
> = {
  available: {
    bg: "oklch(0.95 0.05 145)",
    text: "oklch(0.4 0.15 145)",
    label: "Available",
  },
  handedOut: {
    bg: "oklch(0.93 0.03 200)",
    text: "oklch(0.41 0.08 195)",
    label: "Handed Out",
  },
  damaged: {
    bg: "oklch(0.95 0.05 26)",
    text: "oklch(0.45 0.15 26)",
    label: "Damaged",
  },
};

interface DevicesProps {
  searchValue: string;
}

export function Devices({ searchValue }: DevicesProps) {
  const { data: devices = [], isLoading } = useAllDevices();
  const addDevice = useAddDevice();
  const [form, setForm] = useState({ serialNumber: "", department: "" });

  const filtered = devices.filter(
    (d) =>
      d.serialNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
      d.department.toLowerCase().includes(searchValue.toLowerCase()),
  );

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.serialNumber || !form.department) {
      toast.error("Serial number and department are required");
      return;
    }
    try {
      await addDevice.mutateAsync(form);
      toast.success("Device added successfully");
      setForm({ serialNumber: "", department: "" });
    } catch (err) {
      toast.error(`Failed: ${err}`);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Devices</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage HHD device inventory
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Add Device Form */}
        <Card className="xl:col-span-1 shadow-card border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Plus
                className="w-4 h-4"
                style={{ color: "oklch(0.48 0.09 195)" }}
              />
              Add New Device
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs font-medium">Serial Number *</Label>
                <Input
                  data-ocid="device.serial.input"
                  value={form.serialNumber}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, serialNumber: e.target.value }))
                  }
                  placeholder="HHD-SN-0001"
                  className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-medium">Department *</Label>
                <Input
                  data-ocid="device.department.input"
                  value={form.department}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, department: e.target.value }))
                  }
                  placeholder="Warehouse"
                  className="h-8 text-xs"
                />
              </div>
              <Button
                data-ocid="device.add_button"
                type="submit"
                disabled={addDevice.isPending}
                className="w-full h-9 text-xs font-semibold"
                style={{
                  background: "oklch(0.48 0.09 195)",
                  color: "oklch(1 0 0)",
                }}
              >
                {addDevice.isPending ? (
                  <Loader2 className="w-3 h-3 animate-spin mr-2" />
                ) : null}
                Add Device
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Device List */}
        <Card className="xl:col-span-3 shadow-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Smartphone
                className="w-4 h-4"
                style={{ color: "oklch(0.48 0.09 195)" }}
              />
              All Devices ({filtered.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div
                data-ocid="devices.loading_state"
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
                    <TableHead className="text-xs py-2">
                      Serial Number
                    </TableHead>
                    <TableHead className="text-xs py-2">Department</TableHead>
                    <TableHead className="text-xs py-2">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        className="text-center text-xs text-muted-foreground py-8"
                        data-ocid="devices.empty_state"
                      >
                        No devices found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((d, i) => {
                      const s =
                        statusColors[d.status] || statusColors.available;
                      return (
                        <TableRow
                          key={d.serialNumber}
                          data-ocid={`devices.item.${i + 1}`}
                          className="border-border"
                        >
                          <TableCell className="text-xs font-mono py-2">
                            {d.serialNumber}
                          </TableCell>
                          <TableCell className="text-xs py-2">
                            {d.department}
                          </TableCell>
                          <TableCell className="text-xs py-2">
                            <Badge
                              className="text-[10px] font-semibold"
                              style={{ background: s.bg, color: s.text }}
                            >
                              {s.label}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })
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
