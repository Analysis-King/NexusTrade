"""
Cok sembollu portfoy cekirdegi (F1-7).

Ayni sermayeyi paylasan birden cok anahtar ("SEMBOL|periyot"). Giris, SL/TP, gap, ayni mumda
SL+TP ve maliyet kurallari execution_core'daki yardimcilarla ayni; kural parametreleri de
ExecutionCore ile ayni sekilde okunur. Burada sadece portfoy katmani var:

  - ortak sermaye; en fazla `max_positions` acik pozisyon
  - pozisyon buyuklugu: sermaye / max_positions x kaldirac (sinyalin kabul edildigi an);
    `position_sizing: risk` ile adet o anki sermayenin `risk_per_trade_pct`'i SL'de kaybedilecek
    sekilde kucultulur, tavan yine bu tutar (F1-2)
  - vadeli islem maliyetleri (F1-3) tek cekirdekle ayni kurallarla: fonlama her pozisyonun kendi
    sembolunun oranlariyla (`funding_rates` {sembol: [[zaman, oran], ...]}); izole marjinde bos
    sermaye = sermaye - acik pozisyonlarin marjini, kaldirac portfoyun `leverage`'i
  - ayni anda gelen giris sinyalleri puana gore siralanir, bos yer kadari kabul edilir
  - ayni formasyona (ayni D noktasi) tek islem
  - istege bagli ust periyot onayi: giris sinyali, ust periyotta ayni yonde yakin zamanli bir
    sinyal varsa kabul edilir
  - istege bagli spot bacagi (`hedge: spot`, EXP-027, sadece backtest): her vadeli short'un yaninda
    ayni adette spot long acilir ve ayni anda kapanir (delta-notr fonlama). Ayrintilar
    `_enter_hedge` ve `_hedge_exit_price`'ta.
  - istege bagli dusus olcegi (`drawdown_step_pct`, `drawdown_cut_pct`, EXP-040, sadece risk bazli
    buyuklukte): portfoyun mark zirvesinden her `drawdown_step_pct` puanlik dususte islem riski
    `drawdown_cut_pct` puan azalir (turtle'in para yonetimi kurali; %10 / %20 ile %15 dususte risk
    x0,8, %25'te x0,6). Dusus giris kararinin verildigi mumun kapanisindaki mark ile; 0 = kapali.
  - istege bagli yon siniri (`max_side_positions`, EXP-041): ayni yonde (long ya da short) acik + kabul edilmis
    giris en fazla bu kadar; adaylar puan sirasiyla, siniri dolu yondeki aday atlanir ve siradaki denenir
    (turtle'in yakin iliskili piyasalarda birim siniri). 0 = sinir yok.
  - istege bagli rotasyon (`rotate_days`, EXP-079; yalniz backtest, paper durumuna yazilmaz; yon siniriyla
    birlikte verilemez): bos yer kalmadiginda siradaki aday, en az `rotate_days` gundur acik (adim kapanisi - giris
    mumunun acilisi), son kapanisi giris fiyatinin karli tarafinda olmayan (long: kapanis <= giris, short: kapanis
    >= giris) ve bekleyen emri olmayan en eski pozisyonun yerini alir: o pozisyona sonraki acilista kapanis
    kuyruklanir (sebep `rotation`), aday normal kabul edilir. O acilista rotasyon kapanislari girislerden once
    islenir (serbest kalan marjin girise yetsin). 0 = kapali.

Backtest (pool_worker `portfolio_backtest`) ve paper (`portfolio_run`) ayni `run` metodunu
kullanir. Paper her calismada durumu geri yukler ve kaldigi mumdan devam eder; kapali kalinan
surede kapanan mumlar sirayla islenir. Iki yolun ayni islemleri urettigi
tests/portfolioParity.test.ts'te dogrulaniyor.

Bir zaman adiminda (ayni anda kapanan mumlar) sira:
  1. her anahtar: kabul edilmis giris bu mumun acilisinda acilir, sonra mum ici SL/TP
  2. her anahtar (once ust periyotlar): strateji; acik pozisyonun SL/TP guncellemesi; yeni
     giris adaylari
  3. adaylar puana gore siralanir, bos yer kadari kabul edilir (bir sonraki mumun acilisinda)

Strateji modulu her paper calismasinda yeniden yuklenir; modulun kendi ic durumu calismalar
arasinda tasinmaz. Kararini sadece mum penceresinden ve portfoy durumundan veren stratejiler
(kilitli ayarlariyla harmonik stratejiler gibi) backtest ile ayni sonucu verir.
"""

import math

from execution_core import (
    _SIGNAL_KEYS,
    ExecutionCore,
    _apply_risk_update,
    _close_position,
    _open_position,
    _charge_funding,
    _stop_or_target_price,
    _unrealized_pnl,
    used_margin,
)

