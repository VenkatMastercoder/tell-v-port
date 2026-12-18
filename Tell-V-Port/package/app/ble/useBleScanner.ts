/**
 * Continuous BLE scan -> one Scan window per second (mean RSSI per beacon), as nav-engine expects.
 *
 * Uses react-native-ble-plx (needs a development build: `npx expo prebuild` + `expo run:android`;
 * it does not work in Expo Go). Pass simulate=true to feed a scripted walk instead (demo/testing
 * without beacons); the simulated walk comes from the WebView, which owns the station model.
 */
import { useEffect, useRef, useState } from "react";
import { PermissionsAndroid, Platform } from "react-native";
import { beaconIdOf } from "./beaconParser";

export interface ScanWindow {
  t: number; // seconds
  readings: { id: string; rssi: number }[];
}

async function requestPermissions(): Promise<boolean> {
  if (Platform.OS !== "android") return true;
  const api = Number(Platform.Version);
  const perms =
    api >= 31
      ? [PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN, PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT, PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION]
      : [PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];
  const res = await PermissionsAndroid.requestMultiple(perms as any);
  return Object.values(res).every((v) => v === PermissionsAndroid.RESULTS.GRANTED);
}

export function useBleScanner(enabled: boolean, onWindow: (w: ScanWindow) => void, windowMs = 1000) {
  const [status, setStatus] = useState<"idle" | "scanning" | "denied" | "unavailable" | "error">("idle");
  const cb = useRef(onWindow);
  cb.current = onWindow;

  useEffect(() => {
    if (!enabled) return;
    let manager: any = null;
    let timer: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;
    const acc = new Map<string, number[]>();

    (async () => {
      let BleManager: any;
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        BleManager = require("react-native-ble-plx").BleManager;
      } catch {
        setStatus("unavailable");
        return;
      }
      if (!(await requestPermissions())) {
        setStatus("denied");
        return;
      }
      if (cancelled) return;
      manager = new BleManager();
      manager.startDeviceScan(null, { allowDuplicates: true }, (error: any, device: any) => {
        if (error) {
          setStatus("error");
          return;
        }
        if (!device || device.rssi == null) return;
        const id = beaconIdOf(device);
        if (!id) return;
        const list = acc.get(id) ?? [];
        list.push(device.rssi);
        acc.set(id, list);
      });
      setStatus("scanning");
      timer = setInterval(() => {
        const readings = [...acc.entries()].map(([id, v]) => ({ id, rssi: v.reduce((a, b) => a + b, 0) / v.length }));
        acc.clear();
        cb.current({ t: Date.now() / 1000, readings });
      }, windowMs);
    })();

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      try {
        manager?.stopDeviceScan();
        manager?.destroy();
      } catch {
        /* ignore */
      }
    };
  }, [enabled, windowMs]);

  return status;
}
