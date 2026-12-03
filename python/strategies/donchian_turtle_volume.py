# name: Donchian Turtle + Volume Confirmation
# desc: EXP-022 turtle kurali aynen; kirilim ancak son 1 gunun hacmi onceki gunlerin ortalama gunluk hacminin k kati ise alinir (EXP-039)
# author: NexusTrade
# version: 1.0
#
# donchian_turtle_ls.py'nin (EXP-022, EXP-023 paper testinin dosyasi; degismiyor) kopyasi, tek fark giris
# filtresi (hacim teyidi):
# - Son gun: penceredeki son `per_day` mum (4h'de 6 mum = 24 saat, 1d'de son mum); hacmi bu mumlarin `v`
#   toplami.
# - Ortalama gunluk hacim: son gunden onceki `volume_days` gunun (`volume_days` x `per_day` mum) `v` toplami /
#   `volume_days`.
# - Long ya da short kirilim, son gunun hacmi >= `volume_mult` x ortalama gunluk hacim ise alinir; degilse
#   alinmaz (fiyat kanalin disinda kalirsa sonraki mumlarda yeniden bakilir). Ortalama 0 ya da pencere hacim
#   icin kisaysa giris yok.
# - Cikis, stop ve N hesabi turtle ile ayni; filtre acik pozisyona dokunmaz.

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000


def initialize():
    return {
        "entry_days": 20,
        "exit_days": 10,
        "atr_days": 20,
        "stop_n": 2.0,
        "volume_days": 20,
        "volume_mult": 1.5,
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
    cfg["entry_days"] = max(2, int(round(_to_float(cfg.get("entry_days"), 20))))
    cfg["exit_days"] = max(1, int(round(_to_float(cfg.get("exit_days"), 10))))
    cfg["atr_days"] = max(1, int(round(_to_float(cfg.get("atr_days"), 20))))
    cfg["stop_n"] = max(0.1, _to_float(cfg.get("stop_n"), 2.0))
    cfg["volume_days"] = max(1, int(round(_to_float(cfg.get("volume_days"), 20))))
    cfg["volume_mult"] = max(0.0, _to_float(cfg.get("volume_mult"), 1.5))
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


def volume_confirmed(candles, days, per_day, mult):
    """Son gunun hacmi >= mult x onceki `days` gunun ortalama gunluk hacmi mi; pencere kisaysa False."""
    if len(candles) < (days + 1) * per_day:
        return False
    last = sum(float(c.get("v") or 0.0) for c in candles[-per_day:])
    before = candles[-(days + 1) * per_day:-per_day]
    average = sum(float(c.get("v") or 0.0) for c in before) / days
    if average <= 0:
        return False
    return last >= mult * average


def on_candle(candle, portfolio, config):
    cfg = _config(config)
    candles = _candles()
    if len(candles) < 3:
        hold()
        return

    per_day = _bars_per_day(candles)
    entry_bars = cfg["entry_days"] * per_day
    exit_bars = cfg["exit_days"] * per_day
    atr_bars = cfg["atr_days"] * per_day
    if len(candles) < max(entry_bars, exit_bars, atr_bars) + 1:
        hold()
        return

    last_close = float(candles[-1]["c"])

    if getattr(portfolio, "has_position", False):
        prior = candles[-exit_bars - 1:-1]
        side = getattr(portfolio, "side", None)
        if side == "BUY" and last_close < min(float(c["l"]) for c in prior):
            close()
        elif side == "SELL" and last_close > max(float(c["h"]) for c in prior):
            close()
        else:
            hold()
        return

    prior = candles[-entry_bars - 1:-1]
    upper = max(float(c["h"]) for c in prior)
    lower = min(float(c["l"]) for c in prior)
    if last_close <= upper and last_close >= lower:
        hold()
        return
    if not volume_confirmed(candles, cfg["volume_days"], per_day, cfg["volume_mult"]):
        hold()
        return
    n = _daily_n(candles, cfg["atr_days"], per_day)
    if last_close > upper:
        if n > 0:
            set_sl(price=last_close - cfg["stop_n"] * n)
        buy()
        return
    if n > 0:
        set_sl(price=last_close + cfg["stop_n"] * n)
    sell()
