"""
Tek yurutme cekirdegi (F1-1).

Giris, SL/TP, gap, ayni mumda SL+TP ve maliyet kurallari burada, tek yerde. Backtest
(pool_worker `backtest`) mumlari sirayla bu cekirdege verir; paper (`paper_step`) her
kapanan mumda ayni cekirdegi bir adim calistirir ve durumu JSON olarak geri alir.
Iki yol ayni sirayla ayni metotlari cagirdigi icin ayni mumlarda ayni islemleri uretir
(bkz. tests/executionParity.test.ts).

Bir mumdaki sira:
  1. open_bar(candle)   onceki mumun sinyali bu mumun acilisinda uygulanir, sonra mum ici SL/TP
  2. portfolio()        stratejiye verilecek hesap durumu
  3. (strateji on_candle calisir)
  4. close_bar(candle, signal_data)   acik pozisyonun SL/TP guncellemesi, yeni sinyal bir sonraki
                                      mumun acilisina kuyruklanir

Pozisyon buyuklugu (F1-2), `position_sizing` parametresiyle:
  notional (varsayilan)  sabit tutar: max_position_usd / max_position_pct / sermaye x kaldirac
  risk                   islem basina sermayenin `risk_per_trade_pct`'i riske edilir:
                         adet = (sermaye x risk%) / |giris - SL|; ust sinir yine notional tavani.
                         SL'si olmayan sinyalle giris yapilmaz.

R: her pozisyonun giristeki riski `risk_amount` = |giris fiyati - ilk SL| x adet (maliyetler haric).
Kapanan islemin `rMultiple`'i = net kar / risk_amount. SL'de kapanan islem bu yuzden -1R'den biraz
kotudur (komisyon ve kayma). Giriste SL yoksa R tanimsizdir (None).

Vadeli islem maliyetleri (F1-3), ikisi de varsayilan kapali:
  margin_mode: isolated   her pozisyonun marjini = notional / kaldirac. Giriste marjin + komisyon
                          bos sermayeyi asarsa pozisyon kuculur (bos sermaye yoksa giris yok).
                          Likidasyon fiyati: long giris x (1 - 1/kaldirac + bakim%), short
                          giris x (1 + 1/kaldirac - bakim%). Fiyat buna dokunursa pozisyon
                          'liquidation' ile kapanir; kayip marjin kadardir (kalan bakim marjini
                          tasfiye ucreti), boslukla gecse bile fazlasi degil. Mum icinde SL daha
                          yakindaysa (touch) once SL.
  funding_mode: fixed      her `funding_interval_hours` saatte (UTC 00:00'dan) `funding_rate_bps`
                historical istekteki `funding_rates` [[zaman, oran], ...] (Binance fundingRate)
                          Pozisyon bir fonlama aninda aciksa (giris < an <= mumun acilisi) adet x
                          mumun acilis fiyati x oran oder: oran pozitifse long oder, short alir.
                          Tutar o an sermayeden duser; islemin `fundingFee`'si ve net kari onu icerir.
                          Izole marjinde pozisyonun marjininden de duser ve likidasyon fiyati kayar
                          (Binance gibi); likidasyondaki toplam kayip yine giristeki marjin.
                          Bir mumun icindeki fonlama anlari bir sonraki mumun acilisinda islenir;
                          pozisyon o mumda SL/TP ile kapandiysa islenmez.
"""

import bisect

STATE_VERSION = 1

SIZING_MODES = ('notional', 'risk')
DEFAULT_RISK_PER_TRADE_PCT = 1.0
MARGIN_MODES = ('none', 'isolated')
DEFAULT_MAINTENANCE_MARGIN_PCT = 1.0
FUNDING_MODES = ('none', 'fixed', 'historical')
DEFAULT_FUNDING_RATE_BPS = 1.0
DEFAULT_FUNDING_INTERVAL_HOURS = 8.0

# Sinyal sozlugunden kuyruga alinan alanlar. Giris ve risk guncellemesi sadece bunlari okur.
_SIGNAL_KEYS = ('signal', 'sl_pct', 'tp_pct', 'sl_price', 'tp_price', 'meta')


def _float_param(params, key, fallback):
    value = params.get(key) if isinstance(params, dict) else None
    if value in (None, ''):
        return fallback
    try:
        return float(value)
    except Exception:
        return fallback


