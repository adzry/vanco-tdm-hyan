import React, { useState, useCallback } from 'react'
import { INFECTIONS, LOADING_SEV, calcMode1, calcMode2 } from './engine.js'
import {
  Field, Row, SectionLabel, ResultCard, CalcRow, BigValue, BigLabel,
  Flag, CardTitle, EmptyState, SimTable,
} from './components.jsx'

const GSURL = 'https://script.google.com/macros/s/AKfycbxxks6gdKIG9-JfiIcE_mUGY1XyFf4qUnrzmBHrQJmUh-B_lBgKFB3LJkB7f92MMQ6BoA/exec'

const DEF_M1 = {
  nama:'', umur:'', jantina:'P', tinggi:'', bw:'',
  scr:'', scr_prev:'', infection:'UTI', severity:'MODERATE',
  renal:'NORMAL', pharmacist:'',
}
const DEF_M2 = {
  nama:'', umur:'', jantina:'P', tinggi:'', bw:'',
  scr:'', scr_prev:'', infection:'UTI',
  dose:'', interval:'8', doses_given:'', last_dose:'',
  pre:'', post:'', sq:'NORMAL', pharmacist:'', catatan:'',
}

// ─── INFECTION OPTIONS ────────────────────────────────────────────────────────
function InfOpts({ val, onChange }) {
  return (
    <select value={val} onChange={e => onChange(e.target.value)}>
      {Object.entries(INFECTIONS).map(([k, v]) => (
        <option key={k} value={k}>{v.label}</option>
      ))}
    </select>
  )
}

// ─── MODE 1 FORM ─────────────────────────────────────────────────────────────
function FormMode1({ f, u }) {
  return (
    <>
      <SectionLabel>Maklumat Pesakit</SectionLabel>
      <Field label="Nama Pesakit">
        <input type="text" value={f.nama} onChange={e => u('nama', e.target.value)} placeholder="Nama penuh" />
      </Field>
      <Row>
        <Field label="Umur (tahun)">
          <input type="number" value={f.umur} onChange={e => u('umur', e.target.value)} placeholder="61" />
        </Field>
        <Field label="Jantina">
          <select value={f.jantina} onChange={e => u('jantina', e.target.value)}>
            <option value="P">Perempuan</option>
            <option value="L">Lelaki</option>
          </select>
        </Field>
      </Row>
      <Row>
        <Field label="Tinggi (cm)">
          <input type="number" value={f.tinggi} onChange={e => u('tinggi', e.target.value)} placeholder="155" />
        </Field>
        <Field label="Actual BW (kg)">
          <input type="number" value={f.bw} onChange={e => u('bw', e.target.value)} placeholder="115" />
        </Field>
      </Row>

      <SectionLabel>Fungsi Renal</SectionLabel>
      <Row>
        <Field label="SCr semasa (µmol/L)">
          <input type="number" value={f.scr} onChange={e => u('scr', e.target.value)} placeholder="39" />
        </Field>
        <Field label="SCr sebelum (µmol/L)">
          <input type="number" value={f.scr_prev} onChange={e => u('scr_prev', e.target.value)} placeholder="Jika ada" />
        </Field>
      </Row>
      <Field label="Renal Status">
        <select value={f.renal} onChange={e => u('renal', e.target.value)}>
          <option value="NORMAL">Normal</option>
          <option value="AKI">AKI</option>
          <option value="CKD">CKD</option>
          <option value="DIALYSIS">Dialysis / CRRT</option>
        </select>
      </Field>

      <SectionLabel>Jangkitan</SectionLabel>
      <Row>
        <Field label="Infection Site">
          <InfOpts val={f.infection} onChange={v => u('infection', v)} />
        </Field>
        <Field label="Severity">
          <select value={f.severity} onChange={e => u('severity', e.target.value)}>
            <option value="MILD">Mild</option>
            <option value="MODERATE">Moderate</option>
            <option value="SEVERE">Severe</option>
            <option value="BACTEREMIA">Bacteremia</option>
            <option value="ENDOCARDITIS">Endocarditis</option>
            <option value="MENINGITIS">Meningitis</option>
          </select>
        </Field>
      </Row>

      <SectionLabel>Dokumentasi</SectionLabel>
      <Field label="Pharmacist">
        <input type="text" value={f.pharmacist} onChange={e => u('pharmacist', e.target.value)} placeholder="Nama pharmacist" />
      </Field>
    </>
  )
}

