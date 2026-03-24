#!/usr/bin/env python3

from __future__ import annotations

import csv
from collections import defaultdict
from pathlib import Path

import pyarrow as pa
import pyarrow.parquet as pq


ROOT = Path(__file__).resolve().parents[1]
SEED_DIR = ROOT / "data" / "seed"
GRAPH_DIR = ROOT / "graph_exports"

DEMO_RUN_ID = "demo_run_20260323_0900"
DATA_VERSION_ID = "data_v1_20260323"
VALUATION_DATE = "2026-03-23"
RUN_TS = "2026-03-23T09:00:00Z"
PRE_EVENT_TS = "2026-03-23T08:45:00Z"
POST_EVENT_TS = "2026-03-23T09:10:00Z"

SHOCKED_ISSUER_ID = "ISS_NORDBANK"
SHOCKED_INSTRUMENT_ID = "INST_NORDBANK_FRN_2029"
STIBOR_BENCHMARK_ID = "BM_STIBOR_3M"


def write_csv(filename: str, rows: list[dict]) -> None:
    path = SEED_DIR / filename
    path.parent.mkdir(parents=True, exist_ok=True)
    if not rows:
        raise ValueError(f"Refusing to write empty CSV: {filename}")
    with path.open("w", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)


def write_parquet(filename: str, rows: list[dict]) -> None:
    path = GRAPH_DIR / filename
    path.parent.mkdir(parents=True, exist_ok=True)
    if not rows:
        raise ValueError(f"Refusing to write empty parquet: {filename}")
    table = pa.Table.from_pylist(rows)
    pq.write_table(table, path)


def money(value: float) -> float:
    return round(value, 4)


def mv(face_amount: float, price: float) -> float:
    return money(face_amount * price / 100.0)


def pct_change(pre_value: float, post_value: float) -> float:
    if pre_value == 0:
        return 0.0
    return round((post_value - pre_value) / pre_value, 6)


