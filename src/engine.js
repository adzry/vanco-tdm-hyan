// ─── CONSTANTS ────────────────────────────────────────────────────────────────
export const INFECTIONS = {
  UTI:         { label: 'UTI / Urosepsis',    tmin: 10, tmax: 15, auc: false },
  SSTI:        { label: 'Skin & Soft Tissue', tmin: 10, tmax: 15, auc: false },
  PNEUMONIA:   { label: 'Pneumonia',          tmin: 15, tmax: 20, auc: false },
  OSTEO:       { label: 'Osteomyelitis',      tmin: 15, tmax: 20, auc: false },
  BACTEREMIA:  { label: 'Bacteremia',         tmin: 15, tmax: 20, auc: true  },
  ENDOCARDITIS:{ label: 'Endocarditis',       tmin: 15, tmax: 20, auc: true  },
  MENINGITIS:  { label: 'Meningitis',         tmin: 15, tmax: 20, auc: true  },
}

export const LOADING_SEV = ['SEVERE','BACTEREMIA','ENDOCARDITIS','MENINGITIS']
export const VIALS       = [500, 750, 1000, 1250, 1500]

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const r = (v, d = 2) => parseFloat(v.toFixed(d))

export function calcIBW(height_cm, sex) {
  const inches = (height_cm - 152.4) / 2.54
  return r((sex === 'L' ? 50 : 45.5) + 2.3 * inches)
}

export function selectWeight(actual, ibw) {
  const p120 = r(ibw * 1.2)
  if (actual > p120) {
    const abw = r(ibw + 0.4 * (actual - ibw))
    return { w: abw, type: 'ABW', obese: true, underweight: false, p120 }
  }
  if (actual < ibw) return { w: actual, type: 'Actual BW', obese: false, underweight: true, p120 }
  return { w: actual, type: 'Actual BW', obese: false, underweight: false, p120 }
}

export function capSCr(scr_umol, age) {
  if (age >= 60 && scr_umol < 88.4) return { v: 88.4, capped: true }
  return { v: scr_umol, capped: false }
}

export function calcCrCl(age, weight, scr_umol, sex) {
  const mgdl  = scr_umol / 88.4
  const raw   = ((140 - age) * weight) / (72 * mgdl)
  return r(raw * (sex === 'P' ? 0.85 : 1))
}

export function calcPopPK(crcl, weight) {
  const ke  = r(0.00083 * crcl + 0.0044, 4)
  const t_half = r(0.693 / ke)
  const vd  = r(0.7 * weight)
  return { ke, t_half, vd }
}

export function recommendDose(crcl, weight) {
  let interval
  if      (crcl >= 90) interval = 'Q8-12h'
  else if (crcl >= 50) interval = 'Q12h'
  else if (crcl >= 30) interval = 'Q24h'
  else if (crcl >= 10) interval = 'Q24-48h'
  else                 interval = 'Level-based'

  const min_mg = Math.round(15 * weight)
  const max_mg = Math.round(20 * weight)
  const mid    = (min_mg + max_mg) / 2
  const rec    = VIALS.reduce((a, b) => Math.abs(b - mid) < Math.abs(a - mid) ? b : a)
  return { interval, min_mg, max_mg, rec }
}

export function calcSCrTrend(scr_now, scr_prev) {
  if (!scr_prev || !scr_now) return null
  const diff = scr_now - scr_prev
  const pct  = r((diff / scr_prev) * 100, 1)
  let status, color
  if      (pct > 50)  { status = 'AKI URGENT';           color = 'red'    }
  else if (pct > 25)  { status = 'Renal deteriorating';  color = 'orange' }
  else if (pct > 0)   { status = 'Mild increase';        color = 'yellow' }
  else if (pct < 0)   { status = 'Improving';            color = 'green'  }
  else                { status = 'Stable';               color = 'green'  }
  return { pct, status, color }
}

export function calcWithholdHours(pre_level, target_level, ke) {
  return r((Math.log(pre_level) - Math.log(target_level)) / ke)
}

export function calcCRestart(pre_level, ke, withhold_h) {
  return r(pre_level * Math.exp(-ke * withhold_h))
}

export function simulateDose(c_restart, ke, vd, dose, tau) {
  const c_trough = r(c_restart * Math.exp(-ke * tau))
  const c_peak   = r(c_trough + dose / vd)
  const auc24    = r(((c_peak + c_trough) / 2) * tau * (24 / tau), 1)
  return { c_trough, c_peak, auc24 }
}

export function calcAUCPopulation(ke, vd, dose, interval) {
  const cl         = r(ke * vd, 4)
  const daily_dose = dose * (24 / interval)
  const auc24      = r(daily_dose / cl, 1)
  return { cl, auc24 }
}