def _bool_param(params, key, fallback=False):
    value = params.get(key) if isinstance(params, dict) else None
    if value in (None, ''):
        return fallback
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        return value.strip().lower() in ('1', 'true', 'yes', 'evet', 'acik', 'on')
    return bool(value)


class ExecutionCore:
    """Bir sembolde tek pozisyonluk hesabin yurutme durumu ve kurallari."""

    def __init__(
        self,
        params=None,
        initial_capital=1000.0,
        fee_bps=0.0,
        slippage_bps=0.0,
        fill_model='pessimistic_ohlc',
        start_time=0,
        funding_rates=None,
    ):
        params = params if isinstance(params, dict) else {}
        self.initial = float(initial_capital)
        self.fee_rate = float(fee_bps) / 10000.0
        self.slip_rate = float(slippage_bps) / 10000.0
        self.fill_model = fill_model or 'pessimistic_ohlc'
        self.start_time = int(start_time or 0)

        self.max_position = _float_param(params, 'max_position_usd', None)
        self.max_position_pct = _float_param(params, 'max_position_pct', None)
        self.leverage = max(1.0, _float_param(params, 'leverage', 1.0) or 1.0)
        self.default_sl = _float_param(params, 'stop_loss_pct', None)
        self.default_tp = _float_param(params, 'take_profit_pct', None)
        self.stop_loss_mode = str(params.get('stop_loss_mode') or 'strategy')
        self.stop_loss_target_ratio = _float_param(params, 'stop_loss_target_ratio', 1.0) or 1.0
        self.same_candle_mode = str(params.get('same_candle_tp_sl') or 'stop_first')
        stop_trigger_mode = str(params.get('stop_trigger_mode') or 'touch').strip().lower()
        self.stop_trigger_mode = stop_trigger_mode if stop_trigger_mode in ('touch', 'close') else 'touch'
        self.exit_on_opposite_signal = _bool_param(params, 'exit_on_opposite_signal', False)
        self.min_reward_risk = max(0.0, _float_param(params, 'min_reward_risk', 0.0) or 0.0)
        sizing = str(params.get('position_sizing') or 'notional').strip().lower()
        if sizing not in SIZING_MODES:
            raise ValueError(f"position_sizing '{sizing}' desteklenmiyor: {', '.join(SIZING_MODES)}")
        self.position_sizing = sizing
        risk_pct = _float_param(params, 'risk_per_trade_pct', DEFAULT_RISK_PER_TRADE_PCT)
        if sizing == 'risk' and not (risk_pct is not None and 0 < risk_pct <= 100):
            raise ValueError('risk_per_trade_pct 0 ile 100 arasinda olmali')
        self.risk_per_trade_pct = risk_pct if sizing == 'risk' else None

        margin_mode = str(params.get('margin_mode') or 'none').strip().lower()
        if margin_mode not in MARGIN_MODES:
            raise ValueError(f"margin_mode '{margin_mode}' desteklenmiyor: {', '.join(MARGIN_MODES)}")
        self.margin_mode = margin_mode
        mmr_pct = _float_param(params, 'maintenance_margin_pct', DEFAULT_MAINTENANCE_MARGIN_PCT)
        if margin_mode == 'isolated' and not (mmr_pct is not None and 0 <= mmr_pct < 50):
            raise ValueError('maintenance_margin_pct 0 ile 50 arasinda olmali')
        self.maintenance_margin_pct = mmr_pct if margin_mode == 'isolated' else None

        funding_mode = str(params.get('funding_mode') or 'none').strip().lower()
        if funding_mode not in FUNDING_MODES:
            raise ValueError(f"funding_mode '{funding_mode}' desteklenmiyor: {', '.join(FUNDING_MODES)}")
        self.funding_mode = funding_mode
        self.funding_rate_bps = None
        self.funding_interval_hours = None
        if funding_mode == 'fixed':
            rate_bps = _float_param(params, 'funding_rate_bps', DEFAULT_FUNDING_RATE_BPS)
            hours = _float_param(params, 'funding_interval_hours', DEFAULT_FUNDING_INTERVAL_HOURS)
            if rate_bps is None or abs(rate_bps) > 1000:
                raise ValueError('funding_rate_bps -1000 ile 1000 arasinda olmali')
            if hours is None or not 0 < hours <= 24:
                raise ValueError('funding_interval_hours 0 ile 24 arasinda olmali')
            self.funding_rate_bps = rate_bps
            self.funding_interval_hours = hours
        # Tek sembolde [[zaman, oran], ...]; portfoyde {sembol: [[zaman, oran], ...]} (portfoy
        # cekirdegi sembol basina kendi takvimini kurar).
        if funding_mode == 'historical' and not isinstance(funding_rates, (list, dict)):
            raise ValueError("funding_mode 'historical' icin istekte funding_rates gerekli")
        self.funding = self.funding_schedule(funding_rates if isinstance(funding_rates, list) else [])

        self.equity = self.initial
        self.realized_pnl = 0.0
        self.position = None
        self.pending_signal = None
        self.pending_exit = None
        self.trade_count = 0
        # Bu nesnenin omrunde kapanan islemler ve acilan pozisyonlar (paper adiminda: bu adimdakiler).
        self.trades = []
        self.opened = []

    @classmethod
    def from_request(cls, params, req):
        """Backtest ve paper isteklerindeki yurutme ayarlarini ayni sekilde okur."""
        return cls(
            params,
            initial_capital=float(req.get('initial_capital') or 1000),
            fee_bps=float(req.get('fee_bps') or 0),
            slippage_bps=float(req.get('slippage_bps') or 0),
            fill_model=req.get('fill_model') or 'pessimistic_ohlc',
            start_time=int(req.get('start_time') or 0),
            funding_rates=req.get('funding_rates'),
        )

    def funding_schedule(self, rates=None):
        """Bu kurallarla fonlama takvimi; fonlama kapaliysa None. `rates` historical mod icin."""
        if self.funding_mode == 'fixed':
            return FundingSchedule.fixed(self.funding_rate_bps, self.funding_interval_hours)
        if self.funding_mode == 'historical':
            return FundingSchedule.historical(rates or [])
        return None

    def margin_terms(self, leverage, free_equity):
        """Izole marjinde giris icin (kaldirac, bakim orani, bos sermaye); marjin kapaliysa None."""
        if self.margin_mode != 'isolated':
            return None
        return (max(1.0, float(leverage)), self.maintenance_margin_pct / 100.0, float(free_equity))

    # --- Kalici durum (paper her adimda bunu saklar) ---

    def to_state(self):
        return {
            'v': STATE_VERSION,
            'equity': self.equity,
            'realized_pnl': self.realized_pnl,
            'position': self.position,
            'pending_signal': self.pending_signal,
            'pending_exit': self.pending_exit,
            'trade_count': self.trade_count,
        }

    def load_state(self, state):
        if not state:
            return self
        if int(state.get('v') or 0) != STATE_VERSION:
            raise ValueError(f"Desteklenmeyen cekirdek durumu surumu: {state.get('v')}")
        self.equity = float(state['equity'])
        self.realized_pnl = float(state['realized_pnl'])
        self.position = state.get('position')
        self.pending_signal = state.get('pending_signal')
        self.pending_exit = state.get('pending_exit')
        self.trade_count = int(state.get('trade_count') or 0)
        return self

    # --- Mum adimlari ---

    def open_bar(self, candle):
        """Bekleyen cikis ve sinyali mumun acilisinda uygular, sonra mum ici SL/TP'yi kontrol eder."""
        open_price = candle.get('o', candle['c'])
        if self.position is not None and self.funding is not None:
            self.equity -= _charge_funding(self.position, self.funding, int(candle['t']), float(open_price))
        if self.pending_exit is not None and self.position is not None:
            self._close(open_price, candle['t'], self.pending_exit)
        self.pending_exit = None

        pending = self.pending_signal
        self.pending_signal = None
        if pending is not None:
            self._apply_pending_signal(pending, candle, open_price)

        if self.position is not None:
            exit_price, reason = _stop_or_target_price(
                self.position,
                candle,
                self.fill_model,
                self.same_candle_mode,
                self.stop_trigger_mode,
            )
            # Likidasyon mum icinde olur; close_next_open dolum modelinde de beklemez.
            if exit_price is not None and (self.fill_model == 'pessimistic_ohlc' or reason == 'liquidation'):
                self._close(exit_price, candle['t'], reason)
            elif exit_price is not None:
                self.pending_exit = reason

    def portfolio(self):
        portfolio = {
            'usdt': self.equity,
            'has_position': self.position is not None,
            'pnl': self.realized_pnl,
        }
        if self.position is not None:
            portfolio['side'] = 'BUY' if self.position['side'] == 'long' else 'SELL'
            # Giris mumunun acilis zamani (ms): stratejiler pozisyonun yasini bundan hesaplar.
            portfolio['entry_time'] = int(self.position['entry_time'])
        return portfolio

    def close_bar(self, candle, signal_data, has_next_bar=True):
        """Strateji calistiktan sonra: SL/TP guncellemesi ve sinyalin sonraki muma kuyruklanmasi."""
        if self.position is not None:
            _apply_risk_update(
                self.position,
                signal_data,
                candle['c'],
                self.stop_loss_mode,
                self.stop_loss_target_ratio,
                self.min_reward_risk,
                self.fee_rate,
                self.slip_rate,
            )
        signal = signal_data.get('signal') or 'hold'
        can_trade_now = self.start_time <= 0 or int(candle.get('t') or 0) >= self.start_time
        if can_trade_now and signal in ('buy', 'sell', 'close') and has_next_bar:
            self.pending_signal = {key: signal_data.get(key) for key in _SIGNAL_KEYS}

    def mark(self, price):
        return self.equity + (_unrealized_pnl(self.position, price) if self.position is not None else 0.0)

    def risk_budget(self, equity):
        """Risk bazli buyuklukte bu sermayeyle bir islemde riske edilecek tutar; notional modda None."""
        if self.position_sizing != 'risk':
            return None
        return max(0.0, float(equity)) * self.risk_per_trade_pct / 100.0

    def close_open_position(self, candle, reason='end_of_test'):
        if self.position is not None:
            self._close(candle['c'], candle['t'], reason)

    # --- Ic kurallar ---

    def _apply_pending_signal(self, pending, candle, open_price):
        signal = pending.get('signal') or 'hold'
        if signal == 'close':
            if self.position is not None:
                self._close(open_price, candle['t'], 'signal')
            return

        wanted_side = 'long' if signal == 'buy' else 'short'
        if self.position is not None and self.position['side'] != wanted_side:
            if not self.exit_on_opposite_signal:
                return
            self._close(open_price, candle['t'], 'signal')

        if self.position is None:
            if self.max_position_pct is not None and self.max_position_pct > 0:
                allocation_pct = min(100.0, self.max_position_pct)
                position_cap = self.equity * allocation_pct / 100.0 * self.leverage
            else:
                position_cap = self.initial * self.leverage
            if self.max_position is not None and self.max_position > 0:
                position_cap = min(position_cap, self.max_position)
            position = _open_position(
                wanted_side,
                candle,
                self.equity,
                position_cap,
                self.fee_rate,
                self.slip_rate,
                pending.get('sl_pct') if pending.get('sl_pct') is not None else self.default_sl,
                pending.get('tp_pct') if pending.get('tp_pct') is not None else self.default_tp,
                pending.get('sl_price'),
                pending.get('tp_price'),
                self.stop_loss_mode,
                self.stop_loss_target_ratio,
                self.min_reward_risk,
                pending.get('meta'),
                price_key='o',
                risk_budget=self.risk_budget(self.equity),
                margin=self.margin_terms(self.leverage, self.equity),
            )
            if position is not None:
                self.equity -= position['entry_fee']
                self.position = position
                self.opened.append(dict(position))
        elif self.position['side'] == wanted_side:
            _apply_risk_update(
                self.position,
                pending,
                open_price,
                self.stop_loss_mode,
                self.stop_loss_target_ratio,
                self.min_reward_risk,
                self.fee_rate,
                self.slip_rate,
            )

    def _close(self, raw_exit_price, exit_time, reason):
        self.equity, self.realized_pnl, trade = _close_position(
            self.position,
            raw_exit_price,
            exit_time,
            reason,
            self.fee_rate,
            self.slip_rate,
            self.equity,
            self.realized_pnl,
            self.trade_count + 1,
        )
        self.trade_count += 1
        self.trades.append(trade)
        self.position = None
        return trade


