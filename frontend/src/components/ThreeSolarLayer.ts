import maplibregl from 'maplibre-gl';
import * as THREE from 'three';
import type { BuildingDetailResponse } from '../types/solar';

interface SunPosition {
  altitudeRad: number;
  azimuthRad: number;
}

/** Cairo (~30.01 deg N) equinox solar position for live 3D directional lighting. */
export function getCairoSunPosition(hour: number): SunPosition {
  const lat = (30.01 * Math.PI) / 180;
  const hourAngle = ((15 * (hour - 12)) * Math.PI) / 180;
  const sinAlt = Math.max(-1, Math.min(1, Math.cos(lat) * Math.cos(hourAngle)));
  const alt = Math.asin(sinAlt);
  const cosAlt = Math.cos(alt);
  if (cosAlt < 1e-5) {
    return { altitudeRad: alt, azimuthRad: Math.PI };
  }
  const cosAz = Math.max(
    -1,
    Math.min(1, (-Math.sin(alt) * Math.sin(lat)) / (cosAlt * Math.cos(lat))),
  );
  let az = Math.acos(cosAz);
  if (hourAngle > 0) az = 2 * Math.PI - az;
  return { altitudeRad: alt, azimuthRad: az };
}

/**
 * Custom MapLibre Three.js WebGL layer dedicated to rendering crisp, tilted 3D
 * photovoltaic solar panels & brushed aluminum frames directly on top of the
 * active building's MapLibre fill-extrusion roof.
 */
export class ThreeSolarLayer implements maplibregl.CustomLayerInterface {
  id: string;
  type: 'custom' = 'custom';
  renderingMode: '3d' = '3d';

  private map: maplibregl.Map | null = null;
  private camera = new THREE.Camera();
  private scene = new THREE.Scene();
  private renderer: THREE.WebGLRenderer | null = null;
  private rootGroup = new THREE.Group();
  private sunLight: THREE.DirectionalLight;
  private originMercator: maplibregl.MercatorCoordinate | null = null;
  private meterScale = 1;

  private building: BuildingDetailResponse | null = null;
  private showPanels: boolean;
  private sunHour = 12;

  constructor(id: string, showPanels: boolean) {
    this.id = id;
    this.showPanels = showPanels;

    const hemi = new THREE.HemisphereLight(0xfaf6ee, 0xd8cfc2, 0.9);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight(0xfff4dc, 1.55);
    this.sunLight.position.set(40, -60, 120);
    this.scene.add(this.sunLight);

    const rim = new THREE.DirectionalLight(0xdde8f5, 0.45);
    rim.position.set(-50, 60, 50);
    this.scene.add(rim);

    this.scene.add(this.rootGroup);
  }

  onAdd(map: maplibregl.Map, gl: WebGLRenderingContext): void {
    this.map = map;
    this.renderer = new THREE.WebGLRenderer({
      canvas: map.getCanvas(),
      context: gl,
      antialias: true,
    });
    this.renderer.autoClear = false;
    this.rebuildScene();
    this.updateSunLight();
  }

  onRemove(): void {
    this.clearRootGroup();
    this.renderer?.dispose();
    this.renderer = null;
    this.map = null;
  }

  setState(building: BuildingDetailResponse | null, showPanels: boolean, sunHour: number): void {
    const geometryChanged =
      this.building?.id !== building?.id ||
      this.building?.panel_count !== building?.panel_count ||
      this.building?.roof_type !== building?.roof_type ||
      this.building?.roof_tilt_deg !== building?.roof_tilt_deg ||
      this.building?.roof_azimuth_deg !== building?.roof_azimuth_deg ||
      this.showPanels !== showPanels;

    this.building = building;
    this.showPanels = showPanels;
    this.sunHour = sunHour;

    if (geometryChanged) {
      this.rebuildScene();
    }
    this.updateSunLight();
    this.map?.triggerRepaint();
  }

  private clearRootGroup(): void {
    while (this.rootGroup.children.length > 0) {
      const child = this.rootGroup.children[0];
      this.rootGroup.remove(child);
      child.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
    }
  }

  private lngLatToLocalMeters(lon: number, lat: number): [number, number] {
    if (!this.originMercator) return [0, 0];
    const mc = maplibregl.MercatorCoordinate.fromLngLat([lon, lat], 0);
    const x = (mc.x - this.originMercator.x) / this.meterScale;
    const y = -(mc.y - this.originMercator.y) / this.meterScale;
    return [x, y];
  }

