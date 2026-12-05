# name: Ikili Momentum (piyasa rejimi + sembol arasi, yalniz long, haftalik)
# desc: Pazartesi 00:00 UTC kapanisinda piyasa endeksi son L gunde yukseldiyse ve sembolun piyasaya gore log getirisi (RS) pozitifse long; puan RS; pazartesiden bir mum once cikis (EXP-088)
# author: NexusTrade
# version: 1.0
#
# xs_momentum 1.0'in (EXP-046) yalniz long, piyasa rejimi kapili hali (Antonacci'nin ikili momentumu: mutlak +
# goreli). Strateji sadece kendi sembolunu gorur; secimi portfoy cekirdegi yapar: adaylar puana gore siralanir
# (`--score=quality`), 10 pozisyonla piyasaya gore en guclu 10 sembol long.
# - Piyasa: her mumun `mkt` alani, testteki sembollerin esit agirlikli log endeksi, mumun kapanisinda (deney
#   raporu `--market-index` ile ekler). `mkt` yoksa strateji islem yapmaz.
# - M = mkt_t - mkt_{t-L}; RS = ln(c_t / c_{t-L}) - M; L = `lookback_days` gun (4h'de 6 mum = 1 gun). t-L mumu tam L
#   gun once olmali: aradaki veri boslugunda giris yok.
# - Giris: pozisyon yokken, kapanisi pazartesi 00:00 UTC olan mumda M > 0 ve RS > 0 ise long (sonraki acilista;
#   sembolun kendi getirisi RS + M > 0). Puan (`quality`) RS. Short yok.
# - Ilk stop: sinyal kapanisindan `stop_n` x N (N: turtle'daki gibi `atr_days` gunluk esdeger gercek aralik);
#   tasinmaz. Kar hedefi yok.
# - Cikis: pozisyondayken kapanisi pazartesi 00:00'dan bir mum once olan mumda (4h'de pazar 20:00) karar, sonraki
#   acilista cikis. Boylece pazartesi kapanisinda butun yerler bos ve her hafta yeniden secilir. Cikis mumu eksikse
#   (veri boslugu) pozisyon sonraki haftanin cikis mumuna kadar tasinir.
# - Strateji durum tutmaz: her karar mum penceresinden.

import math

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000
WEEK_MS = 7 * DAY_MS
# 1970-01-01 persembe: pazartesi 00:00 UTC, haftanin (epoch'tan 7 gunluk dilimler) 4. gunu.
MONDAY_MS = 4 * DAY_MS


def initialize():
    return {
        "lookback_days": 14,
        "atr_days": 20,
        "stop_n": 3.0,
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
    cfg["lookback_days"] = max(1, int(round(_to_float(cfg.get("lookback_days"), 14))))
    cfg["atr_days"] = max(1, int(round(_to_float(cfg.get("atr_days"), 20))))
    cfg["stop_n"] = max(0.1, _to_float(cfg.get("stop_n"), 3.0))
    return cfg


def _candles():
    try:
        return indicators.candles()
    except Exception:
        return []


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


def market_and_relative(candles, bars, step):
    """Son mumun `bars` mum onceki muma gore piyasa degisimi M ve piyasadan arindirilmis log getirisi RS; veri eksikse None."""
    if len(candles) < bars + 1:
        return None
    last = candles[-1]
    then = candles[-1 - bars]
    if int(last["t"]) - int(then["t"]) != bars * step:
        return None
    now_mkt = last.get("mkt")
    then_mkt = then.get("mkt")
    if now_mkt is None or then_mkt is None:
        return None
    now_close = float(last["c"])
    then_close = float(then["c"])
    if now_close <= 0 or then_close <= 0:
        return None
    m = float(now_mkt) - float(then_mkt)
    return m, math.log(now_close / then_close) - m


def on_candle(candle, portfolio, config):
    cfg = _config(config)
    candles = _candles()
    if len(candles) < 2:
        hold()
        return
    step = bar_interval_ms(candles)
    if step <= 0 or step >= WEEK_MS:
        hold()
        return
    close_time = int(candles[-1]["t"]) + step

    if getattr(portfolio, "has_position", False):
        if close_time % WEEK_MS == (MONDAY_MS - step) % WEEK_MS:
            close()
        else:
            hold()
        return

    if close_time % WEEK_MS != MONDAY_MS:
        hold()
        return
    per_day = max(1, int(round(DAY_MS / step))) if step < DAY_MS else 1
    lookback = cfg["lookback_days"] * per_day
    if len(candles) < max(lookback, cfg["atr_days"] * per_day) + 1:
        hold()
        return
    got = market_and_relative(candles, lookback, step)
    if got is None:
        hold()
        return
    m, rs = got
    if not (m > 0 and rs > 0):
        hold()
        return

    n = _daily_n(candles, cfg["atr_days"], per_day)
    last_close = float(candles[-1]["c"])
    set_meta(quality=rs, rs=round(rs, 6), mkt=round(m, 6))
    if n > 0:
        set_sl(price=last_close - cfg["stop_n"] * n)
    buy()
