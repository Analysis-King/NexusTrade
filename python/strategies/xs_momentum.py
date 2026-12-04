# name: Kesitsel Momentum (piyasadan arindirilmis, haftalik)
# desc: Pazartesi 00:00 UTC kapanisinda son L gunun piyasaya gore log getirisi (RS) pozitifse long, negatifse short; puan |RS|; pazartesiden bir mum once cikis (EXP-046). signal=funding: son gunlerin fonlamasi evren medyaninin altindaysa long, ustundeyse short (EXP-047)
# author: NexusTrade
# version: 1.1
#
# Sembol arasi (kesitsel) momentum, piyasa yonunden arindirilmis. Strateji sadece kendi sembolunu gorur; secimi
# portfoy cekirdegi yapar: adaylar puana gore siralanir (`--score=quality`) ve yon siniri (`--max-side-positions`)
# iki yonu dengeler. 10 pozisyon ve yonde en fazla 5 ile piyasaya gore en guclu 5 sembol long, en zayif 5 short.
# - Piyasa: her mumun `mkt` alani, testteki sembollerin esit agirlikli log endeksi, mumun kapanisinda (deney
#   raporu `--market-index` ile ekler). `mkt` yoksa strateji islem yapmaz.
# - RS = ln(c_t / c_{t-L}) - (mkt_t - mkt_{t-L}); L = `lookback_days` gun (4h'de 6 mum = 1 gun). t-L mumu tam L gun
#   once olmali: aradaki veri boslugunda giris yok.
# - Giris: pozisyon yokken, kapanisi pazartesi 00:00 UTC olan mumda RS > 0 ise long, RS < 0 ise short (sonraki
#   acilista). Puan (`quality`) |RS|.
# - Ilk stop: sinyal kapanisindan `stop_n` x N (N: turtle'daki gibi `atr_days` gunluk esdeger gercek aralik);
#   tasinmaz. Kar hedefi yok.
# - Cikis: pozisyondayken kapanisi pazartesi 00:00'dan bir mum once olan mumda (4h'de pazar 20:00) karar, sonraki
#   acilista cikis. Boylece pazartesi kapanisinda butun yerler bos ve her hafta yeniden secilir. Cikis mumu eksikse
#   (veri boslugu) pozisyon sonraki haftanin cikis mumuna kadar tasinir.
# - Strateji durum tutmaz: her karar mum penceresinden.
#
# `signal` = "funding" (1.1, EXP-047): RS yerine sembol arasi fonlama. FR = son `funding_days` gunun (sinyal mumu dahil,
# 4h'de 7 gun = 42 mum) mumlarinda (fr - mfr) toplami: `fr` mumun (acilis, kapanis] araligindaki fonlama oranlarinin
# toplami (`--funding=historical`), `mfr` ayni mumda testteki sembollerin `fr` medyani (`--market-index`). Pencere
# kesintisiz olmali (ilk mum tam funding_days gun - 1 mum once) ve her mumda ikisi de olmali. FR < 0 (fonlama
# medyanin altinda) long, FR > 0 short, FR = 0 (ör. hep taban fonlamada) giris yok; puan |FR|. Iki bacak da medyana
# gore fonlama alir (tasima) ve kalabalik tarafin tersindedir. Takvim, stop ve cikis ayni. Varsayilan "momentum" (1.0
# ile ayni davranis).

import math

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000
WEEK_MS = 7 * DAY_MS
# 1970-01-01 persembe: pazartesi 00:00 UTC, haftanin (epoch'tan 7 gunluk dilimler) 4. gunu.
MONDAY_MS = 4 * DAY_MS
SIGNALS = ("momentum", "funding")


def initialize():
    return {
        "lookback_days": 14,
        "atr_days": 20,
        "stop_n": 3.0,
        "signal": "momentum",
        "funding_days": 7,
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
    cfg["funding_days"] = max(1, int(round(_to_float(cfg.get("funding_days"), 7))))
    if cfg.get("signal") not in SIGNALS:
        raise ValueError(f"Bilinmeyen signal: {cfg.get('signal')!r} ({', '.join(SIGNALS)})")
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


def relative_strength(candles, bars, step):
    """Son mumun `bars` mum onceki muma gore piyasadan arindirilmis log getirisi; veri eksikse None."""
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
    return math.log(now_close / then_close) - (float(now_mkt) - float(then_mkt))


def relative_funding(candles, bars, step):
    """Son `bars` mumda (sinyal mumu dahil) fonlamanin evren medyanindan farki toplami; veri eksikse None."""
    if len(candles) < bars:
        return None
    window = candles[-bars:]
    if int(window[-1]["t"]) - int(window[0]["t"]) != (bars - 1) * step:
        return None
    total = 0.0
    for c in window:
        fr = c.get("fr")
        mfr = c.get("mfr")
        if fr is None or mfr is None:
            return None
        total += float(fr) - float(mfr)
    return total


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
    if cfg["signal"] == "funding":
        lookback = cfg["funding_days"] * per_day
        if len(candles) < max(lookback, cfg["atr_days"] * per_day + 1):
            hold()
            return
        fr = relative_funding(candles, lookback, step)
        # Fonlamasi ortalamanin ustunde olan short: puanin isareti long yonu.
        edge = None if fr is None else -fr
        meta = None if fr is None else {"fr": round(fr, 8)}
    else:
        lookback = cfg["lookback_days"] * per_day
        if len(candles) < max(lookback, cfg["atr_days"] * per_day) + 1:
            hold()
            return
        edge = relative_strength(candles, lookback, step)
        meta = None if edge is None else {"rs": round(edge, 6)}
    if edge is None or edge == 0:
        hold()
        return

    n = _daily_n(candles, cfg["atr_days"], per_day)
    last_close = float(candles[-1]["c"])
    set_meta(quality=abs(edge), **meta)
    if edge > 0:
        if n > 0:
            set_sl(price=last_close - cfg["stop_n"] * n)
        buy()
        return
    if n > 0:
        set_sl(price=last_close + cfg["stop_n"] * n)
    sell()
