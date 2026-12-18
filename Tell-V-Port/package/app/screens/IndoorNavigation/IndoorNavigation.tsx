/**
 * Indoor navigation continued on the phone after the kiosk hand-off.
 * Opened from the kiosk QR code: tellvport://navigate?kiosk=K1&dest=<facilityId>&acc=0|1
 * (add &sim=1 to run a simulated walk without beacons, e.g. for demos).
 */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import WebView from "react-native-webview";
import { useRoute } from "@react-navigation/native";
import { API_URL } from "../../config";
import { NAVIGATION_HTML } from "../../ble/navigationHtml";
import { useBleScanner, ScanWindow } from "../../ble/useBleScanner";

type Params = { kiosk?: string; dest?: string; acc?: string; sim?: string };

interface Update {
  phase: "handoff" | "tracking" | "arrived";
  instruction: string;
  remaining: number;
  offRoute: boolean;
  level: number;
  beta: number;
}

const IndoorNavigation = () => {
  const route = useRoute<any>();
  const p: Params = route.params ?? {};
  const simulate = p.sim === "1";
  const web = useRef<WebView>(null);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState<{ destination: string; distance: number; eta: number } | null>(null);
  const [update, setUpdate] = useState<Update | null>(null);
  const [error, setError] = useState<string | null>(null);

  const call = useCallback((fn: string, arg?: unknown) => {
    web.current?.injectJavaScript(`window.tvp && window.tvp.${fn}(${arg === undefined ? "" : JSON.stringify(arg)}); true;`);
  }, []);

  // load station map + latest kiosk calibration, then start the session in the WebView
  useEffect(() => {
    if (!ready) return;
    if (!p.kiosk || !p.dest) {
      setError("Scan the QR code on a station kiosk to start navigation.");
      return;
    }
    (async () => {
      try {
        let geojson: any = null;
        try {
          const m = await fetch(`${API_URL}/v1/app/map?map_type=MAP2D`).then((r) => r.json());
          geojson = m?.data?.map_full_json ?? null;
        } catch {
          /* fall back to the demo map below */
        }
        if (!geojson?.features?.length) geojson = (await fetch(`${API_URL}/v1/app/nav/demo-map`).then((r) => r.json())).data;
        let calibration: any = null;
        try {
          const c = await fetch(`${API_URL}/v1/app/nav/calibration`).then((r) => r.json());
          if (c?.data?.commissioned) calibration = c.data.calibration;
        } catch {
          /* static model */
        }
        call("start", { geojson, kioskId: p.kiosk, destination: p.dest, accessible: p.acc === "1", calibration, simulate });
      } catch (e: any) {
        setError(`Could not load the station map (${e?.message ?? e}).`);
      }
    })();
  }, [ready]);

  // refresh crowd calibration every 30 s while walking
  useEffect(() => {
    if (!started) return;
    const id = setInterval(async () => {
      try {
        const c = await fetch(`${API_URL}/v1/app/nav/calibration`).then((r) => r.json());
        if (c?.data?.commissioned) call("calibration", c.data.calibration);
      } catch {
        /* keep the last one */
      }
    }, 30000);
    return () => clearInterval(id);
  }, [started]);

  const onWindow = useCallback((w: ScanWindow) => call("scan", w), [call]);
  const bleStatus = useBleScanner(!!started && !simulate && update?.phase !== "arrived", onWindow);

  const onMessage = (e: any) => {
    let m: any;
    try {
      m = JSON.parse(e.nativeEvent.data);
    } catch {
      return;
    }
    if (m.type === "ready") setReady(true);
    else if (m.type === "started") setStarted(m);
    else if (m.type === "update") setUpdate(m);
    else if (m.type === "error") setError(m.message);
  };

  return (
    <SafeAreaView style={styles.root}>
      <WebView
        ref={web}
        originWhitelist={["*"]}
        source={{ html: NAVIGATION_HTML }}
        onMessage={onMessage}
        javaScriptEnabled
        style={styles.map}
      />
      <View style={styles.banner}>
        {error ? (
          <Text style={styles.error}>{error}</Text>
        ) : !started ? (
          <ActivityIndicator />
        ) : (
          <>
            <Text style={styles.dest}>
              To {started.destination} · {Math.round(update?.remaining ?? started.distance)} m
              {update?.level ? " · on the foot-over-bridge" : ""}
            </Text>
            <Text style={[styles.instruction, update?.offRoute && styles.warn]}>
              {update?.instruction ?? "Hold your phone and stay next to the kiosk for a few seconds…"}
            </Text>
            <View style={styles.row}>
              {update?.phase !== "tracking" && update?.phase !== "arrived" && (
                <TouchableOpacity onPress={() => call("skipHandoff")}>
                  <Text style={styles.link}>Start walking now</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => call("recenter")}>
                <Text style={styles.link}>Re-center</Text>
              </TouchableOpacity>
              <Text style={styles.meta}>
                {simulate ? "simulated walk" : `BLE: ${bleStatus}`}
                {update && update.phase !== "handoff" ? ` · phone offset ${update.beta.toFixed(1)} dB` : ""}
              </Text>
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#fff" },
  map: { flex: 1 },
  banner: { padding: 16, borderTopWidth: 1, borderColor: "#e5e7eb", backgroundColor: "#fff" },
  dest: { fontSize: 14, color: "#6b7280" },
  instruction: { fontSize: 20, fontWeight: "600", color: "#111827", marginTop: 4 },
  warn: { color: "#b45309" },
  row: { flexDirection: "row", alignItems: "center", gap: 16, marginTop: 10, flexWrap: "wrap" },
  link: { color: "#1d4ed8", fontWeight: "600" },
  meta: { color: "#6b7280", fontSize: 12 },
  error: { color: "#b91c1c", fontSize: 16 },
});

export default IndoorNavigation;
