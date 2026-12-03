"""Integration tests for Sun_Catcher FastAPI endpoints & spatial query speed."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app


def test_health_and_bounds() -> None:
    with TestClient(app) as client:
        r_health = client.get("/api/health")
        assert r_health.status_code == 200
        health = r_health.json()
        assert health["status"] == "ok"
        assert health["buildings_loaded"] > 0

        r_bounds = client.get("/api/buildings/bounds")
        assert r_bounds.status_code == 200
        bounds = r_bounds.json()
        assert bounds["building_count"] == health["buildings_loaded"]
        assert len(bounds["bounds"]) == 4
        assert len(bounds["center"]) == 2


def test_analyze_area_and_building_detail() -> None:
    with TestClient(app) as client:
        # Query polygon covering GUC & 5th Settlement villas
        poly = {
            "type": "Polygon",
            "coordinates": [[
                [31.430, 29.984],
                [31.446, 29.984],
                [31.446, 30.000],
                [31.430, 30.000],
                [31.430, 29.984],
            ]],
        }
        r_area = client.post("/api/analyze/area", json={"polygon": poly, "dust_factor": 0.12})
        assert r_area.status_code == 200
        area_data = r_area.json()

        assert area_data["kpis"]["buildings_analyzed"] > 0
        assert area_data["kpis"]["total_capacity_kw"] > 0
        # Spatial query + district analysis should be snappy even across 1,000+ real buildings
        assert area_data["query_time_ms"] < 2000.0

        # Ranked ascending by payback_years
        buildings = area_data["buildings"]
        paybacks = [b["financials"]["payback_years"] for b in buildings if b["financials"]["payback_years"] is not None]
        assert paybacks == sorted(paybacks)

        # Inspect top building with overrides
        first_id = buildings[0]["id"]
        r_detail = client.post(
            f"/api/analyze/building/{first_id}",
            json={
                "monthly_bill_egp": 3500.0,
                "roof_type": "sloped",
                "roof_tilt_deg": 25.0,
                "roof_azimuth_deg": 180.0,
                "dust_factor": 0.12,
            },
        )
        assert r_detail.status_code == 200
        detail = r_detail.json()
        assert detail["id"] == first_id
        assert detail["panel_count"] == len(detail["panels"])
        assert len(detail["hourly_exposure"]) == 10
        assert detail["financials"]["baseline_monthly_bill_egp"] == 3500.0

        # Non-existent building returns 404
        r_missing = client.post("/api/analyze/building/DOES-NOT-EXIST")
        assert r_missing.status_code == 404
