# name: Donchian Turtle Pullback Entry
# desc: Turtle kirilimi kovalanmaz: kapanis kirilim seviyesinin +-0,5N bandindaysa giris; uzaktaysa en fazla 3 gun geri cekilme beklenir; stop seviyenin 1,5N otesinde (EXP-073)
# author: NexusTrade
# version: 1.0
#
# EXP-073: donchian_turtle_ls 1.0'in cikisi (10 gunluk ters kanal) aynen; giris ve ilk stop farkli.
# - Kirilim (k mumu): kapanis_k, k'dan onceki `entry_days` gunun en yuksegini (long) / en dusugunu (short) asar.
#   Seviye L = o en yuksek / en dusuk; N_k = k mumunda (k dahil) turtle'in N'i.
# - Pozisyon yokken son `pb_days` gunun mumlarinda (sinyal mumu dahil) en son kirilim aranir (yon ne olursa olsun
#   en yeni olan). Long'da stop S = L - (stop_n - pb_n) x N_k; giris, sinyal mumunun kapanisi
#   L - pb_n x N_k ile L + pb_n x N_k arasindaysa ve k'dan sonraki mumlarin (sinyal mumu dahil) hicbirinin dibi S'ye
#   dokunmadiysa. Short'ta tersi. Kirilim mumunun kendisi bantta kapandiysa giris hemen (turtle gibi, stop en fazla
#   2N); uzakta kapandiysa geri cekilme beklenir, gelmezse islem yok.
# - Stop girisin sinyal mumunda bir kez konur, sonra tasinmaz; stopa dokunan kirilim bir daha alinmaz.
# - Varsayilanlar: 20 / 10 / 20 gun, stop_n 2,0, pb_days 3, pb_n 0,5. Pencere en az
#   pb_days x gunluk mum + max(entry, exit, atr + 1 gun) mum ister (4h, 24 gun komsusunda 169; ayar 200).
# - Sonuc pencerenin uzunluguna bagli degil.

from indicators.bars import bar_interval_ms

DAY_MS = 86_400_000


def initialize():
    return {
        "entry_days": 20,
        "exit_days": 10,
        "atr_days": 20,
        "stop_n": 2.0,
        "pb_days": 3,
        "pb_n": 0.5,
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
    cfg["pb_days"] = max(1, int(round(_to_float(cfg.get("pb_days"), 3))))
    cfg["pb_n"] = min(max(0.0, _to_float(cfg.get("pb_n"), 0.5)), cfg["stop_n"] - 0.1)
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


def _daily_n(candles, end, days, per_day):
    """candles[:end]'in son `days` gunluk esdeger grubunun gercek araligi ortalamasi (grup `per_day` mum)."""
    ranges = []
    for group in range(days):
        stop = end - per_day * group
        start = stop - per_day
        prev_close = float(candles[start - 1]["c"])
        high = max(float(c["h"]) for c in candles[start:stop])
        low = min(float(c["l"]) for c in candles[start:stop])
        ranges.append(max(high, prev_close) - min(low, prev_close))
    return sum(ranges) / len(ranges)


def _last_breakout(candles, first, entry_bars):
    """first..son arasinda en son kirilim mumu: (k, yon, seviye) ya da None."""
    for k in range(len(candles) - 1, first - 1, -1):
        prior = candles[k - entry_bars:k]
        close_k = float(candles[k]["c"])
        upper = max(float(c["h"]) for c in prior)
        if close_k > upper:
            return k, "long", upper
        lower = min(float(c["l"]) for c in prior)
        if close_k < lower:
            return k, "short", lower
    return None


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
    window = cfg["pb_days"] * per_day
    if len(candles) < window + max(entry_bars, exit_bars, atr_bars + per_day) + 1:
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

    found = _last_breakout(candles, len(candles) - window, entry_bars)
    if found is None:
        hold()
        return
    k, direction, level = found
    n = _daily_n(candles, k + 1, cfg["atr_days"], per_day)
    if n <= 0:
        hold()
        return
    band = cfg["pb_n"] * n
    after = candles[k + 1:]
    if direction == "long":
        stop = level - (cfg["stop_n"] - cfg["pb_n"]) * n
        if level - band <= last_close <= level + band and all(float(c["l"]) > stop for c in after):
            set_sl(price=stop)
            buy()
            return
    else:
        stop = level + (cfg["stop_n"] - cfg["pb_n"]) * n
        if level - band <= last_close <= level + band and all(float(c["h"]) < stop for c in after):
            set_sl(price=stop)
            sell()
            return
    hold()
