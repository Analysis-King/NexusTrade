# name: RSI2 Trend Pullback
# desc: Connors RSI(2): 200 gunluk ortalamanin ustunde RSI(2) < 10 ise long, altinda RSI(2) > 90 ise short; 5 gunluk ortalamayi gecince cikis (EXP-035)
# author: NexusTrade
# version: 1.0
#
# Larry Connors ve Cesar Alvarez, *Short Term Trading Strategies That Work* (2008), RSI(2) kurali; parametreler
# oradan, bu verilerde ayarlanmadi. Gunluk mumla:
# - Trend: kapanis > 200 gunluk basit ortalama ise sadece long, < ise sadece short.
# - Giris: RSI(2) < `rsi_low` (10) long, > `rsi_high` (90) short; sinyal kapanista, islem sonraki acilista.
# - Cikis: long'da kapanis > 5 gunluk basit ortalama, short'ta kapanis < 5 gunluk ortalama (kapanista; sonraki
#   acilista kapanir).
# - Kitapta stop yok. Risk bazli buyukluk icin stop: giris sinyalinde kapanis -/+ `stop_n` x N (N: 20 gunluk
#   ortalama gercek aralik), bir kez konur, tasinmaz.
# - RSI Wilder'in yontemiyle: ilk ortalama kazanc / kayip penceredeki ilk `rsi_days` degisimin ortalamasi, sonra
#   ort = (ort x (n - 1) + yeni) / n. Pencere uzun oldugu icin baslangicin etkisi yok (n = 2'de her mumda yariya iner).
# - Sadece gunluk mum (1d) icin yazildi; baska periyotta gunler mum sayisi sayilir.

def initialize():
    return {
        "trend_days": 200,
        "exit_days": 5,
        "rsi_days": 2,
        "rsi_low": 10.0,
        "rsi_high": 90.0,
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
    cfg["trend_days"] = max(2, int(round(_to_float(cfg.get("trend_days"), 200))))
    cfg["exit_days"] = max(1, int(round(_to_float(cfg.get("exit_days"), 5))))
    cfg["rsi_days"] = max(1, int(round(_to_float(cfg.get("rsi_days"), 2))))
    cfg["rsi_low"] = _to_float(cfg.get("rsi_low"), 10.0)
    cfg["rsi_high"] = _to_float(cfg.get("rsi_high"), 90.0)
    cfg["atr_days"] = max(1, int(round(_to_float(cfg.get("atr_days"), 20))))
    cfg["stop_n"] = max(0.1, _to_float(cfg.get("stop_n"), 3.0))
    return cfg


def _candles():
    try:
        return indicators.candles()
    except Exception:
        return []


def _rsi(closes, days):
    changes = [b - a for a, b in zip(closes, closes[1:])]
    if len(changes) < days:
        return None
    gain = sum(max(0.0, x) for x in changes[:days]) / days
    loss = sum(max(0.0, -x) for x in changes[:days]) / days
    for x in changes[days:]:
        gain = (gain * (days - 1) + max(0.0, x)) / days
        loss = (loss * (days - 1) + max(0.0, -x)) / days
    if loss == 0:
        return 100.0 if gain > 0 else 50.0
    return 100.0 - 100.0 / (1.0 + gain / loss)


def _atr(candles, days):
    ranges = []
    for i in range(len(candles) - days, len(candles)):
        prev = float(candles[i - 1]["c"])
        ranges.append(max(float(candles[i]["h"]), prev) - min(float(candles[i]["l"]), prev))
    return sum(ranges) / days


def on_candle(candle, portfolio, config):
    cfg = _config(config)
    candles = _candles()
    need = max(cfg["trend_days"], cfg["exit_days"], cfg["atr_days"] + 1, cfg["rsi_days"] + 1)
    if len(candles) < need:
        hold()
        return
    closes = [float(c["c"]) for c in candles]
    last = closes[-1]

    if getattr(portfolio, "has_position", False):
        exit_ma = sum(closes[-cfg["exit_days"]:]) / cfg["exit_days"]
        side = getattr(portfolio, "side", None)
        if (side == "BUY" and last > exit_ma) or (side == "SELL" and last < exit_ma):
            close()
        else:
            hold()
        return

    trend_ma = sum(closes[-cfg["trend_days"]:]) / cfg["trend_days"]
    rsi = _rsi(closes, cfg["rsi_days"])
    if rsi is None:
        hold()
        return
    if last > trend_ma and rsi < cfg["rsi_low"]:
        n = _atr(candles, cfg["atr_days"])
        if n > 0:
            set_sl(price=last - cfg["stop_n"] * n)
        buy()
        return
    if last < trend_ma and rsi > cfg["rsi_high"]:
        n = _atr(candles, cfg["atr_days"])
        if n > 0:
            set_sl(price=last + cfg["stop_n"] * n)
        sell()
        return
    hold()
