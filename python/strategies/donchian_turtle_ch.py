# name: Donchian Turtle Chandelier
# desc: donchian_turtle_ls 1.0 + chandelier cikisi: kapanis son 22 gunun en yuksegi - 3N altina inince (short'ta en dusugu + 3N ustune cikinca) cikis (EXP-063)
# author: NexusTrade
# version: 1.0
#
# EXP-063: donchian_turtle_ls 1.0'in aynisi, tek fark pozisyondayken ikinci bir cikis kosulu (chandelier,
# Chuck LeBeau): long'da kapanis < son `ch_days` gunun (sinyal mumu dahil) en yuksegi - `ch_n` x N ise, short'ta
# kapanis > en dusugu + `ch_n` x N ise kapanista karar, sonraki acilista cikis. N girisle ayni (20 gunluk). Kanal
# cikisi ve ilk stop aynen duruyor; hangisi once gelirse. Isinma suresi turtle'la ayni (pencere ch_days'ten
# kisaysa chandelier eldeki mumlarla).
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
        "ch_days": 22,
        "ch_n": 3.0,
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
    cfg["ch_days"] = max(1, int(round(_to_float(cfg.get("ch_days"), 22))))
    cfg["ch_n"] = max(0.1, _to_float(cfg.get("ch_n"), 3.0))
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
    ch_bars = cfg["ch_days"] * per_day
    if len(candles) < max(entry_bars, exit_bars, atr_bars) + 1:
        hold()
        return

    last_close = float(candles[-1]["c"])

    if getattr(portfolio, "has_position", False):
        prior = candles[-exit_bars - 1:-1]
        side = getattr(portfolio, "side", None)
        recent = candles[-ch_bars:]
        if side == "BUY":
            n = _daily_n(candles, cfg["atr_days"], per_day)
            chandelier = max(float(c["h"]) for c in recent) - cfg["ch_n"] * n
            if last_close < min(float(c["l"]) for c in prior) or last_close < chandelier:
                close()
                return
        elif side == "SELL":
            n = _daily_n(candles, cfg["atr_days"], per_day)
            chandelier = min(float(c["l"]) for c in recent) + cfg["ch_n"] * n
            if last_close > max(float(c["h"]) for c in prior) or last_close > chandelier:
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