  private rebuildScene(): void {
    this.clearRootGroup();
    if (!this.building || !this.showPanels || this.building.panels.length === 0) {
      this.originMercator = null;
      return;
    }

    const [clon, clat] = this.building.centroid;
    this.originMercator = maplibregl.MercatorCoordinate.fromLngLat([clon, clat], 0);
    this.meterScale = this.originMercator.meterInMercatorCoordinateUnits();

    const panelFaceMat = new THREE.MeshStandardMaterial({
      color: 0x1d2f45, // deep photovoltaic monocrystalline navy-slate
      roughness: 0.25,
      metalness: 0.58,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xdbe0e6, // brushed aluminum frame
      roughness: 0.38,
      metalness: 0.72,
    });
    const mountMat = new THREE.MeshStandardMaterial({
      color: 0x6b727c,
      roughness: 0.6,
      metalness: 0.5,
    });

    const roofZ = this.building.height_m;
    for (const panel of this.building.panels) {
      const ring = panel.coordinates;
      if (!ring || ring.length < 4) continue;
      const pts = ring.slice(0, 4).map(([lon, lat]) => this.lngLatToLocalMeters(lon, lat));
      const cx = (pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) / 4;
      const cy = (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) / 4;

      const edgeA = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
      const edgeB = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
      const widthX = Math.max(edgeA, edgeB, 1.0);
      const depthY = Math.max(Math.min(edgeA, edgeB), 0.7);

      const panelGroup = new THREE.Group();
      panelGroup.position.set(cx, cy, roofZ + 0.35);

      const azRad = ((panel.azimuth_deg - 180) * Math.PI) / 180;
      panelGroup.rotation.z = -azRad;

      const tiltRad = (Math.min(panel.tilt_deg, 45) * Math.PI) / 180;

      // Support rack base resting on roof
      const strutGeom = new THREE.BoxGeometry(widthX * 0.75, depthY * 0.35, 0.28);
      const strutMesh = new THREE.Mesh(strutGeom, mountMat);
      strutMesh.position.set(0, 0, -0.18);
      panelGroup.add(strutMesh);

      // Brushed aluminum outer frame
      const frameGeom = new THREE.BoxGeometry(widthX, depthY, 0.07);
      const frameMesh = new THREE.Mesh(frameGeom, frameMat);
      frameMesh.rotation.x = tiltRad;
      panelGroup.add(frameMesh);

      // Photovoltaic cell face
      const cellGeom = new THREE.BoxGeometry(widthX - 0.1, depthY - 0.1, 0.085);
      const cellMesh = new THREE.Mesh(cellGeom, panelFaceMat);
      cellMesh.rotation.x = tiltRad;
      panelGroup.add(cellMesh);

      this.rootGroup.add(panelGroup);
    }
  }

  private updateSunLight(): void {
    const { altitudeRad, azimuthRad } = getCairoSunPosition(this.sunHour);
    const dist = 160;
    const horiz = dist * Math.cos(Math.max(altitudeRad, 0.15));
    const sx = horiz * Math.sin(azimuthRad);
    const sy = horiz * Math.cos(azimuthRad);
    const sz = dist * Math.sin(Math.max(altitudeRad, 0.15));
    this.sunLight.position.set(sx, sy, sz);

    const noonFactor = Math.sin(Math.max(altitudeRad, 0.1));
    this.sunLight.intensity = 0.9 + 0.75 * noonFactor;
  }

  render(_gl: WebGLRenderingContext, args: maplibregl.CustomRenderMethodInput): void {
    if (!this.renderer || !this.originMercator) return;

    const matrix = args.defaultProjectionData.mainMatrix;
    const m = new THREE.Matrix4().fromArray(matrix as number[]);
    const l = new THREE.Matrix4()
      .makeTranslation(this.originMercator.x, this.originMercator.y, this.originMercator.z ?? 0)
      .scale(new THREE.Vector3(this.meterScale, -this.meterScale, this.meterScale));

    this.camera.projectionMatrix = m.multiply(l);
    this.renderer.resetState();
    // MapLibre 2D line layers (e.g. highway_path) write near-plane sublayer values
    // into the main depth buffer; clear depth so 2D road lines never punch holes in 3D panels
    // while Three.js still depth-tests panels, frames, and struts against each other.
    this.renderer.clearDepth();
    this.renderer.render(this.scene, this.camera);
  }
}