// ─── MODE 2 FORM ─────────────────────────────────────────────────────────────
function FormMode2({ f, u }) {
  return (
    <>
      <SectionLabel>Maklumat Pesakit</SectionLabel>
      <Field label="Nama Pesakit">
        <input type="text" value={f.nama} onChange={e => u('nama', e.target.value)} placeholder="Nama penuh" />
      </Field>
      <Row>
        <Field label="Umur (tahun)">
          <input type="number" value={f.umur} onChange={e => u('umur', e.target.value)} placeholder="61" />
        </Field>
        <Field label="Jantina">
          <select value={f.jantina} onChange={e => u('jantina', e.target.value)}>
            <option value="P">Perempuan</option>
            <option value="L">Lelaki</option>
          </select>
        </Field>
      </Row>
      <Row>
        <Field label="Tinggi (cm)">
          <input type="number" value={f.tinggi} onChange={e => u('tinggi', e.target.value)} placeholder="155" />
        </Field>
        <Field label="Actual BW (kg)">
          <input type="number" value={f.bw} onChange={e => u('bw', e.target.value)} placeholder="115" />
        </Field>
      </Row>

      <SectionLabel>Fungsi Renal</SectionLabel>
      <Row>
        <Field label="SCr semasa (µmol/L)">
          <input type="number" value={f.scr} onChange={e => u('scr', e.target.value)} placeholder="56" />
        </Field>
        <Field label="SCr sebelum (µmol/L)">
          <input type="number" value={f.scr_prev} onChange={e => u('scr_prev', e.target.value)} placeholder="39" />
        </Field>
      </Row>

      <SectionLabel>Regimen Semasa</SectionLabel>
      <Row>
        <Field label="Dos semasa (mg)">
          <input type="number" value={f.dose} onChange={e => u('dose', e.target.value)} placeholder="1000" />
        </Field>
        <Field label="Interval">
          <select value={f.interval} onChange={e => u('interval', e.target.value)}>
            <option value="8">Q8h</option>
            <option value="12">Q12h</option>
            <option value="24">Q24h</option>
            <option value="48">Q48h</option>
          </select>
        </Field>
      </Row>
      <Row>
        <Field label="Bilangan dos diterima">
          <input type="number" value={f.doses_given} onChange={e => u('doses_given', e.target.value)} placeholder="8" />
        </Field>
        <Field label="Masa dos terakhir">
          <input type="datetime-local" value={f.last_dose} onChange={e => u('last_dose', e.target.value)} />
        </Field>
      </Row>

      <SectionLabel>Level TDM</SectionLabel>
      <Row>
        <Field label="Pre-dose level (mg/L)">
          <input type="number" step="0.1" value={f.pre} onChange={e => u('pre', e.target.value)} placeholder="32.5" />
        </Field>
        <Field label="Post-dose level (mg/L)">
          <input type="number" step="0.1" value={f.post} onChange={e => u('post', e.target.value)} placeholder="37.5" />
        </Field>
      </Row>
      <Field label="Kualiti Sample">
        <select value={f.sq} onChange={e => u('sq', e.target.value)}>
          <option value="NORMAL">Normal</option>
          <option value="SLIGHTLY_HAEMOLYSED">Slightly Haemolysed</option>
          <option value="HAEMOLYSED">Haemolysed</option>
          <option value="LIPAEMIC">Lipaemic</option>
          <option value="DELAYED">Delayed</option>
        </select>
      </Field>

      <SectionLabel>Jangkitan</SectionLabel>
      <Field label="Infection Site">
        <InfOpts val={f.infection} onChange={v => u('infection', v)} />
      </Field>

      <SectionLabel>Dokumentasi</SectionLabel>
      <Row>
        <Field label="Pharmacist">
          <input type="text" value={f.pharmacist} onChange={e => u('pharmacist', e.target.value)} placeholder="Nama" />
        </Field>
        <Field label="Catatan">
          <input type="text" value={f.catatan} onChange={e => u('catatan', e.target.value)} placeholder="Catatan" />
        </Field>
      </Row>
    </>
  )
}

