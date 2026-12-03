# name: Spike Reversal (two-sided)
# desc: Son 24 saatteki degisim +%20'yi yukari gecince short, -%20'yi asagi gecince long; son kesisimden 3 gun sonra cikis; stop hareketin yarisi (EXP-024; sadece long EXP-025; mode momentum ile ayni yonde EXP-030)
# author: NexusTrade
# version: 1.2
#
# Sert hareketten sonra geri donus, iki yonlu. Kar hedefi yok.
# - Degisim: son mumun kapanisi / `move_hours` once kapanan mumun kapanisi - 1 (4h'de 24 saat = 6 mum).
# - Giris: degisim bu mumda esigi gecerse (onceki mumda esigin altindaydi): +esik yukari gecildiyse short,
#   -esik asagi gecildiyse long. Sinyal kapanista, islem sonraki acilista. Ayni hareket icin esik ustunde
#   kalinan mumlarda tekrar giris yok; yeni giris yeni bir kesisim ister.
# - Ilk stop: sinyal kapanisindan hareketin `stop_frac` kati ters yonde (short: kapanis x (1 + 0,5 x |degisim|)).
#   Sonradan tasinmaz.
# - Cikis: pozisyon yonundeki son kesisimden `hold_hours` sonra kapanista karar, sonraki acilista cikis
#   (4h'de 72 saat = 18 mum). Pozisyondayken ayni yonde yeni bir kesisim olursa sure ondan sayilir.
# - Pozisyondayken yeni giris yok; ayni mumda ters yone gecis yok.
# - `sides`: "both" (varsayilan, EXP-024), "long" (sadece dususten sonra long, EXP-025) ya da "short".
#   Acilmayan yondeki kesisim yok sayilir. Bilinmeyen deger hata verir (yanlis yazim sessizce iki yon olmasin).
# - `mode`: "reversal" (varsayilan, geri donus: yukari kesisimde short) ya da "momentum" (devam: yukari
#   kesisimde long, asagi kesisimde short; EXP-030). Stop ve sure ayni: stop islem yonunun tersinde hareketin
#   `stop_frac` kati, sure islemi acan yondeki son kesisimden. `sides` islemin yonune bakar.
# - Strateji durum tutmaz: tutma suresi mumlardan hesaplanir (paper her calismada stratejiyi yeniden
#   yukler). Sonuc pencerenin uzunluguna bagli degil (en az hold + move + 1 mum yeter).

from indicators.bars import bar_interval_ms

HOUR_MS = 3_600_000


def initialize():
    return {
        "threshold_pct": 20.0,
        "move_hours": 24,
        "hold_hours": 72,
        "stop_frac": 0.5,
        "sides": "both",
        "mode": "reversal",
    }


SIDES = ("both", "long", "short")
MODES = ("reversal", "momentum")


def _to_float(value, fallback):
    try:
        return float(value)
    except (TypeError, ValueError):
        return fallback


def _config(config):
    cfg = initialize()
    if isinstance(config, dict):
        cfg.update(config)
    cfg["threshold_pct"] = max(0.1, _to_float(cfg.get("threshold_pct"), 20.0))
    cfg["move_hours"] = max(1, int(round(_to_float(cfg.get("move_hours"), 24))))
    cfg["hold_hours"] = max(1, int(round(_to_float(cfg.get("hold_hours"), 72))))
    cfg["stop_frac"] = max(0.01, _to_float(cfg.get("stop_frac"), 0.5))
    cfg["sides"] = str(cfg.get("sides") or "both").strip().lower()
    if cfg["sides"] not in SIDES:
        raise ValueError(f"sides {SIDES} icinden biri olmali: {cfg['sides']}")
    cfg["mode"] = str(cfg.get("mode") or "reversal").strip().lower()
    if cfg["mode"] not in MODES:
        raise ValueError(f"mode {MODES} icinden biri olmali: {cfg['mode']}")
    return cfg


def _candles():
    try:
        return indicators.candles()
    except Exception:
        return []


def _bars(hours, step):
    return max(1, int(round(hours * HOUR_MS / step)))


def _change(candles, i, move_bars):
    base = float(candles[i - move_bars]["c"])
    if base <= 0:
        return 0.0
    return float(candles[i]["c"]) / base - 1.0


def _crossing(candles, i, move_bars, threshold):
    """i. mumda esik gecildiyse 'up' / 'down', yoksa None. i - 1 - move_bars >= 0 olmali."""
    now = _change(candles, i, move_bars)
    before = _change(candles, i - 1, move_bars)
    if now >= threshold and before < threshold:
        return "up"
    if now <= -threshold and before > -threshold:
        return "down"
    return None


def on_candle(candle, portfolio, config):
    cfg = _config(config)
    candles = _candles()
    step = bar_interval_ms(candles) if len(candles) >= 2 else 0
    if step <= 0:
        hold()
        return

    move_bars = _bars(cfg["move_hours"], step)
    hold_bars = _bars(cfg["hold_hours"], step)
    threshold = cfg["threshold_pct"] / 100.0
    last = len(candles) - 1
    if last - 1 - move_bars < 0:
        hold()
        return

    if getattr(portfolio, "has_position", False):
        is_short = getattr(portfolio, "side", None) == "SELL"
        # Islemi acan kesisim: geri donuste short yukari, long asagi; devamda tersi.
        want = "up" if is_short == (cfg["mode"] == "reversal") else "down"
        # Son ayni yonlu kesisim son `hold_bars` mumun icindeyse tut; degilse cik.
        for back in range(hold_bars):
            i = last - back
            if i - 1 - move_bars < 0:
                break
            if _crossing(candles, i, move_bars, threshold) == want:
                hold()
                return
        close()
        return

    signal = _crossing(candles, last, move_bars, threshold)
    if signal is None:
        hold()
        return
    go_short = (signal == "up") == (cfg["mode"] == "reversal")
    if (go_short and cfg["sides"] == "long") or (not go_short and cfg["sides"] == "short"):
        hold()
        return
    close_price = float(candles[last]["c"])
    move = abs(_change(candles, last, move_bars))
    if go_short:
        set_sl(price=close_price * (1.0 + cfg["stop_frac"] * move))
        sell()
        return
    stop = close_price * (1.0 - cfg["stop_frac"] * move)
    if stop > 0:
        set_sl(price=stop)
    buy()
