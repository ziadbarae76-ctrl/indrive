/**
 * DriverTrackingMap — OSM map tracking the assigned driver for a ride.
 */
import { useRef, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { OsmMap, type OsmMapHandle, type OsmMarker, type OsmPoint } from "./OsmMap";
import { useDriverTracking } from "../hooks/useDriverTracking";
import { type Point } from "../lib/api";

type Props = {
  rideId: string;
  passengerId: string;
  isActive: boolean;
  from: Point;
  to: Point;
};

export function DriverTrackingMap({ rideId, passengerId, isActive, from, to }: Props) {
  const mapRef = useRef<OsmMapHandle>(null);
  const { driverLocation } = useDriverTracking(rideId, passengerId, isActive);

  const markers: OsmMarker[] = [
    { id: "from", lat: from.lat, lng: from.lng, emoji: "🚩", color: "#22c55e", label: "الانطلاق" },
    { id: "to", lat: to.lat, lng: to.lng, emoji: "🏁", color: "#ef4444", label: "الوصول" },
  ];
  if (driverLocation) markers.push({ id: "driver", lat: driverLocation.lat, lng: driverLocation.lng, emoji: "🚗", color: "#F5B70F", label: "السائق" });

  const points: OsmPoint[] = [{ lat: from.lat, lng: from.lng }];
  if (driverLocation) points.push({ lat: driverLocation.lat, lng: driverLocation.lng });
  points.push({ lat: to.lat, lng: to.lng });

  useEffect(() => {
    const t = setTimeout(() => { mapRef.current?.fitToMarkers(["from", "to", "driver"]); }, 700);
    return () => clearTimeout(t);
  }, [driverLocation ? driverLocation.lat : 0, driverLocation ? driverLocation.lng : 0, from.lat, to.lat]);

  return (
    <View style={styles.container}>
      <OsmMap
        style={StyleSheet.absoluteFill}
        markers={markers}
        polyline={points}
        polylineColor="#0B1F4B"
        ref={mapRef}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: 260, borderRadius: 12, overflow: "hidden" },
});
