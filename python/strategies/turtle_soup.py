# name: Turtle Soup Long/Short
# desc: Fiyat onceki N gunun en dusugunun altina inip kanalin icine kapanirsa long, en yuksegin ustune cikip iceri kapanirsa short; onceki uc en az P gun once; stop sinyal mumunun ucu (en az 0,5N); H gun sonra cikis (EXP-043)
# author: NexusTrade
# version: 1.0
#
# Linda Raschke'nin "turtle soup" kurali (Street Smarts, 1995) mum kapanislarina uyarlanmis: turtle'in kanal
# kirilimini tersine alir (basarisiz kirilim).
# - Long kurulumu: sinyal mumunun en dusugu onceki `entry_days` gunun (sinyal mumu haric) en dusugunun altinda,
#   kapanisi o seviyenin ustunde; o en dusuk en az `prior_days` gun once yapilmis (yas: o mumdan sinyal mumuna
#   kadar mum sayisi; esitlikte en yakin mum). Short tersi. Ayni mumda ikisi birden olursa giris yok.
# - Gunler mum araligindan mum sayisina cevrilir (4h: 6 mum = 1 gun; 1d: 1 mum).
# - Giris sonraki acilista. Stop: sinyal mumunun en dusugu (kurulum geregi son `entry_days` gunun da en dusugu), ama
#   kapanistan en az `min_stop_n` x N uzakta (N: turtle'daki gibi son `atr_days` gunluk esdeger gercek aralik);
#   short tersi. Stop sinyal mumunda bir kez konur, tasinmaz. Kar hedefi yok. Motor, giris fiyati stopun
#   otesindeyse stopu kabul etmez (risk boyutlamasinda islem acilmaz).
# - Cikis: giris mumu dahil `hold_days` gunluk mum dolunca kapanista kapat (sonraki acilista cikar), ya da stop.
#   Pozisyonun yasi motorun verdigi `portfolio.entry_time`'dan (giris mumunun acilis zamani) pencerede sayilir;
#   motor vermezse zaman cikisi yok.
# - Pozisyondayken tek karar cikistir.

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000


def initialize():
    return {
        "entry_days": 20,
        "prior_days": 4,
        "hold_days": 3,
        "atr_days": 20,
        "min_stop_n": 0.5,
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
    cfg["prior_days"] = max(1, int(round(_to_float(cfg.get("prior_days"), 4))))
    cfg["hold_days"] = max(1, int(round(_to_float(cfg.get("hold_days"), 3))))
    cfg["atr_days"] = max(1, int(round(_to_float(cfg.get("atr_days"), 20))))
    cfg["min_stop_n"] = max(0.0, _to_float(cfg.get("min_stop_n"), 0.5))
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


def _age(values, extreme):
    """Uc degerin en yakin goruldugu mumdan sinyal mumuna kadar mum sayisi (son mum 1)."""
    last = max(i for i, value in enumerate(values) if value == extreme)
    return len(values) - last


def on_candle(candle, portfolio, config):
    cfg = _config(config)
    candles = _candles()
    if len(candles) < 3:
        hold()
        return

    per_day = _bars_per_day(candles)
    entry_bars = cfg["entry_days"] * per_day
    atr_bars = cfg["atr_days"] * per_day
    if len(candles) < max(entry_bars, atr_bars) + 1:
        hold()
        return

    if getattr(portfolio, "has_position", False):
        entry_time = getattr(portfolio, "entry_time", None)
        if entry_time is not None:
            held = sum(1 for c in candles if int(c["t"]) >= int(entry_time))
            if held >= cfg["hold_days"] * per_day:
                close()
                return
        hold()
        return

    last = candles[-1]
    last_close = float(last["c"])
    prior = candles[-entry_bars - 1:-1]
    lows = [float(c["l"]) for c in prior]
    highs = [float(c["h"]) for c in prior]
    prior_low = min(lows)
    prior_high = max(highs)
    min_age = cfg["prior_days"] * per_day
    long_setup = float(last["l"]) < prior_low < last_close and _age(lows, prior_low) >= min_age
    short_setup = float(last["h"]) > prior_high > last_close and _age(highs, prior_high) >= min_age
    if long_setup == short_setup:
        hold()
        return

    n = _daily_n(candles, cfg["atr_days"], per_day)
    if long_setup:
        set_sl(price=min(float(last["l"]), last_close - cfg["min_stop_n"] * n))
        buy()
        return
    set_sl(price=max(float(last["h"]), last_close + cfg["min_stop_n"] * n))
    sell()