def _open_position(
    side,
    candle,
    equity,
    max_position,
    fee_rate,
    slip_rate,
    sl_pct,
    tp_pct,
    sl_price=None,
    tp_price=None,
    stop_loss_mode='strategy',
    stop_loss_target_ratio=1.0,
    min_reward_risk=0.0,
    meta=None,
    price_key='c',
    risk_budget=None,
    margin=None,
):
    """Pozisyonu `max_position` buyuklugunde kurar. `risk_budget` verilirse (risk bazli buyukluk)
    adet, SL'de kaybedilecek fiyat farki bu tutara esit olacak sekilde kucultulur; tavan yine
    `max_position`. `margin` = (kaldirac, bakim orani, bos sermaye) verilirse (izole marjin)
    marjin + giris komisyonu bos sermayeyi asmayacak sekilde kucultulur ve likidasyon fiyati
    hesaplanir. Maliyet ve odul/risk kontrolleri buyukluge bagli degil (adetle orantili)."""
    notional = max(0.0, float(max_position or equity))
    if notional <= 0:
        return None
    tp_requested = tp_pct is not None or tp_price is not None
    raw_price = float(candle.get(price_key, candle['c']))
    entry_price = raw_price * (1 + slip_rate if side == 'long' else 1 - slip_rate)
    qty = 0.0 if entry_price <= 0 else notional / entry_price
    entry_fee = notional * fee_rate
    pos = {
        'side': side,
        'entry_time': candle['t'],
        'entry_price': entry_price,
        'qty': qty,
        'notional': notional,
        'entry_fee': entry_fee,
        'sl': None,
        'tp': None,
        'meta': meta if isinstance(meta, dict) else {},
    }
    _apply_risk_update(
        pos,
        {
            'sl_pct': sl_pct,
            'tp_pct': tp_pct,
            'sl_price': sl_price,
            'tp_price': tp_price,
        },
        entry_price,
        stop_loss_mode,
        stop_loss_target_ratio,
        min_reward_risk,
        fee_rate,
        slip_rate,
    )
    if tp_requested and pos.get('tp') is None:
        return None
    if not _tp_covers_entry_costs(pos, fee_rate, slip_rate):
        return None
    if not _reward_risk_ok(pos, min_reward_risk):
        return None

    stop_distance = None if pos['sl'] is None else abs(entry_price - float(pos['sl']))
    if risk_budget is not None:
        if not stop_distance or stop_distance <= 0 or risk_budget <= 0:
            return None
        risk_qty = float(risk_budget) / stop_distance
        if risk_qty < qty:
            _resize(pos, risk_qty, fee_rate)
    if margin is not None:
        leverage, maintenance_rate, free_equity = margin
        max_notional = free_equity / (1.0 / leverage + fee_rate) if free_equity > 0 else 0.0
        if max_notional <= 0:
            return None
        if pos['notional'] > max_notional:
            # Sadece komisyon payi kadar kuculme sayilmaz (sermaye x kaldirac'ta her zaman olur).
            if max_notional < pos['notional'] * 0.99:
                pos['margin_capped'] = True
            _resize(pos, max_notional / entry_price, fee_rate)
        pos['leverage'] = leverage
        pos['maintenance_rate'] = maintenance_rate
        pos['margin'] = pos['notional'] / leverage
        pos['liq_price'] = _isolated_liq_price(pos)
    pos['initial_sl'] = pos['sl']
    pos['risk_amount'] = stop_distance * pos['qty'] if stop_distance else None
    return pos


