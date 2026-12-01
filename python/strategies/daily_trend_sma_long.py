# name: Daily Trend SMA Long
# desc: Kapanis N mumluk SMA'yi yukari kesince long, SMA'nin altinda kapaninca cikis; ilk stop k ATR (EXP-021)
# author: NexusTrade
# version: 1.0
#
# Sadece long; spotta kaldiracsiz uygulanabilir. Kar hedefi yok: cikis SMA'nin altinda kapanis ya da ilk
# stop. Stop girisin sinyal mumunda bir kez konur, sonra tasinmaz. SMA ve ATR son N mumun basit
# ortalamasi; sonuc stratejiye verilen pencerenin uzunluguna bagli degil (paper'daki 500 mumluk pencere
# ile tum gecmis ayni islemleri verir).


def initialize():
    return {
        "sma_period": 100,
        "atr_period": 14,
        "stop_atr": 3.0,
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
    cfg["sma_period"] = max(2, int(round(_to_float(cfg.get("sma_period"), 100))))
    cfg["atr_period"] = max(1, int(round(_to_float(cfg.get("atr_period"), 14))))
    cfg["stop_atr"] = max(0.1, _to_float(cfg.get("stop_atr"), 3.0))
    return cfg


def _candles():
    try:
        return indicators.candles()
    except Exception:
        return []


def _mean(values):
    return sum(values) / len(values)


def _atr(candles, period):
    """Son `period` mumun gercek araliginin basit ortalamasi."""
    ranges = []
    for idx in range(len(candles) - period, len(candles)):
        high = float(candles[idx]["h"])
        low = float(candles[idx]["l"])
        prev_close = float(candles[idx - 1]["c"])
        ranges.append(max(high - low, abs(high - prev_close), abs(low - prev_close)))
    return _mean(ranges)


def on_candle(candle, portfolio, config):
    cfg = _config(config)
    candles = _candles()
    period = cfg["sma_period"]
    if len(candles) < max(period, cfg["atr_period"]) + 2:
        hold()
        return

    closes = [float(c["c"]) for c in candles]
    last_close = closes[-1]
    sma_now = _mean(closes[-period:])
    sma_prev = _mean(closes[-period - 1:-1])

    if getattr(portfolio, "has_position", False):
        if getattr(portfolio, "side", None) == "BUY" and last_close < sma_now:
            close()
        else:
            hold()
        return

    if closes[-2] <= sma_prev and last_close > sma_now:
        atr = _atr(candles, cfg["atr_period"])
        if atr > 0:
            set_sl(price=last_close - cfg["stop_atr"] * atr)
        buy()
        return

    hold()
