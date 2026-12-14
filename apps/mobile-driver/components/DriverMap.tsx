/**
 * DriverMap — driver home map (OpenStreetMap, no API key).
 * Shows open ride requests and the driver's own position.
 */
import { useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Platform, Linking } from "react-native";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { OsmMap, type OsmMapHandle, type OsmMarker } from "./OsmMap";
import { type Ride, updateDriverLocation } from "../lib/api";

type Props = {
  rides: Ride[];
  token: string | null;
  isOnline: boolean;
};

export function DriverMap({ rides, token, isOnline }: Props) {
  const mapRef = useRef<OsmMapHandle>(null);
  const router = useRouter();
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    let sub: any = null;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") return;
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const c = { lat: loc.coords.latitude, lng: loc.coords.longitude };
        setCurrentLocation(c);
        if (token && isOnline) updateDriverLocation(token, c.lat, c.lng);
        sub = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, timeInterval: 10000, distanceInterval: 50 },
          (nl: any) => {
            const nc = { lat: nl.coords.latitude, lng: nl.coords.longitude };
            setCurrentLocation(nc);
            if (token && isOnline) updateDriverLocation(token, nc.lat, nc.lng);
          }
        );
      } catch (e) {}
    })();
    return () => { try { sub?.remove?.(); } catch (e) {} };
  }, [token, isOnline]);

  const markers: OsmMarker[] = rides.map((r) => ({
    id: r.id,
    lat: r.from.lat,
    lng: r.from.lng,
    emoji: "📍",
    color: "#F5B70F",
    label: r.price ? "السعر: " + r.price + " درهم" : "طلب جديد",
  }));
  if (currentLocation) {
    markers.push({ id: "me", lat: currentLocation.lat, lng: currentLocation.lng, emoji: "🚕", color: "#0B1F4B", label: "أنا" });
  }

  useEffect(() => {
    const t = setTimeout(() => {
      if (currentLocation) mapRef.current?.animateTo(currentLocation.lat, currentLocation.lng, 13);
    }, 800);
    return () => clearTimeout(t);
  }, [currentLocation ? currentLocation.lat : 0, currentLocation ? currentLocation.lng : 0]);

  const openNavigation = (lat: number, lng: number) => {
    const url = Platform.select({
      ios: "maps:?daddr=" + lat + "," + lng,
      android: "google.navigation:q=" + lat + "," + lng,
    });
    if (url) {
      Linking.openURL(url).catch(() =>
        Linking.openURL("https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lng)
      );
    }
  };

  return (
    <View style={styles.container}>
      <OsmMap
        style={StyleSheet.absoluteFill}
        markers={markers}
        userLocation={currentLocation}
        onMarkerPress={(id) => {
          const r = rides.find((x) => x.id === id);
          if (r) router.push("/ride/" + r.id);
        }}
        ref={mapRef}
      />
      <View style={[styles.statusBanner, isOnline ? styles.statusOnline : styles.statusOffline]}>
        <View style={[styles.statusDot, isOnline ? styles.dotOnline : styles.dotOffline]} />
        <Text style={styles.statusText}>{isOnline ? "أنت متاح" : "أنت غير متصل"}</Text>
      </View>
      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => { if (currentLocation) mapRef.current?.animateTo(currentLocation.lat, currentLocation.lng, 14); }}
        >
          <Text style={styles.btnText}>📍 موقعي</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btn} onPress={() => mapRef.current?.fitToMarkers(rides.map((r) => r.id))}>
          <Text style={styles.btnText}>🗺️ الطلبات</Text>
        </TouchableOpacity>
        {rides.length > 0 ? (
          <TouchableOpacity style={styles.btn} onPress={() => openNavigation(rides[0].from.lat, rides[0].from.lng)}>
            <Text style={styles.btnText}>🧭 الملاحة</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statusBanner: { position: "absolute", top: 12, alignSelf: "center", flexDirection: "row", alignItems: "center", borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14 },
  statusOnline: { backgroundColor: "#dcfce7" },
  statusOffline: { backgroundColor: "#fee2e2" },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  dotOnline: { backgroundColor: "#22c55e" },
  dotOffline: { backgroundColor: "#ef4444" },
  statusText: { fontSize: 13, fontWeight: "600", color: "#0B1F4B" },
  buttons: { position: "absolute", bottom: 16, left: 16, right: 16, flexDirection: "row", justifyContent: "space-between" },
  btn: { backgroundColor: "#0B1F4B", borderRadius: 22, paddingVertical: 10, paddingHorizontal: 14, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
  btnText: { color: "#fff", fontWeight: "600", fontSize: 13 },
});