// ─── RESULTS MODE 1 ───────────────────────────────────────────────────────────
function ResultsMode1({ res, f }) {
  if (!res) return <EmptyState icon="💊" message="Lengkapkan maklumat pesakit untuk lihat cadangan dos" />
  const { ibw, wt, cap, cc, pk, dr, need_loading, loading, t, trend, ss_min, ss_max } = res

  return (
    <>
      <ResultCard color="gold">
        <BigLabel>Berat Digunakan</BigLabel>
        <BigValue value={wt.w} unit="kg" color="gold" />
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3 }}>
          {wt.type} · IBW {ibw}kg · Actual {f.bw}kg
          {wt.obese && ' · OBESE'}
          {wt.underweight && ' · UNDERWEIGHT'}
        </div>
        {wt.underweight && <Flag type="warn" style={{ marginTop: 6 }}>⚠ Pesakit underweight — risiko underdosing</Flag>}
      </ResultCard>

      <ResultCard color="blue">
        <BigLabel>CrCl</BigLabel>
        <BigValue value={cc} unit="mL/min" color="blue" />
        <CalcRow label="SCr asal" value={`${f.scr} µmol/L`} />
        <CalcRow label="SCr dikira" value={`${cap.v} µmol/L${cap.capped ? ' (dicap)' : ''}`} />
        {cap.capped && <Flag type="warn">⚠ SCr dicap 88.4 µmol/L — umur ≥60 tahun, risiko overestimation renal</Flag>}
        {trend && <Flag type={trend.color === 'red' ? 'error' : trend.color === 'green' ? 'ok' : 'warn'}>
          Trend SCr: {f.scr_prev} → {f.scr} µmol/L (+{trend.pct}%) — {trend.status}
        </Flag>}
        {f.renal === 'DIALYSIS' && <Flag type="error">⚠ HENTI: Dialysis/CRRT — rujuk pharmacist senior / nephrologist</Flag>}
      </ResultCard>

      <ResultCard color="default">
        <CardTitle>PK Populasi (Matzke)</CardTitle>
        <CalcRow label="Ke" value={pk.ke} unit="h⁻¹" />
        <CalcRow label="t½" value={pk.t_half} unit="jam" />
        <CalcRow label="Vd" value={pk.vd} unit="L" />
        <CalcRow label="Steady state" value={`~${ss_min}–${ss_max} jam`} />
      </ResultCard>

      <ResultCard color="green">
        <CardTitle color="var(--green)">Cadangan Dos</CardTitle>
        {need_loading
          ? <CalcRow label="Loading dose" value={`${loading}mg IV (Actual BW)`} />
          : <Flag type="ok">Loading dose TIDAK DIPERLUKAN (Severity: {f.severity})</Flag>
        }
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 20, fontWeight: 700, color: 'var(--green)', margin: '8px 0' }}>
          {dr.rec}mg <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{dr.interval}</span>
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
          Range: {dr.min_mg}–{dr.max_mg}mg · Infus max 500mg/jam
        </div>
        <CalcRow label="Target" value={`Trough ${t.tmin}–${t.tmax} mg/L${t.auc ? ' + AUC 400–600' : ''}`} />
        <CalcRow label="First TDM" value="Trough — 30 min sebelum dos ke-4/5" />
      </ResultCard>
    </>
  )
}