def _tp_covers_entry_costs(position, fee_rate, slip_rate):
    return _tp_price_covers_costs(position, position.get('tp'), fee_rate, slip_rate)


def _reward_risk_ok(position, minimum):
    minimum = float(minimum or 0.0)
    if minimum <= 0:
        return True
    entry = float(position.get('entry_price') or 0.0)
    sl = position.get('sl')
    tp = position.get('tp')
    if entry <= 0 or sl is None or tp is None:
        return True
    risk = abs(entry - float(sl))
    reward = abs(float(tp) - entry)
    if risk <= 0 or reward <= 0:
        return False
    return reward / risk >= minimum


def _tp_price_covers_costs(position, tp, fee_rate, slip_rate):
    if tp is None:
        return True

    side = position['side']
    qty = float(position.get('qty') or 0.0)
    entry = float(position.get('entry_price') or 0.0)
    if qty <= 0 or entry <= 0:
        return False

    raw_exit = float(tp)
    exit_price = raw_exit * (1 - slip_rate if side == 'long' else 1 + slip_rate)
    gross = (exit_price - entry) * qty if side == 'long' else (entry - exit_price) * qty
    exit_fee = abs(exit_price * qty) * fee_rate
    net_pnl = gross - float(position.get('entry_fee') or 0.0) - exit_fee
    return net_pnl > 0


