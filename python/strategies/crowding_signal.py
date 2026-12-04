# name: Crowding Signal
# desc: Pozisyonlanma metriginin (long/short oranlari, acik pozisyon, taker orani) 20 gunluk z-skoru asiriysa ters ya da ayni yonde giris; sabit sure tutma, ilk stop k x N (EXP-044)
# author: NexusTrade
# version: 1.0
#
# Vadeli piyasanin pozisyonlanma verisi (Binance metrics arsivi; deney raporu `--metrics` ile mumlara ekler):
# her mumun gla, tta, ttp, oi, tkr alanlari kapanista bilinen degerler (alan yoksa ya da null ise o mumda veri yok).
# - Ozellik (`feature`): gla, tta, ttp -> ln(deger); oi1d -> ln(oi) - bir gun (gunluk mum sayisi kadar) onceki
#   mumun ln(oi)'si; tkr -> mumun degeri (zaten ln oran ortalamasi).
# - z = (son deger - son `z_days` gunun degerlerinin ortalamasi) / standart sapma (son dahil, hepsi var olmali).
# - Pozisyon yokken z >= `entry_z` ya da z <= -`entry_z` ise giris, sonraki acilista. `direction`:
#   `fade` -> z yuksekse short, dusukse long (kalabaligin tersi); `follow` -> tersi. Puan (`quality`) |z|.
# - Ilk stop sinyal kapanisindan `stop_n` x N (N: turtle'daki gibi `atr_days` gunluk esdeger gercek aralik);
#   tasinmaz. Kar hedefi yok.
# - Giris mumu dahil `hold_days` gunluk mum (portfoy.entry_time'dan itibaren) dolunca kapanista kapat, cikis sonraki
#   acilista. Pozisyondayken baska karar yok.
# - Strateji durum tutmaz: her karar mum penceresinden ve motorun verdigi giris zamanindan.

import math

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000
FEATURES = ("gla", "tta", "ttp", "oi1d", "tkr")
DIRECTIONS = ("fade", "follow")


def initialize():
    return {
        "feature": "gla",
        "direction": "fade",
        "z_days": 20,
        "entry_z": 2.0,
        "hold_days": 3,
        "atr_days": 20,
        "stop_n": 2.0,
    }


def _to_float(value, fallback):
    try:
        return float(value)
    except (TypeError, ValueError):
        return fallback


def _config(config):
    cfg = initialize()
    if isinstance(config, dict):
        cfg.update(config)
    feature = str(cfg.get("feature") or "gla")
    if feature not in FEATURES:
        raise ValueError(f"Bilinmeyen feature: {feature} ({', '.join(FEATURES)})")
    direction = str(cfg.get("direction") or "fade")
    if direction not in DIRECTIONS:
        raise ValueError(f"Bilinmeyen direction: {direction} ({', '.join(DIRECTIONS)})")
    cfg["feature"] = feature
    cfg["direction"] = direction
    cfg["z_days"] = max(2, int(round(_to_float(cfg.get("z_days"), 20))))
    cfg["entry_z"] = max(0.1, _to_float(cfg.get("entry_z"), 2.0))
    cfg["hold_days"] = max(1, int(round(_to_float(cfg.get("hold_days"), 3))))
    cfg["atr_days"] = max(1, int(round(_to_float(cfg.get("atr_days"), 20))))
    cfg["stop_n"] = max(0.1, _to_float(cfg.get("stop_n"), 2.0))
    return cfg


def _candles():
    try:
        return indicators.candles()
    except Exception:
        return []


def _bars_per_day(candles):
    step = bar_interval_ms(candles)
    if step <= 0 or step >= DAY_MS:
        return 1
    return max(1, int(round(DAY_MS / step)))


def _daily_n(candles, days, per_day):
    """Son `days` gunluk esdeger grubun gercek araliginin ortalamasi (grup `per_day` mum, sondan hizali)."""
    end = len(candles)
    ranges = []
    for group in range(days):
        stop = end - per_day * group
        start = stop - per_day
        prev_close = float(candles[start - 1]["c"])
        high = max(float(c["h"]) for c in candles[start:stop])
        low = min(float(c["l"]) for c in candles[start:stop])
        ranges.append(max(high, prev_close) - min(low, prev_close))
    return sum(ranges) / len(ranges)


def _number(candle, name):
    value = candle.get(name) if isinstance(candle, dict) else None
    if value is None:
        return None
    try:
        value = float(value)
    except (TypeError, ValueError):
        return None
    return value if math.isfinite(value) else None


def _log_positive(candle, name):
    value = _number(candle, name)
    return math.log(value) if value is not None and value > 0 else None


def feature_value(candles, index, feature, per_day):
    """`index`'teki mumun ozellik degeri; veri yoksa None."""
    candle = candles[index]
    if feature in ("gla", "tta", "ttp"):
        return _log_positive(candle, feature)
    if feature == "tkr":
        return _number(candle, "tkr")
    if index - per_day < 0:
        return None
    now = _log_positive(candle, "oi")
    before = _log_positive(candles[index - per_day], "oi")
    if now is None or before is None:
        return None
    return now - before


def zscore(candles, feature, bars, per_day):
    """Son `bars` mumun ozellik degerlerinden z; eksik veri ya da sifir sapmada None."""
    if len(candles) < bars:
        return None
    values = []
    for index in range(len(candles) - bars, len(candles)):
        value = feature_value(candles, index, feature, per_day)
        if value is None:
            return None
        values.append(value)
    mean = sum(values) / bars
    sd = math.sqrt(sum((value - mean) ** 2 for value in values) / bars)
    if not sd > 0:
        return None
    return (values[-1] - mean) / sd


def on_candle(candle, portfolio, config):
    cfg = _config(config)
    candles = _candles()
    if len(candles) < 3:
        hold()
        return

    per_day = _bars_per_day(candles)

    if getattr(portfolio, "has_position", False):
        entry_time = getattr(portfolio, "entry_time", None)
        if entry_time is None:
            hold()
            return
        held = sum(1 for c in candles if int(c["t"]) >= int(entry_time))
        if held >= cfg["hold_days"] * per_day:
            close()
        else:
            hold()
        return

    z_bars = cfg["z_days"] * per_day
    atr_bars = cfg["atr_days"] * per_day
    if len(candles) < atr_bars + 1:
        hold()
        return
    z = zscore(candles, cfg["feature"], z_bars, per_day)
    if z is None or abs(z) < cfg["entry_z"]:
        hold()
        return

    high = z > 0
    go_long = (not high) if cfg["direction"] == "fade" else high
    last_close = float(candles[-1]["c"])
    n = _daily_n(candles, cfg["atr_days"], per_day)
    set_meta(quality=abs(z), z=round(z, 4))
    if go_long:
        if n > 0:
            set_sl(price=last_close - cfg["stop_n"] * n)
        buy()
    else:
        if n > 0:
            set_sl(price=last_close + cfg["stop_n"] * n)
        sell()
