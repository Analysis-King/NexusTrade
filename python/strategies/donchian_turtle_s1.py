# name: Donchian Turtle System 1
# desc: Turtle System 1 yazildigi gibi: son kirilim kazandiysa yeni 20 gunluk kirilim alinmaz; 55 gunluk kirilim her zaman alinir (EXP-055)
# author: NexusTrade
# version: 1.0
#
# donchian_turtle_ls 1.0'in kurallari (20 / 10 gun, stop 2N, sinyal kapanista, islem sonraki acilista) + System 1
# filtresi (Curtis Faith, Way of the Turtle):
# - Son kirilim: alinsin alinmasin her kirilim bir "varsayimsal islem" baslatir. Varsayimsal islem gercek kurallarla
#   yurur: sinyal mumunun kapanisinda karar, sonraki acilista giris; stop sinyal kapanisindan stop_n x N, giris mumunda
#   da mum icinde islenir (bosluk varsa acilistan); kapanis exit_days gunluk ters kanali kirarsa sonraki acilista cikis.
#   Varsayimsal islem acikken ayni yondeki yeni yuksek / dusuk yeni kirilim degildir. Kazanc: cikis fiyati giristen
#   islem yonunde iyi (maliyetsiz).
# - Pozisyon yokken: kapanis entry_days kanalini kirarsa ve karar aninda tamamlanmis son varsayimsal islem kazanc
#   degilse (ya da hic yoksa) giris. Kapanis failsafe_days kanalini kirarsa filtreye bakilmadan giris.
# - Varsayimsal islemler stratejiye verilen pencerenin ilk mumundan baslayarak hesaplanir (durum tutulmaz).
#   Deney raporunda `--allow-short-window` ile: yeni sembol ilk min_days gun bekler (EXP-038'deki 30 mumluk pencere
#   kuralinin karsiligi), sonra elindeki mumlarla calisir.
# - Pozisyondayken tek karar cikis (donchian_turtle_ls ile ayni).

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000


def initialize():
    return {
        "entry_days": 20,
        "exit_days": 10,
        "atr_days": 20,
        "stop_n": 2.0,
        "failsafe_days": 55,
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
    cfg["failsafe_days"] = max(2, int(round(_to_float(cfg.get("failsafe_days"), 55))))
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


def _daily_n(candles, days, per_day, end=None):
    """Son `days` gunluk esdeger grubun gercek araliginin ortalamasi (grup `per_day` mum, sondan hizali, `end` haric)."""
    end = len(candles) if end is None else end
    ranges = []
    for group in range(days):
        stop = end - per_day * group
        start = stop - per_day
        prev_close = float(candles[start - 1]["c"])
        high = max(float(c["h"]) for c in candles[start:stop])
        low = min(float(c["l"]) for c in candles[start:stop])
        ranges.append(max(high, prev_close) - min(low, prev_close))
    return sum(ranges) / len(ranges)


def _last_breakout_won(candles, cfg, per_day):
    """Son mumun kapanisindaki kararda tamamlanmis son varsayimsal islemin kazanc olup olmadigi (yoksa False)."""
    entry_bars = cfg["entry_days"] * per_day
    exit_bars = cfg["exit_days"] * per_day
    need = max(entry_bars, exit_bars, cfg["atr_days"] * per_day)
    last = len(candles) - 1
    trade = None          # {'side': 1 | -1, 'entry': fiyat ya da None (bekliyor), 'stop': fiyat}
    pending_exit = False
    won = False
    for j in range(last + 1):
        bar = candles[j]
        o, h, l, c = float(bar["o"]), float(bar["h"]), float(bar["l"]), float(bar["c"])
        if trade is not None and pending_exit:
            won = (o - trade["entry"]) * trade["side"] > 0
            trade, pending_exit = None, False
        if trade is not None and trade["entry"] is None:
            trade["entry"] = o
        if trade is not None:
            if trade["side"] == 1 and l <= trade["stop"]:
                won = (min(o, trade["stop"]) - trade["entry"]) > 0
                trade = None
            elif trade["side"] == -1 and h >= trade["stop"]:
                won = (trade["entry"] - max(o, trade["stop"])) > 0
                trade = None
        if j == last:
            break
        if trade is not None:
            prior = candles[j - exit_bars:j]
            if trade["side"] == 1 and c < min(float(x["l"]) for x in prior):
                pending_exit = True
            elif trade["side"] == -1 and c > max(float(x["h"]) for x in prior):
                pending_exit = True
            continue
        if j < need:
            continue
        prior = candles[j - entry_bars:j]
        if c > max(float(x["h"]) for x in prior):
            n = _daily_n(candles, cfg["atr_days"], per_day, end=j + 1)
            trade = {"side": 1, "entry": None, "stop": c - cfg["stop_n"] * n}
        elif c < min(float(x["l"]) for x in prior):
            n = _daily_n(candles, cfg["atr_days"], per_day, end=j + 1)
            trade = {"side": -1, "entry": None, "stop": c + cfg["stop_n"] * n}
    return won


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

    prior = candles[-entry_bars - 1:-1]
    up = last_close > max(float(c["h"]) for c in prior)
    down = last_close < min(float(c["l"]) for c in prior)
    if not up and not down:
        hold()
        return
    fs_bars = cfg["failsafe_days"] * per_day
    failsafe = False
    if len(candles) >= fs_bars + 1:
        fs_prior = candles[-fs_bars - 1:-1]
        failsafe = (up and last_close > max(float(c["h"]) for c in fs_prior)) or \
            (down and last_close < min(float(c["l"]) for c in fs_prior))
    if not failsafe and _last_breakout_won(candles, cfg, per_day):
        hold()
        return
    n = _daily_n(candles, cfg["atr_days"], per_day)
    if up:
        if n > 0:
            set_sl(price=last_close - cfg["stop_n"] * n)
        buy()
        return
    if n > 0:
        set_sl(price=last_close + cfg["stop_n"] * n)
    sell()