def _apply_risk_update(position, signal_data, reference_price, stop_loss_mode='strategy', stop_loss_target_ratio=1.0, min_reward_risk=0.0, fee_rate=0.0, slip_rate=0.0):
    if position is None or not isinstance(signal_data, dict):
        return
    side = position['side']
    ref = float(reference_price)
    entry = float(position.get('entry_price') or ref)

    sl_price = signal_data.get('sl_price')
    tp_price = signal_data.get('tp_price')

    if tp_price is None and signal_data.get('tp_pct') is not None:
        pct = float(signal_data['tp_pct']) / 100.0
        tp_price = ref * (1 + pct if side == 'long' else 1 - pct)

    mode = str(stop_loss_mode or 'strategy').lower()
    if mode == 'target_ratio' and tp_price is not None:
        distance = abs(float(tp_price) - entry)
        ratio = max(0.1, float(stop_loss_target_ratio or 1.0))
        if distance > 0:
            sl_price = entry - distance * ratio if side == 'long' else entry + distance * ratio
    elif mode == 'strategy':
        if sl_price is None and signal_data.get('sl_pct') is not None:
            pct = float(signal_data['sl_pct']) / 100.0
            sl_price = ref * (1 - pct if side == 'long' else 1 + pct)
    else:
        if signal_data.get('sl_pct') is not None:
            pct = float(signal_data['sl_pct']) / 100.0
            sl_price = ref * (1 - pct if side == 'long' else 1 + pct)

    next_sl = position.get('sl')
    next_tp = position.get('tp')
    changed = False
    tp_valid = False
    if tp_price is not None:
        tp = float(tp_price)
        tp_valid = (
            ((side == 'long' and tp > entry) or (side == 'short' and tp < entry))
            and _tp_price_covers_costs(position, tp, fee_rate, slip_rate)
        )
        if tp_valid:
            next_tp = tp
            changed = True

    if sl_price is not None and (tp_price is None or tp_valid):
        sl = float(sl_price)
        if (side == 'long' and sl < ref) or (side == 'short' and sl > ref):
            next_sl = sl
            changed = True

    if not changed:
        return

    candidate = {**position, 'sl': next_sl, 'tp': next_tp}
    if not _reward_risk_ok(candidate, min_reward_risk):
        return

    position['sl'] = next_sl
    position['tp'] = next_tp


