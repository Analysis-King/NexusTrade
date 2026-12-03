# name: Donchian Turtle Pyramid
# desc: EXP-022 turtle kurali + klasik turtle eklemesi: fiyat son birimin girisinden 0,5N lehte gidince bir birim daha, en fazla 4 birim; stop butun birimler icin son eklemenin 2N gerisi (EXP-031)
# author: NexusTrade
# version: 1.0
#
# Giris, cikis ve ilk stop donchian_turtle_ls.py 1.0 ile ayni (o dosya EXP-023 paper'inda calistigi icin
# degistirilmedi; bu kopya ona ekleme kuralini ekler):
# - Giris: kapanis onceki `entry_days` gunun en yuksegini kirinca long, en dusugunu kirinca short; islem
#   sonraki acilista. Ilk stop sinyal kapanisi -/+ stop_n x N.
# - Cikis: ters yonde `exit_days` gunluk kanal kirilinca sonraki acilista; butun birimler birlikte.
# - N: girisin sinyal mumundaki gunluk esdeger ortalama gercek aralik (donchian_turtle_ls ile ayni hesap).
#   Girisin meta'sina yazilir; eklemeler ayni N'yi kullanir (klasik kural).
# Ekleme (pyramiding):
# - Pozisyondayken cikis yoksa ve birim sayisi `max_units`'ten azsa: long'da kapanis >= son birimin girisi
#   (kayma dahil dolum fiyati) + add_n x N ise bir birim daha (short'ta aynasi). Ekleme sonraki acilista.
# - Eklemenin stopu sinyal kapanisi -/+ stop_n x N; ekleme olunca butun birimlerin stopu bu olur.
# - Ekleme yer bekler (her birim portfoyde bir yer). Yer yoksa ekleme olmaz, stop tasinmaz; kosul
#   surdukce sonraki mumlarda yeniden denenir.
# - Sadece portfoy cekirdeginde (portfolio_core `_add_unit`); tek sembollu `backtest` eklemeyi bilmez.

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000


def initialize():
    return {
        "entry_days": 20,
        "exit_days": 10,
        "atr_days": 20,
        "stop_n": 2.0,
        "add_n": 0.5,
        "max_units": 4,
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
    cfg["add_n"] = max(0.05, _to_float(cfg.get("add_n"), 0.5))
    cfg["max_units"] = max(1, int(round(_to_float(cfg.get("max_units"), 4))))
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


def _entry_n(portfolio, candles, cfg, per_day):
    meta = getattr(portfolio, "entry_meta", None) or {}
    n = _to_float(meta.get("n"), 0.0)
    if n > 0:
        return n
    return _daily_n(candles, cfg["atr_days"], per_day)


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
        units = int(getattr(portfolio, "units", 0) or 1)
        last_entry = _to_float(getattr(portfolio, "last_entry", None), 0.0)
        if units < cfg["max_units"] and last_entry > 0:
            n = _entry_n(portfolio, candles, cfg, per_day)
            if side == "BUY" and last_close >= last_entry + cfg["add_n"] * n:
                set_sl(price=last_close - cfg["stop_n"] * n)
                set_meta(pyramid=True)
                buy()
                return
            if side == "SELL" and last_close <= last_entry - cfg["add_n"] * n:
                set_sl(price=last_close + cfg["stop_n"] * n)
                set_meta(pyramid=True)
                sell()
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
            set_meta(n=n)
        buy()
        return
    if last_close < lower:
        n = _daily_n(candles, cfg["atr_days"], per_day)
        if n > 0:
            set_sl(price=last_close + cfg["stop_n"] * n)
            set_meta(n=n)
        sell()
        return

    hold()
