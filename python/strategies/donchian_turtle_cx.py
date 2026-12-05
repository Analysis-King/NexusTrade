# name: Donchian Turtle Long/Short + Doruk Cikisi
# desc: donchian_turtle_ls 1.0 + doruk cikisi: pozisyon yonunde son bir gunluk kapanis hareketi cx_n x N'yi gecerse kapanista cikis (EXP-086)
# author: NexusTrade
# version: 1.0
#
# Klasik "turtle" kurali (System 1, filtresiz): giris 20 gunluk kanal kirilimi, cikis 10 gunluk ters
# kanal, ilk stop 2N (N: 20 gunluk ortalama gercek aralik). Kar hedefi yok.
# - Gunler mum araligindan mum sayisina cevrilir (4h: 6 mum = 1 gun; 1d: 1 mum).
# - Kanallar sinyal mumunu icermez: onceki N gunun en yuksegi / en dusugu. Sinyal kapanista, islem sonraki
#   acilista.
# - N gunluk esdeger araliklarla hesaplanir: son mumlar sondan hizali, gunluk mum sayisi kadar gruplara
#   bolunur; her grubun gercek araligi bir onceki grubun kapanisina gore alinir. 1d mumda bu klasik
#   20 gunluk ATR'dir.
# - Pozisyondayken tek karar cikistir; ayni mumda ters yone gecis yok (yeni giris yeni bir kirilim ister).
# - Stop girisin sinyal mumunda bir kez konur, sonra tasinmaz.
# - Sonuc stratejiye verilen pencerenin uzunluguna bagli degil (paper'daki 500 mumluk pencere ile tum
#   gecmis ayni islemleri verir).

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000


def initialize():
    return {
        "entry_days": 20,
        "exit_days": 10,
        "atr_days": 20,
        "stop_n": 2.0,
        "cx_n": 3.0,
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
    cfg["cx_n"] = max(0.1, _to_float(cfg.get("cx_n"), 3.0))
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
            return
        if side == "SELL" and last_close > max(float(c["h"]) for c in prior):
            close()
            return
        # Doruk cikisi: son bir gunun (per_day mum, sira ile) kapanistan kapanisa hareketi pozisyon yonunde
        # cx_n x N'yi gecerse kapanista karar, sonraki acilista cikis.
        n = _daily_n(candles, cfg["atr_days"], per_day)
        move = last_close - float(candles[-1 - per_day]["c"])
        if n > 0 and ((side == "BUY" and move >= cfg["cx_n"] * n) or (side == "SELL" and -move >= cfg["cx_n"] * n)):
            close()
            return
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