PORTFOLIO_STATE_VERSION = 1
SCORE_MODES = ('target_distance', 'quality', 'quality_target')
SEEN_SIGNAL_LIMIT = 10000
HEDGE_MODES = ('none', 'spot')
_INTERVAL_UNIT_MS = {'m': 60_000, 'h': 3_600_000, 'd': 86_400_000, 'w': 604_800_000}
_COUNTERS = (
    'entries',
    'rejected_signals',
    'rejected_htf',
    'rejected_at_entry',
    'duplicate_signals',
    'short_window_bars',
    'side_capped',
    'rotations',
    'late_bars',
    'margin_capped',
    'hedge_missing',
)


def interval_ms(interval):
    text = str(interval or '').strip()
    if len(text) < 2 or text[-1] not in _INTERVAL_UNIT_MS or not text[:-1].isdigit():
        raise ValueError(f'Gecersiz periyot: {interval}')
    return int(text[:-1]) * _INTERVAL_UNIT_MS[text[-1]]


def split_key(key):
    symbol, _, interval = str(key).partition('|')
    if not symbol or not interval:
        raise ValueError(f'Gecersiz portfoy anahtari: {key} (SEMBOL|periyot olmali)')
    return symbol, interval


class PortfolioCore:
    """Ortak sermayeli, cok anahtarli paper/backtest portfoyu."""

    def __init__(self, params=None, options=None):
        options = options if isinstance(options, dict) else {}
        # Islem kurallari (maliyet, SL/TP modu, ayni mumda SL+TP, stop tetigi) tek cekirdekle ayni.
        self.rules = ExecutionCore.from_request(params, options)
        if self.rules.fill_model != 'pessimistic_ohlc':
            raise ValueError('Portfoy sadece pessimistic_ohlc dolum modelini destekler')

        self.initial = self.rules.initial
        self.max_positions = max(1, int(options.get('max_positions') or 1))
        self.leverage = float(options.get('leverage') or 1.0)
        if not self.leverage > 0:
            raise ValueError('leverage 0dan buyuk olmali')
        self.score_mode = str(options.get('score_mode') or 'target_distance')
        if self.score_mode not in SCORE_MODES:
            raise ValueError(f'Bilinmeyen score_mode: {self.score_mode}')
        # Bos = tum periyotlarda giris.
        self.entry_intervals = [str(item) for item in (options.get('entry_intervals') or [])]
        self.confirm_intervals = sorted(
            {str(item) for item in (options.get('confirm_intervals') or [])},
            key=interval_ms,
        )
        self.confirm_bars = max(1, int(options.get('confirm_bars') or 3))
        history = options.get('max_history_bars')
        self.max_history_bars = 500 if history is None else max(0, int(history))
        self.start_time = int(options.get('start_time') or 0)
        self.accept_entries = options.get('accept_entries') is not False
        # Paper: penceresi dolmamis mumda strateji calismaz (backtest'te ilk mumlar kisa pencereyle
        # calisir). SL/TP her mumda islenir.
        self.require_full_window = bool(options.get('require_full_window'))
        self.drawdown_step_pct = float(options.get('drawdown_step_pct') or 0.0)
        self.drawdown_cut_pct = float(options.get('drawdown_cut_pct') or 0.0)
        if not (math.isfinite(self.drawdown_step_pct) and math.isfinite(self.drawdown_cut_pct))                 or self.drawdown_step_pct < 0 or self.drawdown_cut_pct < 0                 or (self.drawdown_step_pct > 0) != (self.drawdown_cut_pct > 0):
            raise ValueError('drawdown_step_pct ve drawdown_cut_pct ikisi birden 0dan buyuk ya da ikisi birden 0 olmali')
        if self.drawdown_step_pct > 0 and self.rules.position_sizing != 'risk':
            raise ValueError('drawdown_step_pct sadece position_sizing: risk ile')
        self.max_side_positions = int(options.get('max_side_positions') or 0)
        if self.max_side_positions < 0:
            raise ValueError('max_side_positions 0 ya da pozitif olmali')
        self.rotate_days = float(options.get('rotate_days') or 0.0)
        if not math.isfinite(self.rotate_days) or self.rotate_days < 0:
            raise ValueError('rotate_days 0 ya da pozitif olmali')
        if self.rotate_days > 0 and self.max_side_positions > 0:
            raise ValueError('rotate_days yon siniriyla (max_side_positions) birlikte verilemez')
        funding_rates = options.get('funding_rates')
        if self.rules.funding_mode == 'historical' and not isinstance(funding_rates, dict):
            raise ValueError("Portfoyde funding_rates {sembol: [[zaman, oran], ...]} olmali")
        self._funding_rates = funding_rates if isinstance(funding_rates, dict) else {}
        self._funding = {}
        self.hedge = str(options.get('hedge') or 'none')
        if self.hedge not in HEDGE_MODES:
            raise ValueError(f"Bilinmeyen hedge: {self.hedge} ({', '.join(HEDGE_MODES)})")
        hedge_datasets = options.get('hedge_datasets')
        if self.hedge == 'spot' and not isinstance(hedge_datasets, dict):
            raise ValueError("hedge 'spot' icin hedge_datasets {anahtar: spot mumlari} olmali")
        # Spot bacagi mumlari zamana gore: {anahtar: {acilis zamani: mum}}.
        self._hedge_candles = {
            key: {int(candle['t']): candle for candle in candles or []}
            for key, candles in (hedge_datasets or {}).items()
        } if self.hedge == 'spot' else {}
        self.hedge_marks = {}

        self.equity = self.initial
        self.realized_pnl = 0.0
        self.trade_count = 0
        self.position_seq = 0
        self.positions = {}
        self.pending = {}
        self.last_t = {}
        self.last_marks = {}
        self.clock = 0
        self.seen_signal_keys = []
        self._seen = set()
        self.htf_signals = {}
        self.counters = {name: 0 for name in _COUNTERS}
        self.peak_equity = self.initial
        self.max_drawdown_pct = 0.0
        self.mark_equity = self.initial
        self.mark_peak_equity = self.initial
        self.mark_max_drawdown_pct = 0.0

        # Bu nesnenin omrunde (paper: bu calismada) olanlar.
        self.trades = []
        self.opened = []
        self.equity_curve = []

    # --- Kalici durum ---

    def to_state(self):
        return {
            'v': PORTFOLIO_STATE_VERSION,
            'equity': self.equity,
            'realized_pnl': self.realized_pnl,
            'trade_count': self.trade_count,
            'position_seq': self.position_seq,
            'positions': self.positions,
            'pending': self.pending,
            'last_t': self.last_t,
            'last_marks': self.last_marks,
            'clock': self.clock,
            'seen_signal_keys': self.seen_signal_keys,
            'htf_signals': self.htf_signals,
            'counters': self.counters,
            'peak_equity': self.peak_equity,
            'max_drawdown_pct': self.max_drawdown_pct,
            'mark_equity': self.mark_equity,
            'mark_peak_equity': self.mark_peak_equity,
            'mark_max_drawdown_pct': self.mark_max_drawdown_pct,
        }

    def load_state(self, state):
        if not state:
            return self
        if int(state.get('v') or 0) != PORTFOLIO_STATE_VERSION:
            raise ValueError(f"Desteklenmeyen portfoy durumu surumu: {state.get('v')}")
        self.equity = float(state['equity'])
        self.realized_pnl = float(state['realized_pnl'])
        self.trade_count = int(state.get('trade_count') or 0)
        self.position_seq = int(state.get('position_seq') or 0)
        self.positions = dict(state.get('positions') or {})
        self.pending = dict(state.get('pending') or {})
        self.last_t = {key: int(value) for key, value in (state.get('last_t') or {}).items()}
        self.last_marks = {key: float(value) for key, value in (state.get('last_marks') or {}).items()}
        self.clock = int(state.get('clock') or 0)
        self.seen_signal_keys = list(state.get('seen_signal_keys') or [])
        self._seen = set(self.seen_signal_keys)
        self.htf_signals = dict(state.get('htf_signals') or {})
        self.counters = {name: int((state.get('counters') or {}).get(name) or 0) for name in _COUNTERS}
        self.peak_equity = float(state.get('peak_equity') or self.equity)
        self.max_drawdown_pct = float(state.get('max_drawdown_pct') or 0.0)
        self.mark_equity = float(state.get('mark_equity') or self.equity)
        self.mark_peak_equity = float(state.get('mark_peak_equity') or self.mark_equity)
        self.mark_max_drawdown_pct = float(state.get('mark_max_drawdown_pct') or 0.0)
        return self

    # --- Calistirma ---

    def run(self, datasets, strategy):
        """
        datasets: {anahtar: [kapanmis mumlar, zamana gore sirali]}
        strategy(anahtar, mum, pencere, portfoy) -> sinyal sozlugu (pool_worker._run_on_candle)

        Her anahtarda last_t'den sonraki ve start_time'dan sonra kapanan mumlar, kapanis
        zamanina gore sirayla islenir.
        """
        info = {}
        steps = {}
        for key, candles in datasets.items():
            symbol, interval = split_key(key)
            step = interval_ms(interval)
            info[key] = (symbol, interval, step)
            last = self.last_t.get(key)
            for index, candle in enumerate(candles):
                t = int(candle['t'])
                if last is not None and t <= last:
                    continue
                if t + step <= self.start_time:
                    continue
                steps.setdefault(t + step, []).append((key, index))
        for close_time in sorted(steps):
            items = sorted(steps[close_time], key=lambda item: (-info[item[0]][2], item[0]))
            self._step(close_time, items, datasets, info, strategy)

    def close_all(self, prices, exit_time, reason='manual_stop'):
        """Elle durdurma: bekleyen girisler atilir, acik pozisyonlar verilen fiyattan kapatilir."""
        self.pending = {}
        for key in sorted(self.positions):
            price = (prices or {}).get(key)
            if price is None:
                price = self.last_marks.get(key)
            if price is None:
                raise ValueError(f'{key} icin kapanis fiyati yok')
            self.last_marks[key] = float(price)
            self._close(key, float(price), int(exit_time), reason)
        self._mark(int(exit_time))

    def close_at_end(self, datasets, reason='end_of_test'):
        """Backtest sonu: acik pozisyonlar kendi son mumunun kapanisindan kapatilir."""
        for key in sorted(self.positions):
            candles = datasets.get(key) or []
            if not candles:
                continue
            last = candles[-1]
            self._close(key, float(last['c']), int(last['t']), reason, candle=last)
        self.pending = {}

    # --- Ic adimlar ---

    def _step(self, close_time, items, datasets, info, strategy):
        late = close_time <= self.clock
        opening = items
        if self.rotate_days > 0:
            # Rotasyon kapanislari (EXP-079) bu acilistaki girislerden once; strateji sirasi degismez.
            opening = sorted(items, key=lambda item: not (self.pending.get(item[0]) or {}).get('rotate'))
        for key, index in opening:
            candle = datasets[key][index]
            self._open_bar(key, info[key], candle)
            self.last_t[key] = int(candle['t'])
            self.last_marks[key] = float(candle['c'])
            if self.hedge == 'spot':
                spot = self._hedge_candle(key, int(candle['t']))
                if spot is not None:
                    self.hedge_marks[key] = float(spot['c'])
        if late:
            # Bir anahtarin verisi onceki calismada alinamadiysa mumlari gecmiste kalir: SL/TP
            # islenir ama strateji calismaz (diger anahtarlar zaten ilerledi).
            self.counters['late_bars'] += len(items)
            return

        candidates = []
        for key, index in items:
            candles = datasets[key]
            candle = candles[index]
            start = 0 if not self.max_history_bars else max(0, index - self.max_history_bars + 1)
            if self.require_full_window and self.max_history_bars and index - start + 1 < self.max_history_bars:
                self.counters['short_window_bars'] += 1
                continue
            signal_data = strategy(key, candle, candles[start:index + 1], self._portfolio_view(key))
            self._after_strategy(key, info[key], candle, signal_data or {}, candidates)
        self._select(candidates, close_time)
        self.clock = close_time
        self._mark(close_time)

    def _open_bar(self, key, key_info, candle):
        rules = self.rules
        open_price = float(candle.get('o', candle['c']))
        pending = self.pending.pop(key, None)
        position = self.positions.get(key)
        if position is not None and rules.funding_mode != 'none':
            schedule = self._funding_schedule(key_info[0])
            self.equity -= _charge_funding(position, schedule, int(candle['t']), open_price)
        if pending is not None:
            signal = pending.get('signal')
            if position is not None and signal == 'close':
                reason = 'rotation' if pending.get('rotate') else 'signal'
                self._close(key, open_price, int(candle['t']), reason, candle=candle)
            elif position is not None and (signal == 'buy') == (position['side'] == 'long'):
                _apply_risk_update(
                    position,
                    pending,
                    open_price,
                    rules.stop_loss_mode,
                    rules.stop_loss_target_ratio,
                    rules.min_reward_risk,
                    rules.fee_rate,
                    rules.slip_rate,
                )
            elif position is not None and pending.get('reverse'):
                # Ters sinyal (exit_on_opposite_signal): acilista kapat, ayni yerde ters yone gir.
                # Buyukluk tek cekirdekteki gibi kapanistan sonraki sermayeyle.
                self._close(key, open_price, int(candle['t']), 'signal', candle=candle)
                position = None
            entry = pending if pending.get('entry') else pending.get('entry_after')
            if self.positions.get(key) is None and entry:
                if entry.get('notional') is None:
                    entry = {
                        **entry,
                        'notional': self._position_notional(),
                        'risk_budget': self._risk_budget(),
                        **self._scale_field(),
                    }
                self._enter(key, key_info, entry, candle)

        position = self.positions.get(key)
        if position is not None:
            exit_price, reason = _stop_or_target_price(
                position,
                candle,
                rules.fill_model,
                rules.same_candle_mode,
                rules.stop_trigger_mode,
            )
            if exit_price is not None:
                self._close(key, exit_price, int(candle['t']), reason, candle=candle)

    def _enter(self, key, key_info, pending, candle):
        rules = self.rules
        side = 'long' if pending.get('signal') == 'buy' else 'short'
        notional = float(pending.get('notional') or 0.0)
        risk_budget = pending.get('risk_budget')
        if rules.position_sizing == 'risk' and risk_budget is None:
            risk_budget = self._risk_budget()
        spot = None
        if self.hedge == 'spot':
            # Spot bacagi sadece vadeli short'un karsisinda (spot long); o anda spot mumu yoksa giris yok.
            spot = self._hedge_candle(key, int(candle['t']))
            if side != 'short' or spot is None:
                self.counters['hedge_missing' if side == 'short' else 'rejected_at_entry'] += 1
                return
        position = None
        if notional > 0:
            position = _open_position(
                side,
                candle,
                self.equity,
                notional,
                rules.fee_rate,
                rules.slip_rate,
                pending.get('sl_pct') if pending.get('sl_pct') is not None else rules.default_sl,
                pending.get('tp_pct') if pending.get('tp_pct') is not None else rules.default_tp,
                pending.get('sl_price'),
                pending.get('tp_price'),
                rules.stop_loss_mode,
                rules.stop_loss_target_ratio,
                rules.min_reward_risk,
                pending.get('meta'),
                price_key='o',
                risk_budget=risk_budget if rules.position_sizing == 'risk' else None,
                margin=self._margin_terms(),
            )
        if position is None:
            # Gerceklesen giris fiyatinda hedef gecersiz ya da maliyeti karsilamiyor; risk bazli
            # buyuklukte SL'siz sinyal de burada reddedilir.
            self.counters['rejected_at_entry'] += 1
            return
        symbol, interval, _ = key_info
        self.position_seq += 1
        self.equity -= position['entry_fee']
        if spot is not None:
            self._enter_hedge(position, spot)
        position.update({
            'id': f'pp_{self.position_seq}',
            'key': key,
            'symbol': symbol,
            'interval': interval,
            'signal_time': pending.get('signal_time'),
            'signal_key': pending.get('signal_key'),
            'score': pending.get('score'),
            'target_pct': pending.get('target_pct'),
        })
        if 'risk_scale' in pending:
            position['risk_scale'] = pending['risk_scale']
        self.positions[key] = position
        self.opened.append(dict(position))
        self.counters['entries'] += 1
        if position.get('margin_capped'):
            self.counters['margin_capped'] += 1
        signal_key = pending.get('signal_key')
        if signal_key:
            self.seen_signal_keys.append(signal_key)
            self._seen.add(signal_key)
            if len(self.seen_signal_keys) > SEEN_SIGNAL_LIMIT:
                del self.seen_signal_keys[:len(self.seen_signal_keys) - SEEN_SIGNAL_LIMIT]
                self._seen = set(self.seen_signal_keys)

    def _close(self, key, raw_exit_price, exit_time, reason, candle=None):
        rules = self.rules
        position = self.positions.pop(key)
        equity_before = self.equity
        hedge = position.get('hedge')
        hedge_trade = None
        if hedge is not None:
            hedge_trade = self._close_hedge(key, hedge, raw_exit_price, exit_time, reason, candle)
        self.equity, self.realized_pnl, trade = _close_position(
            position,
            raw_exit_price,
            exit_time,
            reason,
            rules.fee_rate,
            rules.slip_rate,
            self.equity,
            self.realized_pnl,
            self.trade_count + 1,
        )
        self.trade_count += 1
        if hedge_trade is not None:
            self._add_hedge_to_trade(trade, position, hedge_trade, equity_before)
        trade.update({
            'positionId': position.get('id'),
            'key': key,
            'symbol': position.get('symbol'),
            'interval': position.get('interval'),
            'signalTime': position.get('signal_time'),
            'targetPct': position.get('target_pct'),
            'score': position.get('score'),
        })
        self.trades.append(trade)
        self.peak_equity = max(self.peak_equity, self.equity)
        if self.peak_equity > 0:
            drawdown = (self.peak_equity - self.equity) / self.peak_equity * 100.0
            self.max_drawdown_pct = max(self.max_drawdown_pct, drawdown)
        return trade

    # --- Spot bacagi (hedge: spot) ---

    def _hedge_candle(self, key, time):
        return self._hedge_candles.get(key, {}).get(int(time))

    def _enter_hedge(self, position, spot):
        """Vadeli short'la ayni adette spot long, ayni mumun spot acilisindan (kayma + komisyon)."""
        rules = self.rules
        qty = float(position['qty'])
        entry_price = float(spot.get('o', spot['c'])) * (1 + rules.slip_rate)
        notional = qty * entry_price
        entry_fee = notional * rules.fee_rate
        self.equity -= entry_fee
        position['hedge'] = {
            'side': 'long',
            'entry_time': int(spot['t']),
            'entry_price': entry_price,
            'qty': qty,
            'notional': notional,
            'entry_fee': entry_fee,
        }

    def _hedge_exit_price(self, key, raw_exit_price, exit_time, reason, candle):
        """Spot bacaginin ham cikis fiyati.

        - Acilista kapanis (sinyal): ayni mumun spot acilisi.
        - Veri sonu: ayni mumun spot kapanisi.
        - Mum icinde (SL, TP, likidasyon): vadeli cikis fiyati x (spot acilis / vadeli acilis). Mum
          icindeki an icin spot fiyati yok; spot ile vadeli arasindaki oranin mum boyunca acilistaki
          gibi kaldigi varsayilir.
        - O anda spot mumu yoksa son bilinen spot kapanisi.
        """
        spot = self._hedge_candle(key, exit_time)
        if spot is None:
            self.counters['hedge_missing'] += 1
            return self.hedge_marks.get(key)
        spot_open = float(spot.get('o', spot['c']))
        if reason == 'end_of_test':
            return float(spot['c'])
        if reason in ('sl', 'tp', 'liquidation') and candle is not None:
            perp_open = float(candle.get('o', candle['c']))
            if perp_open > 0:
                return float(raw_exit_price) * spot_open / perp_open
        return spot_open

    def _close_hedge(self, key, hedge, raw_exit_price, exit_time, reason, candle):
        rules = self.rules
        raw = self._hedge_exit_price(key, raw_exit_price, exit_time, reason, candle)
        if raw is None:
            raw = float(hedge['entry_price'])
        exit_price = float(raw) * (1 - rules.slip_rate)
        qty = float(hedge['qty'])
        gross = (exit_price - float(hedge['entry_price'])) * qty
        exit_fee = abs(exit_price * qty) * rules.fee_rate
        self.equity += gross - exit_fee
        self.realized_pnl += gross - exit_fee - float(hedge['entry_fee'])
        return {
            'entryPrice': round(float(hedge['entry_price']), 8),
            'exitPrice': round(exit_price, 8),
            'qty': round(qty, 8),
            'notional': round(float(hedge['notional']), 4),
            'grossPnl': round(gross, 4),
            'feePaid': round(float(hedge['entry_fee']) + exit_fee, 4),
            'exitFee': round(exit_fee, 4),
            'netPnl': round(gross - exit_fee - float(hedge['entry_fee']), 4),
        }

    def _add_hedge_to_trade(self, trade, position, hedge_trade, equity_before):
        """Islem satiri iki bacagin toplami; vadeli bacak `perp`, spot bacagi `hedge` altinda."""
        trade['perp'] = {name: trade[name] for name in ('grossPnl', 'netPnl', 'feePaid', 'exitFee')}
        trade['hedge'] = hedge_trade
        net = trade['netPnl'] + hedge_trade['netPnl']
        trade['grossPnl'] = round(trade['grossPnl'] + hedge_trade['grossPnl'], 4)
        trade['netPnl'] = round(net, 4)
        trade['feePaid'] = round(trade['feePaid'] + hedge_trade['feePaid'], 4)
        trade['exitFee'] = round(trade['exitFee'] + hedge_trade['exitFee'], 4)
        notional = float(position['notional'])
        trade['pnlPct'] = round(net / notional * 100.0, 4) if notional > 0 else 0.0
        trade['accountReturnPct'] = round(net / equity_before * 100.0, 4) if equity_before > 0 else 0.0
        risk_amount = position.get('risk_amount')
        if risk_amount:
            trade['rMultiple'] = round(net / float(risk_amount), 4)

    def _used_capital(self):
        """Acik pozisyonlarin kilitledigi sermaye: izole marjin + spot bacaklarinin tutari."""
        spot = sum(float(position['hedge']['notional']) for position in self.positions.values() if position.get('hedge'))
        return used_margin(self.positions.values()) + spot

    def _margin_terms(self):
        terms = self.rules.margin_terms(self.leverage, self.equity - self._used_capital())
        if terms is None or self.hedge != 'spot':
            return terms
        # Spot bacagi da bos sermayeden odenir: vadeli marjin + giris komisyonu + spot tutari +
        # spot komisyonu bos sermayeyi asmasin. _open_position'daki sinir bos / (1/kaldirac + komisyon).
        leverage, maintenance, free = terms
        fee = self.rules.fee_rate
        scale = (1.0 / leverage + fee) / (1.0 / leverage + fee + 1.0 + self.rules.slip_rate + fee)
        return leverage, maintenance, free * scale

    def _portfolio_view(self, key):
        position = self.positions.get(key)
        view = {'usdt': self.equity, 'has_position': position is not None, 'pnl': self.realized_pnl}
        if position is not None:
            view['side'] = 'BUY' if position['side'] == 'long' else 'SELL'
        return view

    def _after_strategy(self, key, key_info, candle, signal_data, candidates):
        rules = self.rules
        symbol, interval, step = key_info
        signal = signal_data.get('signal') or 'hold'
        if interval in self.confirm_intervals:
            self._remember_htf(key, step, signal_data, candle)

        position = self.positions.get(key)
        if position is not None:
            # Tek cekirdekteki close_bar ile ayni: SL/TP guncellemesi, sinyal sonraki acilisa.
            _apply_risk_update(
                position,
                signal_data,
                candle['c'],
                rules.stop_loss_mode,
                rules.stop_loss_target_ratio,
                rules.min_reward_risk,
                rules.fee_rate,
                rules.slip_rate,
            )
            if signal not in ('buy', 'sell', 'close'):
                return
            queued = {name: signal_data.get(name) for name in _SIGNAL_KEYS}
            opposite = signal != 'close' and (signal == 'buy') != (position['side'] == 'long')
            if opposite and rules.exit_on_opposite_signal:
                queued['reverse'] = True
                queued['entry_after'] = self._entry_candidate(key, key_info, candle, signal_data)
            self.pending[key] = queued
            return

        if signal not in ('buy', 'sell'):
            return
        entry = self._entry_candidate(key, key_info, candle, signal_data)
        if entry is not None:
            candidates.append((key, entry))

    def _entry_candidate(self, key, key_info, candle, signal_data):
        """Giris kurallari (periyot, ust periyot onayi, ayni formasyon); gecerse bekleyen giris."""
        symbol, interval, step = key_info
        if not self.accept_entries:
            return None
        if self.entry_intervals and interval not in self.entry_intervals:
            return None
        side = 'long' if signal_data.get('signal') == 'buy' else 'short'
        meta = signal_data.get('meta') if isinstance(signal_data.get('meta'), dict) else {}

        confirmation = None
        if self.confirm_intervals:
            confirmation = self._htf_confirmation(symbol, step, side)
            if confirmation is None:
                self.counters['rejected_htf'] += 1
                return None

        signal_key = _signal_key(key, meta)
        if signal_key and signal_key in self._seen:
            self.counters['duplicate_signals'] += 1
            return None

        target_pct = _target_pct(signal_data, float(candle['c']))
        entry = {name: signal_data.get(name) for name in _SIGNAL_KEYS}
        if confirmation is not None:
            entry['meta'] = {
                **meta,
                'htf_confirmed': True,
                'htf_interval': confirmation['interval'],
                'htf_pattern': confirmation.get('pattern'),
                'htf_direction': confirmation.get('direction'),
                'htf_signal_time': confirmation.get('signal_time'),
                'htf_quality': confirmation.get('quality'),
            }
        entry.update({
            'entry': True,
            'signal_time': int(candle['t']),
            'signal_key': signal_key,
            'target_pct': target_pct,
            'score': _score(self.score_mode, meta.get('quality'), target_pct),
        })
        return entry

    def _funding_schedule(self, symbol):
        rules = self.rules
        if rules.funding_mode == 'fixed':
            return rules.funding
        schedule = self._funding.get(symbol)
        if schedule is None:
            schedule = rules.funding_schedule(self._funding_rates.get(symbol) or [])
            self._funding[symbol] = schedule
        return schedule

    def _position_notional(self):
        if self.hedge == 'spot':
            # Bir cift icin sermaye: vadeli marjin (tutar / kaldirac) + spot tutari.
            return self.equity / self.max_positions * self.leverage / (1.0 + self.leverage)
        return self.equity / self.max_positions * self.leverage

    def _select(self, candidates, close_time=None):
        if not candidates:
            return
        reserved = len(self.positions) + sum(1 for item in self.pending.values() if item.get('entry'))
        slots = max(0, self.max_positions - reserved)
        notional = self._position_notional()
        risk_budget = self._risk_budget()
        scale = self._scale_field()
        if not notional > 0:
            slots = 0
        # Python siralamasi kararli: esit puanda once ust periyot, sonra anahtar adi.
        candidates.sort(key=lambda item: item[1]['score'], reverse=True)
        sides = self._side_counts() if self.max_side_positions > 0 else None
        accepted = 0
        for key, entry in candidates:
            if accepted >= slots:
                stale = self._stale_position(close_time) if self.rotate_days > 0 and notional > 0 else None
                if stale is None:
                    break
                self.pending[stale] = {'signal': 'close', 'rotate': True}
                self.counters['rotations'] += 1
                slots += 1
            if sides is not None:
                side = 'long' if entry.get('signal') == 'buy' else 'short'
                if sides[side] >= self.max_side_positions:
                    self.counters['side_capped'] += 1
                    continue
                sides[side] += 1
            entry['notional'] = notional
            if risk_budget is not None:
                entry['risk_budget'] = risk_budget
            entry.update(scale)
            self.pending[key] = entry
            accepted += 1
        self.counters['rejected_signals'] += len(candidates) - accepted

    def _stale_position(self, close_time):
        """Rotasyon (EXP-079): en az `rotate_days` gundur acik, son kapanisi karli tarafta olmayan, bekleyen emri
        olmayan en eski pozisyonun anahtari (yoksa None)."""
        limit = int(close_time) - self.rotate_days * 86_400_000
        stale = []
        for key, position in self.positions.items():
            mark = self.last_marks.get(key)
            if key in self.pending or mark is None or int(position['entry_time']) > limit:
                continue
            entry = float(position['entry_price'])
            if (mark <= entry) if position['side'] == 'long' else (mark >= entry):
                stale.append((int(position['entry_time']), key))
        return min(stale)[1] if stale else None

    def _side_counts(self):
        """Yon basina acik pozisyon + kabul edilmis (bekleyen) giris sayisi."""
        sides = {'long': 0, 'short': 0}
        for position in self.positions.values():
            sides[position['side']] += 1
        for item in self.pending.values():
            if item.get('entry'):
                sides['long' if item.get('signal') == 'buy' else 'short'] += 1
        return sides

    def _remember_htf(self, key, step, signal_data, candle):
        signal = signal_data.get('signal')
        if signal not in ('buy', 'sell'):
            return
        meta = signal_data.get('meta') if isinstance(signal_data.get('meta'), dict) else {}
        signal_time = _positive_int(meta.get('d_time')) or _positive_int(meta.get('signal_time')) or int(candle['t'])
        self.htf_signals[key] = {
            'signal': signal,
            'pattern': meta.get('pattern'),
            'direction': meta.get('direction'),
            'quality': meta.get('quality'),
            'signal_time': signal_time,
            'expires_at': signal_time + step * self.confirm_bars,
        }

    def _htf_confirmation(self, symbol, step, side):
        expected = 'buy' if side == 'long' else 'sell'
        for interval in self.confirm_intervals:
            if interval_ms(interval) <= step:
                continue
            key = f'{symbol}|{interval}'
            item = self.htf_signals.get(key)
            if item is None or item.get('signal') != expected:
                continue
            # Ust periyot sinyali, o periyodun son kapanan mumu itibariyla hala gecerli mi.
            if int(item.get('expires_at') or 0) < int(self.last_t.get(key, 0)):
                continue
            return {'interval': interval, **item}
        return None

    def _risk_budget(self):
        """Bu anki risk butcesi (notional modda None); dusus olcegi aciksa `drawdown_scale` ile carpilir."""
        budget = self.rules.risk_budget(self.equity)
        if budget is None or not self.drawdown_step_pct > 0:
            return budget
        return budget * self.drawdown_scale()

    def _scale_field(self):
        """Dusus olcegi aciksa girise yazilan `risk_scale` (pozisyon kaydinda da kalir); kapaliysa bos."""
        return {'risk_scale': self.drawdown_scale()} if self.drawdown_step_pct > 0 else {}

    def drawdown_scale(self):
        """Mark zirvesinden dusus: her `drawdown_step_pct` puanda risk `drawdown_cut_pct` puan azalir, en az 0."""
        if not self.drawdown_step_pct > 0:
            return 1.0
        mark = self._mark_value()
        peak = max(self.mark_peak_equity, mark)
        if not peak > 0:
            return 0.0
        steps = math.floor((peak - mark) / peak * 100.0 / self.drawdown_step_pct)
        return max(0.0, 1.0 - steps * self.drawdown_cut_pct / 100.0)

    def _mark_value(self):
        mark = self.equity
        for key, position in self.positions.items():
            mark += _unrealized_pnl(position, self.last_marks.get(key, position['entry_price']))
            hedge = position.get('hedge')
            if hedge is not None:
                price = self.hedge_marks.get(key, hedge['entry_price'])
                mark += (float(price) - float(hedge['entry_price'])) * float(hedge['qty'])
        return mark

    def _mark(self, time):
        mark = self._mark_value()
        self.mark_equity = mark
        self.mark_peak_equity = max(self.mark_peak_equity, mark)
        if self.mark_peak_equity > 0:
            drawdown = (self.mark_peak_equity - mark) / self.mark_peak_equity * 100.0
            self.mark_max_drawdown_pct = max(self.mark_max_drawdown_pct, drawdown)
        self.equity_curve.append({'t': time, 'value': round(mark, 2)})