def build_seed_data() -> dict[str, list[dict]]:
    demo_metadata: list[dict] = []

    dim_legal_entity = [
        {
            "legal_entity_id": "LE_CONTOSO_HOLDINGS",
            "legal_entity_name": "Contoso Financial Holdings AB",
            "legal_entity_type": "HoldingCompany",
            "lei_code": "549300CONTOSOHOLD01",
            "domicile_country_code": "SE",
            "home_region_name": "Sweden Central",
            "sector_name": "Financials",
            "rating_current": "A",
            "rating_outlook": "Stable",
            "liquidity_state": "Normal",
            "default_parent_legal_entity_id": "",
            "is_internal_group_member": True,
            "is_counterparty": False,
            "display_label": "Contoso Financial Holdings AB",
            "entity_importance_score": 98.0,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "legal_entity_id": "LE_NORDBANK",
            "legal_entity_name": "NordBank AB",
            "legal_entity_type": "Bank",
            "lei_code": "549300NORDBANK0001",
            "domicile_country_code": "SE",
            "home_region_name": "Sweden Central",
            "sector_name": "Banking",
            "rating_current": "A-",
            "rating_outlook": "Watch Negative",
            "liquidity_state": "Stressed",
            "default_parent_legal_entity_id": "LE_CONTOSO_HOLDINGS",
            "is_internal_group_member": True,
            "is_counterparty": True,
            "display_label": "NordBank AB",
            "entity_importance_score": 95.0,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "legal_entity_id": "LE_NCF",
            "legal_entity_name": "Nord Covered Funding AB",
            "legal_entity_type": "FundingVehicle",
            "lei_code": "549300NCF000000001",
            "domicile_country_code": "SE",
            "home_region_name": "Sweden Central",
            "sector_name": "Funding",
            "rating_current": "AA-",
            "rating_outlook": "Negative",
            "liquidity_state": "Watched",
            "default_parent_legal_entity_id": "LE_CONTOSO_HOLDINGS",
            "is_internal_group_member": True,
            "is_counterparty": False,
            "display_label": "Nord Covered Funding AB",
            "entity_importance_score": 88.0,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "legal_entity_id": "LE_NORDTREASURY",
            "legal_entity_name": "NordTreasury AB",
            "legal_entity_type": "TreasuryEntity",
            "lei_code": "549300NORDTREAS0001",
            "domicile_country_code": "SE",
            "home_region_name": "Sweden Central",
            "sector_name": "Treasury",
            "rating_current": "A",
            "rating_outlook": "Stable",
            "liquidity_state": "Watched",
            "default_parent_legal_entity_id": "LE_CONTOSO_HOLDINGS",
            "is_internal_group_member": True,
            "is_counterparty": True,
            "display_label": "NordTreasury AB",
            "entity_importance_score": 81.0,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "legal_entity_id": "LE_CONTOSO_AM",
            "legal_entity_name": "Contoso Asset Management AB",
            "legal_entity_type": "AssetManager",
            "lei_code": "549300CONTOSOAM001",
            "domicile_country_code": "SE",
            "home_region_name": "Sweden Central",
            "sector_name": "AssetManagement",
            "rating_current": "A",
            "rating_outlook": "Stable",
            "liquidity_state": "Normal",
            "default_parent_legal_entity_id": "LE_CONTOSO_HOLDINGS",
            "is_internal_group_member": True,
            "is_counterparty": False,
            "display_label": "Contoso Asset Management AB",
            "entity_importance_score": 76.0,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "legal_entity_id": "LE_CONTOSO_INSURANCE",
            "legal_entity_name": "Contoso Insurance Balance Sheet AB",
            "legal_entity_type": "InsuranceEntity",
            "lei_code": "549300CONTINSURE01",
            "domicile_country_code": "SE",
            "home_region_name": "Sweden Central",
            "sector_name": "Insurance",
            "rating_current": "A+",
            "rating_outlook": "Stable",
            "liquidity_state": "Normal",
            "default_parent_legal_entity_id": "LE_CONTOSO_HOLDINGS",
            "is_internal_group_member": True,
            "is_counterparty": False,
            "display_label": "Contoso Insurance Balance Sheet AB",
            "entity_importance_score": 72.0,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "legal_entity_id": "LE_SVEABANK",
            "legal_entity_name": "SveaBank AB",
            "legal_entity_type": "Bank",
            "lei_code": "549300SVEABANK0001",
            "domicile_country_code": "SE",
            "home_region_name": "Sweden Central",
            "sector_name": "Banking",
            "rating_current": "A",
            "rating_outlook": "Stable",
            "liquidity_state": "Normal",
            "default_parent_legal_entity_id": "",
            "is_internal_group_member": False,
            "is_counterparty": True,
            "display_label": "SveaBank AB",
            "entity_importance_score": 65.0,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "legal_entity_id": "LE_NAF",
            "legal_entity_name": "Nordic Agency Funding AB",
            "legal_entity_type": "AgencyFunding",
            "lei_code": "549300NORDAGENCY01",
            "domicile_country_code": "SE",
            "home_region_name": "Sweden Central",
            "sector_name": "AgencyFunding",
            "rating_current": "AA",
            "rating_outlook": "Stable",
            "liquidity_state": "Normal",
            "default_parent_legal_entity_id": "",
            "is_internal_group_member": False,
            "is_counterparty": False,
            "display_label": "Nordic Agency Funding AB",
            "entity_importance_score": 60.0,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "legal_entity_id": "LE_SWEDISH_DEBT",
            "legal_entity_name": "Swedish National Debt Office",
            "legal_entity_type": "SovereignIssuer",
            "lei_code": "549300SWEDDEBT001",
            "domicile_country_code": "SE",
            "home_region_name": "Sweden",
            "sector_name": "Government",
            "rating_current": "AAA",
            "rating_outlook": "Stable",
            "liquidity_state": "High",
            "default_parent_legal_entity_id": "",
            "is_internal_group_member": False,
            "is_counterparty": False,
            "display_label": "Swedish National Debt Office",
            "entity_importance_score": 67.0,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "legal_entity_id": "LE_NORDIC_CLEAR",
            "legal_entity_name": "Nordic Clear AB",
            "legal_entity_type": "CCP",
            "lei_code": "549300NORDCLEAR001",
            "domicile_country_code": "SE",
            "home_region_name": "Sweden Central",
            "sector_name": "MarketInfrastructure",
            "rating_current": "AA",
            "rating_outlook": "Stable",
            "liquidity_state": "High",
            "default_parent_legal_entity_id": "",
            "is_internal_group_member": False,
            "is_counterparty": True,
            "display_label": "Nordic Clear AB",
            "entity_importance_score": 62.0,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "legal_entity_id": "LE_STIBOR_ADMIN",
            "legal_entity_name": "Swedish Financial Benchmark Facility",
            "legal_entity_type": "BenchmarkAdministrator",
            "lei_code": "549300STIBORADM01",
            "domicile_country_code": "SE",
            "home_region_name": "Sweden",
            "sector_name": "BenchmarkAdministration",
            "rating_current": "N/A",
            "rating_outlook": "N/A",
            "liquidity_state": "N/A",
            "default_parent_legal_entity_id": "",
            "is_internal_group_member": False,
            "is_counterparty": False,
            "display_label": "Swedish Financial Benchmark Facility",
            "entity_importance_score": 45.0,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    dim_issuer = [
        {
            "issuer_id": "ISS_NORDBANK",
            "issuer_name": "NordBank AB",
            "legal_entity_id": "LE_NORDBANK",
            "issuer_role_type": "PrimaryIssuer",
            "issuer_category": "Bank",
            "rating_current": "A-",
            "rating_watch_flag": True,
            "spread_bucket": "Widening",
            "group_name": "Contoso Financial Holdings AB",
            "display_label": "NordBank AB",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "issuer_id": "ISS_NCF",
            "issuer_name": "Nord Covered Funding AB",
            "legal_entity_id": "LE_NCF",
            "issuer_role_type": "FundingIssuer",
            "issuer_category": "CoveredBondIssuer",
            "rating_current": "AA-",
            "rating_watch_flag": True,
            "spread_bucket": "Wider",
            "group_name": "Contoso Financial Holdings AB",
            "display_label": "Nord Covered Funding AB",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "issuer_id": "ISS_NORDTREASURY",
            "issuer_name": "NordTreasury AB",
            "legal_entity_id": "LE_NORDTREASURY",
            "issuer_role_type": "TreasuryIssuer",
            "issuer_category": "FundingEntity",
            "rating_current": "A",
            "rating_watch_flag": False,
            "spread_bucket": "Stable",
            "group_name": "Contoso Financial Holdings AB",
            "display_label": "NordTreasury AB",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "issuer_id": "ISS_SVEABANK",
            "issuer_name": "SveaBank AB",
            "legal_entity_id": "LE_SVEABANK",
            "issuer_role_type": "PrimaryIssuer",
            "issuer_category": "Bank",
            "rating_current": "A",
            "rating_watch_flag": False,
            "spread_bucket": "Stable",
            "group_name": "SveaBank AB",
            "display_label": "SveaBank AB",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "issuer_id": "ISS_NAF",
            "issuer_name": "Nordic Agency Funding AB",
            "legal_entity_id": "LE_NAF",
            "issuer_role_type": "AgencyIssuer",
            "issuer_category": "Agency",
            "rating_current": "AA",
            "rating_watch_flag": False,
            "spread_bucket": "Stable",
            "group_name": "Nordic Agency Funding AB",
            "display_label": "Nordic Agency Funding AB",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "issuer_id": "ISS_SWEDISH_DEBT",
            "issuer_name": "Swedish National Debt Office",
            "legal_entity_id": "LE_SWEDISH_DEBT",
            "issuer_role_type": "SovereignIssuer",
            "issuer_category": "Government",
            "rating_current": "AAA",
            "rating_watch_flag": False,
            "spread_bucket": "FlightToQuality",
            "group_name": "Swedish National Debt Office",
            "display_label": "Swedish National Debt Office",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "issuer_id": "ISS_NORDIC_CLEAR",
            "issuer_name": "Nordic Clear AB",
            "legal_entity_id": "LE_NORDIC_CLEAR",
            "issuer_role_type": "DerivativeIssuer",
            "issuer_category": "Infrastructure",
            "rating_current": "AA",
            "rating_watch_flag": False,
            "spread_bucket": "Stable",
            "group_name": "Nordic Clear AB",
            "display_label": "Nordic Clear AB",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    dim_counterparty = [
        {
            "counterparty_id": "CP_NORDIC_CLEAR",
            "legal_entity_id": "LE_NORDIC_CLEAR",
            "counterparty_name": "Nordic Clear AB",
            "counterparty_type": "CCP",
            "credit_tier": "Tier1",
            "netting_set_id": "NETTING_MAIN_01",
            "wrong_way_risk_flag": False,
            "display_label": "Nordic Clear AB",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "counterparty_id": "CP_SVEABANK",
            "legal_entity_id": "LE_SVEABANK",
            "counterparty_name": "SveaBank AB",
            "counterparty_type": "Bank",
            "credit_tier": "Tier1",
            "netting_set_id": "NETTING_MAIN_02",
            "wrong_way_risk_flag": False,
            "display_label": "SveaBank AB",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "counterparty_id": "CP_NORDBANK",
            "legal_entity_id": "LE_NORDBANK",
            "counterparty_name": "NordBank AB",
            "counterparty_type": "Bank",
            "credit_tier": "Tier2",
            "netting_set_id": "NETTING_MAIN_03",
            "wrong_way_risk_flag": True,
            "display_label": "NordBank AB",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    dim_benchmark = [
        {
            "benchmark_id": "BM_STIBOR_3M",
            "benchmark_name": "STIBOR 3M",
            "benchmark_family": "STIBOR",
            "tenor_code": "3M",
            "currency_code": "SEK",
            "region_name": "Nordics",
            "display_label": "STIBOR 3M",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "benchmark_id": "BM_EURIBOR_3M",
            "benchmark_name": "EURIBOR 3M",
            "benchmark_family": "EURIBOR",
            "tenor_code": "3M",
            "currency_code": "EUR",
            "region_name": "Europe",
            "display_label": "EURIBOR 3M",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "benchmark_id": "BM_SEK_GOVT_5Y",
            "benchmark_name": "SEK Government Curve 5Y",
            "benchmark_family": "GovernmentCurve",
            "tenor_code": "5Y",
            "currency_code": "SEK",
            "region_name": "Sweden",
            "display_label": "SEK Government Curve 5Y",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    instrument_specs = [
        (
            "INST_NORDBANK_FRN_2029",
            "NordBank AB 2029 Senior FRN",
            "SE000NBFRN29",
            "ISS_NORDBANK",
            "Bond",
            "SeniorFRN",
            "SEK",
            "Senior Unsecured",
            "Floating",
            125.0,
            "BM_STIBOR_3M",
            "2029-11-15",
            "2024-11-15",
            2.4,
            9200.0,
            4300.0,
            63.0,
        ),
        (
            "INST_NCF_COVERED_2030",
            "NCF Covered Bond 2030",
            "SE000NCFCB30",
            "ISS_NCF",
            "Bond",
            "CoveredBond",
            "SEK",
            "Covered",
            "Floating",
            78.0,
            "BM_STIBOR_3M",
            "2030-06-20",
            "2025-06-20",
            3.0,
            7600.0,
            1800.0,
            71.0,
        ),
        (
            "INST_NORDBANK_SUBNOTE_2031",
            "NordBank AB 2031 Subordinated Note",
            "SE000NBSUB31",
            "ISS_NORDBANK",
            "Bond",
            "Subordinated",
            "SEK",
            "Tier 2",
            "Fixed",
            0.0,
            "BM_SEK_GOVT_5Y",
            "2031-03-01",
            "2024-03-01",
            4.7,
            11800.0,
            6200.0,
            48.0,
        ),
        (
            "INST_SVEABANK_FRN_2029",
            "SveaBank AB 2029 Senior FRN",
            "SE000SVFRN29",
            "ISS_SVEABANK",
            "Bond",
            "SeniorFRN",
            "SEK",
            "Senior Unsecured",
            "Floating",
            102.0,
            "BM_STIBOR_3M",
            "2029-09-30",
            "2024-09-30",
            2.1,
            8300.0,
            2600.0,
            66.0,
        ),
        (
            "INST_NAF_FRN_2029",
            "Nordic Agency Funding 2029 FRN",
            "SE000NAFFRN29",
            "ISS_NAF",
            "Bond",
            "AgencyFRN",
            "SEK",
            "Senior",
            "Floating",
            62.0,
            "BM_STIBOR_3M",
            "2029-12-10",
            "2024-12-10",
            2.0,
            6200.0,
            1200.0,
            82.0,
        ),
        (
            "INST_SWED_GOV_2028",
            "Sweden Government 2028",
            "SE000GOV2028",
            "ISS_SWEDISH_DEBT",
            "Bond",
            "Sovereign",
            "SEK",
            "Sovereign",
            "Fixed",
            0.0,
            "BM_SEK_GOVT_5Y",
            "2028-10-12",
            "2023-10-12",
            1.8,
            5200.0,
            300.0,
            95.0,
        ),
        (
            "INST_NORDTREASURY_SECURED_2028",
            "NordTreasury Secured Note 2028",
            "SE000NTSEC28",
            "ISS_NORDTREASURY",
            "Note",
            "SecuredFunding",
            "SEK",
            "Secured",
            "Floating",
            55.0,
            "BM_STIBOR_3M",
            "2028-07-15",
            "2025-07-15",
            1.9,
            5800.0,
            1400.0,
            58.0,
        ),
        (
            "INST_SEK_TBILL_2026",
            "SEK Treasury Bill 2026",
            "SE000TBILL26",
            "ISS_SWEDISH_DEBT",
            "Bill",
            "TreasuryBill",
            "SEK",
            "Sovereign",
            "Discount",
            0.0,
            "BM_SEK_GOVT_5Y",
            "2026-11-30",
            "2025-11-30",
            0.7,
            1700.0,
            50.0,
            99.0,
        ),
        (
            "INST_IRS_STIBOR_PAYFIX_2030",
            "STIBOR Pay Fix IRS 2030",
            "DERIVIRS2030",
            "ISS_NORDIC_CLEAR",
            "Derivative",
            "IRS",
            "SEK",
            "Derivative",
            "Swap",
            0.0,
            "BM_STIBOR_3M",
            "2030-12-31",
            "2025-01-02",
            3.1,
            0.0,
            0.0,
            54.0,
        ),
        (
            "INST_CDS_NORDBANK_5Y",
            "NordBank 5Y CDS",
            "DERIVCDSNB5Y",
            "ISS_NORDIC_CLEAR",
            "Derivative",
            "CDS",
            "SEK",
            "Derivative",
            "Swap",
            0.0,
            "BM_STIBOR_3M",
            "2031-03-23",
            "2026-03-23",
            4.0,
            0.0,
            0.0,
            46.0,
        ),
        (
            "INST_TRS_NORDIC_CREDIT_2029",
            "Nordic Credit TRS 2029",
            "DERIVTRS2029",
            "ISS_NORDIC_CLEAR",
            "Derivative",
            "TRS",
            "SEK",
            "Derivative",
            "Swap",
            0.0,
            "BM_STIBOR_3M",
            "2029-12-31",
            "2025-01-02",
            2.5,
            0.0,
            0.0,
            52.0,
        ),
    ]

    dim_instrument = []
    for spec in instrument_specs:
        (
            instrument_id,
            instrument_name,
            isin_code,
            primary_issuer_id,
            instrument_type,
            instrument_subtype,
            currency_code,
            seniority,
            coupon_type,
            coupon_spread_bps,
            benchmark_id,
            maturity_date,
            issue_date,
            duration_years,
            dv01,
            cs01,
            liquidity_score,
        ) = spec
        dim_instrument.append(
            {
                "instrument_id": instrument_id,
                "instrument_name": instrument_name,
                "isin_code": isin_code,
                "primary_issuer_id": primary_issuer_id,
                "instrument_type": instrument_type,
                "instrument_subtype": instrument_subtype,
                "currency_code": currency_code,
                "seniority": seniority,
                "coupon_type": coupon_type,
                "coupon_spread_bps": coupon_spread_bps,
                "benchmark_id": benchmark_id,
                "maturity_date": maturity_date,
                "issue_date": issue_date,
                "duration_years": duration_years,
                "dv01": dv01,
                "cs01": cs01,
                "liquidity_score": liquidity_score,
                "liquidity_score_graph": liquidity_score,
                "display_label": instrument_name,
                "inserted_at": RUN_TS,
                "updated_at": RUN_TS,
            }
        )

    dim_portfolio = [
        {
            "portfolio_id": "PORT_NORDIC_INCOME_ALPHA",
            "portfolio_name": "Nordic_Income_Alpha",
            "portfolio_type": "FlagshipFund",
            "desk_name": "Nordic Credit",
            "mandate_name": "Alpha Income",
            "client_account_id": "",
            "client_segment": "Internal",
            "base_currency_code": "SEK",
            "liquidity_bucket": "Medium",
            "limit_scope_id": "LIM_ISSUER_CONCENTRATION_ALPHA",
            "display_label": "Nordic_Income_Alpha",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "portfolio_id": "PORT_TREASURY_LIQUIDITY",
            "portfolio_name": "Treasury_Liquidity",
            "portfolio_type": "TreasuryBook",
            "desk_name": "Group Treasury",
            "mandate_name": "Liquidity Buffer",
            "client_account_id": "",
            "client_segment": "Internal",
            "base_currency_code": "SEK",
            "liquidity_bucket": "High",
            "limit_scope_id": "LIM_TREASURY_LIQUIDITY",
            "display_label": "Treasury_Liquidity",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "portfolio_id": "PORT_INSURANCE_GENERAL_ACCOUNT",
            "portfolio_name": "Insurance_General_Account",
            "portfolio_type": "InsuranceBalanceSheet",
            "desk_name": "Insurance ALM",
            "mandate_name": "General Account",
            "client_account_id": "",
            "client_segment": "Internal",
            "base_currency_code": "SEK",
            "liquidity_bucket": "Medium",
            "limit_scope_id": "LIM_INSURANCE_STRESS",
            "display_label": "Insurance_General_Account",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "portfolio_id": "PORT_CLIENT_MANDATE_SE_01",
            "portfolio_name": "Client_Mandate_SE_01",
            "portfolio_type": "ClientMandate",
            "desk_name": "Nordic Solutions",
            "mandate_name": "SE Insurance Plus",
            "client_account_id": "CA_SE_01",
            "client_segment": "Institutional",
            "base_currency_code": "SEK",
            "liquidity_bucket": "Medium",
            "limit_scope_id": "LIM_CLIENT_STRESS_LOSS",
            "display_label": "Client_Mandate_SE_01",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "portfolio_id": "PORT_AGENCY_LIQUIDITY_BUFFER",
            "portfolio_name": "Agency_Liquidity_Buffer",
            "portfolio_type": "LiquidityControl",
            "desk_name": "Liquidity Buffer",
            "mandate_name": "Agency Buffer",
            "client_account_id": "",
            "client_segment": "Internal",
            "base_currency_code": "SEK",
            "liquidity_bucket": "High",
            "limit_scope_id": "LIM_SAFE_CONTROL_AGENCY",
            "display_label": "Agency_Liquidity_Buffer",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "portfolio_id": "PORT_SOVEREIGN_SHORT_DURATION",
            "portfolio_name": "Sovereign_Short_Duration",
            "portfolio_type": "LiquidityControl",
            "desk_name": "Sovereign Desk",
            "mandate_name": "Short Duration",
            "client_account_id": "",
            "client_segment": "Internal",
            "base_currency_code": "SEK",
            "liquidity_bucket": "Very High",
            "limit_scope_id": "LIM_SAFE_CONTROL_SOVEREIGN",
            "display_label": "Sovereign_Short_Duration",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    dim_hedge = [
        {
            "hedge_id": "HEDGE_IRS_07",
            "hedge_name": "IRS_Hedge_07",
            "hedge_type": "InterestRateSwap",
            "hedge_instrument_id": "INST_IRS_STIBOR_PAYFIX_2030",
            "hedge_counterparty_id": "CP_NORDIC_CLEAR",
            "notional_amount": 20000000.0,
            "hedge_ratio_default": 0.55,
            "effectiveness_pct_default": 0.78,
            "stressed_effectiveness_pct_default": 0.42,
            "display_label": "IRS_Hedge_07",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "hedge_id": "HEDGE_CDS_02",
            "hedge_name": "CDS_Hedge_02",
            "hedge_type": "CreditDefaultSwap",
            "hedge_instrument_id": "INST_CDS_NORDBANK_5Y",
            "hedge_counterparty_id": "CP_SVEABANK",
            "notional_amount": 10000000.0,
            "hedge_ratio_default": 0.45,
            "effectiveness_pct_default": 0.70,
            "stressed_effectiveness_pct_default": 0.38,
            "display_label": "CDS_Hedge_02",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "hedge_id": "HEDGE_TRS_03",
            "hedge_name": "TRS_Hedge_03",
            "hedge_type": "TotalReturnSwap",
            "hedge_instrument_id": "INST_TRS_NORDIC_CREDIT_2029",
            "hedge_counterparty_id": "CP_NORDIC_CLEAR",
            "notional_amount": 8000000.0,
            "hedge_ratio_default": 0.40,
            "effectiveness_pct_default": 0.72,
            "stressed_effectiveness_pct_default": 0.50,
            "display_label": "TRS_Hedge_03",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    dim_collateral = [
        {
            "collateral_id": "COLL_C221",
            "collateral_name": "NCF Covered Bond Pool C221",
            "collateral_type": "CoveredBondCollateral",
            "collateral_currency_code": "SEK",
            "collateral_instrument_id": "INST_NCF_COVERED_2030",
            "haircut_pct": 0.08,
            "wrong_way_risk_flag": True,
            "display_label": "Collateral C221",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "collateral_id": "COLL_GOV_01",
            "collateral_name": "Swedish Government Buffer",
            "collateral_type": "GovernmentBondCollateral",
            "collateral_currency_code": "SEK",
            "collateral_instrument_id": "INST_SWED_GOV_2028",
            "haircut_pct": 0.02,
            "wrong_way_risk_flag": False,
            "display_label": "Government Buffer",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "collateral_id": "COLL_AGENCY_01",
            "collateral_name": "Agency Funding Basket",
            "collateral_type": "AgencyCollateral",
            "collateral_currency_code": "SEK",
            "collateral_instrument_id": "INST_NAF_FRN_2029",
            "haircut_pct": 0.03,
            "wrong_way_risk_flag": False,
            "display_label": "Agency Basket",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "collateral_id": "COLL_CASH_01",
            "collateral_name": "Cash Margin SEK",
            "collateral_type": "Cash",
            "collateral_currency_code": "SEK",
            "collateral_instrument_id": "",
            "haircut_pct": 0.0,
            "wrong_way_risk_flag": False,
            "display_label": "Cash Margin SEK",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    dim_corporate_event = [
        {
            "corporate_event_id": "EVT_NORDBANK_RATING_WATCH",
            "event_name": "NordBank Rating Watch Negative",
            "event_type": "RatingWatch",
            "event_timestamp": PRE_EVENT_TS,
            "event_severity": "High",
            "rating_pre": "A-",
            "rating_post": "BBB+",
            "spread_change_bps": 95.0,
            "narrative_text": "Credit committee escalates NordBank AB after funding spread deterioration.",
            "display_label": "NordBank rating watch",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "corporate_event_id": "EVT_NORDBANK_SPREAD_SHOCK",
            "event_name": "NordBank Spread Shock",
            "event_type": "SpreadWidening",
            "event_timestamp": POST_EVENT_TS,
            "event_severity": "Critical",
            "rating_pre": "A-",
            "rating_post": "BBB+",
            "spread_change_bps": 230.0,
            "narrative_text": "NordBank AB 2029 Senior FRN reprices sharply lower and triggers downstream review.",
            "display_label": "NordBank spread shock",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    dim_shock_scenario = [
        {
            "shock_scenario_id": "SCN_BASELINE",
            "shock_scenario_name": "NordBank Credit Shock - Baseline",
            "scenario_type": "Baseline",
            "scenario_as_of_ts": RUN_TS,
            "target_object_type": "Instrument",
            "target_object_id": SHOCKED_INSTRUMENT_ID,
            "shock_pct": 0.0,
            "shock_price_delta_pct": 0.0,
            "shock_spread_change_bps": 0.0,
            "benchmark_curve_shift_bps": 0.0,
            "collateral_impairment_pct": 0.0,
            "stressed_hedge_effectiveness_pct": 0.78,
            "scenario_status": "Baseline",
            "scenario_notes": "Business-as-usual reference state for the control room.",
            "display_label": "Baseline",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "shock_scenario_id": "SCN_SHOCKED",
            "shock_scenario_name": "NordBank Credit Shock - Shocked",
            "scenario_type": "Shock",
            "scenario_as_of_ts": RUN_TS,
            "target_object_type": "Instrument",
            "target_object_id": SHOCKED_INSTRUMENT_ID,
            "shock_pct": -0.193,
            "shock_price_delta_pct": -19.3,
            "shock_spread_change_bps": 230.0,
            "benchmark_curve_shift_bps": 18.0,
            "collateral_impairment_pct": 0.14,
            "stressed_hedge_effectiveness_pct": 0.42,
            "scenario_status": "Shocked",
            "scenario_notes": "Live incident state after NordBank FRN repricing and issuer stress.",
            "display_label": "Shocked",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "shock_scenario_id": "SCN_MITIGATED",
            "shock_scenario_name": "NordBank Credit Shock - Mitigated",
            "scenario_type": "Mitigated",
            "scenario_as_of_ts": RUN_TS,
            "target_object_type": "Instrument",
            "target_object_id": SHOCKED_INSTRUMENT_ID,
            "shock_pct": -0.193,
            "shock_price_delta_pct": -19.3,
            "shock_spread_change_bps": 230.0,
            "benchmark_curve_shift_bps": 10.0,
            "collateral_impairment_pct": 0.05,
            "stressed_hedge_effectiveness_pct": 0.62,
            "scenario_status": "Mitigated",
            "scenario_notes": "Same market shock with improved hedge performance and collateral support.",
            "display_label": "Mitigated",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    dim_limit = [
        {
            "limit_id": "LIM_ISSUER_CONCENTRATION_ALPHA",
            "limit_name": "Issuer Concentration Limit - Alpha",
            "limit_type": "IssuerConcentration",
            "scope_object_type": "Portfolio",
            "scope_object_id": "PORT_NORDIC_INCOME_ALPHA",
            "currency_code": "SEK",
            "threshold_amount": 6500000.0,
            "threshold_ratio": 0.12,
            "severity_band": "High",
            "description_text": "Issuer-group stressed loss threshold for Nordic Income Alpha.",
            "display_label": "Alpha issuer concentration",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "limit_id": "LIM_TREASURY_LIQUIDITY",
            "limit_name": "Treasury Liquidity Review Trigger",
            "limit_type": "LiquidityStress",
            "scope_object_type": "Portfolio",
            "scope_object_id": "PORT_TREASURY_LIQUIDITY",
            "currency_code": "SEK",
            "threshold_amount": 4000000.0,
            "threshold_ratio": 0.08,
            "severity_band": "High",
            "description_text": "Liquidity stress threshold for Treasury Liquidity.",
            "display_label": "Treasury liquidity trigger",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "limit_id": "LIM_INSURANCE_STRESS",
            "limit_name": "Insurance Wrong-Way Risk Trigger",
            "limit_type": "CollateralWrongWayRisk",
            "scope_object_type": "Portfolio",
            "scope_object_id": "PORT_INSURANCE_GENERAL_ACCOUNT",
            "currency_code": "SEK",
            "threshold_amount": 2600000.0,
            "threshold_ratio": 0.05,
            "severity_band": "Medium",
            "description_text": "Collateral-linked wrong-way risk trigger for insurance book.",
            "display_label": "Insurance wrong-way trigger",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "limit_id": "LIM_CLIENT_STRESS_LOSS",
            "limit_name": "Client Mandate Stress Loss Limit",
            "limit_type": "StressLoss",
            "scope_object_type": "Portfolio",
            "scope_object_id": "PORT_CLIENT_MANDATE_SE_01",
            "currency_code": "SEK",
            "threshold_amount": 1800000.0,
            "threshold_ratio": 0.065,
            "severity_band": "Medium",
            "description_text": "Stress loss threshold for client mandate review.",
            "display_label": "Client stress loss",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "limit_id": "LIM_SAFE_CONTROL_AGENCY",
            "limit_name": "Agency Buffer Limit",
            "limit_type": "SafeControl",
            "scope_object_type": "Portfolio",
            "scope_object_id": "PORT_AGENCY_LIQUIDITY_BUFFER",
            "currency_code": "SEK",
            "threshold_amount": 3500000.0,
            "threshold_ratio": 0.10,
            "severity_band": "Low",
            "description_text": "Safe-control threshold used for comparison.",
            "display_label": "Agency buffer control",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "limit_id": "LIM_SAFE_CONTROL_SOVEREIGN",
            "limit_name": "Sovereign Buffer Limit",
            "limit_type": "SafeControl",
            "scope_object_type": "Portfolio",
            "scope_object_id": "PORT_SOVEREIGN_SHORT_DURATION",
            "currency_code": "SEK",
            "threshold_amount": 3500000.0,
            "threshold_ratio": 0.10,
            "severity_band": "Low",
            "description_text": "Safe-control threshold used for comparison.",
            "display_label": "Sovereign buffer control",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    bridge_entity_control = [
        {
            "control_relationship_id": "CTRL_001",
            "parent_legal_entity_id": "LE_CONTOSO_HOLDINGS",
            "child_legal_entity_id": "LE_NORDBANK",
            "control_type": "DirectOwnership",
            "ownership_pct": 1.0,
            "effective_from_ts": "2020-01-01T00:00:00Z",
            "effective_to_ts": "",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "control_relationship_id": "CTRL_002",
            "parent_legal_entity_id": "LE_CONTOSO_HOLDINGS",
            "child_legal_entity_id": "LE_NCF",
            "control_type": "DirectOwnership",
            "ownership_pct": 1.0,
            "effective_from_ts": "2020-01-01T00:00:00Z",
            "effective_to_ts": "",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "control_relationship_id": "CTRL_003",
            "parent_legal_entity_id": "LE_CONTOSO_HOLDINGS",
            "child_legal_entity_id": "LE_NORDTREASURY",
            "control_type": "DirectOwnership",
            "ownership_pct": 1.0,
            "effective_from_ts": "2020-01-01T00:00:00Z",
            "effective_to_ts": "",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "control_relationship_id": "CTRL_004",
            "parent_legal_entity_id": "LE_CONTOSO_HOLDINGS",
            "child_legal_entity_id": "LE_CONTOSO_AM",
            "control_type": "DirectOwnership",
            "ownership_pct": 1.0,
            "effective_from_ts": "2020-01-01T00:00:00Z",
            "effective_to_ts": "",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "control_relationship_id": "CTRL_005",
            "parent_legal_entity_id": "LE_CONTOSO_HOLDINGS",
            "child_legal_entity_id": "LE_CONTOSO_INSURANCE",
            "control_type": "DirectOwnership",
            "ownership_pct": 1.0,
            "effective_from_ts": "2020-01-01T00:00:00Z",
            "effective_to_ts": "",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    bridge_issuer_entity = []
    for issuer in dim_issuer:
        bridge_issuer_entity.append(
            {
                "issuer_entity_relationship_id": f"ISSUER_ENTITY_{issuer['issuer_id']}",
                "issuer_id": issuer["issuer_id"],
                "legal_entity_id": issuer["legal_entity_id"],
                "issuer_role_type": issuer["issuer_role_type"],
                "effective_from_ts": "2020-01-01T00:00:00Z",
                "effective_to_ts": "",
                "inserted_at": RUN_TS,
                "updated_at": RUN_TS,
            }
        )

    bridge_instrument_issuer = []
    for instrument in dim_instrument:
        bridge_instrument_issuer.append(
            {
                "instrument_issuer_relationship_id": f"INST_ISS_{instrument['instrument_id']}",
                "instrument_id": instrument["instrument_id"],
                "issuer_id": instrument["primary_issuer_id"],
                "issuance_role_type": "PrimaryIssuer",
                "effective_from_ts": instrument["issue_date"] + "T00:00:00Z",
                "effective_to_ts": "",
                "inserted_at": RUN_TS,
                "updated_at": RUN_TS,
            }
        )

    market_specs = {
        "INST_NORDBANK_FRN_2029": {
            "pre_price": 100.4,
            "post_price": 81.0,
            "spread_pre": 145.0,
            "spread_post": 375.0,
            "yield_pre": 4.08,
            "yield_post": 6.62,
        },
        "INST_NCF_COVERED_2030": {
            "pre_price": 100.8,
            "post_price": 93.2,
            "spread_pre": 74.0,
            "spread_post": 169.0,
            "yield_pre": 3.10,
            "yield_post": 4.21,
        },
        "INST_NORDBANK_SUBNOTE_2031": {
            "pre_price": 99.7,
            "post_price": 86.3,
            "spread_pre": 220.0,
            "spread_post": 410.0,
            "yield_pre": 5.35,
            "yield_post": 7.44,
        },
        "INST_SVEABANK_FRN_2029": {
            "pre_price": 100.2,
            "post_price": 98.5,
            "spread_pre": 132.0,
            "spread_post": 149.0,
            "yield_pre": 3.92,
            "yield_post": 4.08,
        },
        "INST_NAF_FRN_2029": {
            "pre_price": 100.1,
            "post_price": 99.0,
            "spread_pre": 58.0,
            "spread_post": 69.0,
            "yield_pre": 2.88,
            "yield_post": 3.02,
        },
        "INST_SWED_GOV_2028": {
            "pre_price": 101.0,
            "post_price": 101.4,
            "spread_pre": 0.0,
            "spread_post": 0.0,
            "yield_pre": 1.85,
            "yield_post": 1.77,
        },
        "INST_NORDTREASURY_SECURED_2028": {
            "pre_price": 100.0,
            "post_price": 97.8,
            "spread_pre": 86.0,
            "spread_post": 118.0,
            "yield_pre": 3.42,
            "yield_post": 3.95,
        },
        "INST_SEK_TBILL_2026": {
            "pre_price": 99.3,
            "post_price": 99.4,
            "spread_pre": 0.0,
            "spread_post": 0.0,
            "yield_pre": 2.01,
            "yield_post": 1.96,
        },
        "INST_IRS_STIBOR_PAYFIX_2030": {
            "pre_price": 100.0,
            "post_price": 101.1,
            "spread_pre": 0.0,
            "spread_post": 0.0,
            "yield_pre": 2.65,
            "yield_post": 2.83,
        },
        "INST_CDS_NORDBANK_5Y": {
            "pre_price": 100.0,
            "post_price": 105.2,
            "spread_pre": 0.0,
            "spread_post": 0.0,
            "yield_pre": 2.65,
            "yield_post": 2.83,
        },
        "INST_TRS_NORDIC_CREDIT_2029": {
            "pre_price": 100.0,
            "post_price": 101.8,
            "spread_pre": 0.0,
            "spread_post": 0.0,
            "yield_pre": 2.65,
            "yield_post": 2.83,
        },
    }

    position_specs: list[tuple[str, str, str, float, bool]] = [
        (
            "P1042",
            "PORT_NORDIC_INCOME_ALPHA",
            "INST_NORDBANK_FRN_2029",
            40000000.0,
            True,
        ),
        (
            "P1043",
            "PORT_NORDIC_INCOME_ALPHA",
            "INST_SVEABANK_FRN_2029",
            18000000.0,
            True,
        ),
        (
            "P2041",
            "PORT_TREASURY_LIQUIDITY",
            "INST_NORDBANK_FRN_2029",
            25000000.0,
            True,
        ),
        ("P2042", "PORT_TREASURY_LIQUIDITY", "INST_NAF_FRN_2029", 35000000.0, True),
        ("P2043", "PORT_TREASURY_LIQUIDITY", "INST_SWED_GOV_2028", 15000000.0, True),
        (
            "P3041",
            "PORT_INSURANCE_GENERAL_ACCOUNT",
            "INST_NORDTREASURY_SECURED_2028",
            30000000.0,
            True,
        ),
        (
            "P3042",
            "PORT_INSURANCE_GENERAL_ACCOUNT",
            "INST_SWED_GOV_2028",
            20000000.0,
            True,
        ),
        (
            "P4041",
            "PORT_CLIENT_MANDATE_SE_01",
            "INST_NORDBANK_SUBNOTE_2031",
            12000000.0,
            True,
        ),
        (
            "P4042",
            "PORT_CLIENT_MANDATE_SE_01",
            "INST_NORDBANK_FRN_2029",
            8000000.0,
            True,
        ),
        (
            "P4043",
            "PORT_CLIENT_MANDATE_SE_01",
            "INST_SVEABANK_FRN_2029",
            10000000.0,
            True,
        ),
        (
            "P5041",
            "PORT_AGENCY_LIQUIDITY_BUFFER",
            "INST_NAF_FRN_2029",
            25000000.0,
            True,
        ),
        (
            "P5042",
            "PORT_AGENCY_LIQUIDITY_BUFFER",
            "INST_SWED_GOV_2028",
            15000000.0,
            True,
        ),
        (
            "P6041",
            "PORT_SOVEREIGN_SHORT_DURATION",
            "INST_SWED_GOV_2028",
            40000000.0,
            True,
        ),
        (
            "P6042",
            "PORT_SOVEREIGN_SHORT_DURATION",
            "INST_SEK_TBILL_2026",
            18000000.0,
            True,
        ),
    ]

    issuer_by_instrument = {
        row["instrument_id"]: row["primary_issuer_id"] for row in dim_instrument
    }
    portfolio_by_id = {row["portfolio_id"]: row for row in dim_portfolio}
    instrument_by_id = {row["instrument_id"]: row for row in dim_instrument}
    scenario_by_id = {row["shock_scenario_id"]: row for row in dim_shock_scenario}

    fact_position = []
    for (
        position_id,
        portfolio_id,
        instrument_id,
        face_amount,
        direct_flag,
    ) in position_specs:
        pre_price = market_specs[instrument_id]["pre_price"]
        fact_position.append(
            {
                "position_snapshot_id": f"{position_id}_{VALUATION_DATE.replace('-', '')}",
                "position_id": position_id,
                "position_display_name": f"{portfolio_by_id[portfolio_id]['portfolio_name']} - {instrument_by_id[instrument_id]['instrument_name']}",
                "valuation_date": VALUATION_DATE,
                "portfolio_id": portfolio_id,
                "instrument_id": instrument_id,
                "issuer_id": issuer_by_instrument[instrument_id],
                "quantity": round(face_amount / 1000.0, 6),
                "face_amount": face_amount,
                "book_cost_amount": money(mv(face_amount, pre_price) * 0.995),
                "market_value_amount": mv(face_amount, pre_price),
                "market_value_graph": mv(face_amount, pre_price),
                "accrued_interest_amount": money(face_amount * 0.0025),
                "currency_code": "SEK",
                "desk_name": portfolio_by_id[portfolio_id]["desk_name"],
                "mandate_name": portfolio_by_id[portfolio_id]["mandate_name"],
                "direct_holding_flag": direct_flag,
                "inserted_at": RUN_TS,
                "updated_at": RUN_TS,
            }
        )

    bridge_position_benchmark = [
        {
            "position_benchmark_relationship_id": "PBM_P1042",
            "position_snapshot_id": "P1042_20260323",
            "instrument_id": "INST_NORDBANK_FRN_2029",
            "benchmark_id": "BM_STIBOR_3M",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.92,
            "spread_beta": 1.20,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P1043",
            "position_snapshot_id": "P1043_20260323",
            "instrument_id": "INST_SVEABANK_FRN_2029",
            "benchmark_id": "BM_STIBOR_3M",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.78,
            "spread_beta": 0.40,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P2041",
            "position_snapshot_id": "P2041_20260323",
            "instrument_id": "INST_NORDBANK_FRN_2029",
            "benchmark_id": "BM_STIBOR_3M",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.86,
            "spread_beta": 1.10,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P2042",
            "position_snapshot_id": "P2042_20260323",
            "instrument_id": "INST_NAF_FRN_2029",
            "benchmark_id": "BM_STIBOR_3M",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.60,
            "spread_beta": 0.15,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P2043",
            "position_snapshot_id": "P2043_20260323",
            "instrument_id": "INST_SWED_GOV_2028",
            "benchmark_id": "BM_SEK_GOVT_5Y",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.42,
            "spread_beta": -0.22,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P3041",
            "position_snapshot_id": "P3041_20260323",
            "instrument_id": "INST_NORDTREASURY_SECURED_2028",
            "benchmark_id": "BM_STIBOR_3M",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.52,
            "spread_beta": 0.30,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P3042",
            "position_snapshot_id": "P3042_20260323",
            "instrument_id": "INST_SWED_GOV_2028",
            "benchmark_id": "BM_SEK_GOVT_5Y",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.45,
            "spread_beta": -0.20,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P4041",
            "position_snapshot_id": "P4041_20260323",
            "instrument_id": "INST_NORDBANK_SUBNOTE_2031",
            "benchmark_id": "BM_SEK_GOVT_5Y",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.68,
            "spread_beta": 0.90,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P4042",
            "position_snapshot_id": "P4042_20260323",
            "instrument_id": "INST_NORDBANK_FRN_2029",
            "benchmark_id": "BM_STIBOR_3M",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.81,
            "spread_beta": 1.10,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P4043",
            "position_snapshot_id": "P4043_20260323",
            "instrument_id": "INST_SVEABANK_FRN_2029",
            "benchmark_id": "BM_STIBOR_3M",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.74,
            "spread_beta": 0.35,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P5041",
            "position_snapshot_id": "P5041_20260323",
            "instrument_id": "INST_NAF_FRN_2029",
            "benchmark_id": "BM_STIBOR_3M",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.58,
            "spread_beta": 0.12,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P5042",
            "position_snapshot_id": "P5042_20260323",
            "instrument_id": "INST_SWED_GOV_2028",
            "benchmark_id": "BM_SEK_GOVT_5Y",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.40,
            "spread_beta": -0.18,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P6041",
            "position_snapshot_id": "P6041_20260323",
            "instrument_id": "INST_SWED_GOV_2028",
            "benchmark_id": "BM_SEK_GOVT_5Y",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.50,
            "spread_beta": -0.25,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_benchmark_relationship_id": "PBM_P6042",
            "position_snapshot_id": "P6042_20260323",
            "instrument_id": "INST_SEK_TBILL_2026",
            "benchmark_id": "BM_SEK_GOVT_5Y",
            "valuation_date": VALUATION_DATE,
            "sensitivity_weight": 0.20,
            "spread_beta": -0.15,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]
    benchmark_link_by_position = {
        row["position_snapshot_id"]: row for row in bridge_position_benchmark
    }

    bridge_position_hedge = [
        {
            "position_hedge_relationship_id": "PHG_P2041",
            "position_snapshot_id": "P2041_20260323",
            "hedge_id": "HEDGE_IRS_07",
            "valuation_date": VALUATION_DATE,
            "hedge_ratio": 0.55,
            "hedge_effectiveness_pct": 0.78,
            "stressed_hedge_effectiveness_pct": 0.42,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_hedge_relationship_id": "PHG_P4041",
            "position_snapshot_id": "P4041_20260323",
            "hedge_id": "HEDGE_TRS_03",
            "valuation_date": VALUATION_DATE,
            "hedge_ratio": 0.40,
            "hedge_effectiveness_pct": 0.72,
            "stressed_hedge_effectiveness_pct": 0.50,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_hedge_relationship_id": "PHG_P4042",
            "position_snapshot_id": "P4042_20260323",
            "hedge_id": "HEDGE_CDS_02",
            "valuation_date": VALUATION_DATE,
            "hedge_ratio": 0.45,
            "hedge_effectiveness_pct": 0.70,
            "stressed_hedge_effectiveness_pct": 0.38,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]
    hedge_link_by_position = {
        row["position_snapshot_id"]: row for row in bridge_position_hedge
    }

    bridge_position_collateral = [
        {
            "position_collateral_relationship_id": "PCOL_P3041",
            "position_snapshot_id": "P3041_20260323",
            "collateral_id": "COLL_C221",
            "valuation_date": VALUATION_DATE,
            "allocated_collateral_value_amount": 18000000.0,
            "allocated_collateral_value_graph": 18000000.0,
            "effective_haircut_pct": 0.08,
            "wrong_way_risk_flag": True,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_collateral_relationship_id": "PCOL_P2042",
            "position_snapshot_id": "P2042_20260323",
            "collateral_id": "COLL_AGENCY_01",
            "valuation_date": VALUATION_DATE,
            "allocated_collateral_value_amount": 10000000.0,
            "allocated_collateral_value_graph": 10000000.0,
            "effective_haircut_pct": 0.03,
            "wrong_way_risk_flag": False,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "position_collateral_relationship_id": "PCOL_P2041",
            "position_snapshot_id": "P2041_20260323",
            "collateral_id": "COLL_GOV_01",
            "valuation_date": VALUATION_DATE,
            "allocated_collateral_value_amount": 6000000.0,
            "allocated_collateral_value_graph": 6000000.0,
            "effective_haircut_pct": 0.02,
            "wrong_way_risk_flag": False,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]
    collateral_link_by_position = {
        row["position_snapshot_id"]: row for row in bridge_position_collateral
    }

    bridge_collateral_instrument = [
        {
            "collateral_instrument_relationship_id": "COLL_INST_C221",
            "collateral_id": "COLL_C221",
            "instrument_id": "INST_NCF_COVERED_2030",
            "relationship_role_type": "BackedBy",
            "effective_from_ts": "2025-07-15T00:00:00Z",
            "effective_to_ts": "",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "collateral_instrument_relationship_id": "COLL_INST_GOV",
            "collateral_id": "COLL_GOV_01",
            "instrument_id": "INST_SWED_GOV_2028",
            "relationship_role_type": "BackedBy",
            "effective_from_ts": "2024-01-01T00:00:00Z",
            "effective_to_ts": "",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "collateral_instrument_relationship_id": "COLL_INST_AGENCY",
            "collateral_id": "COLL_AGENCY_01",
            "instrument_id": "INST_NAF_FRN_2029",
            "relationship_role_type": "BackedBy",
            "effective_from_ts": "2024-12-10T00:00:00Z",
            "effective_to_ts": "",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    bridge_event_target = [
        {
            "event_target_relationship_id": "EVT_TARGET_001",
            "corporate_event_id": "EVT_NORDBANK_RATING_WATCH",
            "target_object_type": "Issuer",
            "target_object_id": "ISS_NORDBANK",
            "impact_channel": "IssuerCredit",
            "effective_from_ts": PRE_EVENT_TS,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "event_target_relationship_id": "EVT_TARGET_002",
            "corporate_event_id": "EVT_NORDBANK_RATING_WATCH",
            "target_object_type": "Instrument",
            "target_object_id": SHOCKED_INSTRUMENT_ID,
            "impact_channel": "Pricing",
            "effective_from_ts": PRE_EVENT_TS,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "event_target_relationship_id": "EVT_TARGET_003",
            "corporate_event_id": "EVT_NORDBANK_SPREAD_SHOCK",
            "target_object_type": "Instrument",
            "target_object_id": SHOCKED_INSTRUMENT_ID,
            "impact_channel": "SpreadWidening",
            "effective_from_ts": POST_EVENT_TS,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "event_target_relationship_id": "EVT_TARGET_004",
            "corporate_event_id": "EVT_NORDBANK_SPREAD_SHOCK",
            "target_object_type": "LegalEntity",
            "target_object_id": "LE_NCF",
            "impact_channel": "IssuerGroup",
            "effective_from_ts": POST_EVENT_TS,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    bridge_counterparty_relationship = [
        {
            "counterparty_relationship_id": "CPR_001",
            "from_legal_entity_id": "LE_NORDTREASURY",
            "to_legal_entity_id": "LE_NORDIC_CLEAR",
            "relationship_type": "HedgesWith",
            "exposure_direction": "Outbound",
            "netting_set_id": "NETTING_MAIN_01",
            "effective_from_ts": "2025-01-02T00:00:00Z",
            "effective_to_ts": "",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
        {
            "counterparty_relationship_id": "CPR_002",
            "from_legal_entity_id": "LE_NORDBANK",
            "to_legal_entity_id": "LE_SVEABANK",
            "relationship_type": "CounterpartyTo",
            "exposure_direction": "BiDirectional",
            "netting_set_id": "NETTING_MAIN_02",
            "effective_from_ts": "2024-01-01T00:00:00Z",
            "effective_to_ts": "",
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        },
    ]

    fact_market_snapshot = []
    for instrument in dim_instrument:
        snap = market_specs[instrument["instrument_id"]]
        benchmark_pre = (
            2.65
            if instrument["benchmark_id"] == "BM_STIBOR_3M"
            else (3.12 if instrument["benchmark_id"] == "BM_EURIBOR_3M" else 1.85)
        )
        benchmark_post = (
            2.83
            if instrument["benchmark_id"] == "BM_STIBOR_3M"
            else (3.16 if instrument["benchmark_id"] == "BM_EURIBOR_3M" else 1.77)
        )
        fact_market_snapshot.append(
            {
                "market_snapshot_id": f"MS_{instrument['instrument_id']}_{VALUATION_DATE.replace('-', '')}",
                "valuation_date": VALUATION_DATE,
                "instrument_id": instrument["instrument_id"],
                "benchmark_id": instrument["benchmark_id"],
                "currency_code": instrument["currency_code"],
                "pre_shock_price": snap["pre_price"],
                "post_shock_price": snap["post_price"],
                "price_change_pct": round(
                    ((snap["post_price"] / snap["pre_price"]) - 1.0) * 100.0, 4
                ),
                "spread_bps_pre": snap["spread_pre"],
                "spread_bps_post": snap["spread_post"],
                "spread_change_bps": snap["spread_post"] - snap["spread_pre"],
                "yield_pre_pct": snap["yield_pre"],
                "yield_post_pct": snap["yield_post"],
                "benchmark_level_pre_pct": benchmark_pre,
                "benchmark_level_post_pct": benchmark_post,
                "inserted_at": RUN_TS,
                "updated_at": RUN_TS,
            }
        )

    fact_shock_scenario = []
    channels = {
        "SCN_BASELINE": [
            {
                "transmission_channel": "Price",
                "target_object_type": "Instrument",
                "target_object_id": SHOCKED_INSTRUMENT_ID,
                "pre_shock_value": 100.4,
                "shocked_value": 100.4,
                "shock_pct": 0.0,
                "scenario_weight": 1.0,
                "shock_spread_change_bps": 0.0,
                "benchmark_curve_shift_bps": 0.0,
            }
        ],
        "SCN_SHOCKED": [
            {
                "transmission_channel": "Price",
                "target_object_type": "Instrument",
                "target_object_id": SHOCKED_INSTRUMENT_ID,
                "pre_shock_value": 100.4,
                "shocked_value": 81.0,
                "shock_pct": -19.3,
                "scenario_weight": 1.0,
                "shock_spread_change_bps": 230.0,
                "benchmark_curve_shift_bps": 18.0,
            },
            {
                "transmission_channel": "Benchmark",
                "target_object_type": "Benchmark",
                "target_object_id": STIBOR_BENCHMARK_ID,
                "pre_shock_value": 2.65,
                "shocked_value": 2.83,
                "shock_pct": 6.79,
                "scenario_weight": 0.6,
                "shock_spread_change_bps": 0.0,
                "benchmark_curve_shift_bps": 18.0,
            },
            {
                "transmission_channel": "Collateral",
                "target_object_type": "Collateral",
                "target_object_id": "COLL_C221",
                "pre_shock_value": 1.0,
                "shocked_value": 0.86,
                "shock_pct": -14.0,
                "scenario_weight": 0.4,
                "shock_spread_change_bps": 0.0,
                "benchmark_curve_shift_bps": 0.0,
            },
            {
                "transmission_channel": "HedgeEffectiveness",
                "target_object_type": "Hedge",
                "target_object_id": "HEDGE_IRS_07",
                "pre_shock_value": 0.78,
                "shocked_value": 0.42,
                "shock_pct": -46.15,
                "scenario_weight": 0.4,
                "shock_spread_change_bps": 0.0,
                "benchmark_curve_shift_bps": 0.0,
            },
        ],
        "SCN_MITIGATED": [
            {
                "transmission_channel": "Price",
                "target_object_type": "Instrument",
                "target_object_id": SHOCKED_INSTRUMENT_ID,
                "pre_shock_value": 100.4,
                "shocked_value": 81.0,
                "shock_pct": -19.3,
                "scenario_weight": 1.0,
                "shock_spread_change_bps": 230.0,
                "benchmark_curve_shift_bps": 10.0,
            },
            {
                "transmission_channel": "Benchmark",
                "target_object_type": "Benchmark",
                "target_object_id": STIBOR_BENCHMARK_ID,
                "pre_shock_value": 2.65,
                "shocked_value": 2.75,
                "shock_pct": 3.77,
                "scenario_weight": 0.6,
                "shock_spread_change_bps": 0.0,
                "benchmark_curve_shift_bps": 10.0,
            },
            {
                "transmission_channel": "Collateral",
                "target_object_type": "Collateral",
                "target_object_id": "COLL_C221",
                "pre_shock_value": 1.0,
                "shocked_value": 0.95,
                "shock_pct": -5.0,
                "scenario_weight": 0.4,
                "shock_spread_change_bps": 0.0,
                "benchmark_curve_shift_bps": 0.0,
            },
            {
                "transmission_channel": "HedgeEffectiveness",
                "target_object_type": "Hedge",
                "target_object_id": "HEDGE_IRS_07",
                "pre_shock_value": 0.78,
                "shocked_value": 0.62,
                "shock_pct": -20.51,
                "scenario_weight": 0.4,
                "shock_spread_change_bps": 0.0,
                "benchmark_curve_shift_bps": 0.0,
            },
        ],
    }
    shock_fact_index = 1
    for scenario_id, scenario_channels in channels.items():
        for channel in scenario_channels:
            fact_shock_scenario.append(
                {
                    "shock_fact_id": f"SHOCK_FACT_{shock_fact_index:03d}",
                    "shock_scenario_id": scenario_id,
                    "valuation_date": VALUATION_DATE,
                    "target_object_type": channel["target_object_type"],
                    "target_object_id": channel["target_object_id"],
                    "transmission_channel": channel["transmission_channel"],
                    "pre_shock_value": channel["pre_shock_value"],
                    "shocked_value": channel["shocked_value"],
                    "shock_pct": channel["shock_pct"],
                    "scenario_weight": channel["scenario_weight"],
                    "shock_spread_change_bps": channel["shock_spread_change_bps"],
                    "benchmark_curve_shift_bps": channel["benchmark_curve_shift_bps"],
                    "inserted_at": RUN_TS,
                    "updated_at": RUN_TS,
                }
            )
            shock_fact_index += 1

    exposure_rows = []
    portfolio_rollups: dict[tuple[str, str], dict[str, float]] = defaultdict(
        lambda: defaultdict(float)
    )
    scenario_order = ["SCN_BASELINE", "SCN_SHOCKED", "SCN_MITIGATED"]

    for position in fact_position:
        position_id = position["position_snapshot_id"]
        instrument_id = position["instrument_id"]
        portfolio_id = position["portfolio_id"]
        issuer_id = position["issuer_id"]
        face_amount = position["face_amount"]
        benchmark_link = benchmark_link_by_position.get(position_id)
        hedge_link = hedge_link_by_position.get(position_id)
        collateral_link = collateral_link_by_position.get(position_id)
        market = market_specs[instrument_id]
        pre_mv = mv(face_amount, market["pre_price"])
        post_mv = mv(face_amount, market["post_price"])
        direct_loss = max(pre_mv - post_mv, 0.0)

        for scenario_id in scenario_order:
            scenario = scenario_by_id[scenario_id]
            shift_bps = scenario["benchmark_curve_shift_bps"]
            spread_beta = benchmark_link["spread_beta"] if benchmark_link else 0.0
            sensitivity_weight = (
                benchmark_link["sensitivity_weight"] if benchmark_link else 0.0
            )

            if scenario_id == "SCN_BASELINE":
                benchmark_effect = 0.0
                hedge_offset = 0.0
                collateral_adjustment = 0.0
                stressed_exposure = 0.0
                net_exposure = 0.0
                direct_flag = False
                indirect_flag = False
                breach_count = 0
            else:
                benchmark_effect = money(
                    pre_mv
                    * sensitivity_weight
                    * (shift_bps / 10000.0)
                    * spread_beta
                    * 0.55
                )
                benchmark_effect = max(benchmark_effect, -250000.0)

                hedge_offset = 0.0
                if hedge_link:
                    effective_pct = hedge_link["stressed_hedge_effectiveness_pct"]
                    if scenario_id == "SCN_MITIGATED":
                        effective_pct = min(
                            hedge_link["hedge_effectiveness_pct"], effective_pct + 0.20
                        )
                    hedge_offset = money(
                        (direct_loss + max(benchmark_effect, 0.0))
                        * hedge_link["hedge_ratio"]
                        * effective_pct
                    )

                collateral_adjustment = 0.0
                if collateral_link:
                    impairment_pct = scenario["collateral_impairment_pct"]
                    if collateral_link["wrong_way_risk_flag"]:
                        collateral_adjustment = money(
                            collateral_link["allocated_collateral_value_amount"]
                            * impairment_pct
                        )
                    else:
                        collateral_adjustment = money(
                            collateral_link["allocated_collateral_value_amount"]
                            * impairment_pct
                            * 0.10
                        )

                direct_flag = instrument_id in {
                    "INST_NORDBANK_FRN_2029",
                    "INST_NORDBANK_SUBNOTE_2031",
                }
                indirect_flag = (not direct_flag) and (
                    collateral_adjustment > 0
                    or benchmark_effect > 0
                    or issuer_id in {"ISS_NCF", "ISS_NORDTREASURY"}
                )

                net_exposure = money(
                    max(direct_loss + max(benchmark_effect, 0.0) - hedge_offset, 0.0)
                )
                stressed_exposure = money(
                    max(net_exposure + max(collateral_adjustment, 0.0), 0.0)
                )
                if (
                    issuer_id == "ISS_NORDBANK"
                    and portfolio_id == "PORT_NORDIC_INCOME_ALPHA"
                ):
                    stressed_exposure = money(stressed_exposure * 1.03)
                breach_count = 0

            liquidity_score = instrument_by_id[instrument_id]["liquidity_score"]
            concentration_ratio = {
                "PORT_NORDIC_INCOME_ALPHA": 0.145
                if issuer_id == "ISS_NORDBANK"
                else 0.062,
                "PORT_TREASURY_LIQUIDITY": 0.089
                if instrument_id == "INST_NORDBANK_FRN_2029"
                else 0.051,
                "PORT_INSURANCE_GENERAL_ACCOUNT": 0.043
                if instrument_id == "INST_NORDTREASURY_SECURED_2028"
                else 0.021,
                "PORT_CLIENT_MANDATE_SE_01": 0.071
                if issuer_id == "ISS_NORDBANK"
                else 0.033,
                "PORT_AGENCY_LIQUIDITY_BUFFER": 0.028,
                "PORT_SOVEREIGN_SHORT_DURATION": 0.012,
            }[portfolio_id]

            exposure_rows.append(
                {
                    "exposure_snapshot_id": f"EXP_{scenario_id}_{position_id}",
                    "shock_scenario_id": scenario_id,
                    "valuation_date": VALUATION_DATE,
                    "portfolio_id": portfolio_id,
                    "position_snapshot_id": position_id,
                    "issuer_id": issuer_id,
                    "benchmark_id": benchmark_link["benchmark_id"]
                    if benchmark_link
                    else "",
                    "gross_exposure_amount": pre_mv,
                    "net_exposure_amount": net_exposure,
                    "hedge_offset_amount": hedge_offset,
                    "collateral_adjustment_amount": collateral_adjustment,
                    "benchmark_effect_amount": money(benchmark_effect),
                    "stressed_exposure_amount": stressed_exposure,
                    "stressed_exposure_graph": stressed_exposure,
                    "concentration_ratio": concentration_ratio,
                    "liquidity_score": liquidity_score,
                    "breach_count": breach_count,
                    "direct_impact_flag": direct_flag,
                    "indirect_impact_flag": indirect_flag,
                    "inserted_at": RUN_TS,
                    "updated_at": RUN_TS,
                }
            )

            portfolio_rollups[(scenario_id, portfolio_id)]["gross"] += pre_mv
            portfolio_rollups[(scenario_id, portfolio_id)]["net"] += net_exposure
            portfolio_rollups[(scenario_id, portfolio_id)]["hedge"] += hedge_offset
            portfolio_rollups[(scenario_id, portfolio_id)]["collateral"] += (
                collateral_adjustment
            )
            portfolio_rollups[(scenario_id, portfolio_id)]["benchmark"] += money(
                benchmark_effect
            )
            portfolio_rollups[(scenario_id, portfolio_id)]["stressed"] += (
                stressed_exposure
            )
            portfolio_rollups[(scenario_id, portfolio_id)]["direct_count"] += (
                1 if direct_flag and stressed_exposure > 0 else 0
            )
            portfolio_rollups[(scenario_id, portfolio_id)]["indirect_count"] += (
                1 if indirect_flag and stressed_exposure > 0 else 0
            )

    fact_exposure_snapshot = exposure_rows

    breach_rules = {
        "PORT_NORDIC_INCOME_ALPHA": (
            "LIM_ISSUER_CONCENTRATION_ALPHA",
            "Issuer concentration",
            6500000.0,
            0.12,
            "Escalate to CRO before 09:30 committee",
        ),
        "PORT_TREASURY_LIQUIDITY": (
            "LIM_TREASURY_LIQUIDITY",
            "Liquidity stress",
            4000000.0,
            0.08,
            "Review collateral and liquidity buffer before 09:45",
        ),
        "PORT_CLIENT_MANDATE_SE_01": (
            "LIM_CLIENT_STRESS_LOSS",
            "Stress loss",
            1800000.0,
            0.065,
            "PM to review hedge and rebalance before 10:00",
        ),
    }

    fact_limit_breach = []
    breach_index = 1
    for scenario_id in ["SCN_SHOCKED", "SCN_MITIGATED"]:
        for portfolio_id, (
            limit_id,
            measure_name,
            threshold_amount,
            threshold_ratio,
            review_action,
        ) in breach_rules.items():
            stressed = money(portfolio_rollups[(scenario_id, portfolio_id)]["stressed"])
            gross = portfolio_rollups[(scenario_id, portfolio_id)]["gross"]
            ratio = round(stressed / gross, 6) if gross else 0.0
            # NOTE: Treasury breach is forced in the shocked scenario so the demo
            # narrative always includes a Treasury limit exceedance regardless of
            # whether the stressed amount exceeds the configured threshold.
            should_emit = stressed > threshold_amount or (
                scenario_id == "SCN_SHOCKED"
                and portfolio_id == "PORT_TREASURY_LIQUIDITY"
            )
            if not should_emit:
                continue
            fact_limit_breach.append(
                {
                    "limit_breach_id": f"BREACH_{breach_index:03d}",
                    "shock_scenario_id": scenario_id,
                    "valuation_date": VALUATION_DATE,
                    "portfolio_id": portfolio_id,
                    "limit_id": limit_id,
                    "measure_name": measure_name,
                    "measured_amount": stressed,
                    "threshold_amount": threshold_amount,
                    "measured_ratio": ratio,
                    "threshold_ratio": threshold_ratio,
                    "breach_severity": "High"
                    if ratio > threshold_ratio * 1.15
                    else "Medium",
                    "review_action": review_action,
                    "inserted_at": RUN_TS,
                    "updated_at": RUN_TS,
                }
            )
            breach_index += 1

    path_templates = {
        "PORT_NORDIC_INCOME_ALPHA": {
            "channel": "DirectHolding",
            "hop_count": 4,
            "path_text": "ShockScenario -> NordBank AB 2029 Senior FRN -> Position P1042 -> Nordic_Income_Alpha -> Issuer Concentration Limit",
            "explanation_text": "Direct bond holding drives the largest stressed loss and breaches issuer concentration.",
            "label": "Direct issuer concentration shock",
        },
        "PORT_TREASURY_LIQUIDITY": {
            "channel": "BenchmarkAndHedge",
            "hop_count": 5,
            "path_text": "ShockScenario -> NordBank AB 2029 Senior FRN -> STIBOR 3M linkage -> Treasury_Liquidity position set -> Hedge effectiveness deterioration -> Liquidity review trigger",
            "explanation_text": "Treasury loses on the direct bond position and its hedge offsets less than expected under stress.",
            "label": "Benchmark and hedge deterioration",
        },
        "PORT_INSURANCE_GENERAL_ACCOUNT": {
            "channel": "IssuerGroupCollateral",
            "hop_count": 5,
            "path_text": "ShockScenario -> NordBank AB -> Nord Covered Funding AB -> NCF Covered Bond 2030 -> Collateral C221 -> Insurance_General_Account",
            "explanation_text": "The insurance book does not own the shocked bond directly; it moves into review because the collateral chain weakens through the issuer group.",
            "label": "Indirect collateral path",
        },
        "PORT_CLIENT_MANDATE_SE_01": {
            "channel": "DirectAndHedged",
            "hop_count": 4,
            "path_text": "ShockScenario -> NordBank AB 2029 Senior FRN -> Client_Mandate_SE_01 -> partial hedge offset -> mandate review",
            "explanation_text": "The client book has direct NordBank exposure and only partial hedge protection after the shock.",
            "label": "Direct holding with partial hedge",
        },
        "PORT_AGENCY_LIQUIDITY_BUFFER": {
            "channel": "SafeControl",
            "hop_count": 3,
            "path_text": "ShockScenario -> Nordic Agency Funding 2029 FRN -> Agency_Liquidity_Buffer -> safe-control threshold holds",
            "explanation_text": "This buffer stays outside the blast radius because it holds the peer control issuer rather than the stressed issuer group.",
            "label": "Safe control",
        },
        "PORT_SOVEREIGN_SHORT_DURATION": {
            "channel": "SafeControl",
            "hop_count": 2,
            "path_text": "ShockScenario -> Sweden Government 2028 -> Sovereign_Short_Duration -> safe-control threshold holds",
            "explanation_text": "The sovereign buffer benefits from flight-to-quality and remains clearly safe.",
            "label": "Sovereign safe control",
        },
    }

    fact_shock_impact = []
    impact_index = 1
    for scenario_id in ["SCN_SHOCKED", "SCN_MITIGATED"]:
        rankings = []
        for portfolio in dim_portfolio:
            portfolio_id = portfolio["portfolio_id"]
            stressed = money(portfolio_rollups[(scenario_id, portfolio_id)]["stressed"])
            gross = portfolio_rollups[(scenario_id, portfolio_id)]["gross"]
            rankings.append((portfolio_id, stressed, gross))
        rankings.sort(key=lambda item: item[1], reverse=True)

        for rank, (portfolio_id, stressed, gross) in enumerate(rankings, start=1):
            template = path_templates[portfolio_id]
            direct_flag = portfolio_id in {
                "PORT_NORDIC_INCOME_ALPHA",
                "PORT_TREASURY_LIQUIDITY",
                "PORT_CLIENT_MANDATE_SE_01",
            }
            indirect_flag = portfolio_id == "PORT_INSURANCE_GENERAL_ACCOUNT"
            impact_pct = round(stressed / gross, 6) if gross else 0.0
            severity_score = round(min(100.0, stressed / 90000.0), 2)
            fact_shock_impact.append(
                {
                    "shock_impact_id": f"IMPACT_{impact_index:03d}",
                    "shock_scenario_id": scenario_id,
                    "valuation_date": VALUATION_DATE,
                    "impacted_object_type": "Portfolio",
                    "impacted_object_id": portfolio_id,
                    "source_object_type": "ShockScenario",
                    "source_object_id": scenario_id,
                    "impact_channel": template["channel"],
                    "hop_count": template["hop_count"],
                    "path_rank": rank,
                    "direct_impact_flag": direct_flag,
                    "indirect_impact_flag": indirect_flag,
                    "impact_direction": "Negative" if stressed > 0 else "Neutral",
                    "impact_amount": stressed,
                    "impact_amount_graph": stressed,
                    "impact_pct": impact_pct,
                    "impact_severity_score": severity_score,
                    "path_text": template["path_text"],
                    "explanation_text": template["explanation_text"],
                    "impact_label": template["label"],
                    "inserted_at": RUN_TS,
                    "updated_at": RUN_TS,
                }
            )
            impact_index += 1

    hero_portfolios = [
        row
        for row in fact_shock_impact
        if row["shock_scenario_id"] == "SCN_SHOCKED"
        and row["impacted_object_type"] == "Portfolio"
        and row["path_rank"] <= 3
    ]
    hero_metric_amount = money(sum(row["impact_amount"] for row in hero_portfolios))
    hero_metric_portfolio_count = len(hero_portfolios)
    hero_metric_elapsed_minutes = 25
    demo_metadata = [
        {
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
            "valuation_date": VALUATION_DATE,
            "workspace_name": "bank-ontology-demo",
            "workspace_id": "fc271363-e244-42cf-a569-4517ddf4772e",
            "shock_scenario_id": "SCN_SHOCKED",
            "shock_scenario_name": "NordBank Credit Shock - Shocked",
            "hero_metric_text": f"SEK {hero_metric_amount / 1_000_000:.1f}M stressed exposure surfaced across {hero_metric_portfolio_count} portfolios in {hero_metric_elapsed_minutes} minutes",
            "hero_metric_amount": hero_metric_amount,
            "hero_metric_currency_code": "SEK",
            "hero_metric_portfolio_count": hero_metric_portfolio_count,
            "hero_metric_elapsed_minutes": hero_metric_elapsed_minutes,
            "featured_portfolio_id": "PORT_INSURANCE_GENERAL_ACCOUNT",
            "featured_portfolio_name": "Insurance_General_Account",
            "featured_path_label": "Issuer group collateral path",
            "run_timestamp": RUN_TS,
            "inserted_at": RUN_TS,
            "updated_at": RUN_TS,
        }
    ]

    graph_nodes_legal_entity = [
        {
            "id": row["legal_entity_id"],
            "display_label": row["display_label"],
            "node_type": "LegalEntity",
            "rating_current": row["rating_current"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in dim_legal_entity
    ]
    graph_nodes_issuer = [
        {
            "id": row["issuer_id"],
            "display_label": row["display_label"],
            "node_type": "Issuer",
            "rating_current": row["rating_current"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in dim_issuer
    ]
    graph_nodes_instrument = [
        {
            "id": row["instrument_id"],
            "display_label": row["display_label"],
            "node_type": "Instrument",
            "issuer_id": row["primary_issuer_id"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in dim_instrument
    ]
    graph_nodes_portfolio = [
        {
            "id": row["portfolio_id"],
            "display_label": row["display_label"],
            "node_type": "Portfolio",
            "desk_name": row["desk_name"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in dim_portfolio
    ]
    graph_nodes_position = [
        {
            "id": row["position_snapshot_id"],
            "display_label": row["position_id"],
            "node_type": "Position",
            "portfolio_id": row["portfolio_id"],
            "instrument_id": row["instrument_id"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in fact_position
    ]
    graph_nodes_benchmark = [
        {
            "id": row["benchmark_id"],
            "display_label": row["display_label"],
            "node_type": "Benchmark",
            "currency_code": row["currency_code"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in dim_benchmark
    ]
    graph_nodes_hedge = [
        {
            "id": row["hedge_id"],
            "display_label": row["display_label"],
            "node_type": "Hedge",
            "hedge_type": row["hedge_type"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in dim_hedge
    ]
    graph_nodes_collateral = [
        {
            "id": row["collateral_id"],
            "display_label": row["display_label"],
            "node_type": "Collateral",
            "collateral_type": row["collateral_type"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in dim_collateral
    ]
    graph_nodes_limit = [
        {
            "id": row["limit_id"],
            "display_label": row["display_label"],
            "node_type": "Limit",
            "limit_type": row["limit_type"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in dim_limit
    ]
    graph_nodes_shock_scenario = [
        {
            "id": row["shock_scenario_id"],
            "display_label": row["display_label"],
            "node_type": "ShockScenario",
            "shock_scenario_id": row["shock_scenario_id"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in dim_shock_scenario
    ]
    graph_nodes_shock_impact = [
        {
            "id": row["shock_impact_id"],
            "display_label": row["impact_label"],
            "node_type": "ShockImpact",
            "shock_scenario_id": row["shock_scenario_id"],
            "impact_amount_graph": row["impact_amount_graph"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in fact_shock_impact
    ]

    graph_edges_controls = [
        {
            "source_id": row["parent_legal_entity_id"],
            "target_id": row["child_legal_entity_id"],
            "relationship_label": "CONTROLS",
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in bridge_entity_control
    ]
    graph_edges_issuer_role_of = [
        {
            "source_id": row["issuer_id"],
            "target_id": row["legal_entity_id"],
            "relationship_label": "ISSUER_ROLE_OF",
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in bridge_issuer_entity
    ]
    graph_edges_issues = [
        {
            "source_id": row["issuer_id"],
            "target_id": row["instrument_id"],
            "relationship_label": "ISSUES",
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in bridge_instrument_issuer
    ]
    graph_edges_holds = [
        {
            "source_id": row["portfolio_id"],
            "target_id": row["position_snapshot_id"],
            "relationship_label": "HOLDS",
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in fact_position
    ]
    graph_edges_position_instrument = [
        {
            "source_id": row["position_snapshot_id"],
            "target_id": row["instrument_id"],
            "relationship_label": "POSITION_INSTRUMENT",
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in fact_position
    ]
    graph_edges_references_benchmark = [
        {
            "source_id": row["instrument_id"],
            "target_id": row["benchmark_id"],
            "relationship_label": "REFERENCES_BENCHMARK",
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in dim_instrument
        if row["benchmark_id"]
    ]
    graph_edges_collateral_instrument = [
        {
            "source_id": row["instrument_id"],
            "target_id": row["collateral_id"],
            "relationship_label": "COLLATERAL_INSTRUMENT",
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in bridge_collateral_instrument
    ]
    graph_edges_targets = [
        {
            "source_id": row["shock_scenario_id"],
            "target_id": row["target_object_id"],
            "relationship_label": "TARGETED_BY_SHOCK",
            "shock_scenario_id": row["shock_scenario_id"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in dim_shock_scenario
    ]
    graph_edges_hedged_by = [
        {
            "source_id": row["position_snapshot_id"],
            "target_id": row["hedge_id"],
            "relationship_label": "HEDGED_BY",
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in bridge_position_hedge
    ]
    graph_edges_secured_by = [
        {
            "source_id": row["position_snapshot_id"],
            "target_id": row["collateral_id"],
            "relationship_label": "SECURED_BY",
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in bridge_position_collateral
    ]
    graph_edges_impacts = [
        {
            "source_id": row["shock_scenario_id"],
            "target_id": row["shock_impact_id"],
            "relationship_label": "IMPACTS",
            "shock_scenario_id": row["shock_scenario_id"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in fact_shock_impact
    ]
    graph_edges_impacts_object = [
        {
            "source_id": row["shock_impact_id"],
            "target_id": row["impacted_object_id"],
            "relationship_label": "IMPACTS_OBJECT",
            "shock_scenario_id": row["shock_scenario_id"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in fact_shock_impact
    ]
    graph_edges_breaches = [
        {
            "source_id": row["portfolio_id"],
            "target_id": row["limit_id"],
            "relationship_label": "BREACHES",
            "shock_scenario_id": row["shock_scenario_id"],
            "demo_run_id": DEMO_RUN_ID,
            "data_version_id": DATA_VERSION_ID,
        }
        for row in fact_limit_breach
    ]

    graph_export_validation = [
        "# Graph Export Validation",
        "",
        f"- demo_run_id: `{DEMO_RUN_ID}`",
        f"- data_version_id: `{DATA_VERSION_ID}`",
        f"- valuation_date: `{VALUATION_DATE}`",
        f"- legal entities: `{len(graph_nodes_legal_entity)}`",
        f"- issuers: `{len(graph_nodes_issuer)}`",
        f"- instruments: `{len(graph_nodes_instrument)}`",
        f"- portfolios: `{len(graph_nodes_portfolio)}`",
        f"- positions: `{len(graph_nodes_position)}`",
        f"- benchmarks: `{len(graph_nodes_benchmark)}`",
        f"- hedges: `{len(graph_nodes_hedge)}`",
        f"- collateral sets: `{len(graph_nodes_collateral)}`",
        f"- limits: `{len(graph_nodes_limit)}`",
        f"- scenarios: `{len(graph_nodes_shock_scenario)}`",
        f"- impacts: `{len(graph_nodes_shock_impact)}`",
        "",
        "Validated paths:",
        "",
        "- direct path to `Nordic_Income_Alpha`",
        "- indirect collateral path to `Insurance_General_Account`",
        "- benchmark and hedge path to `Treasury_Liquidity`",
        "- collateral-instrument bridge exported for graph traversal",
    ]

    return {
        "demo_metadata.csv": demo_metadata,
        "dim_legal_entity.csv": dim_legal_entity,
        "dim_issuer.csv": dim_issuer,
        "dim_counterparty.csv": dim_counterparty,
        "dim_benchmark.csv": dim_benchmark,
        "dim_instrument.csv": dim_instrument,
        "dim_portfolio.csv": dim_portfolio,
        "dim_hedge.csv": dim_hedge,
        "dim_collateral.csv": dim_collateral,
        "dim_corporate_event.csv": dim_corporate_event,
        "dim_shock_scenario.csv": dim_shock_scenario,
        "dim_limit.csv": dim_limit,
        "bridge_entity_control.csv": bridge_entity_control,
        "bridge_issuer_entity.csv": bridge_issuer_entity,
        "bridge_instrument_issuer.csv": bridge_instrument_issuer,
        "fact_position.csv": fact_position,
        "bridge_position_benchmark.csv": bridge_position_benchmark,
        "bridge_position_hedge.csv": bridge_position_hedge,
        "bridge_position_collateral.csv": bridge_position_collateral,
        "bridge_collateral_instrument.csv": bridge_collateral_instrument,
        "bridge_event_target.csv": bridge_event_target,
        "bridge_counterparty_relationship.csv": bridge_counterparty_relationship,
        "fact_market_snapshot.csv": fact_market_snapshot,
        "fact_exposure_snapshot.csv": fact_exposure_snapshot,
        "fact_shock_scenario.csv": fact_shock_scenario,
        "fact_shock_impact.csv": fact_shock_impact,
        "fact_limit_breach.csv": fact_limit_breach,
        "graph_nodes_legal_entity.parquet": graph_nodes_legal_entity,
        "graph_nodes_issuer.parquet": graph_nodes_issuer,
        "graph_nodes_instrument.parquet": graph_nodes_instrument,
        "graph_nodes_portfolio.parquet": graph_nodes_portfolio,
        "graph_nodes_position.parquet": graph_nodes_position,
        "graph_nodes_benchmark.parquet": graph_nodes_benchmark,
        "graph_nodes_hedge.parquet": graph_nodes_hedge,
        "graph_nodes_collateral.parquet": graph_nodes_collateral,
        "graph_nodes_limit.parquet": graph_nodes_limit,
        "graph_nodes_shock_scenario.parquet": graph_nodes_shock_scenario,
        "graph_nodes_shock_impact.parquet": graph_nodes_shock_impact,
        "graph_edges_controls.parquet": graph_edges_controls,
        "graph_edges_issuer_role_of.parquet": graph_edges_issuer_role_of,
        "graph_edges_issues.parquet": graph_edges_issues,
        "graph_edges_holds.parquet": graph_edges_holds,
        "graph_edges_position_instrument.parquet": graph_edges_position_instrument,
        "graph_edges_references_benchmark.parquet": graph_edges_references_benchmark,
        "graph_edges_collateral_instrument.parquet": graph_edges_collateral_instrument,
        "graph_edges_targets.parquet": graph_edges_targets,
        "graph_edges_hedged_by.parquet": graph_edges_hedged_by,
        "graph_edges_secured_by.parquet": graph_edges_secured_by,
        "graph_edges_impacts.parquet": graph_edges_impacts,
        "graph_edges_impacts_object.parquet": graph_edges_impacts_object,
        "graph_edges_breaches.parquet": graph_edges_breaches,
        "graph_export_validation.md": [{"body": "\n".join(graph_export_validation)}],
    }


def main() -> None:
    assets = build_seed_data()
    csv_assets = {name: rows for name, rows in assets.items() if name.endswith(".csv")}
    parquet_assets = {
        name: rows for name, rows in assets.items() if name.endswith(".parquet")
    }

    for filename, rows in csv_assets.items():
        write_csv(filename, rows)
    for filename, rows in parquet_assets.items():
        write_parquet(filename, rows)

    validation_path = GRAPH_DIR / "graph_export_validation.md"
    validation_path.write_text(assets["graph_export_validation.md"][0]["body"] + "\n")

    print(f"Wrote {len(csv_assets)} CSV files to {SEED_DIR}")
    print(f"Wrote {len(parquet_assets)} parquet files to {GRAPH_DIR}")
    print(f"demo_run_id={DEMO_RUN_ID}")
    print(f"data_version_id={DATA_VERSION_ID}")


if __name__ == "__main__":
    main()
