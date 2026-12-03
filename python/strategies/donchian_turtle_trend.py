# name: Donchian Turtle Trend Filter
# desc: EXP-022 turtle kurali + Clenow trend filtresi: 50 gunluk EMA 100 gunlugun ustundeyse sadece long, altindaysa sadece short girisi (EXP-032)
# author: NexusTrade
# version: 1.0
#
# Giris, cikis ve ilk stop donchian_turtle_ls.py 1.0 ile ayni (o dosya EXP-023 paper'inda calistigi icin
# degistirilmedi). Eklenen tek sey giris filtresi:
# - Gunluk kapanislar sondan hizali: son mumun kapanisi, `per_day` mum oncekinin kapanisi, ... (4h'de her 6. mum,
#   1d'de her mum). Pencerede en az `slow_days` x per_day + 1 mum yoksa giris yok.
# - EMA'lar bu gunluk kapanislarla, eskiden yeniye: ilk deger ilk kapanis, sonra
#   ema = ema + 2 / (gun + 1) x (kapanis - ema). Pencerede olan butun gunler kullanilir.
# - Long kirilim sadece hizli EMA > yavas EMA iken, short kirilim sadece hizli EMA < yavas EMA iken alinir.
# - Cikis ve stop filtreden bagimsiz (pozisyondayken filtreye bakilmaz).
# - EMA pencerenin uzunluguna bagli: backtest ve paper ayni sonucu ancak ayni pencereyle verir (EXP-032'de
#   `--history-bars=1200`, 200 gun).

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000


def initialize():
    return {
        "entry_days": 20,
        "exit_days": 10,
        "atr_days": 20,
        "stop_n": 2.0,
        "fast_days": 50,
        "slow_days": 100,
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
    cfg["fast_days"] = max(2, int(round(_to_float(cfg.get("fast_days"), 50))))
    cfg["slow_days"] = max(cfg["fast_days"] + 1, int(round(_to_float(cfg.get("slow_days"), 100))))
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


def _trend(candles, cfg, per_day):
    """+1 (hizli EMA > yavas), -1 (altinda), 0 (esit ya da yetersiz veri)."""
    if len(candles) < cfg["slow_days"] * per_day + 1:
        return 0
    closes = [float(c["c"]) for c in candles[::-1][::per_day]][::-1]
    fast = slow = closes[0]
    fast_k = 2.0 / (cfg["fast_days"] + 1)
    slow_k = 2.0 / (cfg["slow_days"] + 1)
    for close in closes[1:]:
        fast += fast_k * (close - fast)
        slow += slow_k * (close - slow)
    if fast > slow:
        return 1
    if fast < slow:
        return -1
    return 0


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
        if _trend(candles, cfg, per_day) <= 0:
            hold()
            return
        n = _daily_n(candles, cfg["atr_days"], per_day)
        if n > 0:
            set_sl(price=last_close - cfg["stop_n"] * n)
        buy()
        return
    if last_close < lower:
        if _trend(candles, cfg, per_day) >= 0:
            hold()
            return
        n = _daily_n(candles, cfg["atr_days"], per_day)
        if n > 0:
            set_sl(price=last_close + cfg["stop_n"] * n)
        sell()
        return

    hold()