def _stop_or_target_price(
    position,
    candle,
    fill_model='pessimistic_ohlc',
    same_candle_mode='stop_first',
    stop_trigger_mode='touch',
):
    side = position['side']
    sl = position.get('sl')
    tp = position.get('tp')
    liq = position.get('liq_price')
    open_price = float(candle.get('o', candle['c']))
    close_price = float(candle['c'])
    # Izole marjin (F1-3): fiyat likidasyon fiyatina dokundu mu. Kayip marjinle sinirli oldugu
    # icin cikis fiyati her zaman likidasyon fiyati.
    if liq is not None:
        liq = float(liq)
        hit_liq = candle['l'] <= liq if side == 'long' else candle['h'] >= liq
    else:
        hit_liq = False

    if fill_model == 'close_next_open':
        # SL/TP kapanista bakilip sonraki acilista dolar; likidasyon mum icinde, once olur.
        if hit_liq:
            return liq, 'liquidation'
        if side == 'long':
            if sl is not None and close_price <= sl:
                return sl, 'sl'
            if tp is not None and close_price >= tp:
                return tp, 'tp'
        else:
            if sl is not None and close_price >= sl:
                return sl, 'sl'
            if tp is not None and close_price <= tp:
                return tp, 'tp'
        return None, None

    if side == 'long':
        if liq is not None and open_price <= liq:
            return liq, 'liquidation'
        if stop_trigger_mode == 'touch' and sl is not None and open_price <= sl:
            return open_price, 'sl'
        if tp is not None and open_price >= tp:
            return open_price, 'tp'
        hit_sl = sl is not None and (
            close_price <= sl if stop_trigger_mode == 'close' else candle['l'] <= sl
        )
        hit_tp = tp is not None and candle['h'] >= tp
        # Fiyat once SL'ye mi likidasyona mi gelir: touch modunda SL likidasyondan yakinsa SL.
        sl_before_liq = hit_liq and hit_sl and stop_trigger_mode == 'touch' and sl >= liq
    else:
        if liq is not None and open_price >= liq:
            return liq, 'liquidation'
        if stop_trigger_mode == 'touch' and sl is not None and open_price >= sl:
            return open_price, 'sl'
        if tp is not None and open_price <= tp:
            return open_price, 'tp'
        hit_sl = sl is not None and (
            close_price >= sl if stop_trigger_mode == 'close' else candle['h'] >= sl
        )
        hit_tp = tp is not None and candle['l'] <= tp
        sl_before_liq = hit_liq and hit_sl and stop_trigger_mode == 'touch' and sl <= liq
    if hit_liq and not sl_before_liq:
        if hit_tp and same_candle_mode == 'take_profit_first':
            return tp, 'tp'
        return liq, 'liquidation'
    if hit_sl and hit_tp:
        if same_candle_mode == 'take_profit_first':
            return tp, 'tp'
        return (close_price if stop_trigger_mode == 'close' else sl), 'sl'
    if hit_sl:
        return (close_price if stop_trigger_mode == 'close' else sl), 'sl'
    if hit_tp:
        return tp, 'tp'
    return None, None


