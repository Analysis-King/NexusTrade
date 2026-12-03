# name: Listing Short
# desc: Yeni listelenen USDT vadelide listeleme mumundan sonraki ilk mumun acilisinda short; 30 mum tut; stop sinyal kapanisinin %40 ustu (EXP-026)
# author: NexusTrade
# version: 1.0
#
# Listeleme sonrasi dusus (short). Kar hedefi yok, trend filtresi yok: hipotez ortalama yeni listelemenin
# dustugu.
# - Listeleme: sembolun ilk mumu. Deney raporunda `--price-source=futures` (vadeli mumlar kontratin ilk gunuyle
#   baslar) ve `--allow-short-window` (strateji sembolun ilk mumundan itibaren calisir) ile kullanilir.
# - Yas: son mumun listeleme mumundan sonraki sirasi (`len(candles) - 1`). Bu yuzden pencere (`--history-bars`)
#   `entry_bar + hold_bars`'tan uzun olmali; listelemesi pencereden once olan sembolde yas hep pencere kadar
#   gorunur ve giris olmaz.
# - Giris: `entry_bar - 1`. mumun kapanisinda karar, `entry_bar`. mumun acilisinda short (varsayilan 1: listeleme
#   gununden sonraki ilk tam gunun acilisi). Sembol basina tek giris; stop olursa tekrar girilmez.
# - Ilk stop: sinyal kapanisinin `stop_pct` ustu. Sonradan tasinmaz.
# - Cikis: `entry_bar + hold_bars - 1`. mumun kapanisinda karar, sonraki acilista (`hold_bars` mum tutulur).
# - Parametreler mum sayisi: deneyde 1d (giris listelemeden sonraki gun, 30 gun tutma).
# - Strateji durum tutmaz: her karar mum sayisindan.


def initialize():
    return {
        "entry_bar": 1,
        "hold_bars": 30,
        "stop_pct": 40.0,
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
    cfg["entry_bar"] = max(1, int(round(_to_float(cfg.get("entry_bar"), 1))))
    cfg["hold_bars"] = max(1, int(round(_to_float(cfg.get("hold_bars"), 30))))
    cfg["stop_pct"] = max(0.1, _to_float(cfg.get("stop_pct"), 40.0))
    return cfg


def _candles():
    try:
        return indicators.candles()
    except Exception:
        return []


def on_candle(candle, portfolio, config):
    cfg = _config(config)
    candles = _candles()
    if not candles:
        hold()
        return
    age = len(candles) - 1

    if getattr(portfolio, "has_position", False):
        if age >= cfg["entry_bar"] + cfg["hold_bars"] - 1:
            close()
        else:
            hold()
        return

    if age != cfg["entry_bar"] - 1:
        hold()
        return
    set_sl(price=float(candles[-1]["c"]) * (1.0 + cfg["stop_pct"] / 100.0))
    sell()
