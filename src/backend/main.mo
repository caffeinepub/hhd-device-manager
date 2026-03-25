import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type DeviceStatus = {
    #available;
    #handedOut;
    #damaged;
  };

  type Shift = {
    #morning;
    #afternoon;
    #night;
  };

  type Condition = {
    #good;
    #fair;
    #damaged;
  };

  public type Device = {
    serialNumber : Text;
    department : Text;
    status : DeviceStatus;
  };

  module Device {
    public func compareBySerialNumber(device1 : Device, device2 : Device) : Order.Order {
      Text.compare(device1.serialNumber, device2.serialNumber);
    };
  };

  public type Employee = {
    employeeId : Text;
    name : Text;
    department : Text;
  };

  module Employee {
    public func compareByEmployeeId(employee1 : Employee, employee2 : Employee) : Order.Order {
      Text.compare(employee1.employeeId, employee2.employeeId);
    };
  };

  public type HandoverRecord = {
    id : Nat;
    deviceSerial : Text;
    employeeId : Text;
    department : Text;
    date : Text;
    shift : Shift;
    conditionAtHandover : Condition;
    conditionAtReturn : ?Condition;
    returnedAt : ?Text;
    returnNotes : ?Text;
    isReturned : Bool;
  };

  public type UserProfile = {
    name : Text;
    department : ?Text;
  };

  module HandoverRecord {
    public func compareById(record1 : HandoverRecord, record2 : HandoverRecord) : Order.Order {
      Nat.compare(record1.id, record2.id);
    };

    public func compareByDepartment(record1 : HandoverRecord, record2 : HandoverRecord) : Order.Order {
      switch (Text.compare(record1.department, record2.department)) {
        case (#equal) { Nat.compare(record1.id, record2.id) };
        case (order) { order };
      };
    };

    public func compare(record1 : HandoverRecord, record2 : HandoverRecord) : Order.Order {
      switch (record1.isReturned, record2.isReturned) {
        case (true, false) { #greater };
        case (false, true) { #less };
        case (_, _) {
          compareById(record1, record2);
        };
      };
    };
  };

  let devices = Map.empty<Text, Device>();
  let employees = Map.empty<Text, Employee>();
  let handovers = Map.empty<Nat, HandoverRecord>();
  var nextHandoverId = 1;
  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func addDevice(serialNumber : Text, department : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add devices");
    };
    if (devices.containsKey(serialNumber)) {
      Runtime.trap("Device with this serial number already exists");
    };
    let device : Device = {
      serialNumber;
      department;
      status = #available;
    };
    devices.add(serialNumber, device);
  };

  public shared ({ caller }) func addEmployee(employee : Employee) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add employees");
    };
    if (employees.containsKey(employee.employeeId)) {
      Runtime.trap("Employee with this ID already exists");
    };
    employees.add(employee.employeeId, employee);
  };

  public shared ({ caller }) func recordHandover(record : HandoverRecord) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can record handovers");
    };

    switch (devices.get(record.deviceSerial)) {
      case (null) {
        Runtime.trap("Device not found");
      };
      case (?device) {
        if (device.status != #available) {
          Runtime.trap("Device is not available for handover");
        };
        let updatedDevice = { device with status = #handedOut };
        devices.add(device.serialNumber, updatedDevice);

        let newRecord : HandoverRecord = {
          record with
          id = nextHandoverId;
          conditionAtReturn = null;
          returnedAt = null;
          returnNotes = null;
          isReturned = false;
        };
        handovers.add(nextHandoverId, newRecord);
        nextHandoverId += 1;
        newRecord.id;
      };
    };
  };

  public shared ({ caller }) func markReturn(handoverId : Nat, condition : Condition, returnNotes : ?Text, returnedAt : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can mark returns");
    };

    switch (handovers.get(handoverId)) {
      case (null) {
        Runtime.trap("Handover record not found");
      };
      case (?record) {
        if (record.isReturned) {
          Runtime.trap("Device already returned");
        };

        switch (devices.get(record.deviceSerial)) {
          case (null) {
            Runtime.trap("Device not found");
          };
          case (?device) {
            let updatedDevice = { device with status = if (condition == #damaged) { #damaged } else { #available } };
            devices.add(device.serialNumber, updatedDevice);

            let updatedRecord = {
              record with
              conditionAtReturn = ?condition;
              returnNotes;
              returnedAt = ?returnedAt;
              isReturned = true;
            };
            handovers.add(handoverId, updatedRecord);
          };
        };
      };
    };
  };

  public query ({ caller }) func getActiveHandovers() : async [HandoverRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view handovers");
    };
    handovers.values().toArray().filter(func(h) { not h.isReturned }).sort(HandoverRecord.compareByDepartment);
  };

  public query ({ caller }) func getHandoversByDepartment(department : Text) : async [HandoverRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view handovers");
    };
    handovers.values().toArray().filter(func(h) { h.department == department }).sort();
  };

  public query ({ caller }) func getHandoversByShift(shift : Shift) : async [HandoverRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view handovers");
    };
    handovers.values().toArray().filter(func(h) { h.shift == shift }).sort();
  };

  public query ({ caller }) func getAllHandovers() : async [HandoverRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view handovers");
    };
    handovers.values().toArray().sort();
  };

  public query ({ caller }) func getDevicesByStatus(status : DeviceStatus) : async [Device] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view devices");
    };
    devices.values().toArray().filter(func(d) { d.status == status }).sort(Device.compareBySerialNumber);
  };

  public query ({ caller }) func getEmployeesByDepartment(department : Text) : async [Employee] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view employees");
    };
    employees.values().toArray().filter(func(e) { e.department == department }).sort(Employee.compareByEmployeeId);
  };

  public shared ({ caller }) func markDeviceDamaged(serialNumber : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can mark device as damaged");
    };
    switch (devices.get(serialNumber)) {
      case (null) { Runtime.trap("Device not found") };
      case (?device) {
        let updatedDevice = { device with status = #damaged };
        devices.add(serialNumber, updatedDevice);
      };
    };
  };
};
