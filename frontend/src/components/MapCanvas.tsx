import { useEffect, useRef, useState } from 'react';
import type { Feature, FeatureCollection } from 'geojson';
import maplibregl from 'maplibre-gl';
import type {
  BasemapMode,
  BuildingDetailResponse,
  BuildingSummary,
  DrawTool,
  GeoJSONPolygon,
} from '../types/solar';
import { createCirclePolygon, distanceMeters, roiFillHex } from '../utils/format';
import { ThreeSolarLayer, getCairoSunPosition } from './ThreeSolarLayer';

export interface CameraState {
  center: [number, number];
  zoom: number;
  pitch: number;
  bearing: number;
}

interface MapCanvasProps {
  paneMode: 'after' | 'before';
  basemap: BasemapMode;
  drawTool: DrawTool;
  initialCenter: [number, number];
  footprints: FeatureCollection | null;
  selectionPolygon: GeoJSONPolygon | null;
  buildings: BuildingSummary[];
  activeBuilding: BuildingDetailResponse | null;
  sunHour: number;
  onMapReady: (map: maplibregl.Map) => void;
  onCameraMove: (state: CameraState) => void;
  onSelectionComplete: (polygon: GeoJSONPolygon) => void;
  onSelectBuilding: (buildingId: string) => void;
}

const OPENFREEMAP_POSITRON_STYLE = 'https://tiles.openfreemap.org/styles/positron';

function buildBasemapStyle(basemap: BasemapMode): string | maplibregl.StyleSpecification {
  if (basemap === 'street') {
    return OPENFREEMAP_POSITRON_STYLE;
  }

  return {
    version: 8,
    sources: {
      basemap: {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 17,
        attribution: 'Esri World Imagery',
      },
    },
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: { 'background-color': '#F4F0E8' },
      },
      {
        id: 'basemap-tiles',
        type: 'raster',
        source: 'basemap',
        paint: { 'raster-opacity': 0.96 },
      },
    ],
  };
}

const EMPTY_FC: FeatureCollection = { type: 'FeatureCollection', features: [] };

