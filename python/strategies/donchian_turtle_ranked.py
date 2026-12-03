# name: Donchian Turtle Ranked
# desc: EXP-022 turtle kurali + aday puani: girisin son 20 gundeki hareketi N cinsinden (EXP-034); portfoy yer azken guclu adayi secer
# author: NexusTrade
# version: 1.0
#
# Giris, cikis ve ilk stop donchian_turtle_ls.py 1.0 ile ayni (o dosya EXP-023 paper'inda calistigi icin
# degistirilmedi). Eklenen tek sey giris sinyalindeki puan:
# - quality = yon x (son kapanis - `entry_days` gun onceki kapanis) / N; yon long +1, short -1.
#   `entry_days` gun onceki kapanis: son mumdan `entry_days` x per_day mum once, yani kanalin ilk mumunun
#   kapanisi. Kirilimda puan hep arti (o kapanis kanalin icinde).
# - Puan `set_meta(quality=...)` ile verilir; portfoy `--score=quality` ile ayni mumdaki adaylari buna gore
#   siralar (esitlikte sembol adi). Tek sembolde ve yer bol iken islemler turtle ile ayni.
# - Pencere ihtiyaci degismedi: en fazla max(entry, exit, atr) gun + 1 mum.

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000


def initialize():
    return {
        "entry_days": 20,
        "exit_days": 10,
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
    cfg["entry_days"] = max(2, int(round(_to_float(cfg.get("entry_days"), 20))))
    cfg["exit_days"] = max(1, int(round(_to_float(cfg.get("exit_days"), 10))))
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
    if last_close > upper:
        n = _daily_n(candles, cfg["atr_days"], per_day)
        if n > 0:
            set_sl(price=last_close - cfg["stop_n"] * n)
            set_meta(quality=(last_close - float(candles[-entry_bars - 1]["c"])) / n)
        buy()
        return
    if last_close < lower:
        n = _daily_n(candles, cfg["atr_days"], per_day)
        if n > 0:
            set_sl(price=last_close + cfg["stop_n"] * n)
            set_meta(quality=(float(candles[-entry_bars - 1]["c"]) - last_close) / n)
        sell()
        return

    hold()