// ─── RESULTS MODE 2 ───────────────────────────────────────────────────────────
function ResultsMode2({ res, f }) {
  if (!res) return <EmptyState icon="📊" message="Lengkapkan data untuk analisis dose adjustment" />
  const {
    ibw, wt, cap, cc, pk, trend,
    total_h, half_lives, ss_reached,
    gate_fail, auc24, pre, post,
    lvl_status, lvl_color, t,
    is_supra, wh, restart_t, c_restart,
    sims, any_hit, ss_min, ss_max,
  } = res

  const lvlFlagType = lvl_color === 'green' ? 'ok' : lvl_color === 'red' || lvl_color === 'orange' ? 'error' : 'info'

  return (
    <>
      <ResultCard color="gold">
        <CalcRow label="IBW" value={`${ibw} kg`} />
        <CalcRow label="Berat digunakan" value={`${wt.w} kg (${wt.type})`} />
        <CalcRow label="SCr dikira" value={`${cap.v} µmol/L${cap.capped ? ' ← dicap' : ''}`} />
        <CalcRow label="CrCl" value={`${cc} mL/min`} />
        {cap.capped && <Flag type="warn">⚠ SCr dicap 88.4 µmol/L — warga emas ≥60 tahun</Flag>}
        {trend && <Flag type={trend.color === 'red' ? 'error' : trend.color === 'green' ? 'ok' : 'warn'}>
          Trend SCr (sebenar): {f.scr_prev} → {f.scr} µmol/L (+{trend.pct}%) — {trend.status}
        </Flag>}
      </ResultCard>

      <ResultCard color={ss_reached ? 'green' : 'yellow'}>
        <CardTitle color={ss_reached ? 'var(--green)' : 'var(--yellow)'}>Steady State</CardTitle>
        <CalcRow label="Dos diterima" value={`${f.doses_given} × ${f.interval}h = ${total_h}h`} />
        <CalcRow label="Half-lives elapsed" value={`${half_lives} × t½`} />
        <Flag type={ss_reached ? 'ok' : 'warn'}>
          {ss_reached ? '✅ Steady state tercapai' : '⚠ Steady state BELUM tercapai — trough mungkin underestimate'}
        </Flag>
      </ResultCard>

      <ResultCard color={gate_fail ? 'red' : 'green'}>
        <CardTitle color={gate_fail ? 'var(--red)' : 'var(--green)'}>Gate Check — PK Parameters</CardTitle>
        <CalcRow label="C_post vs C_pre" value={`${post || '—'} vs ${pre} mg/L`} />
        {gate_fail
          ? <Flag type="error">⚠ HARD STOP — C_post ≥ C_pre. Ke patient-specific TIDAK BOLEH dikira. Population Ke digunakan. TIADA pengecualian.</Flag>
          : <Flag type="ok">✅ C_post &lt; C_pre — fasa eliminasi sahih. Patient-specific Ke boleh dikira (jika diperlukan).</Flag>
        }
        <CalcRow label="Ke" value={`${pk.ke} h⁻¹`} unit="Population" />
        <CalcRow label="t½" value={`${pk.t_half} jam`} />
        <CalcRow label="Vd" value={`${pk.vd} L`} />
      </ResultCard>

      <ResultCard color={lvl_color === 'green' ? 'green' : 'red'}>
        <BigLabel>Trough (Pre-dose)</BigLabel>
        <BigValue value={pre} unit="mg/L" color={lvl_color === 'green' ? 'green' : 'red'} />
        <CalcRow label="AUC₂₄ (anggaran)" value={`${auc24} mg·h/L`} />
        <Flag type={lvlFlagType}>{lvl_status}</Flag>
        <Flag type="info">⚠ AUC dikira menggunakan population PK — anggaran sahaja (assume steady state)</Flag>
      </ResultCard>

      {is_supra && wh && (
        <ResultCard color="red">
          <CardTitle color="var(--red)">Withhold Decision</CardTitle>
          <Flag type="error">Menggunakan PRE-DOSE level ({pre} mg/L) sebagai current level — BUKAN post-dose</Flag>
          <CalcRow label="Masa withhold" value={`${wh} jam`} />
          <CalcRow label="Dos terakhir" value={f.last_dose ? new Date(f.last_dose).toLocaleString('ms-MY') : '—'} />
          <CalcRow label="Cadang restart" value={restart_t || '—'} />
          <CalcRow label="Target restart" value={`< ${t.tmin} mg/L`} />
          <CalcRow label="C anggaran restart" value={`${c_restart} mg/L`} />
          <Flag type="warn">⚠ ANGGARAN berdasarkan population Ke. WAJIB ambil trough sebelum restart untuk konfirmasi level &lt; {t.tmin} mg/L</Flag>
        </ResultCard>
      )}

      <ResultCard color="blue">
        <CardTitle color="var(--blue)">Simulasi Dos (Population PK — Anggaran)</CardTitle>
        <SimTable sims={sims} />
        {!any_hit && (
          <Flag type="warn">
            ⚠ Tiada pilihan dos mencapai sasaran sepenuhnya dengan PK semasa. Pertimbangkan: (1) Ambil pre+post level untuk patient-specific Ke, (2) Rujuk pharmacist senior untuk optimisation.
          </Flag>
        )}
        <Flag type="info">
          Simulasi adalah anggaran. Sahkan dengan TDM selepas steady state baru (~{ss_min}–{ss_max} jam / ~4 dos)
        </Flag>
      </ResultCard>

      {f.sq !== 'NORMAL' && (
        <Flag type="warn">⚠ Sample {f.sq} — pertimbangkan resample sebelum dose adjustment</Flag>
      )}
    </>
  )
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [mode, setMode]   = useState('m1')
  const [m1, setM1]       = useState(DEF_M1)
  const [m2, setM2]       = useState(DEF_M2)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved]   = useState(false)
  const [saveErr, setSaveErr] = useState(false)

  const u1 = (k, v) => setM1(p => ({ ...p, [k]: v }))
  const u2 = (k, v) => setM2(p => ({ ...p, [k]: v }))

  const res1 = useCallback(() => calcMode1(m1), [m1])()
  const res2 = useCallback(() => calcMode2(m2), [m2])()

  async function saveRegistry() {
    setSaving(true); setSaved(false); setSaveErr(false)
    const res  = mode === 'm1' ? res1 : res2
    const f    = mode === 'm1' ? m1 : m2
    const payload = mode === 'm1' ? {
      nama: f.nama, umur: f.umur, jantina: f.jantina,
      tinggi: f.tinggi, actual_bw: f.bw,
      ibw: res?.ibw, berat_digunakan: `${res?.wt.type} ${res?.wt.w}kg`,
      scr_asal: f.scr, scr_dikira: res?.cap.v, crcl: res?.cc,
      loading_dose: res?.loading || 'N/A',
      maintenance_dose: res?.dr.rec, interval: res?.dr.interval,
      ke: res?.pk.ke, t_half: res?.pk.t_half,
      final_status: 'Initial Dosing', pharmacist: f.pharmacist,
    } : {
      nama: f.nama, umur: f.umur, jantina: f.jantina,
      tinggi: f.tinggi, actual_bw: f.bw,
      ibw: res?.ibw, berat_digunakan: `${res?.wt.type} ${res?.wt.w}kg`,
      scr_asal: f.scr, scr_dikira: res?.cap.v, crcl: res?.cc,
      pre_level: f.pre, post_level: f.post, sample_quality: f.sq,
      gate_check: res?.gate_fail ? 'HARD STOP' : 'Pass',
      ke_source: 'Population (Matzke)', auc24: res?.auc24,
      level_status: res?.lvl_status,
      withhold_hours: res?.wh || 0, restart_time: res?.restart_t || '',
      pharmacist: f.pharmacist, catatan: f.catatan,
    }
    try {
      await fetch(GSURL, { method: 'POST', body: JSON.stringify(payload) })
      setSaved(true)
      setTimeout(() => setSaved(false), 4000)
    } catch {
      setSaveErr(true)
      setTimeout(() => setSaveErr(false), 4000)
    }
    setSaving(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #080c18 0%, #0d1525 100%)' }}>

      {/* Header */}
      <header style={{
        background: 'rgba(10,14,26,0.95)',
        borderBottom: '1px solid rgba(196,160,40,0.2)',
        padding: '14px 24px',
        display: 'flex', alignItems: 'center', gap: 12,
        position: 'sticky', top: 0, zIndex: 50,
        backdropFilter: 'blur(8px)',
      }}>
        <span style={{ fontSize: 20 }}>⚕</span>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--gold)', letterSpacing: '0.05em' }}>
            VANCO TDM CALCULATOR
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Hospital Yan (HYAN) · Farmasi Pesakit Dalam
          </div>
        </div>
        <div style={{
          marginLeft: 'auto',
          background: 'var(--gold-dim)', border: '1px solid rgba(196,160,40,0.35)',
          color: 'var(--gold)', fontSize: 10, padding: '3px 10px',
          borderRadius: 5, fontWeight: 700, letterSpacing: '0.06em',
        }}>
          v2.6
        </div>
      </header>

      {/* Main */}
      <main style={{
        maxWidth: 1300, margin: '0 auto', padding: '20px 16px',
        display: 'grid', gridTemplateColumns: '400px 1fr', gap: 20,
        alignItems: 'start',
      }}>

        {/* LEFT — Form */}
        <div>
          <div style={{
            background: 'rgba(15,23,42,0.9)',
            border: '1px solid var(--border)',
            borderRadius: 14, overflow: 'hidden',
          }}>
            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, padding: '12px 16px 0', borderBottom: '1px solid var(--border)' }}>
              {[['m1','Mode 1 · Initial'],['m2','Mode 2 · Adjustment']].map(([m,label]) => (
                <button key={m} onClick={() => setMode(m)} style={{
                  padding: '8px 14px', fontSize: 11, fontWeight: 700,
                  cursor: 'pointer', border: 'none', background: 'none',
                  color: mode === m ? 'var(--gold)' : 'var(--text-muted)',
                  borderBottom: mode === m ? '2px solid var(--gold)' : '2px solid transparent',
                  letterSpacing: '0.05em', fontFamily: 'Inter, sans-serif',
                }}>
                  {label}
                </button>
              ))}
            </div>

            {/* Form Body */}
            <div style={{ padding: 16 }}>
              {mode === 'm1'
                ? <FormMode1 f={m1} u={u1} />
                : <FormMode2 f={m2} u={u2} />
              }

              {/* Save Button */}
              <button
                onClick={saveRegistry}
                disabled={saving}
                style={{
                  width: '100%', padding: '10px', marginTop: 12,
                  background: saving ? 'rgba(196,160,40,0.3)' : 'linear-gradient(90deg, var(--gold), var(--gold-light))',
                  border: 'none', borderRadius: 8,
                  color: saving ? 'var(--gold)' : '#0a0e1a',
                  fontSize: 12, fontWeight: 800, cursor: saving ? 'default' : 'pointer',
                  letterSpacing: '0.05em', fontFamily: 'Inter, sans-serif',
                }}
              >
                {saving ? '⏳ Menyimpan...' : '💾 Simpan ke TDM Registry'}
              </button>

              {saved && (
                <div style={{
                  marginTop: 8, padding: '8px 12px', borderRadius: 8,
                  background: 'var(--green-bg)', border: '1px solid var(--green-border)',
                  color: 'var(--green)', fontSize: 11, fontWeight: 600,
                  textAlign: 'center', fontFamily: 'Inter',
                }}>
                  ✅ Berjaya disimpan ke Google Sheets!
                </div>
              )}
              {saveErr && (
                <div style={{
                  marginTop: 8, padding: '8px 12px', borderRadius: 8,
                  background: 'var(--red-bg)', border: '1px solid var(--red-border)',
                  color: 'var(--red)', fontSize: 11, fontFamily: 'Inter',
                }}>
                  ❌ Gagal simpan. Semak Apps Script deployment.
                </div>
              )}
            </div>
          </div>

          {/* Disclaimer */}
          <div style={{ fontSize: 9, color: 'var(--text-muted)', padding: '8px 4px', lineHeight: 1.6, fontFamily: 'Inter' }}>
            ⚠ Decision-support sahaja. Keputusan klinikal muktamad: pharmacist + doktor yang merawat. Sila rekod dalam TDM Registry HYAN.
          </div>
        </div>

        {/* RIGHT — Results */}
        <div style={{
          background: 'rgba(15,23,42,0.9)',
          border: '1px solid var(--border)',
          borderRadius: 14, overflow: 'hidden',
        }}>
          <div style={{
            padding: '12px 16px', borderBottom: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span style={{ fontSize: 14 }}>📋</span>
            <span style={{
              fontSize: 11, fontWeight: 700, color: 'var(--gold)',
              letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'Inter',
            }}>
              {mode === 'm1' ? 'Initial Dosing — Hasil Pengiraan' : 'Dose Adjustment — Analisis TDM'}
            </span>
          </div>
          <div style={{ padding: 16 }}>
            {mode === 'm1'
              ? <ResultsMode1 res={res1} f={m1} />
              : <ResultsMode2 res={res2} f={m2} />
            }
          </div>
        </div>
      </main>
    </div>
  )
}
