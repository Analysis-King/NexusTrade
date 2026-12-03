# name: Funding Carry
# desc: Delta-notr fonlama (EXP-027): son birkac mumun fonlamasi yillik esigin ustundeyse vadeli short + ayni adette spot long; fonlama dusunce cikis
# author: NexusTrade
# version: 1.0
#
# Vadeli short tarafi fonlama oranı pozitifken fonlama alir. Ayni adette spot long fiyat hareketini
# dengeler; getiri fiyat tahmininden degil fonlama odemesinden gelir. Spot bacagini portfoy cekirdegi
# acar (`hedge: spot`; deney raporunda `--hedge=spot`); strateji sadece vadeli short sinyali verir.
# - Fonlama: her mumun `fr` alani, mumun (acilis, kapanis] araligindaki fonlama oranlarinin toplami (deney
#   raporu `--funding=historical` ile ekler). Kapanista bilinir; `fr` yoksa strateji islem yapmaz.
# - Yillik oran: son `lookback_bars` mumun `fr` ortalamasi x yildaki mum sayisi x 100 (mum araligi son iki
#   mumdan). Binance'in taban fonlamasi 8 saatte %0,01, yani yilda ~%10,95.
# - Giris: pozisyon yokken yillik oran >= `entry_apr` ise short (sonraki acilista). Puan (`quality`) yillik
#   oran: ayni anda yer kalmazsa en yuksek fonlamalilar girer.
# - Ilk stop: sinyal kapanisinin `stop_pct` ustu. Cift fiyat hareketinden etkilenmez; stop vadeli bacagin
#   izole marjini likide olmadan cifti kapatip yeniden kurmak icin (dengeleme). Sonradan tasinmaz.
# - Cikis: pozisyondayken yillik oran < `exit_apr` ise kapanista karar, sonraki acilista cikis.
# - Strateji durum tutmaz: her karar mum penceresinden.


def initialize():
    return {
        "lookback_bars": 3,
        "entry_apr": 15.0,
        "exit_apr": 5.0,
        "stop_pct": 40.0,
    }


YEAR_MS = 365 * 86_400_000


def _to_float(value, fallback):
    try:
        return float(value)
    except (TypeError, ValueError):
        return fallback


def _config(config):
    cfg = initialize()
    if isinstance(config, dict):
        cfg.update(config)
    cfg["lookback_bars"] = max(1, int(round(_to_float(cfg.get("lookback_bars"), 3))))
    cfg["entry_apr"] = _to_float(cfg.get("entry_apr"), 15.0)
    cfg["exit_apr"] = min(_to_float(cfg.get("exit_apr"), 5.0), cfg["entry_apr"])
    cfg["stop_pct"] = max(0.1, _to_float(cfg.get("stop_pct"), 40.0))
    return cfg


def _candles():
    try:
        return indicators.candles()
    except Exception:
        return []


def funding_apr(candles, lookback):
    """Son `lookback` mumun yillik fonlama orani (%); veri eksikse None."""
    if len(candles) < max(2, lookback):
        return None
    rates = [c.get("fr") for c in candles[-lookback:]]
    if any(rate is None for rate in rates):
        return None
    step = int(candles[-1]["t"]) - int(candles[-2]["t"])
    if step <= 0:
        return None
    return sum(float(rate) for rate in rates) / lookback * (YEAR_MS / step) * 100.0


def on_candle(candle, portfolio, config):
    cfg = _config(config)
    candles = _candles()
    apr = funding_apr(candles, cfg["lookback_bars"]) if candles else None
    if apr is None:
        hold()
        return
    if portfolio.has_position:
        if apr < cfg["exit_apr"]:
            close()
        else:
            hold()
        return
    if apr < cfg["entry_apr"]:
        hold()
        return
    set_sl(price=candles[-1]["c"] * (1 + cfg["stop_pct"] / 100.0))
    set_meta(quality=apr, funding_apr=round(apr, 4))
    sell()
