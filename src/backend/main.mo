import Time "mo:core/Time";
import List "mo:core/List";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import OutCall "http-outcalls/outcall";
import Iter "mo:core/Iter";
import Order "mo:core/Order";

actor {
  public type Status = {
    #up;
    #down;
    #unknown;
  };

  public type Monitor = {
    id : Text;
    url : Text;
    name : Text;
    status : Status;
    responseTimeMs : Nat;
    uptimePercent : Float;
    lastChecked : Int;
    createdAt : Int;
    totalChecks : Nat;
    successChecks : Nat;
  };

  public type Incident = {
    id : Text;
    monitorId : Text;
    startTime : Int;
    endTime : ?Int;
    resolved : Bool;
  };

  module Incident {
    public func compare(incident1 : Incident, incident2 : Incident) : Order.Order {
      Text.compare(incident1.id, incident2.id);
    };
  };

  module Monitor {
    public func compare(monitor1 : Monitor, monitor2 : Monitor) : Order.Order {
      Text.compare(monitor1.id, monitor2.id);
    };
  };

  let monitors = Map.empty<Text, Monitor>();
  let incidents = Map.empty<Text, Incident>();

  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func addMonitor(url : Text, name : Text) : async Monitor {
    let id = name.concat(Time.now().toText());
    let monitor : Monitor = {
      id;
      url;
      name;
      status = #unknown;
      responseTimeMs = 0;
      uptimePercent = 0.0;
      lastChecked = 0;
      createdAt = Time.now();
      totalChecks = 0;
      successChecks = 0;
    };
    monitors.add(id, monitor);
    monitor;
  };

  public shared ({ caller }) func deleteMonitor(id : Text) : async Bool {
    if (not monitors.containsKey(id)) { Runtime.trap("Monitor does not exist") };
    monitors.remove(id);
    true;
  };

  public query ({ caller }) func getMonitors() : async [Monitor] {
    monitors.values().toArray().sort();
  };

  public shared ({ caller }) func checkMonitor(id : Text) : async Monitor {
    let monitor = switch (monitors.get(id)) {
      case (null) { Runtime.trap("Monitor does not exist") };
      case (?monitor) { monitor };
    };

    let startTime = Time.now();
    let responseText = await OutCall.httpGetRequest(monitor.url, [], transform);
    let responseTimeMs = (Time.now() - startTime) / 1_000_000 : Int;

    let (status, successChecks, uptimePercent) = if (responseText.contains(#char '2') or responseText.contains(#char '3')) {
      (#up, monitor.successChecks + 1, (monitor.successChecks + 1).toFloat() / (monitor.totalChecks + 1).toFloat());
    } else {
      (#down, monitor.successChecks, monitor.successChecks.toFloat() / (monitor.totalChecks + 1).toFloat());
    };

    let updatedMonitor = {
      id = monitor.id;
      url = monitor.url;
      name = monitor.name;
      status;
      responseTimeMs = responseTimeMs.toNat();
      uptimePercent;
      lastChecked = Time.now();
      createdAt = monitor.createdAt;
      totalChecks = monitor.totalChecks + 1;
      successChecks;
    };

    monitors.add(id, updatedMonitor);

    if (status == #down) {
      let incidentId = id.concat(Time.now().toText());
      let incident : Incident = {
        id = incidentId;
        monitorId = id;
        startTime = Time.now();
        endTime = null;
        resolved = false;
      };
      incidents.add(incidentId, incident);
    } else {
      let unresolvedIncidents = incidents.filter(
        func(_id, incident) {
          incident.monitorId == id and not incident.resolved
        }
      );
      unresolvedIncidents.forEach(
        func(incidentId, incident) {
          let updatedIncident = {
            id = incident.id;
            monitorId = incident.monitorId;
            startTime = incident.startTime;
            endTime = ?Time.now();
            resolved = true;
          };
          incidents.add(incidentId, updatedIncident);
        }
      );
    };

    updatedMonitor;
  };

  public shared ({ caller }) func checkAllMonitors() : async [Monitor] {
    let allMonitors = monitors.values().toArray();
    let results = List.empty<Monitor>();

    for (monitor in allMonitors.values()) {
      let updatedMonitor = await checkMonitor(monitor.id);
      results.add(updatedMonitor);
    };

    results.toArray();
  };

  public query ({ caller }) func getIncidents(monitorId : Text) : async [Incident] {
    let filteredIncidents = incidents.values().toArray().filter(
      func(incident) { incident.monitorId == monitorId }
    );
    filteredIncidents.sort();
  };
};
