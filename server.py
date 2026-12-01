#!/usr/bin/env python3
"""Metier Leads Tracker — servidor de prospecção.

Serve o app estático e expõe cinco rotas:

    GET  /api/health  → quais fontes estão disponíveis
    GET  /api/config  → configuração pública do login (Supabase URL + anon key)
    GET  /api/cities  → sugestões de cidade enquanto o usuário digita
    GET  /api/search  → busca real (Google Places com chave; senão OpenStreetMap)
    POST /api/key     → salva a chave do Google no arquivo .env local

Nenhum dado fictício é retornado. A primeira fonte é a Google Places API (New),
que exige chave e faturamento. Sem chave, a busca usa Nominatim + Overpass
(OpenStreetMap): dados reais, abertos e sem cadastro, mas com cobertura menor
de telefone, site, notas e avaliações.
"""
from __future__ import annotations

import json
import math
import os
import re
import sys
import threading
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE = Path(__file__).resolve().parent
ENV_FILE = BASE / ".env"
MAX_CATEGORIES = 5


def env_flag(name: str, default: bool = False) -> bool:
    value = os.environ.get(name)
    if value is None:
        return default
    return value.strip().lower() in ("1", "true", "yes", "on")


def env_int(name: str, default: int) -> int:
    try:
        return max(1, int(os.environ.get(name, default)))
    except (TypeError, ValueError):
        return default


PUBLIC_MODE = env_flag("GARIMPA_PUBLIC")
ALLOW_KEY_SAVE = env_flag("GARIMPA_ALLOW_KEY_SAVE", not PUBLIC_MODE)
SEARCH_RATE_LIMIT = env_int("GARIMPA_SEARCH_LIMIT", 30)
CITY_RATE_LIMIT = env_int("GARIMPA_CITY_LIMIT", 240)


def supabase_config() -> dict:
    """Configuração pública do Supabase (a anon key é feita para o navegador)."""
    url = os.environ.get("SUPABASE_URL", "").strip().rstrip("/")
    key = os.environ.get("SUPABASE_ANON_KEY", "").strip()
    return {
        "supabaseUrl": url,
        "supabaseAnonKey": key if url else "",
        "authConfigured": bool(url and key),
    }


_CLAIMS_CACHE: tuple[float, set[str]] = (0.0, set())
_CLAIMS_LOCK = threading.Lock()
_CLAIMS_WARNED = 0.0
_CLAIMS_FAILED_AT = 0.0


