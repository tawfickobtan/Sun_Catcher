import { useCallback, useEffect, useRef, useState } from 'react';
import type { FeatureCollection } from 'geojson';
import maplibregl from 'maplibre-gl';
import {
  analyzeArea,
  analyzeBuilding,
  fetchBounds,
  fetchFootprints,
} from './api/client';
import BuildingCarouselBar from './components/BuildingCarouselBar';
import BuildingInspector from './components/BuildingInspector';
import DistrictPanel from './components/DistrictPanel';
import MapCanvas from './components/MapCanvas';
import SelectionToolbar from './components/SelectionToolbar';
import type {
  AreaAnalysisResponse,
  BasemapMode,
  BoundsResponse,
  BuildingDetailResponse,
  BuildingOverrideParams,
  DrawTool,
  GeoJSONPolygon,
} from './types/solar';
import { createCirclePolygon } from './utils/format';

const DEFAULT_CENTER: [number, number] = [31.445, 30.001];

export default function App() {
  const [bounds, setBounds] = useState<BoundsResponse | null>(null);
  const [footprints, setFootprints] = useState<FeatureCollection | null>(null);

  // Viewport & tool controls
  const [drawTool, setDrawTool] = useState<DrawTool>('none');
  const [showDrawHint, setShowDrawHint] = useState(false);

  useEffect(() => {
    if (drawTool === 'none') {
      setShowDrawHint(false);
      return;
    }
    setShowDrawHint(true);
    const timer = window.setTimeout(() => setShowDrawHint(false), 3500);
    return () => window.clearTimeout(timer);
  }, [drawTool]);
  const [basemap, setBasemap] = useState<BasemapMode>('street');
  const [viewState, setViewState] = useState<'after' | 'before'>('after');
  const mapRef = useRef<maplibregl.Map | null>(null);

  // Analysis state
  const [dustFactor, setDustFactor] = useState<number>(0.12);
  const [selectionPolygon, setSelectionPolygon] = useState<GeoJSONPolygon | null>(null);
  const [areaAnalysis, setAreaAnalysis] = useState<AreaAnalysisResponse | null>(null);
  const [areaLoading, setAreaLoading] = useState(false);

  // 3D Inspector & Carousel state
  const [activeBuilding, setActiveBuilding] = useState<BuildingDetailResponse | null>(null);
  const [buildingLoading, setBuildingLoading] = useState(false);
  const [buildingOverrides, setBuildingOverrides] = useState<BuildingOverrideParams>({});
  const [sunHour, setSunHour] = useState<number>(12);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const flyTo = useCallback(
    (center: [number, number], zoom: number, pitch: number, bearing = 0) => {
      mapRef.current?.flyTo({
        center,
        zoom,
        pitch,
        bearing,
        duration: 1050,
        essential: true,
      });
    },
    [],
  );

  // Load New Cairo bounds & context footprints on boot
  useEffect(() => {
    let mounted = true;
    Promise.all([fetchBounds(), fetchFootprints()])
      .then(([b, fp]) => {
        if (!mounted) return;
        setBounds(b);
        setFootprints(fp);
      })
      .catch((err) => {
        if (!mounted) return;
        setErrorMsg(`Could not reach backend API: ${err.message}`);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const runAreaAnalysis = useCallback(async (poly: GeoJSONPolygon, dust: number) => {
    setAreaLoading(true);
    setErrorMsg(null);
    setActiveBuilding(null);
    try {
      const result = await analyzeArea(poly, dust);
      setAreaAnalysis(result);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Area analysis failed.');
    } finally {
      setAreaLoading(false);
    }
  }, []);

  const handleSelectionComplete = useCallback(
    (poly: GeoJSONPolygon) => {
      setDrawTool('none');
      setSelectionPolygon(poly);
      void runAreaAnalysis(poly, dustFactor);
    },
    [dustFactor, runAreaAnalysis],
  );

  const handleClearSelection = useCallback(() => {
    setSelectionPolygon(null);
    setAreaAnalysis(null);
    setActiveBuilding(null);
    setDrawTool('none');
    flyTo(bounds?.center ?? DEFAULT_CENTER, 15.0, 42, -12);
  }, [bounds, flyTo]);

  const handleChangeDustFactor = useCallback(
    (nextDust: number) => {
      setDustFactor(nextDust);
      if (selectionPolygon) {
        void runAreaAnalysis(selectionPolygon, nextDust);
      }
    },
    [selectionPolygon, runAreaAnalysis],
  );

  const loadBuildingDetail = useCallback(
    async (buildingId: string, overrides: BuildingOverrideParams, shouldFly: boolean) => {
      setBuildingLoading(true);
      setErrorMsg(null);
      try {
        const detail = await analyzeBuilding(buildingId, {
          dust_factor: dustFactor,
          ...overrides,
        });
        setActiveBuilding(detail);
        if (shouldFly) {
          flyTo(detail.centroid, 18.6, 58, -18);
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Building analysis failed.');
      } finally {
        setBuildingLoading(false);
      }
    },
    [dustFactor, flyTo],
  );

  const handleSelectBuilding = useCallback(
    (buildingId: string) => {
      const freshOverrides: BuildingOverrideParams = { dust_factor: dustFactor };
      setBuildingOverrides(freshOverrides);
      void loadBuildingDetail(buildingId, freshOverrides, true);
    },
    [dustFactor, loadBuildingDetail],
  );

  const handleApplyBuildingOverrides = useCallback(
    (nextOverrides: BuildingOverrideParams) => {
      if (!activeBuilding) return;
      setBuildingOverrides(nextOverrides);
      void loadBuildingDetail(activeBuilding.id, nextOverrides, false);
    },
    [activeBuilding, loadBuildingDetail],
  );

  const handleBackToDistrict = useCallback(() => {
    const center = activeBuilding?.centroid ?? bounds?.center ?? DEFAULT_CENTER;
    setActiveBuilding(null);
    flyTo(center, 15.6, 42, -12);
  }, [activeBuilding, bounds, flyTo]);

  const handleQuickSelectDemo = useCallback(() => {
    const demoCenter: [number, number] = [31.4418, 29.9868];
    const demoCircle = createCirclePolygon(demoCenter[0], demoCenter[1], 320);
    setSelectionPolygon(demoCircle);
    flyTo(demoCenter, 16.0, 46, -15);
    void runAreaAnalysis(demoCircle, dustFactor);
  }, [dustFactor, flyTo, runAreaAnalysis]);

  const buildings = areaAnalysis?.buildings ?? [];
  const activeIndex = activeBuilding
    ? buildings.findIndex((b) => b.id === activeBuilding.id)
    : -1;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F6F3EE] text-[#1F1B18]">
      {/* Single Full-Height Map & 3D Viewport */}
      <main className="relative flex-1 overflow-hidden">
        <SelectionToolbar
          drawTool={drawTool}
          onSelectDrawTool={setDrawTool}
          hasSelection={selectionPolygon !== null}
          onClearSelection={handleClearSelection}
          basemap={basemap}
          onChangeBasemap={setBasemap}
          viewState={viewState}
          onChangeViewState={setViewState}
        />

        {/* Active Drawing Instruction Toast (bottom-center, auto-dismisses) */}
        {showDrawHint && drawTool !== 'none' && (
          <div className="pointer-events-none absolute bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-full border border-[#1F6E52]/30 bg-[#DFECE6]/95 px-3.5 py-1.5 text-xs font-medium text-[#1F6E52] shadow-sm backdrop-blur-md">
            {drawTool === 'circle'
              ? 'Click and drag on the map to draw a selection circle'
              : 'Click and drag on the map to trace a freehand lasso'}
          </div>
        )}

        {/* Error Toast */}
        {errorMsg && (
          <div className="absolute top-16 right-4 z-40 rounded-xl border border-[#C7BBAE] bg-[#FAF8F5] px-3.5 py-2 text-xs font-medium text-[#675B6E] shadow-md">
            {errorMsg}
          </div>
        )}

        <MapCanvas
          paneMode={viewState}
          basemap={basemap}
          drawTool={drawTool}
          initialCenter={bounds?.center ?? DEFAULT_CENTER}
          footprints={footprints}
          selectionPolygon={selectionPolygon}
          buildings={buildings}
          activeBuilding={activeBuilding}
          sunHour={sunHour}
          onMapReady={(m) => {
            mapRef.current = m;
          }}
          onCameraMove={() => {}}
          onSelectionComplete={handleSelectionComplete}
          onSelectBuilding={handleSelectBuilding}
        />

        {/* Floating Bottom-Center Building Carousel (3D Mode) */}
        {activeBuilding && activeIndex >= 0 && (
          <BuildingCarouselBar
            buildings={buildings}
            activeIndex={activeIndex}
            onSelectIndex={(idx) => {
              const target = buildings[idx];
              if (target) handleSelectBuilding(target.id);
            }}
          />
        )}
      </main>

      {/* Docked Right-Hand Panel */}
      {activeBuilding ? (
        <BuildingInspector
          building={activeBuilding}
          loading={buildingLoading}
          sunHour={sunHour}
          onChangeSunHour={setSunHour}
          overrides={buildingOverrides}
          onApplyOverrides={handleApplyBuildingOverrides}
          onBackToDistrict={handleBackToDistrict}
        />
      ) : (
        <DistrictPanel
          regionName={bounds?.region ?? 'New Cairo (5th Settlement)'}
          totalLoadedBuildings={bounds?.building_count ?? 0}
          analysis={areaAnalysis}
          loading={areaLoading}
          dustFactor={dustFactor}
          onChangeDustFactor={handleChangeDustFactor}
          onSelectBuilding={handleSelectBuilding}
          onEnter3DMode={() => {
            if (buildings[0]) handleSelectBuilding(buildings[0].id);
          }}
          onQuickSelectDemo={handleQuickSelectDemo}
        />
      )}
    </div>
  );
}