export function interpretLevel(trough, auc24, infection_key) {
  const t = INFECTIONS[infection_key] || INFECTIONS.UTI
  let status = 'Therapeutic', color = 'green'

  if      (trough > 25)  { status = 'TOXIC — Nephrotoxicity risk tinggi'; color = 'red'    }
  else if (trough > 20)  { status = 'Supratherapeutic';                  color = 'orange' }
  else if (trough < 10)  { status = 'Subtherapeutic';                    color = 'blue'   }

  if (t.auc && auc24) {
    if      (auc24 > 800) { status = 'TOXIC — AUC kritikal';         color = 'red'    }
    else if (auc24 > 600) { status = 'Supratherapeutic (AUC)';       color = 'orange' }
    else if (auc24 < 400) { status = 'Subtherapeutic (AUC)';         color = 'blue'   }
  }
  return { status, color, target: t }
}

export function addHours(datetime_str, hours) {
  if (!datetime_str) return '—'
  const d = new Date(datetime_str)
  d.setMinutes(d.getMinutes() + hours * 60)
  return d.toLocaleString('ms-MY', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

// ─── FULL CALC MODE 1 ─────────────────────────────────────────────────────────
export function calcMode1(f) {
  const age = +f.umur, h = +f.tinggi, actual = +f.bw, scr = +f.scr
  if (!age || !h || !actual || !scr) return null

  const ibw  = calcIBW(h, f.jantina)
  const wt   = selectWeight(actual, ibw)
  const cap  = capSCr(scr, age)
  const cc   = calcCrCl(age, wt.w, cap.v, f.jantina)
  const pk   = calcPopPK(cc, wt.w)
  const dr   = recommendDose(cc, wt.w)
  const need_loading = LOADING_SEV.includes(f.severity)
  const loading = need_loading ? Math.min(Math.round(28 * actual), 3000) : null
  const t    = INFECTIONS[f.infection] || INFECTIONS.UTI
  const trend = calcSCrTrend(scr, +f.scr_prev)

  return {
    ibw, wt, cap, cc, pk, dr, need_loading, loading, t, trend,
    ss_min: r(4 * pk.t_half), ss_max: r(5 * pk.t_half),
  }
}

// ─── FULL CALC MODE 2 ─────────────────────────────────────────────────────────
export function calcMode2(f) {
  const age    = +f.umur, h = +f.tinggi, actual = +f.bw, scr = +f.scr
  const pre    = +f.pre, post = +f.post
  const dose   = +f.dose, interval = +f.interval, dg = +f.doses_given

  if (!age || !h || !actual || !scr || !pre || !dose) return null

  const ibw  = calcIBW(h, f.jantina)
  const wt   = selectWeight(actual, ibw)
  const cap  = capSCr(scr, age)
  const cc   = calcCrCl(age, wt.w, cap.v, f.jantina)
  const pk   = calcPopPK(cc, wt.w)
  const trend = calcSCrTrend(scr, +f.scr_prev)

  const total_h   = dg * interval
  const half_lives = r(total_h / pk.t_half)
  const ss_reached = half_lives >= 4

  // Gate check
  const gate_fail = post > 0 && post >= pre

  // Always use population PK (gate fail or no post)
  const { auc24, cl } = calcAUCPopulation(pk.ke, pk.vd, dose, interval)
  const { status: lvl_status, color: lvl_color, target: t } =
    interpretLevel(pre, auc24, f.infection)

  const is_supra  = pre > 20 || auc24 > 600
  const wh        = is_supra ? calcWithholdHours(pre, t.tmin, pk.ke) : null
  const restart_t = wh ? addHours(f.last_dose, wh) : null
  const c_restart = wh ? calcCRestart(pre, pk.ke, wh) : pre

  // Simulations
  const taus = cc >= 50 ? [12] : [24]
  const sims = []
  for (const tau of taus) {
    for (const d of [750, 1000, 1250]) {
      const sm = simulateDose(c_restart, pk.ke, pk.vd, d, tau)
      const trough_ok = sm.c_trough >= t.tmin && sm.c_trough <= t.tmax
      const auc_ok    = !t.auc || (sm.auc24 >= 400 && sm.auc24 <= 600)
      sims.push({ dose: d, tau, ...sm, hit: trough_ok && auc_ok })
    }
  }

  return {
    ibw, wt, cap, cc, pk, trend,
    total_h, half_lives, ss_reached,
    gate_fail, auc24, cl, pre, post,
    lvl_status, lvl_color, t,
    is_supra, wh, restart_t, c_restart,
    sims, any_hit: sims.some(s => s.hit),
    ss_min: r(4 * pk.t_half), ss_max: r(5 * pk.t_half),
  }
}