def _close_position(position, raw_exit_price, exit_time, reason, fee_rate, slip_rate, equity, realized_pnl, trade_number):
    equity_before = equity
    side = position['side']
    qty = position['qty']
    entry = position['entry_price']
    if reason == 'liquidation':
        # Izole marjin: kayip marjin kadar. Likidasyon fiyatina kadarki zarardan sonra kalan bakim
        # marjini tasfiye ucreti olarak gider; kayma ve normal cikis komisyonu yok.
        exit_price = float(raw_exit_price)
        gross = (exit_price - entry) * qty if side == 'long' else (entry - exit_price) * qty
        exit_fee = max(0.0, float(position.get('margin') or 0.0) + gross)
    else:
        exit_price = float(raw_exit_price) * (1 - slip_rate if side == 'long' else 1 + slip_rate)
        gross = (exit_price - entry) * qty if side == 'long' else (entry - exit_price) * qty
        exit_fee = abs(exit_price * qty) * fee_rate
    fee_paid = position['entry_fee'] + exit_fee
    # Fonlama (F1-3) odendigi anda sermayeden dustu; burada sadece islemin net karina eklenir.
    funding_fee = float(position.get('funding_fee') or 0.0)
    net_after_exit_fee = gross - exit_fee
    net_pnl = net_after_exit_fee - position['entry_fee'] - funding_fee
    equity += net_after_exit_fee
    realized_pnl += net_pnl
    pnl_pct = 0.0 if position['notional'] <= 0 else net_pnl / position['notional'] * 100.0
    account_return_pct = 0.0 if equity_before <= 0 else net_pnl / equity_before * 100.0
    # Eski durumlardan gelen pozisyonlarda (F1-2 oncesi) risk_amount yok: R tanimsiz.
    risk_amount = position.get('risk_amount')
    risk_amount = float(risk_amount) if risk_amount else None
    r_multiple = None if not risk_amount or risk_amount <= 0 else net_pnl / risk_amount
    trade = {
        'id': f"tr_{trade_number}",
        'side': side,
        'entryTime': position['entry_time'],
        'entryPrice': round(entry, 8),
        'slPrice': round(position['sl'], 8) if position.get('sl') is not None else None,
        'tpPrice': round(position['tp'], 8) if position.get('tp') is not None else None,
        'exitTime': exit_time,
        'exitPrice': round(exit_price, 8),
        'qty': round(qty, 8),
        'notional': round(position['notional'], 4),
        'grossPnl': round(gross, 4),
        'netPnl': round(net_pnl, 4),
        'pnlPct': round(pnl_pct, 4),
        'accountReturnPct': round(account_return_pct, 4),
        'feePaid': round(fee_paid, 4),
        'exitFee': round(exit_fee, 4),
        'fundingFee': round(funding_fee, 4),
        'fundingEvents': int(position.get('funding_events') or 0),
        'margin': round(float(position['notional']) / float(position['leverage']), 4) if position.get('margin') is not None else None,
        'liqPrice': round(float(position['liq_price']), 8) if position.get('liq_price') is not None else None,
        'riskAmount': round(risk_amount, 4) if risk_amount else None,
        'rMultiple': round(r_multiple, 4) if r_multiple is not None else None,
        'reason': reason,
        'meta': position.get('meta') or {},
    }
    return equity, realized_pnl, trade