def _signal_key(key, meta):
    """Ayni formasyona tek islem: strateji signal_key verirse o, yoksa harmonik D noktasi."""
    custom = meta.get('signal_key')
    if custom not in (None, ''):
        return f'{key}|{custom}'
    d_time = _positive_int(meta.get('d_time'))
    if d_time is None:
        return None
    return '|'.join(str(part) for part in (
        key,
        meta.get('pattern'),
        meta.get('zigzag_length'),
        meta.get('direction'),
        d_time,
    ))


def _target_pct(signal_data, reference):
    tp_price = signal_data.get('tp_price')
    if tp_price is not None and reference > 0:
        return abs(float(tp_price) - reference) / reference * 100.0
    tp_pct = signal_data.get('tp_pct')
    if tp_pct is not None:
        return abs(float(tp_pct))
    return 0.0


def _score(mode, quality, target_pct):
    try:
        quality = max(0.0, float(quality or 0.0))
    except (TypeError, ValueError):
        quality = 0.0
    if mode == 'quality':
        score = quality
    elif mode == 'quality_target':
        score = quality * math.sqrt(max(0.0, target_pct))
    else:
        score = target_pct
    return score if math.isfinite(score) else 0.0


def _positive_int(value):
    try:
        number = int(value)
    except (TypeError, ValueError):
        return None
    return number if number > 0 else None
