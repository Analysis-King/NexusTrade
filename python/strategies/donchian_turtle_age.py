# name: Donchian Turtle Age
# desc: Turtle (20 / 10 gun, stop 2N) yalniz coinin yasi [min_age_days, max_age_days) araligindayken giris; cikis her yasta (EXP-054)
# author: NexusTrade
# version: 1.0
#
# donchian_turtle_ls 1.0'in kurallari aynen; tek fark giris kosulunda coinin yasi.
# - Yas: son mumun sembolun ilk mumundan sonraki sirasi (`len(candles) - 1`, mum araligindan gune cevrilir).
#   Deney raporunda `--allow-short-window` ile kullanilir (strateji sembolun ilk mumundan itibaren calisir) ve
#   pencere (`--history-bars`) max_age_days'ten uzun olmali: ilk mumu pencereden once olan sembolde yas hep pencere
#   kadar gorunur, yani "yasli".
# - Yeni sembol ilk min_days gun bekler (EXP-038'deki 30 mumluk pencere kuralinin karsiligi; cikis sinyali de yok).
# - Giris: yas >= min_age_days ve yas < max_age_days ise turtle girisi; pozisyon acildiktan sonra yas cikisi etkilemez.
# - Veri boslugu (--max-gap-hours) sembolun mumlarini bolerse yas bosluktan sonraki ilk mumdan sayilir.

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000


def initialize():
    return {
        "entry_days": 20,
        "exit_days": 10,
        "atr_days": 20,
        "stop_n": 2.0,
        "min_age_days": 0,
        "max_age_days": 365,
        "min_days": 30,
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
    cfg["min_age_days"] = max(0, int(round(_to_float(cfg.get("min_age_days"), 0))))
    cfg["max_age_days"] = max(1, int(round(_to_float(cfg.get("max_age_days"), 365))))
    cfg["min_days"] = max(1, int(round(_to_float(cfg.get("min_days"), 30))))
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
    if len(candles) < max(entry_bars, exit_bars, atr_bars) + 1 or len(candles) < cfg["min_days"] * per_day:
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

    age_bars = len(candles) - 1
    if age_bars < cfg["min_age_days"] * per_day or age_bars >= cfg["max_age_days"] * per_day:
        hold()
        return

    prior = candles[-entry_bars - 1:-1]
    upper = max(float(c["h"]) for c in prior)
    lower = min(float(c["l"]) for c in prior)
    if last_close > upper:
        n = _daily_n(candles, cfg["atr_days"], per_day)
        if n > 0:
            set_sl(price=last_close - cfg["stop_n"] * n)
        buy()
        return
    if last_close < lower:
        n = _daily_n(candles, cfg["atr_days"], per_day)
        if n > 0:
            set_sl(price=last_close + cfg["stop_n"] * n)
        sell()
        return

    hold()
