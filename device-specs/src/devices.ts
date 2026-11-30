export type Device = {
  id: string;
  brand: string;
  model: string;
  color: 'teal' | 'violet' | 'rose' | 'blue' | 'mint' | 'orange';
  displayInches: number;
  panel: 'OLED' | 'LCD';
  refreshHz: number;
  chipset: string;
  ramGb: number;
  storageGb: number;
  mainCameraMp: number;
  batteryMah: number;
  chargingW: number;
  weightG: number;
};

// Fictional devices for a self-contained demo. No values or images are scraped.
export const devices: Device[] = [
  {
    id: 'aster-one-pro', brand: 'Aster', model: 'One Pro', color: 'teal',
    displayInches: 6.7, panel: 'OLED', refreshHz: 120, chipset: 'Aster X2',
    ramGb: 12, storageGb: 256, mainCameraMp: 50, batteryMah: 4900,
    chargingW: 45, weightG: 194,
  },
  {
    id: 'aster-one', brand: 'Aster', model: 'One', color: 'violet',
    displayInches: 6.3, panel: 'OLED', refreshHz: 90, chipset: 'Aster X1',
    ramGb: 8, storageGb: 128, mainCameraMp: 48, batteryMah: 4450,
    chargingW: 25, weightG: 175,
  },
  {
    id: 'luma-air', brand: 'Luma', model: 'Air', color: 'rose',
    displayInches: 6.1, panel: 'OLED', refreshHz: 90, chipset: 'Luma Core 6',
    ramGb: 8, storageGb: 128, mainCameraMp: 50, batteryMah: 4050,
    chargingW: 30, weightG: 158,
  },
  {
    id: 'luma-studio', brand: 'Luma', model: 'Studio', color: 'blue',
    displayInches: 6.8, panel: 'OLED', refreshHz: 144, chipset: 'Luma Core 8',
    ramGb: 16, storageGb: 512, mainCameraMp: 64, batteryMah: 5100,
    chargingW: 65, weightG: 215,
  },
  {
    id: 'meridian-go', brand: 'Meridian', model: 'Go', color: 'mint',
    displayInches: 6.5, panel: 'LCD', refreshHz: 60, chipset: 'Meridian M4',
    ramGb: 6, storageGb: 128, mainCameraMp: 32, batteryMah: 5000,
    chargingW: 18, weightG: 182,
  },
  {
    id: 'meridian-trek', brand: 'Meridian', model: 'Trek', color: 'orange',
    displayInches: 6.6, panel: 'LCD', refreshHz: 90, chipset: 'Meridian M6',
    ramGb: 8, storageGb: 256, mainCameraMp: 48, batteryMah: 6200,
    chargingW: 33, weightG: 229,
  },
];

export function deviceName(device: Device) {
  return `${device.brand} ${device.model}`;
}

export const specRows: { label: string; value: (device: Device) => string }[] = [
  { label: 'Display', value: (d) => `${d.displayInches.toFixed(1)}″ ${d.panel}` },
  { label: 'Refresh rate', value: (d) => `${d.refreshHz} Hz` },
  { label: 'Chipset', value: (d) => d.chipset },
  { label: 'Memory', value: (d) => `${d.ramGb} GB` },
  { label: 'Storage', value: (d) => `${d.storageGb} GB` },
  { label: 'Main camera', value: (d) => `${d.mainCameraMp} MP` },
  { label: 'Battery', value: (d) => `${d.batteryMah.toLocaleString('en-US')} mAh` },
  { label: 'Wired charging', value: (d) => `${d.chargingW} W` },
  { label: 'Weight', value: (d) => `${d.weightG} g` },
];