export default function MapCanvas({
  paneMode,
  basemap,
  drawTool,
  initialCenter,
  footprints,
  selectionPolygon,
  buildings,
  activeBuilding,
  sunHour,
  onMapReady,
  onCameraMove,
  onSelectionComplete,
  onSelectBuilding,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const threeLayerRef = useRef<ThreeSolarLayer | null>(null);
  const [styleReady, setStyleReady] = useState(false);

  const drawingRef = useRef<{
    active: boolean;
    startLngLat: [number, number] | null;
    lastLngLat: [number, number] | null;
    lassoPoints: [number, number][];
  }>({ active: false, startLngLat: null, lastLngLat: null, lassoPoints: [] });
  const [liveRadiusM, setLiveRadiusM] = useState<number | null>(null);

  // Latest props in refs for style.load & event handlers
  const onCameraMoveRef = useRef(onCameraMove);
  const onSelectionCompleteRef = useRef(onSelectionComplete);
  const onSelectBuildingRef = useRef(onSelectBuilding);
  const drawToolRef = useRef(drawTool);
  const activeBuildingRef = useRef(activeBuilding);
  const paneModeRef = useRef(paneMode);
  const sunHourRef = useRef(sunHour);
  const footprintsRef = useRef(footprints);
  const selectionPolygonRef = useRef(selectionPolygon);
  const buildingsRef = useRef(buildings);

  onCameraMoveRef.current = onCameraMove;
  onSelectionCompleteRef.current = onSelectionComplete;
  onSelectBuildingRef.current = onSelectBuilding;
  drawToolRef.current = drawTool;
  activeBuildingRef.current = activeBuilding;
  paneModeRef.current = paneMode;
  sunHourRef.current = sunHour;
  footprintsRef.current = footprints;
  selectionPolygonRef.current = selectionPolygon;
  buildingsRef.current = buildings;

  const buildAnalyzedGeoJSON = (): FeatureCollection => {
    const mode = paneModeRef.current;
    const active = activeBuildingRef.current;
    const features: Feature[] = buildingsRef.current.map((b) => {
      const isActive = active?.id === b.id;
      let fillColor: string;

      if (isActive) {
        // Warm crisp limestone for the inspected building so 3D solar panels pop cleanly
        fillColor = '#F0EBE2';
      } else if (mode === 'after') {
        fillColor = roiFillHex(b.roi_tier);
      } else {
        const onCliff = b.financials.tariff_cliff_baseline;
        fillColor = onCliff ? '#C9BECF' : '#DFD6C9';
      }

      return {
        type: 'Feature',
        properties: {
          id: b.id,
          height_m: b.height_m,
          fillColor,
          isActive,
        },
        geometry: b.geometry,
      };
    });
    return { type: 'FeatureCollection', features };
  };

  // Initialize MapLibre GL JS instance
  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildBasemapStyle(basemap),
      center: initialCenter,
      zoom: 15.0,
      pitch: 42,
      bearing: -12,
      maxPitch: 75,
      attributionControl: false,
    });

    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true, showCompass: true }),
      'bottom-right',
    );

    mapRef.current = map;

    const applyMapLight = (hour: number) => {
      const { altitudeRad, azimuthRad } = getCairoSunPosition(hour);
      const azDeg = ((azimuthRad * 180) / Math.PI + 360) % 360;
      const polarDeg = Math.max(12, Math.min(82, 90 - (altitudeRad * 180) / Math.PI));
      map.setLight({
        anchor: 'map',
        color: '#FFF6E6',
        intensity: 0.45,
        position: [1.5, azDeg, polarDeg],
      });
    };

    const setupLayers = () => {
      // Hide OpenFreeMap's baked 2D building footprints so our real 3D GlobalBuildingAtlas
      // buildings are the ONLY buildings on the map (eliminates OSM-vs-Google double outlines)
      if (map.getLayer('building')) {
        map.setLayoutProperty('building', 'visibility', 'none');
      }
      if (map.getLayer('background')) {
        try {
          map.setPaintProperty('background', 'background-color', '#F4F0E8');
        } catch {
          // ignore if style layer doesn't accept background-color
        }
      }

      applyMapLight(sunHourRef.current);

      // 1. All 6,694 New Cairo context buildings in solid 3D (native GPU fill-extrusion)
      if (!map.getSource('context-footprints')) {
        map.addSource('context-footprints', {
          type: 'geojson',
          data: footprintsRef.current ?? EMPTY_FC,
        });
        map.addLayer({
          id: 'context-footprints-3d',
          type: 'fill-extrusion',
          source: 'context-footprints',
          paint: {
            'fill-extrusion-color': '#E3DBD0',
            'fill-extrusion-height': ['coalesce', ['get', 'height_m'], 6.5],
            'fill-extrusion-base': 0,
            'fill-extrusion-opacity': 1,
            'fill-extrusion-vertical-gradient': true,
          },
        });
      }

      // 2. Selection area boundary (Circle / Lasso)
      if (!map.getSource('selection-area')) {
        const sel = selectionPolygonRef.current;
        map.addSource('selection-area', {
          type: 'geojson',
          data: sel
            ? {
                type: 'FeatureCollection',
                features: [{ type: 'Feature', properties: {}, geometry: sel }],
              }
            : EMPTY_FC,
        });
        const selColor = paneModeRef.current === 'after' ? '#1F6E52' : '#675B6E';
        map.addLayer({
          id: 'selection-area-fill',
          type: 'fill',
          source: 'selection-area',
          paint: { 'fill-color': selColor, 'fill-opacity': 0.08 },
        });
        map.addLayer({
          id: 'selection-area-line',
          type: 'line',
          source: 'selection-area',
          paint: {
            'line-color': selColor,
            'line-width': 2.2,
            'line-dasharray': [3, 2],
          },
        });
      }

      // 3. Selected / Analyzed buildings in solid 3D colored by ROI (After) or Tariff Cliff (Before)
      if (!map.getSource('analyzed-buildings')) {
        map.addSource('analyzed-buildings', {
          type: 'geojson',
          data: buildAnalyzedGeoJSON(),
        });
        map.addLayer({
          id: 'analyzed-buildings-3d',
          type: 'fill-extrusion',
          source: 'analyzed-buildings',
          paint: {
            'fill-extrusion-color': ['get', 'fillColor'],
            'fill-extrusion-height': ['+', ['coalesce', ['get', 'height_m'], 6.5], 0.06],
            'fill-extrusion-base': 0,
            'fill-extrusion-opacity': 1,
            'fill-extrusion-vertical-gradient': true,
          },
        });
      }

      // 4. Live draw preview (Circle / Lasso)
      if (!map.getSource('draw-preview')) {
        map.addSource('draw-preview', { type: 'geojson', data: EMPTY_FC });
        map.addLayer({
          id: 'draw-preview-fill',
          type: 'fill',
          source: 'draw-preview',
          paint: { 'fill-color': '#1F6E52', 'fill-opacity': 0.14 },
        });
        map.addLayer({
          id: 'draw-preview-line',
          type: 'line',
          source: 'draw-preview',
          paint: {
            'line-color': '#1F6E52',
            'line-width': 2.2,
            'line-dasharray': [3, 2],
          },
        });
      }

      // 5. Three.js 3D tilted solar panels sitting cleanly on top of the active roof
      const layerId = 'three-solar-layer';
      if (!map.getLayer(layerId)) {
        const threeLayer = new ThreeSolarLayer(layerId, paneModeRef.current === 'after');
        threeLayerRef.current = threeLayer;
        map.addLayer(threeLayer);
        if (activeBuildingRef.current) {
          threeLayer.setState(
            activeBuildingRef.current,
            paneModeRef.current === 'after',
            sunHourRef.current,
          );
        }
      }

      setStyleReady(true);
    };

    map.on('style.load', setupLayers);
    if (map.isStyleLoaded()) {
      setupLayers();
    }

    map.on('move', () => {
      const c = map.getCenter();
      onCameraMoveRef.current({
        center: [c.lng, c.lat],
        zoom: map.getZoom(),
        pitch: map.getPitch(),
        bearing: map.getBearing(),
      });
    });

    map.on('click', 'analyzed-buildings-3d', (e) => {
      if (drawToolRef.current !== 'none') return;
      const feat = e.features?.[0];
      const bid = feat?.properties?.id;
      if (typeof bid === 'string') {
        onSelectBuildingRef.current(bid);
      }
    });

    map.on('mouseenter', 'analyzed-buildings-3d', () => {
      if (drawToolRef.current === 'none') {
        map.getCanvas().style.cursor = 'pointer';
      }
    });
    map.on('mouseleave', 'analyzed-buildings-3d', () => {
      if (drawToolRef.current === 'none') {
        map.getCanvas().style.cursor = '';
      }
    });

    // 2-finger horizontal trackpad scroll rotates camera horizontally (orbit left/right),
    // while vertical scroll zooms normally and pinch (ctrlKey) zooms normally.
    const canvasContainer = map.getCanvasContainer();
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      if (absX > 1.5 && absX > absY * 1.15) {
        e.preventDefault();
        e.stopPropagation();
        map.setBearing(map.getBearing() + e.deltaX * 0.28);
      }
    };
    canvasContainer.addEventListener('wheel', onWheel, { passive: false, capture: true });

    const ro = new ResizeObserver(() => map.resize());
    ro.observe(containerRef.current);

    onMapReady(map);

    return () => {
      canvasContainer.removeEventListener('wheel', onWheel, { capture: true });
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      threeLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch basemap cleanly
  const prevBasemapRef = useRef<BasemapMode>(basemap);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || prevBasemapRef.current === basemap) return;
    prevBasemapRef.current = basemap;
    setStyleReady(false);
    map.setStyle(buildBasemapStyle(basemap));
  }, [basemap]);

  // Update context footprints
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReady) return;
    const src = map.getSource('context-footprints') as maplibregl.GeoJSONSource | undefined;
    src?.setData(footprints ?? EMPTY_FC);
  }, [footprints, styleReady]);

  // Update selection polygon outline & mode colors
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReady) return;
    const color = paneMode === 'after' ? '#1F6E52' : '#675B6E';
    if (map.getLayer('selection-area-fill')) {
      map.setPaintProperty('selection-area-fill', 'fill-color', color);
    }
    if (map.getLayer('selection-area-line')) {
      map.setPaintProperty('selection-area-line', 'line-color', color);
    }
    const src = map.getSource('selection-area') as maplibregl.GeoJSONSource | undefined;
    if (!src) return;
    if (!selectionPolygon) {
      src.setData(EMPTY_FC);
      return;
    }
    src.setData({
      type: 'FeatureCollection',
      features: [{ type: 'Feature', properties: {}, geometry: selectionPolygon }],
    });
  }, [selectionPolygon, paneMode, styleReady]);

  // Update analyzed 3D buildings layer (color-coded per AFTER vs BEFORE spec)
  // and exclude analyzed IDs from context-footprints-3d to eliminate vertical-wall z-fighting.
  // Also hide 2D street-name symbol overlays while inspecting a single building in 3D
  // so MapLibre's top-pass road labels never float across the rooftop solar panels.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReady) return;
    const src = map.getSource('analyzed-buildings') as maplibregl.GeoJSONSource | undefined;
    if (!src) return;
    src.setData(buildAnalyzedGeoJSON());

    if (map.getLayer('context-footprints-3d')) {
      const analyzedIds = buildings.map((b) => b.id);
      if (analyzedIds.length > 0) {
        map.setFilter('context-footprints-3d', [
          '!',
          ['in', ['get', 'id'], ['literal', analyzedIds]],
        ]);
      } else {
        map.setFilter('context-footprints-3d', null);
      }
    }

    const labelVis = activeBuilding ? 'none' : 'visible';
    for (const lid of ['highway-name-path', 'highway-name-minor', 'highway-name-major']) {
      if (map.getLayer(lid)) {
        map.setLayoutProperty(lid, 'visibility', labelVis);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildings, activeBuilding, paneMode, styleReady]);

  // Update Three.js 3D solar panels & MapLibre directional sunlight on sunHour change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReady) return;

    const { altitudeRad, azimuthRad } = getCairoSunPosition(sunHour);
    const azDeg = ((azimuthRad * 180) / Math.PI + 360) % 360;
    const polarDeg = Math.max(12, Math.min(82, 90 - (altitudeRad * 180) / Math.PI));
    map.setLight({
      anchor: 'map',
      color: '#FFF6E6',
      intensity: 0.45,
      position: [1.5, azDeg, polarDeg],
    });

    threeLayerRef.current?.setState(activeBuilding, paneMode === 'after', sunHour);
  }, [activeBuilding, paneMode, sunHour, styleReady]);

  // Circle & Lasso drawing handlers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const canvas = map.getCanvas();
    if (drawTool === 'none') {
      map.dragPan.enable();
      canvas.style.cursor = '';
      setLiveRadiusM(null);
      return;
    }

    map.dragPan.disable();
    canvas.style.cursor = 'crosshair';

    const updatePreview = (poly: GeoJSONPolygon | null) => {
      const src = map.getSource('draw-preview') as maplibregl.GeoJSONSource | undefined;
      if (!src) return;
      if (!poly) {
        src.setData(EMPTY_FC);
      } else {
        src.setData({
          type: 'FeatureCollection',
          features: [{ type: 'Feature', properties: {}, geometry: poly }],
        });
      }
    };

    const onMouseDown = (e: maplibregl.MapMouseEvent) => {
      const pt: [number, number] = [e.lngLat.lng, e.lngLat.lat];
      drawingRef.current = {
        active: true,
        startLngLat: pt,
        lastLngLat: pt,
        lassoPoints: [pt],
      };
      setLiveRadiusM(drawTool === 'circle' ? 0 : null);
    };

    const onMouseMove = (e: maplibregl.MapMouseEvent) => {
      if (!drawingRef.current.active) return;
      const cur: [number, number] = [e.lngLat.lng, e.lngLat.lat];
      drawingRef.current.lastLngLat = cur;

      if (drawTool === 'circle' && drawingRef.current.startLngLat) {
        const radius = Math.max(25, distanceMeters(drawingRef.current.startLngLat, cur));
        setLiveRadiusM(radius);
        const poly = createCirclePolygon(
          drawingRef.current.startLngLat[0],
          drawingRef.current.startLngLat[1],
          radius,
        );
        updatePreview(poly);
      } else if (drawTool === 'lasso') {
        const pts = drawingRef.current.lassoPoints;
        const last = pts[pts.length - 1];
        if (!last || distanceMeters(last, cur) > 8) {
          pts.push(cur);
          if (pts.length >= 3) {
            updatePreview({
              type: 'Polygon',
              coordinates: [[...pts, pts[0]]],
            });
          }
        }
      }
    };

    const finishDraw = (e?: maplibregl.MapMouseEvent) => {
      if (!drawingRef.current.active) return;
      drawingRef.current.active = false;
      updatePreview(null);
      setLiveRadiusM(null);

      if (drawTool === 'circle' && drawingRef.current.startLngLat) {
        const endPt: [number, number] = e
          ? [e.lngLat.lng, e.lngLat.lat]
          : (drawingRef.current.lastLngLat ?? drawingRef.current.startLngLat);
        const radius = Math.max(80, distanceMeters(drawingRef.current.startLngLat, endPt));
        const poly = createCirclePolygon(
          drawingRef.current.startLngLat[0],
          drawingRef.current.startLngLat[1],
          radius,
        );
        onSelectionCompleteRef.current(poly);
      } else if (drawTool === 'lasso' && drawingRef.current.lassoPoints.length >= 3) {
        const pts = drawingRef.current.lassoPoints;
        onSelectionCompleteRef.current({
          type: 'Polygon',
          coordinates: [[...pts, pts[0]]],
        });
      }
    };

    const onWindowMouseUp = () => {
      if (drawingRef.current.active) {
        finishDraw();
      }
    };

    map.on('mousedown', onMouseDown);
    map.on('mousemove', onMouseMove);
    map.on('mouseup', finishDraw);
    window.addEventListener('mouseup', onWindowMouseUp);

    return () => {
      map.off('mousedown', onMouseDown);
      map.off('mousemove', onMouseMove);
      map.off('mouseup', finishDraw);
      window.removeEventListener('mouseup', onWindowMouseUp);
      map.dragPan.enable();
      canvas.style.cursor = '';
    };
  }, [drawTool]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={containerRef} className="h-full w-full" />

      {/* Live Circle Radius Readout */}
      {liveRadiusM !== null && (
        <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 rounded-full border border-[#1F6E52]/30 bg-[#FAF8F5]/95 px-3 py-1 text-xs font-semibold text-[#1F6E52] shadow-sm backdrop-blur-md tabular-nums">
          Radius:{' '}
          {liveRadiusM >= 1000
            ? `${(liveRadiusM / 1000).toFixed(2)} km`
            : `${Math.round(liveRadiusM)} m`}
        </div>
      )}
    </div>
  );
}
