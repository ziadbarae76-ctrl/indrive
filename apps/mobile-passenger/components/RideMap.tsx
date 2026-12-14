/**
 * RideMap — interactive OSM map for selecting pickup/destination.
 * Shows nearby drivers as markers. No API key needed.
 */
import { useState, useEffect, useRef } from "react";
import { View, StyleSheet, Text, TouchableOpacity } from "react-native";
import * as Location from "expo-location";
import { OsmMap, type OsmMapHandle, type OsmMarker } from "./OsmMap";
import { type Point, type NearbyDriver, getNearbyDrivers } from "../lib/api";

type SelectionMode = "from" | "to" | null;

type Props = {
  from: Point;
  to: Point;
  onFromChange: (point: Point) => void;
  onToChange: (point: Point) => void;
  token: string | null;
};

const DEFAULT_CENTER = { lat: 33.5731, lng: -7.5898 };

export function RideMap({ from, to, onFromChange, onToChange, token }: Props) {
  const mapRef = useRef<OsmMapHandle>(null);
  const [selectionMode, setSelectionMode] = useState<SelectionMode>("from");
  const [nearby, setNearby] = useState<NearbyDriver[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted" && !from.lat) {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          onFromChange({ lat: loc.coords.latitude, lng: loc.coords.longitude, address: "موقعي" });
        }
      } catch (e) {}
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    const load = async () => {
      try {
        const d = await getNearbyDrivers(token);
        if (alive) setNearby(d);
      } catch (e) {}
    };
    load();
    const iv = setInterval(load, 15000);
    return () => { alive = false; clearInterval(iv); };
  }, [token]);

  const markers: OsmMarker[] = [];
  if (from.lat) markers.push({ id: "from", lat: from.lat, lng: from.lng, emoji: "🚩", color: "#22c55e", label: "الانطلاق", draggable: true });
  if (to.lat) markers.push({ id: "to", lat: to.lat, lng: to.lng, emoji: "🏁", color: "#ef4444", label: "الوصول", draggable: true });
  nearby.forEach((d, i) => markers.push({ id: "drv" + i, lat: d.lat, lng: d.lng, emoji: "🚗", color: "#2563eb" }));

  const handlePress = (lat: number, lng: number) => {
    if (selectionMode === "from") { onFromChange({ lat, lng, address: "نقطة على الخريطة" }); setSelectionMode(null); }
    else if (selectionMode === "to") { onToChange({ lat, lng, address: "نقطة على الخريطة" }); setSelectionMode(null); }
  };

  const handleDrag = (id: string, lat: number, lng: number) => {
    if (id === "from") onFromChange({ lat, lng, address: "نقطة على الخريطة" });
    else if (id === "to") onToChange({ lat, lng, address: "نقطة على الخريطة" });
  };

  useEffect(() => {
    if (from.lat && to.lat) mapRef.current?.fitToMarkers(["from", "to"]);
    else if (from.lat) mapRef.current?.animateTo(from.lat, from.lng, 15);
  }, [from.lat, from.lng, to.lat, to.lng]);

  return (
    <View style={styles.container}>
      <OsmMap
        style={StyleSheet.absoluteFill}
        markers={markers}
        userLocation={from.lat ? { lat: from.lat, lng: from.lng } : null}
        onPress={handlePress}
        onMarkerDrag={handleDrag}
        ref={mapRef}
      />
      <View style={styles.controls} pointerEvents="box-none">
        <TouchableOpacity
          style={[styles.chip, selectionMode === "from" && styles.chipActive]}
          onPress={() => setSelectionMode("from")}
        >
          <Text style={[styles.chipText, selectionMode === "from" && styles.chipTextActive]}>اختر الانطلاق</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.chip, selectionMode === "to" && styles.chipActive]}
          onPress={() => setSelectionMode("to")}
        >
          <Text style={[styles.chipText, selectionMode === "to" && styles.chipTextActive]}>اختر الوصول</Text>
        </TouchableOpacity>
      </View>
      {selectionMode ? (
        <View style={styles.hint}>
          <Text style={styles.hintText}>اضغط على الخريطة لتحديد النقطة أو اسحب العلامة</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  controls: { position: "absolute", bottom: 16, left: 16, right: 16, flexDirection: "row", justifyContent: "space-between" },
  chip: { backgroundColor: "#fff", borderRadius: 22, paddingVertical: 10, paddingHorizontal: 16, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 4, elevation: 3 },
  chipActive: { backgroundColor: "#0B1F4B" },
  chipText: { color: "#0B1F4B", fontWeight: "600", fontSize: 13 },
  chipTextActive: { color: "#F5B70F" },
  hint: { position: "absolute", top: 12, left: 16, right: 16, backgroundColor: "rgba(11,31,75,0.85)", borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 },
  hintText: { color: "#fff", fontSize: 12, textAlign: "center" },
});
