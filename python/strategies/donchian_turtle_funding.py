# name: Donchian Turtle + Funding Crowding Filter
# desc: EXP-022 turtle kurali aynen; long kirilim fonlama yillik oranı esigin ustundeyse, short altindaysa alinmaz (EXP-037)
# author: NexusTrade
# version: 1.0
#
# donchian_turtle_ls.py'nin (EXP-022, EXP-023 paper testinin dosyasi; degismiyor) kopyasi, tek fark giris
# filtresi:
# - Fonlama: her mumun `fr` alani, mumun (acilis, kapanis] araligindaki fonlama oranlarinin toplami (deney
#   raporu `--funding=historical` ile ekler; funding_carry.py ile ayni okuma).
# - Yillik oran: son `funding_days` gunluk mumlarin `fr` ortalamasi x yildaki mum sayisi x 100. Binance'in
#   taban fonlamasi 8 saatte %0,01, yani yilda ~%10,95.
# - Long kirilim, yillik oran >= `funding_max_apr` ise alinmaz (long tarafi kalabalik, fonlama oduyor);
#   short kirilim, yillik oran <= -`funding_max_apr` ise alinmaz. Alinmayan kirilimdan sonra fiyat kanalin
#   disinda kalip filtre acilinca giris olur (her mum yeniden bakilir).
# - Penceredeki son `funding_days` gunun herhangi bir mumunda `fr` yoksa filtre uygulanmaz (turtle aynen).
# - Cikis, stop ve N hesabi turtle ile ayni; filtre acik pozisyona dokunmaz.

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000
YEAR_MS = 365 * DAY_MS


def initialize():
    return {
        "entry_days": 20,
        "exit_days": 10,
        "atr_days": 20,
        "stop_n": 2.0,
        "funding_days": 3,
        "funding_max_apr": 50.0,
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
    cfg["funding_days"] = max(1, int(round(_to_float(cfg.get("funding_days"), 3))))
    cfg["funding_max_apr"] = abs(_to_float(cfg.get("funding_max_apr"), 50.0))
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


def funding_apr(candles, bars):
    """Son `bars` mumun yillik fonlama orani (%); herhangi bir mumda `fr` yoksa None."""
    if bars < 1 or len(candles) < max(2, bars):
        return None
    rates = [c.get("fr") for c in candles[-bars:]]
    if any(rate is None for rate in rates):
        return None
    step = bar_interval_ms(candles)
    if step <= 0:
        return None
    return sum(float(rate) for rate in rates) / bars * (YEAR_MS / step) * 100.0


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
    apr = funding_apr(candles, cfg["funding_days"] * per_day)
    limit = cfg["funding_max_apr"]
    if last_close > upper:
        if apr is not None and apr >= limit:
            hold()
            return
        n = _daily_n(candles, cfg["atr_days"], per_day)
        if n > 0:
            set_sl(price=last_close - cfg["stop_n"] * n)
        buy()
        return
    if apr is not None and apr <= -limit:
        hold()
        return
    n = _daily_n(candles, cfg["atr_days"], per_day)
    if n > 0:
        set_sl(price=last_close + cfg["stop_n"] * n)
    sell()