def _resize(position, qty, fee_rate):
    position['qty'] = qty
    position['notional'] = qty * position['entry_price']
    position['entry_fee'] = position['notional'] * fee_rate


def _isolated_liq_price(position):
    """Izole marjin likidasyon fiyati (Binance formulunun tek kademeli sadelestirmesi): zarar
    pozisyon marjini - bakim marjini (notional x bakim orani) kadar olunca. Giriste marjin =
    notional / kaldirac, yani long icin giris x (1 - 1/kaldirac + bakim orani)."""
    qty = float(position['qty'])
    if qty <= 0:
        return None
    entry = float(position['entry_price'])
    maintenance = float(position['notional']) * float(position.get('maintenance_rate') or 0.0)
    buffer = (float(position['margin']) - maintenance) / qty
    if position['side'] == 'long':
        price = entry - buffer
        return price if price > 0 else None
    return entry + buffer


def used_margin(positions):
    """Acik izole pozisyonlarin kilitledigi marjin toplami."""
    return sum(float(position.get('margin') or 0.0) for position in positions)


class FundingSchedule:
    """Fonlama anlari ve oranlari: sabit aralik ya da gecmis oran listesi."""

    def __init__(self, times, rates, rate=None, interval_ms=None):
        self.times = times
        self.rates = rates
        self.rate = rate
        self.interval_ms = interval_ms

    @classmethod
    def fixed(cls, rate_bps, interval_hours):
        return cls(None, None, rate=float(rate_bps) / 10000.0, interval_ms=int(round(float(interval_hours) * 3_600_000)))

    @classmethod
    def historical(cls, rows):
        pairs = []
        for row in rows or []:
            try:
                t, rate = row[0], row[1]
                pairs.append((int(t), float(rate)))
            except (TypeError, ValueError, IndexError, KeyError):
                raise ValueError(f'Gecersiz fonlama satiri: {row!r} ([zaman, oran] olmali)')
        pairs.sort()
        return cls([t for t, _ in pairs], [rate for _, rate in pairs])

    def events(self, after, until):
        """(after, until] araligindaki (an, oran) ciftleri."""
        if until <= after:
            return []
        if self.interval_ms:
            first = (after // self.interval_ms + 1) * self.interval_ms
            return [(t, self.rate) for t in range(first, until + 1, self.interval_ms)]
        lo = bisect.bisect_right(self.times, after)
        hi = bisect.bisect_right(self.times, until)
        return list(zip(self.times[lo:hi], self.rates[lo:hi]))


def _charge_funding(position, schedule, until, price):
    """Pozisyonun son odenen andan `until`'e kadarki fonlamasini isler. Odenen tutari dondurur
    (pozitif = odendi, negatif = alindi). Tutar = adet x fiyat x oran; oran pozitifse long oder."""
    after = int(position.get('funding_until') or position['entry_time'])
    if until <= after:
        return 0.0
    position['funding_until'] = int(until)
    events = schedule.events(after, int(until))
    if not events:
        return 0.0
    sign = 1.0 if position['side'] == 'long' else -1.0
    notional = float(position['qty']) * float(price)
    paid = sum(notional * rate * sign for _, rate in events)
    position['funding_fee'] = float(position.get('funding_fee') or 0.0) + paid
    position['funding_events'] = int(position.get('funding_events') or 0) + len(events)
    if position.get('margin') is not None:
        # Izole marjinde fonlama pozisyonun marjininden gider (alinan marjine eklenir); likidasyon
        # fiyati buna gore kayar. Boylece likidasyondaki toplam kayip yine giristeki marjin.
        position['margin'] = float(position['margin']) - paid
        position['liq_price'] = _isolated_liq_price(position)
    return paid


def _unrealized_pnl(position, price):
    if position is None:
        return 0.0
    side = position['side']
    entry = position['entry_price']
    qty = position['qty']
    return (price - entry) * qty if side == 'long' else (entry - price) * qty