def claimed_lead_ids() -> set[str]:
    """Lê os IDs já chamados direto do Supabase (view pública só com IDs).

    O filtro no cliente esconde os leads na hora; este filtro no servidor
    garante que uma chamada direta à API também não devolva leads reservados.
    """
    global _CLAIMS_CACHE, _CLAIMS_WARNED, _CLAIMS_FAILED_AT
    config = supabase_config()
    if not config["authConfigured"]:
        return set()
    now = time.time()
    with _CLAIMS_LOCK:
        cached_at, cached = _CLAIMS_CACHE
        if now - cached_at < 5:
            return set(cached)
        # Supabase fora do ar não pode deixar toda busca 6 s mais lenta.
        if now - _CLAIMS_FAILED_AT < 30:
            return set(cached)
    url = f"{config['supabaseUrl']}/rest/v1/claimed_lead_ids?select=lead_id"
    request = urllib.request.Request(
        url,
        headers={
            "apikey": config["supabaseAnonKey"],
            "Authorization": f"Bearer {config['supabaseAnonKey']}",
            "Accept": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=6) as response:
            rows = json.loads(response.read().decode("utf-8"))
        ids = {
            clean_text(row.get("lead_id"))
            for row in rows
            if isinstance(row, dict)
        }
        ids.discard("")
        with _CLAIMS_LOCK:
            _CLAIMS_CACHE = (now, ids)
        return ids
    except Exception as error:  # noqa: BLE001 - a busca não pode falhar por causa do filtro
        with _CLAIMS_LOCK:
            _CLAIMS_FAILED_AT = now
        if now - _CLAIMS_WARNED > 60:
            _CLAIMS_WARNED = now
            sys.stderr.write(f"  aviso: não foi possível ler os leads procurados: {error!r}\n")
        return set(cached)

PLACES_URL = "https://places.googleapis.com/v1/places:searchText"
GOOGLE_FIELDS = ",".join(
    [
        "places.id",
        "places.displayName",
        "places.formattedAddress",
        "places.addressComponents",
        "places.internationalPhoneNumber",
        "places.nationalPhoneNumber",
        "places.websiteUri",
        "places.googleMapsUri",
        "places.rating",
        "places.userRatingCount",
        "places.businessStatus",
    ]
)

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
PHOTON_URL = "https://photon.komoot.io/api/"
# O espelho ovp.dresel.systems separa os dados por continente. Escolher a região
# certa evita consultas vazias (a América do Sul, por exemplo, não está no
# endpoint europeu). Os endpoints globais ficam como reserva.
OVP_BASE = "https://ovp.dresel.systems"
OVP_REGION_PATHS = {
    "eu": "/api/interpreter",
    "na": "/api-na/interpreter",
    "ca": "/api-ca/interpreter",
    "sa": "/api-sa/interpreter",
    "as": "/api-as/interpreter",
    "af": "/api-af/interpreter",
    "oc": "/api-oc/interpreter",
}
GLOBAL_OVERPASS_ENDPOINTS = [
    "https://overpass.private.coffee/api/interpreter",
    "https://gall.openstreetmap.de/api/interpreter",
    "https://overpass-api.de/api/interpreter",
]

OVP_COUNTRIES = {
    "sa": "AR BO BR CL CO EC GY PY PE SR UY VE FK GF",
    "na": "US CA MX GL BM PM",
    "ca": (
        "BZ CR SV GT HN NI PA CU DO HT JM TT BS BB DM GD KN LC VC AG AI AW BQ CW SX MS "
        "TC VG KY PR VI"
    ),
    "eu": (
        "AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS "
        "IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM TR UA VA XK"
    ),
    "as": (
        "AE AF AM AZ BD BH BN BT CN GE HK ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK "
        "MM MN MO MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TW UZ VN YE"
    ),
    "af": (
        "AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM GN GQ GW KE KM LR LS "
        "LY MA MG ML MR MU MW MZ NA NE NG RE RW SC SD SH SL SN SO SS ST SZ TD TG TN TZ UG "
        "YT ZA ZM ZW"
    ),
    "oc": "AS AU CK FJ FM GU KI MH MP NC NF NR NU NZ PF PG PN PW SB TK TO TV UM VU WF WS",
}
COUNTRY_TO_REGION = {
    code: region
    for region, codes in OVP_COUNTRIES.items()
    for code in codes.split()
}


def ovp_region(country_code: str) -> str:
    return COUNTRY_TO_REGION.get(clean_text(country_code).upper(), "")


def overpass_endpoints(country_code: str = "") -> list[str]:
    region = ovp_region(country_code)
    if region:
        region_order = [region]
    else:
        # Sem país reconhecido, tenta os continentes na ordem mais provável.
        region_order = ["eu", "na", "sa", "ca", "as", "af", "oc"]
    endpoints = [OVP_BASE + OVP_REGION_PATHS[key] for key in region_order]
    return endpoints + GLOBAL_OVERPASS_ENDPOINTS
USER_AGENT = "MetierLeadsTracker/1.0 (aplicativo de prospeccao; uso pessoal)"

GOOGLE_TERMS = {
    "salao": "salão de beleza",
    "barbearia": "barbearia",
    "petshop": "pet shop",
    "restaurante": "restaurante",
    "padaria": "padaria",
    "cafeteria": "cafeteria",
    "academia": "academia",
    "odontologia": "clínica odontológica",
    "estetica": "clínica de estética",
    "moda": "loja de roupas",
    "oficina": "oficina mecânica",
    "tattoo": "estúdio de tatuagem",
}

CATEGORY_LABELS = {
    "salao": "salão de beleza",
    "barbearia": "barbearia",
    "petshop": "pet shop",
    "restaurante": "restaurante",
    "padaria": "padaria",
    "cafeteria": "cafeteria",
    "academia": "academia",
    "odontologia": "clínica odontológica",
    "estetica": "clínica de estética",
    "moda": "loja de roupas",
    "oficina": "oficina mecânica",
    "tattoo": "estúdio de tatuagem",
}

# Filtros Overpass usados por tipo de negócio. O primeiro termo de cada lista
# também ajuda a classificar o elemento retornado.
OSM_FILTERS = {
    "salao": ['["name"]["shop"~"^(hairdresser|beauty)$"]'],
    "barbearia": ['["name"]["shop"~"^(hairdresser|barber)$"]'],
    "petshop": ['["name"]["shop"~"^(pet|pet_grooming)$"]'],
    "restaurante": ['["name"]["amenity"="restaurant"]'],
    "padaria": ['["name"]["shop"~"^(bakery|pastry)$"]'],
    "cafeteria": ['["name"]["amenity"="cafe"]'],
    "academia": ['["name"]["leisure"="fitness_centre"]'],
    "odontologia": [
        '["name"]["amenity"="dentist"]',
        '["name"]["healthcare"="dentist"]',
    ],
    "estetica": [
        '["name"]["shop"~"^(beauty|cosmetics)$"]',
        '["name"]["leisure"="spa"]',
    ],
    "moda": ['["name"]["shop"="clothes"]'],
    "oficina": ['["name"]["shop"="car_repair"]'],
    "tattoo": ['["name"]["shop"="tattoo"]'],
}

# Quando a tag principal de um tipo aparece na busca de outro tipo, é melhor
# devolver o negócio sob o rótulo que o usuário escolheu do que descartá-lo.
OSM_ALIASES = {
    "barbearia": ("salao",),
    "salao": ("barbearia", "estetica"),
    "estetica": ("salao",),
}

_CACHE_LOCK = threading.Lock()
_GEO_CACHE: dict[str, tuple[float, dict]] = {}
_CITY_CACHE: dict[str, tuple[float, list[dict]]] = {}
_OSM_CACHE: dict[str, tuple[float, tuple[list[dict], list[str]]]] = {}
_NOMINATIM_LOCK = threading.Lock()
_NOMINATIM_LAST = 0.0
_PHOTON_LOCK = threading.Lock()
_PHOTON_LAST = 0.0


class ApiError(Exception):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status
        self.message = message


def load_env() -> None:
    if not ENV_FILE.exists():
        return
    for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def api_key() -> str:
    return (
        os.environ.get("GOOGLE_MAPS_API_KEY", "").strip()
        or os.environ.get("GOOGLE_PLACES_API_KEY", "").strip()
    )


def save_env_key(key: str) -> None:
    """Grava a chave no .env preservando o restante do arquivo."""
    lines: list[str] = []
    if ENV_FILE.exists():
        lines = ENV_FILE.read_text(encoding="utf-8").splitlines()
    updated = False
    for index, line in enumerate(lines):
        if line.strip().startswith("GOOGLE_MAPS_API_KEY="):
            lines[index] = f"GOOGLE_MAPS_API_KEY={key}"
            updated = True
            break
    if not updated:
        lines.append(f"GOOGLE_MAPS_API_KEY={key}")
    content = "\n".join(lines).rstrip() + "\n"
    temporary = ENV_FILE.with_suffix(".env.tmp")
    temporary.write_text(content, encoding="utf-8")
    temporary.replace(ENV_FILE)


def cache_read(store: dict, key: str, ttl: float):
    with _CACHE_LOCK:
        item = store.get(key)
        if not item:
            return None
        stored_at, value = item
        if time.monotonic() - stored_at > ttl:
            store.pop(key, None)
            return None
        return value


def cache_write(store: dict, key: str, value) -> None:
    with _CACHE_LOCK:
        store[key] = (time.monotonic(), value)


_RATE_LOCK = threading.Lock()
_RATE_HITS: dict[str, list[float]] = {}


def client_ip(handler) -> str:
    forwarded = (handler.headers.get("X-Forwarded-For") or "").split(",")[0].strip()
    return forwarded or handler.client_address[0]


def rate_limited(handler, bucket: str, limit: int, window: float = 60.0) -> bool:
    """Limite simples por IP para proteger as APIs em uma instância pública."""
    key = f"{bucket}:{client_ip(handler)}"
    now = time.monotonic()
    with _RATE_LOCK:
        hits = [stamp for stamp in _RATE_HITS.get(key, []) if now - stamp < window]
        if len(hits) >= limit:
            _RATE_HITS[key] = hits
            return True
        hits.append(now)
        _RATE_HITS[key] = hits
        if len(_RATE_HITS) > 5000:
            stale = [
                other
                for other, stamps in _RATE_HITS.items()
                if not stamps or now - stamps[-1] > window
            ]
            for other in stale:
                _RATE_HITS.pop(other, None)
        return False


def clean_text(value) -> str:
    return re.sub(r"\s+", " ", str(value or "")).strip()


def first_phone(value) -> str:
    raw = clean_text(value)
    if not raw:
        return ""
    for chunk in re.split(r"[;,]", raw):
        chunk = chunk.strip()
        if sum(ch.isdigit() for ch in chunk) >= 7:
            return chunk
    return raw


def normalize_web(value: str) -> tuple[str, str]:
    """Devolve (webPresence, url do site próprio)."""
    raw = clean_text(value)
    if not raw:
        return "none", ""
    lowered = raw.lower()
    if "instagram.com" in lowered:
        return "instagram", ""
    if "facebook.com" in lowered or "fb.com" in lowered:
        return "facebook", ""
    if lowered.startswith("www."):
        raw = "https://" + raw
    return "site", raw


def normalized_key(*values: str) -> str:
    return "|".join(re.sub(r"[^a-z0-9]", "", str(value or "").lower()) for value in values)


# ---------------------------------------------------------------------------
# Google Places API (New)
# ---------------------------------------------------------------------------

def extract_component(place: dict, wanted: tuple[str, ...], use_short: bool = False) -> str:
    for component in place.get("addressComponents", []):
        if any(t in component.get("types", []) for t in wanted):
            return component.get("shortText" if use_short else "longText", "") or ""
    return ""


def google_lead(place: dict, category: str, fallback_city: str) -> dict:
    display_name = clean_text((place.get("displayName") or {}).get("text")) or "Negócio sem nome"
    city = (
        extract_component(place, ("locality", "postal_town", "administrative_area_level_2"))
        or fallback_city
    )
    country = extract_component(place, ("country",), use_short=True)
    if country and city and city.lower() != country.lower():
        city = f"{city}, {country}"
    neighborhood = extract_component(place, ("sublocality_level_1", "neighborhood", "sublocality"))
    website = clean_text(place.get("websiteUri"))
    presence, own_site = normalize_web(website)
    phone = clean_text(place.get("internationalPhoneNumber")) or clean_text(
        place.get("nationalPhoneNumber")
    )
    place_id = clean_text(place.get("id")) or display_name
    safe_id = re.sub(r"[^A-Za-z0-9_-]", "", place_id)[:120] or normalized_key(display_name)
    maps_url = clean_text(place.get("googleMapsUri"))
    return {
        "id": "gp_" + safe_id,
        "name": display_name,
        "category": category,
        "city": city,
        "neighborhood": neighborhood,
        "address": clean_text(place.get("formattedAddress")),
        "phone": phone,
        "hasWebsite": presence == "site" and bool(own_site),
        "website": own_site or website,
        "webPresence": presence,
        "rating": float(place.get("rating") or 0),
        "reviews": int(place.get("userRatingCount") or 0),
        "mapsUrl": maps_url,
        "sourceUrl": maps_url,
        "source": "google",
        "country": country,
    }


def search_google_category(term: str, location: str, key: str) -> list[dict]:
    body = json.dumps(
        {
            "textQuery": f"{term} em {location}",
            "languageCode": "pt-BR",
            "maxResultCount": 20,
        }
    ).encode("utf-8")
    request = urllib.request.Request(
        PLACES_URL,
        data=body,
        method="POST",
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "X-Goog-Api-Key": key,
            "X-Goog-FieldMask": GOOGLE_FIELDS,
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=25) as response:
            payload = json.loads(response.read().decode("utf-8"))
            return payload.get("places", []) or []
    except urllib.error.HTTPError as error:
        detail = ""
        try:
            payload = json.loads(error.read().decode("utf-8"))
            detail = clean_text((payload.get("error") or {}).get("message", ""))
        except Exception:
            pass
        if error.code in (401, 403):
            suffix = f" Detalhe: {detail}" if detail and len(detail) < 300 else ""
            raise ApiError(
                502,
                "O Google recusou a chave. Confira se a Places API (New) está ativa, "
                "se o faturamento está configurado e se a chave pode usar essa API."
                + suffix,
            ) from error
        if error.code == 429:
            raise ApiError(
                502,
                "O limite ou a cota da Google Places API foi atingido. Confira o uso no "
                "Google Cloud e tente novamente mais tarde.",
            ) from error
        if error.code == 400:
            suffix = f" Detalhe: {detail}" if detail and len(detail) < 300 else ""
            raise ApiError(502, "O Google recusou a consulta." + suffix) from error
        raise ApiError(502, f"A Google Places API retornou o erro HTTP {error.code}.") from error
    except urllib.error.URLError as error:
        raise ApiError(502, f"Não foi possível alcançar o Google Places: {error.reason}") from error
    except TimeoutError as error:
        raise ApiError(504, "O Google Places demorou demais para responder.") from error
    except json.JSONDecodeError as error:
        raise ApiError(502, "A resposta do Google Places veio em um formato inesperado.") from error


def search_google(categories: list[str], location: str, city: str, key: str) -> dict:
    leads: list[dict] = []
    warnings: list[str] = []
    seen: set[str] = set()
    seen_places: set[str] = set()
    for category in categories:
        places = search_google_category(GOOGLE_TERMS[category], location, key)
        found = 0
        for place in places:
            status = place.get("businessStatus", "")
            if status in ("CLOSED_PERMANENTLY", "CLOSED_TEMPORARILY"):
                continue
            lead = google_lead(place, category, city)
            identity = normalized_key(lead["name"], lead["address"])
            if lead["id"] in seen or (identity and identity in seen_places):
                continue
            seen.add(lead["id"])
            if identity:
                seen_places.add(identity)
            leads.append(lead)
            found += 1
        if not places:
            warnings.append(
                f"O Google não retornou resultados para {GOOGLE_TERMS[category]} em {location}."
            )
        elif not found:
            warnings.append(
                f"Os resultados de {GOOGLE_TERMS[category]} em {location} estavam fechados ou duplicados."
            )
    return {
        "ok": True,
        "source": "google",
        "googleReady": True,
        "count": len(leads),
        "leads": leads,
        "warnings": warnings,
    }


# ---------------------------------------------------------------------------
# OpenStreetMap: Nominatim (cidade) + Overpass (estabelecimentos)
# ---------------------------------------------------------------------------

def geocode_score(item: dict) -> float:
    """Prefere cidades e divisões administrativas a um restaurante homônimo."""
    try:
        place_rank = int(item.get("place_rank") or 30)
    except (TypeError, ValueError):
        place_rank = 30
    item_type = clean_text(item.get("type")).lower()
    item_class = clean_text(item.get("class")).lower()
    score = 0.0
    if place_rank <= 20:
        score += 100
    elif place_rank <= 24:
        score += 60
    elif place_rank <= 27:
        score += 20
    else:
        score -= 40
    if item_class in ("place", "boundary"):
        score += 25
    if item_type in (
        "administrative",
        "city",
        "town",
        "village",
        "municipality",
        "county",
        "state",
        "country",
        "borough",
        "suburb",
        "neighbourhood",
        "quarter",
        "district",
    ):
        score += 30
    if item_type in ("restaurant", "cafe", "shop", "house", "road", "hotel", "attraction"):
        score -= 60
    try:
        score += float(item.get("importance") or 0) * 10
    except (TypeError, ValueError):
        pass
    return score


def nominatim_geocode(location: str) -> dict:
    cached = cache_read(_GEO_CACHE, location.lower(), 86400)
    if cached:
        return cached

    params = urllib.parse.urlencode(
        {
            "q": location,
            "format": "jsonv2",
            "limit": 5,
            "addressdetails": 1,
            "accept-language": "pt-BR,pt;q=0.9,en;q=0.8",
        }
    )
    request = urllib.request.Request(
        f"{NOMINATIM_URL}?{params}",
        headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
    )
    global _NOMINATIM_LAST
    with _NOMINATIM_LOCK:
        wait = 1.0 - (time.monotonic() - _NOMINATIM_LAST)
        if wait > 0:
            time.sleep(wait)
        _NOMINATIM_LAST = time.monotonic()

    try:
        with urllib.request.urlopen(request, timeout=25) as response:
            results = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        raise ApiError(
            502,
            f"O serviço de localização do OpenStreetMap recusou a consulta (HTTP {error.code}). "
            "Tente novamente em instantes.",
        ) from error
    except urllib.error.URLError as error:
        raise ApiError(
            502,
            f"Não foi possível localizar a cidade no OpenStreetMap: {error.reason}",
        ) from error
    except TimeoutError as error:
        raise ApiError(504, "O serviço de localização do OpenStreetMap demorou demais.") from error
    except json.JSONDecodeError as error:
        raise ApiError(502, "O serviço de localização retornou uma resposta inesperada.") from error

    if not isinstance(results, list) or not results:
        raise ApiError(
            404,
            "Não encontrei essa cidade. Confira a grafia ou inclua o país/estado: "
            "“Springfield, Illinois” ou “Lisboa, Portugal”.",
        )
    item = max(results, key=geocode_score)
    address = item.get("address") or {}
    city_name = (
        clean_text(address.get("city"))
        or clean_text(address.get("town"))
        or clean_text(address.get("village"))
        or clean_text(address.get("municipality"))
        or ""
    )
    data = {
        "lat": float(item["lat"]),
        "lon": float(item["lon"]),
        "bbox": item.get("boundingbox") or [],
        "display_name": clean_text(item.get("display_name")),
        "city_name": city_name,
        "country_code": clean_text(address.get("country_code")).lower(),
    }
    cache_write(_GEO_CACHE, location.lower(), data)
    return data


CITY_TYPE_RANK = {
    "city": 50,
    "municipality": 46,
    "town": 40,
    "village": 32,
    "borough": 26,
    "district": 20,
    "suburb": 16,
    "locality": 12,
    "hamlet": 8,
}


def fold_text(value: str) -> str:
    decomposed = unicodedata.normalize("NFKD", value)
    return "".join(char for char in decomposed if not unicodedata.combining(char))


def photon_features(query: str) -> list[dict]:
    params = urllib.parse.urlencode({"q": query, "limit": 15})
    request = urllib.request.Request(
        f"{PHOTON_URL}?{params}",
        headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
    )
    global _PHOTON_LAST
    with _PHOTON_LOCK:
        wait = 0.25 - (time.monotonic() - _PHOTON_LAST)
        if wait > 0:
            time.sleep(wait)
        _PHOTON_LAST = time.monotonic()

    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        raise ApiError(
            502,
            "O serviço de sugestões de cidade recusou a consulta agora. "
            "Você ainda pode digitar a cidade e buscar.",
        ) from error
    except urllib.error.URLError as error:
        raise ApiError(
            502,
            "Não foi possível carregar as sugestões de cidade agora. "
            "Você ainda pode digitar a cidade e buscar.",
        ) from error
    except TimeoutError as error:
        raise ApiError(504, "As sugestões de cidade demoraram demais para responder.") from error
    except json.JSONDecodeError as error:
        raise ApiError(502, "As sugestões de cidade vieram em um formato inesperado.") from error
    return payload.get("features") or []


def photon_city_suggestions(query: str) -> list[dict]:
    """Sugestões de cidade via Photon (OSM), feitas para busca enquanto digita."""
    cached = cache_read(_CITY_CACHE, query.lower(), 86400)
    if cached is not None:
        return cached

    # O Photon às vezes ranqueia POIs acima da cidade quando o termo tem acento
    # (ex.: "São Paulo"). Consultar também a versão sem acento corrige isso.
    variants = [query]
    folded_query = fold_text(query)
    if folded_query.casefold() != query.casefold():
        variants.append(folded_query)

    features: list[dict] = []
    last_error = None
    for variant in variants:
        try:
            features.extend(photon_features(variant))
        except ApiError as error:
            last_error = error
    if not features and last_error is not None:
        raise last_error

    needle = fold_text(query).strip().casefold()
    scored: list[tuple[int, int, dict]] = []
    seen: set[str] = set()
    order = 0
    for feature in features:
        props = feature.get("properties") or {}
        place_type = clean_text(props.get("type")).lower()
        base_score = CITY_TYPE_RANK.get(place_type)
        if base_score is None:
            continue
        name = clean_text(props.get("name"))
        if not name:
            continue

        parts: list[str] = []

        def add_part(value) -> None:
            text = clean_text(value)
            if not text:
                return
            if any(text.casefold() == part.casefold() for part in [name, *parts]):
                return
            parts.append(text)

        if place_type in ("district", "locality", "suburb", "borough"):
            add_part(props.get("city"))
        state = clean_text(props.get("state"))
        if state:
            add_part(state)
        else:
            add_part(props.get("county"))
        add_part(props.get("country"))
        label = ", ".join([name, *parts])
        label_key = fold_text(label).casefold()
        if label_key in seen:
            order += 1
            continue
        seen.add(label_key)

        name_key = fold_text(name).casefold()
        score = base_score
        if name_key == needle:
            score += 200
        elif name_key.startswith(needle):
            score += 70
        elif needle and needle in name_key:
            score += 15

        coordinates = (feature.get("geometry") or {}).get("coordinates") or []
        lon = coordinates[0] if len(coordinates) > 0 else None
        lat = coordinates[1] if len(coordinates) > 1 else None
        scored.append(
            (
                score,
                order,
                {
                    "name": name,
                    "context": ", ".join(parts),
                    "label": label,
                    "type": place_type,
                    "countryCode": clean_text(props.get("countrycode")).upper(),
                    "lat": lat,
                    "lon": lon,
                },
            )
        )
        order += 1

    scored.sort(key=lambda item: (-item[0], item[1]))
    places = [place for _, _, place in scored[:8]]
    cache_write(_CITY_CACHE, query.lower(), places)
    return places


def bbox_radius(bbox) -> int:
    try:
        south, north, west, east = (float(value) for value in bbox[:4])
    except Exception:
        return 5000
    middle = math.radians((south + north) / 2)
    lat_meters = abs(north - south) * 111_320
    lon_meters = abs(east - west) * 111_320 * max(0.15, math.cos(middle))
    return int(max(1500, min(12000, max(lat_meters, lon_meters) / 2)))


def build_overpass_query(lat: float, lon: float, radius: int, categories: list[str]) -> str:
    parts: list[str] = []
    for category in categories:
        for osm_filter in OSM_FILTERS[category]:
            parts.append(f"nwr{osm_filter}(around:{radius},{lat},{lon});")
    body = "\n  ".join(parts)
    return f"[out:json][timeout:40];\n(\n  {body}\n);\nout center 400;"


def overpass_request(query: str, country_code: str = "") -> list[dict]:
    last_detail = ""
    for endpoint in overpass_endpoints(country_code):
        data = urllib.parse.urlencode({"data": query}).encode("utf-8")
        request = urllib.request.Request(
            endpoint,
            data=data,
            method="POST",
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "*/*",
                "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                payload = json.loads(response.read().decode("utf-8"))
            elements = payload.get("elements") or []
            remark = clean_text(payload.get("remark"))
            if remark and ("error" in remark.lower() or "timeout" in remark.lower()):
                last_detail = remark
                continue
            return elements
        except urllib.error.HTTPError as error:
            last_detail = f"HTTP {error.code}"
        except urllib.error.URLError as error:
            last_detail = str(error.reason)
        except TimeoutError:
            last_detail = "tempo esgotado"
        except (json.JSONDecodeError, ValueError):
            last_detail = "resposta inválida"
    detail = f" Último detalhe: {last_detail}." if last_detail else ""
    raise ApiError(
        502,
        "Nenhum servidor do OpenStreetMap respondeu agora. Tente novamente em instantes "
        "ou conecte o Google Places para uma fonte mais estável." + detail,
    )


def osm_default_category(tags: dict) -> str:
    shop = clean_text(tags.get("shop")).lower()
    amenity = clean_text(tags.get("amenity")).lower()
    healthcare = clean_text(tags.get("healthcare")).lower()
    leisure = clean_text(tags.get("leisure")).lower()
    if shop in ("hairdresser", "barber"):
        return "barbearia"
    if shop in ("beauty", "cosmetics"):
        return "estetica"
    if shop in ("pet", "pet_grooming"):
        return "petshop"
    if shop in ("bakery", "pastry"):
        return "padaria"
    if shop == "clothes":
        return "moda"
    if shop == "car_repair":
        return "oficina"
    if shop == "tattoo":
        return "tattoo"
    if amenity == "restaurant":
        return "restaurante"
    if amenity == "cafe":
        return "cafeteria"
    if amenity == "dentist" or healthcare == "dentist":
        return "odontologia"
    if leisure == "fitness_centre":
        return "academia"
    if leisure == "spa":
        return "estetica"
    return ""


def pick_osm_category(default: str, selected: list[str]) -> str:
    if default in selected:
        return default
    for alias in OSM_ALIASES.get(default, ()):
        if alias in selected:
            return alias
    return ""


def osm_lead(element: dict, category: str, fallback_city: str, source_url: str, country_code: str = "") -> dict:
    tags = element.get("tags") or {}
    website_raw = (
        clean_text(tags.get("website"))
        or clean_text(tags.get("contact:website"))
        or clean_text(tags.get("url"))
    )
    presence, own_site = normalize_web(website_raw)
    if presence == "none":
        instagram = clean_text(tags.get("contact:instagram")) or clean_text(tags.get("instagram"))
        facebook = clean_text(tags.get("contact:facebook")) or clean_text(tags.get("facebook"))
        if instagram:
            presence = "instagram"
        elif facebook:
            presence = "facebook"

    phone_raw = (
        clean_text(tags.get("contact:phone"))
        or clean_text(tags.get("phone"))
        or clean_text(tags.get("contact:mobile"))
        or clean_text(tags.get("mobile"))
    )
    whatsapp_raw = clean_text(tags.get("contact:whatsapp")) or clean_text(tags.get("whatsapp"))
    phone = first_phone(phone_raw) or first_phone(whatsapp_raw)

    street = clean_text(tags.get("addr:street"))
    number = clean_text(tags.get("addr:housenumber"))
    address = " ".join(part for part in (street, number) if part)
    if not address:
        address = clean_text(tags.get("addr:full")) or clean_text(tags.get("address"))
    city = (
        clean_text(tags.get("addr:city"))
        or clean_text(tags.get("addr:town"))
        or clean_text(tags.get("addr:village"))
        or fallback_city
    )
    neighborhood = (
        clean_text(tags.get("addr:suburb"))
        or clean_text(tags.get("addr:neighbourhood"))
        or clean_text(tags.get("addr:district"))
        or clean_text(tags.get("addr:quarter"))
    )
    name = clean_text(tags.get("name"))
    element_type = clean_text(element.get("type")) or "node"
    element_id = element.get("id")
    osm_url = source_url or f"https://www.openstreetmap.org/{element_type}/{element_id}"
    center = element.get("center") or {}
    lat = element.get("lat", center.get("lat"))
    lon = element.get("lon", center.get("lon"))
    country = (
        clean_text(tags.get("addr:country")) or clean_text(country_code)
    ).upper()[:2]
    maps_url = ""
    if lat is not None and lon is not None:
        maps_url = f"https://www.google.com/maps/search/?api=1&query={lat},{lon}"
    return {
        "id": f"osm_{element_type}_{element_id}",
        "name": name,
        "category": category,
        "city": city,
        "country": country,
        "neighborhood": neighborhood,
        "address": address,
        "phone": phone,
        "hasWebsite": presence == "site" and bool(own_site),
        "website": own_site or website_raw,
        "webPresence": presence,
        "whatsapp": True if whatsapp_raw else None,
        "rating": 0,
        "reviews": 0,
        "mapsUrl": maps_url,
        "sourceUrl": osm_url,
        "source": "openstreetmap",
    }


def search_osm(categories: list[str], city: str, neighborhood: str) -> dict:
    location = f"{neighborhood}, {city}" if neighborhood else city
    cache_key = normalized_key(location, *sorted(categories))
    cached = cache_read(_OSM_CACHE, cache_key, 600)
    if cached:
        leads, warnings, coverage = cached
        return {
            "ok": True,
            "source": "openstreetmap",
            "googleReady": bool(api_key()),
            "count": len(leads),
            "leads": leads,
            "warnings": warnings,
            "coverage": coverage,
            "cached": True,
        }

    place = nominatim_geocode(location)
    radius = bbox_radius(place.get("bbox") or [])
    query = build_overpass_query(place["lat"], place["lon"], radius, categories)
    elements = overpass_request(query, place.get("country_code", ""))
    coverage = {
        "place": place.get("display_name", ""),
        "radius_m": radius,
        "attribution": "© OpenStreetMap contributors",
    }

    leads: list[dict] = []
    seen: set[str] = set()
    seen_places: set[str] = set()
    counts = {category: 0 for category in categories}
    fallback_city = place.get("city_name") or city

    for element in elements:
        tags = element.get("tags") or {}
        name = clean_text(tags.get("name"))
        if not name:
            continue
        default = osm_default_category(tags)
        category = pick_osm_category(default, categories)
        if not category:
            continue
        element_type = clean_text(element.get("type")) or "node"
        element_id = element.get("id")
        osm_url = f"https://www.openstreetmap.org/{element_type}/{element_id}"
        lead = osm_lead(
            element,
            category,
            fallback_city,
            osm_url,
            place.get("country_code", ""),
        )
        identity = normalized_key(lead["name"], lead["address"])
        if lead["id"] in seen or (identity and identity in seen_places):
            continue
        seen.add(lead["id"])
        if identity:
            seen_places.add(identity)
        leads.append(lead)
        counts[category] = counts.get(category, 0) + 1

    warnings: list[str] = []
    if not leads:
        warnings.append(
            "O OpenStreetMap não retornou estabelecimentos para esse recorte. "
            "A cobertura é colaborativa e varia muito por cidade e bairro."
        )
    else:
        missing = [CATEGORY_LABELS[c] for c in categories if not counts.get(c)]
        if missing:
            warnings.append(
                "Sem registros no OpenStreetMap para: " + ", ".join(missing) + "."
            )
        if not any(lead["phone"] for lead in leads):
            warnings.append(
                "Os estabelecimentos encontrados não têm telefone no OpenStreetMap. "
                "Conecte o Google Places para aumentar a chance de contato."
            )
    cache_write(_OSM_CACHE, cache_key, (leads, warnings, coverage))
    return {
        "ok": True,
        "source": "openstreetmap",
        "googleReady": bool(api_key()),
        "count": len(leads),
        "leads": leads,
        "warnings": warnings,
        "coverage": coverage,
    }


# ---------------------------------------------------------------------------
# HTTP
# ---------------------------------------------------------------------------

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE), **kwargs)

    def log_message(self, fmt: str, *args) -> None:
        sys.stdout.write("  %s\n" % (fmt % args))

    def end_headers(self) -> None:
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        if self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store")
        else:
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_json(self, status: int, data: dict) -> None:
        payload = json.dumps(data, ensure_ascii=False).encode("utf-8")
        try:
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(payload)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(payload)
        except (BrokenPipeError, ConnectionAbortedError, ConnectionResetError):
            # O navegador pode cancelar sugestões antigas enquanto o usuário digita.
            pass

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        if path == "/api/health":
            key = bool(api_key())
            self.send_json(
                200,
                {
                    "ok": True,
                    "google": key,
                    "osm": True,
                    "provider": "google" if key else "openstreetmap",
                    "public": PUBLIC_MODE,
                    "allowKeySave": ALLOW_KEY_SAVE,
                    "authConfigured": supabase_config()["authConfigured"],
                    "attribution": "© OpenStreetMap contributors",
                },
            )
            return
        if path == "/api/config":
            # A anon key do Supabase é pública por design; a proteção real fica
            # nas políticas de Row Level Security do banco.
            self.send_json(200, supabase_config())
            return
        if path == "/api/search":
            if rate_limited(self, "search", SEARCH_RATE_LIMIT):
                self.send_json(
                    429,
                    {"error": "Muitas buscas em pouco tempo. Aguarde um minuto e tente de novo."},
                )
                return
            self.handle_search(parsed)
            return
        if path == "/api/cities":
            if rate_limited(self, "cities", CITY_RATE_LIMIT):
                self.send_json(
                    429,
                    {"error": "Muitas sugestões em pouco tempo. Aguarde um instante e continue digitando."},
                )
                return
            self.handle_cities(parsed)
            return
        if "/." in path or path.startswith("/__pycache__"):
            self.send_error(404)
            return
        super().do_GET()

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path != "/api/key":
            self.send_error(404)
            return
        if not ALLOW_KEY_SAVE:
            self.send_json(
                403,
                {
                    "error": "A conexão da chave do Google está desativada nesta versão pública. "
                    "Configure GOOGLE_MAPS_API_KEY no servidor."
                },
            )
            return
        origin = (self.headers.get("Origin") or "").strip()
        if origin and not re.match(r"^http://(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$", origin):
            self.send_json(403, {"error": "Origem não permitida para salvar a chave."})
            return
        try:
            length = int(self.headers.get("Content-Length") or "0")
        except ValueError:
            length = 0
        if length <= 0 or length > 4096:
            self.send_json(400, {"error": "Requisição inválida."})
            return
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.send_json(400, {"error": "JSON inválido."})
            return
        key = clean_text((payload or {}).get("key"))
        if not re.fullmatch(r"[A-Za-z0-9_-]{20,200}", key):
            self.send_json(400, {"error": "A chave informada não parece válida."})
            return
        try:
            save_env_key(key)
        except OSError as error:
            self.send_json(
                500,
                {"error": f"Não foi possível salvar o arquivo .env: {error.strerror or error}"},
            )
            return
        os.environ["GOOGLE_MAPS_API_KEY"] = key
        self.send_json(200, {"ok": True, "google": True, "saved": True})

    def handle_cities(self, parsed: urllib.parse.ParseResult) -> None:
        params = urllib.parse.parse_qs(parsed.query)
        query = clean_text(params.get("q", [""])[0])
        if len(query) > 80:
            self.send_json(400, {"error": "Busca de cidade muito longa."})
            return
        if len(query) < 2:
            self.send_json(200, {"ok": True, "places": []})
            return
        try:
            places = photon_city_suggestions(query)
        except ApiError as error:
            self.send_json(error.status, {"error": error.message})
            return
        self.send_json(
            200,
            {
                "ok": True,
                "places": places,
                "attribution": "© OpenStreetMap contributors",
            },
        )

    def handle_search(self, parsed: urllib.parse.ParseResult) -> None:
        params = urllib.parse.parse_qs(parsed.query)
        city = clean_text(params.get("city", [""])[0])
        neighborhood = clean_text(params.get("neighborhood", [""])[0])
        categories = [
            item.strip()
            for item in (params.get("categories", [""])[0] or "").split(",")
            if item.strip()
        ]
        source = clean_text(params.get("source", ["auto"])[0]).lower() or "auto"

        if not city:
            self.send_json(400, {"error": "Informe a cidade para buscar."})
            return
        if len(city) > 120 or len(neighborhood) > 120:
            self.send_json(400, {"error": "Cidade ou bairro muito longos."})
            return
        if not categories:
            self.send_json(400, {"error": "Escolha de 1 a 5 tipos de negócio."})
            return
        if len(categories) > MAX_CATEGORIES:
            self.send_json(400, {"error": f"O limite é de {MAX_CATEGORIES} tipos de negócio por busca."})
            return
        unknown = [category for category in categories if category not in GOOGLE_TERMS]
        if unknown:
            self.send_json(
                400,
                {"error": f"Tipo de negócio desconhecido: {', '.join(unknown)}."},
            )
            return
        if source not in ("auto", "google", "osm"):
            self.send_json(400, {"error": "Fonte de dados inválida."})
            return

        location = f"{neighborhood}, {city}" if neighborhood else city
        key = api_key()
        use_google = source == "google" or (source == "auto" and bool(key))
        if use_google and not key:
            self.send_json(
                503,
                {
                    "error": "Google Places não configurado. Conecte a chave pelo app "
                    "ou use a busca pelo OpenStreetMap."
                },
            )
            return

        try:
            if use_google:
                payload = search_google(categories, location, city, key)
            else:
                payload = search_osm(categories, city, neighborhood)
        except ApiError as error:
            self.send_json(error.status, {"error": error.message})
            return
        except Exception as error:  # noqa: BLE001 - erro inesperado não deve derrubar o servidor
            sys.stderr.write(f"  erro inesperado na busca: {error!r}\n")
            self.send_json(
                500,
                {
                    "error": "Ocorreu um erro inesperado ao consultar os dados reais. "
                    "Tente novamente ou conecte o Google Places."
                },
            )
            return

        claimed = claimed_lead_ids()
        if claimed:
            leads = payload.get("leads") or []
            filtered = [lead for lead in leads if lead.get("id") not in claimed]
            if len(filtered) != len(leads):
                payload["leads"] = filtered
                payload["claimedFiltered"] = len(leads) - len(filtered)

        self.send_json(200, payload)


def main() -> None:
    load_env()
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "4174"))
    for index, arg in enumerate(sys.argv):
        if arg == "--port" and index + 1 < len(sys.argv):
            port = int(sys.argv[index + 1])
        if arg == "--host" and index + 1 < len(sys.argv):
            host = sys.argv[index + 1]
    server = ThreadingHTTPServer((host, port), Handler)
    mode = "Google Places (dados reais)" if api_key() else "OpenStreetMap (dados reais, sem chave)"
    print("")
    print(f"  Metier Leads Tracker rodando em http://{host}:{port}/")
    print(f"  Fonte: {mode}")
    if not api_key():
        print("  Para usar o Google Places, clique em “Conectar Google Places” no app")
        print("  ou preencha GOOGLE_MAPS_API_KEY no arquivo .env.")
    print("  Ctrl+C para parar.\n")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n  Servidor encerrado.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
