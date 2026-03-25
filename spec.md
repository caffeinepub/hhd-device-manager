# HHD Device Management System

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Device registry: admin registers HHD devices by serial number
- Employee master: store employee IDs and department
- Handover workflow: admin assigns a device to an employee (records date, shift, employee ID, serial no, device condition)
- Return workflow: admin marks a device as returned (records return date, condition on return, any damage notes)
- Unreturned devices report: filter view showing all devices handed out in a shift/date that have NOT been returned
- Dashboard: summary counts (total devices, handed out, returned, unreturned)
- Shift management: Morning / Afternoon / Night shift labels
- Admin login via authorization component

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend (Motoko):
   - Device type: { serialNo, department, status: #available | #handedOut | #damaged }
   - Employee type: { empId, name, department }
   - HandoverRecord type: { id, serialNo, empId, department, date, shift, conditionAtHandover, conditionAtReturn (optional), returnedAt (optional), returnNotes (optional) }
   - APIs: addDevice, addEmployee, listDevices, listEmployees, handoverDevice, returnDevice, getActiveHandovers (unreturned), getHandoverHistory, getUnreturnedByShift
2. Frontend:
   - Login page (admin only)
   - Dashboard: summary cards
   - Devices page: add device, list all devices with status
   - Employees page: add employee, list by department
   - Handover page: form to assign device to employee (serial no, emp ID, shift, date, condition)
   - Return page: scan/select active handover and mark returned with condition
   - Unreturned Report: filterable table by date and shift showing who has not returned devices
