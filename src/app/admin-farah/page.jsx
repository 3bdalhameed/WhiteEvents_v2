"use client";
// src/app/admin-farah/page.jsx
// Secret admin panel — access at: yoursite.com/admin-farah
// No link to this page anywhere on the public site.

import { useState, useEffect } from "react";
import { getWeddings, saveWeddings } from "../../lib/store";

const ADMIN_PASSWORD = "farah2025"; // ← CHANGE THIS before going live!
const TAGS = ["Luxury","Outdoor","Indoor","Garden","Destination"];

/* ─── GOOGLE DRIVE UPLOAD ───────────────────────────────────── */
async function uploadToDrive(file) {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return data.url; // public Google Drive URL
}

/* ─── MAIN COMPONENT ────────────────────────────────────────── */
export default function AdminPage() {
  const [loggedIn,   setLoggedIn]   = useState(false);
  const [password,   setPassword]   = useState("");
  const [loginErr,   setLoginErr]   = useState("");
  const [weddings,   setWeddings]   = useState([]);
  const [view,       setView]       = useState("list");
  const [form,       setForm]       = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [uploadMode, setUploadMode] = useState("file");
  const [urlInput,   setUrlInput]   = useState("");
  const [saving,     setSaving]     = useState(false);
  const [uploading,  setUploading]  = useState(false);
  const [toast,      setToast]      = useState(null);

  useEffect(() => {
    setWeddings(getWeddings());
    if (sessionStorage.getItem("we_admin_auth") === ADMIN_PASSWORD) setLoggedIn(true);
  }, []);

  const showToast = (msg, ms = 3200) => { setToast(msg); setTimeout(() => setToast(null), ms); };

  const login = () => {
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem("we_admin_auth", password);
      setLoggedIn(true); setLoginErr("");
    } else { setLoginErr("Incorrect password"); setPassword(""); }
  };
  const logout = () => { sessionStorage.removeItem("we_admin_auth"); setLoggedIn(false); };

  const freshForm = () => ({ id:null, title:"", subtitle:"", tag:"Luxury", description:"", published:true, images:[], coverIdx:0 });
  const startNew  = () => { setForm(freshForm()); setFormErrors({}); setView("form"); };
  const startEdit = (w) => { setForm({id:w.id,title:w.title,subtitle:w.subtitle,tag:w.tag,description:w.description||"",published:w.published!==false,images:[...(w.images||[])],coverIdx:w.coverIdx||0}); setFormErrors({}); setView("form"); };
  const cancel    = () => { setForm(null); setFormErrors({}); setView("list"); };

  const handleFiles = async (files) => {
    const imgs = [...files].filter(f => f.type.startsWith("image/"));
    if (!imgs.length) return;
    setUploading(true);
    const urls = [];
    for (const file of imgs) {
      try {
        showToast(`Uploading ${file.name}…`);
        const url = await uploadToDrive(file);
        urls.push(url);
      } catch (e) {
        showToast(`✗ ${file.name}: ${e.message}`);
      }
    }
    if (urls.length) {
      setForm(f => ({ ...f, images: [...f.images, ...urls] }));
      showToast(`✓ ${urls.length} image${urls.length > 1 ? "s" : ""} saved to Google Drive`);
    }
    setUploading(false);
  };

  const addUrl = () => {
    const url = urlInput.trim();
    if (!url || !url.startsWith("http")) return;
    setForm(f => ({ ...f, images: [...f.images, url] }));
    setUrlInput("");
  };

  const removeImage = (idx) => setForm(f => {
    const images = f.images.filter((_,i) => i !== idx);
    return { ...f, images, coverIdx: f.coverIdx >= images.length ? 0 : f.coverIdx };
  });

  const setCover = (idx) => setForm(f => ({ ...f, coverIdx: idx }));

  const validate = () => {
    const e = {};
    if (!form.title.trim())    e.title    = "Required";
    if (!form.subtitle.trim()) e.subtitle = "Required";
    return e;
  };

  const saveWedding = async () => {
    const errs = validate();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSaving(true);
    const wed = {
      id:          form.id || Date.now(),
      title:       form.title.trim(),
      subtitle:    form.subtitle.trim(),
      tag:         form.tag,
      description: form.description.trim(),
      published:   form.published,
      images:      form.images,
      cover:       form.images[form.coverIdx] || form.images[0] || null,
      coverIdx:    form.coverIdx,
      updatedAt:   new Date().toISOString(),
    };
    const isNew   = !form.id;
    const updated = isNew ? [wed, ...weddings] : weddings.map(w => w.id === wed.id ? wed : w);
    try {
      saveWeddings(updated);
    } catch (e) {
      setSaving(false);
      showToast(`Error: ${e.message}`);
      return;
    }
    setWeddings(updated);
    setSaving(false);
    cancel();
    showToast(`✓ "${wed.title}" ${isNew ? "created" : "updated"}`);
  };

  const deleteWedding = (id) => {
    const w = weddings.find(x => x.id === id);
    if (!confirm(`Delete "${w?.title}"?\nThis cannot be undone.`)) return;
    const updated = weddings.filter(x => x.id !== id);
    saveWeddings(updated); setWeddings(updated);
    showToast("Wedding deleted");
  };

  const togglePublished = (id) => {
    const updated = weddings.map(w => w.id === id ? { ...w, published: !w.published } : w);
    saveWeddings(updated); setWeddings(updated);
    const w = updated.find(x => x.id === id);
    showToast(w.published ? `✓ "${w.title}" published` : `"${w.title}" set to draft`);
  };

  if (!loggedIn) return (
    <>
      <style>{CSS}</style>
      <Login password={password} setPassword={setPassword} error={loginErr} onLogin={login}/>
    </>
  );

  return (
    <>
      <style>{CSS}</style>
      <div className="layout">
        <Sidebar view={view} startNew={startNew} cancel={cancel} logout={logout} weddings={weddings}/>
        <main className="main">
          {view === "list"
            ? <WedList weddings={weddings} onNew={startNew} onEdit={startEdit} onDelete={deleteWedding} onToggle={togglePublished}/>
            : <WedForm
                form={form} setForm={setForm} errors={formErrors}
                uploadMode={uploadMode} setUploadMode={setUploadMode}
                urlInput={urlInput} setUrlInput={setUrlInput}
                onFiles={handleFiles} onAddUrl={addUrl}
                onRemoveImg={removeImage} onSetCover={setCover}
                onSave={saveWedding} onCancel={cancel}
                onDelete={form?.id ? ()=>{ deleteWedding(form.id); cancel(); } : null}
                saving={saving} uploading={uploading}
              />
          }
        </main>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

/* ─── LOGIN ─────────────────────────────────────────────────── */
function Login({ password, setPassword, error, onLogin }) {
  return (
    <div className="login-wrap">
      <div className="login-box">
        <div className="login-logo">WhiteEvents <span>by Farah — Admin</span></div>
        <h2>Secure Access</h2>
        <p>Enter your password to manage the wedding gallery</p>
        <input type="password" className="inp" placeholder="Password" value={password}
          onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==="Enter"&&onLogin()} style={{marginTop:8}}/>
        {error && <div className="err">{error}</div>}
        <button className="btn-gold" onClick={onLogin} style={{width:"100%",marginTop:20,justifyContent:"center"}}>Enter →</button>
        <div className="hint">Default: farah2025 — change before publishing</div>
      </div>
    </div>
  );
}

/* ─── SIDEBAR ───────────────────────────────────────────────── */
function Sidebar({ view, startNew, cancel, logout, weddings }) {
  const pub = weddings.filter(w=>w.published!==false).length;
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">WhiteEvents<span>Admin Panel</span></div>
      <div className="sidebar-sec">
        <div className="sidebar-label">Weddings</div>
        <button className={`sdbtn ${view==="list"?"on":""}`} onClick={cancel}>All Albums <em>{weddings.length}</em></button>
        <button className={`sdbtn ${view==="form"?"on":""}`} onClick={startNew}>+ New Album</button>
      </div>
      <div className="sidebar-stats">
        <div><strong>{weddings.length}</strong> total</div>
        <div><strong>{pub}</strong> published</div>
        <div><strong>{weddings.length-pub}</strong> drafts</div>
      </div>
      <button className="sidebar-logout" onClick={logout}>Log Out</button>
    </aside>
  );
}

/* ─── WEDDING LIST ──────────────────────────────────────────── */
function WedList({ weddings, onNew, onEdit, onDelete, onToggle }) {
  return (
    <div>
      <div className="sec-head">
        <div>
          <h2>Wedding Albums</h2>
          <p>{weddings.length} album{weddings.length!==1?"s":""} · {weddings.filter(w=>w.published!==false).length} published</p>
        </div>
        <button className="btn-gold" onClick={onNew}>+ New Album</button>
      </div>
      {weddings.length===0 ? (
        <div className="empty">
          <div className="empty-icon">◈</div>
          <h3>No albums yet</h3>
          <p>Create your first wedding album to get started</p>
          <button className="btn-gold" onClick={onNew} style={{marginTop:24}}>Create First Album</button>
        </div>
      ) : (
        <div className="wed-list">
          {weddings.map(w=>(
            <div key={w.id} className="wed-row">
              {w.cover?<img src={w.cover} alt={w.title} className="wed-thumb"/>:<div className="wed-thumb-empty">◈</div>}
              <div className="wed-meta">
                <h4>{w.title}</h4>
                <p>{w.subtitle} · {w.tag} · {(w.images||[]).length} image{(w.images||[]).length!==1?"s":""}</p>
              </div>
              <span className={`pill ${w.published!==false?"pub":"draft"}`}>{w.published!==false?"Published":"Draft"}</span>
              <div className="wed-actions">
                <button className="ibtn" onClick={()=>onEdit(w)}>Edit</button>
                <button className="ibtn" onClick={()=>onToggle(w.id)}>{w.published!==false?"Unpublish":"Publish"}</button>
                <button className="ibtn danger" onClick={()=>onDelete(w.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── WEDDING FORM ──────────────────────────────────────────── */
function WedForm({ form, setForm, errors, uploadMode, setUploadMode, urlInput, setUrlInput, onFiles, onAddUrl, onRemoveImg, onSetCover, onSave, onCancel, onDelete, saving, uploading }) {
  const isEdit = !!form?.id;
  const upd = (k,v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div>
      <div className="sec-head">
        <div><h2>{isEdit?"Edit Album":"New Album"}</h2><p>{isEdit?`Editing "${form.title||"..."}"`:"Fill in details and upload images"}</p></div>
        <button className="btn-outline" onClick={onCancel}>← Back</button>
      </div>

      {/* Details */}
      <div className="fcard">
        <h3>Wedding Details</h3>
        <div className="frow">
          <Field label="Couple Names *" value={form.title}    onChange={v=>upd("title",v)}    error={errors.title}    placeholder="e.g. Sara & Ahmad"/>
          <Field label="Location *"     value={form.subtitle} onChange={v=>upd("subtitle",v)} error={errors.subtitle} placeholder="e.g. Garden Villa · Broummana"/>
        </div>
        <div className="frow">
          <div className="field">
            <label>Category</label>
            <select value={form.tag} onChange={e=>upd("tag",e.target.value)}>{TAGS.map(t=><option key={t}>{t}</option>)}</select>
          </div>
          <div className="field" style={{display:"flex",alignItems:"center",gap:12,paddingTop:20}}>
            <input type="checkbox" id="pub" checked={form.published} onChange={e=>upd("published",e.target.checked)} style={{width:16,height:16,accentColor:"var(--gold)"}}/>
            <label htmlFor="pub" style={{letterSpacing:"normal",textTransform:"none",fontSize:"0.82rem",color:"var(--cream)",fontWeight:200,cursor:"pointer"}}>Published (visible in gallery)</label>
          </div>
        </div>
        <div className="field">
          <label>Description (optional)</label>
          <textarea rows={3} value={form.description} onChange={e=>upd("description",e.target.value)} placeholder="A short description of this wedding..."/>
        </div>
      </div>

      {/* Images */}
      <div className="fcard">
        <h3>Images {form.images.length>0&&<span style={{color:"var(--muted)",fontSize:"0.76rem",fontFamily:"'DM Sans',sans-serif",fontWeight:200}}>— {form.images.length} added · click image to set as cover</span>}</h3>
        <div className="tabsw">
          <button className={`tsb ${uploadMode==="file"?"on":""}`} onClick={()=>setUploadMode("file")}>Upload Files</button>
          <button className={`tsb ${uploadMode==="url"?"on":""}`}  onClick={()=>setUploadMode("url")}>Paste URL</button>
        </div>

        {uploadMode==="file"?(
          <label className={`upload-zone ${uploading?"loading":""}`}>
            <input type="file" accept="image/*" multiple style={{display:"none"}} onChange={e=>onFiles(e.target.files)}/>
            <div className="upload-icon">↑</div>
            {uploading?<p>Processing images...</p>:<><p>Drag & drop or <span>click to browse</span></p><small>JPG · PNG · WebP · HEIC · Auto-compressed to 1400px max</small></>}
          </label>
        ):(
          <div className="url-area">
            <p className="url-hint">Paste any image URL — Cloudinary, Google Drive, Unsplash, etc.</p>
            <div className="url-row">
              <input type="text" placeholder="https://example.com/photo.jpg" value={urlInput} onChange={e=>setUrlInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&onAddUrl()}/>
              <button onClick={onAddUrl}>Add</button>
            </div>
          </div>
        )}

        {form.images.length>0&&(
          <div className="img-grid">
            {form.images.map((img,i)=>(
              <div key={i} className="img-prev" onClick={()=>onSetCover(i)}>
                <img src={img} alt=""/>
                {i===form.coverIdx?<div className="cover-badge">Cover</div>:<div className="set-cover">Set Cover</div>}
                <button className="rm-img" onClick={e=>{e.stopPropagation();onRemoveImg(i)}}>✕</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="form-footer">
        <button className="btn-gold" onClick={onSave} disabled={saving}>{saving?"Saving...":isEdit?"Save Changes →":"Create Album →"}</button>
        <button className="btn-outline" onClick={onCancel}>Cancel</button>
        {isEdit&&onDelete&&<button className="btn-danger" onClick={onDelete}>Delete Album</button>}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, error, placeholder }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input type="text" value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder||""}/>
      {error&&<div className="ferr">{error}</div>}
    </div>
  );
}

/* ─── STYLES ────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;1,9..144,300&family=Bebas+Neue&family=DM+Sans:wght@200;300;400;500&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  :root{--ink:#080706;--surface:#141210;--card:#1a1714;--gold:#C8A96E;--gold2:#e8c98a;--cream:#F4EFE6;--muted:#6B635A;--border:rgba(200,169,110,0.15);--danger:#c0392b}
  body{font-family:'DM Sans',sans-serif;background:var(--ink);color:var(--cream);min-height:100vh}
  h2,h3{font-family:'Fraunces',serif;font-weight:300}
  input,select,textarea,button{font-family:'DM Sans',sans-serif}
  ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-track{background:var(--ink)}::-webkit-scrollbar-thumb{background:var(--gold)}

  .layout{display:grid;grid-template-columns:220px 1fr;min-height:100vh}
  .main{padding:40px 48px;overflow-y:auto;background:var(--ink)}

  /* Login */
  .login-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;background:var(--ink)}
  .login-box{width:100%;max-width:360px;background:var(--card);border:1px solid var(--border);padding:44px 40px}
  .login-logo{font-family:'Fraunces',serif;font-style:italic;font-size:1.15rem;color:var(--gold);margin-bottom:20px}
  .login-logo span{font-style:normal;font-size:0.55rem;letter-spacing:0.28em;text-transform:uppercase;display:block;color:var(--muted);font-family:'DM Sans',sans-serif;font-weight:200;margin-top:2px}
  .login-box h2{font-size:1.25rem;font-weight:300;color:var(--cream);margin-bottom:6px}
  .login-box p{font-size:0.76rem;font-weight:200;color:var(--muted);margin-bottom:22px}
  .hint{font-size:0.62rem;font-weight:200;color:rgba(107,99,90,0.45);margin-top:14px;text-align:center;line-height:1.5}
  .err{font-size:0.7rem;color:var(--danger);margin-top:8px;font-weight:200}

  /* Sidebar */
  .sidebar{background:var(--surface);border-right:1px solid var(--border);padding:28px 0;display:flex;flex-direction:column;min-height:100vh}
  .sidebar-logo{padding:0 22px 24px;border-bottom:1px solid var(--border);margin-bottom:22px;font-family:'Fraunces',serif;font-style:italic;font-size:1rem;color:var(--gold)}
  .sidebar-logo span{font-style:normal;font-size:0.55rem;letter-spacing:0.26em;text-transform:uppercase;display:block;color:var(--muted);font-family:'DM Sans',sans-serif;font-weight:200;margin-top:2px}
  .sidebar-sec{padding:0 14px;margin-bottom:8px}
  .sidebar-label{font-size:0.54rem;letter-spacing:0.3em;text-transform:uppercase;color:rgba(200,169,110,0.38);font-weight:200;margin-bottom:10px;display:block;padding:0 8px}
  .sdbtn{width:100%;padding:10px 14px;background:transparent;border:none;color:var(--muted);text-align:left;font-size:0.78rem;font-weight:200;border-left:2px solid transparent;transition:all 0.2s;cursor:pointer;display:flex;align-items:center;justify-content:space-between}
  .sdbtn:hover{color:var(--cream);background:rgba(200,169,110,0.05)}.sdbtn.on{color:var(--gold);border-left-color:var(--gold);background:rgba(200,169,110,0.06)}
  .sdbtn em{font-style:normal;font-size:0.62rem;color:var(--muted);font-weight:200}
  .sidebar-stats{margin-top:auto;padding:20px 22px;border-top:1px solid var(--border);display:flex;flex-direction:column;gap:6px}
  .sidebar-stats div{font-size:0.7rem;font-weight:200;color:var(--muted)}.sidebar-stats strong{color:var(--cream);font-weight:400}
  .sidebar-logout{margin:12px 14px 0;padding:9px;background:transparent;border:1px solid var(--border);color:var(--muted);font-size:0.62rem;letter-spacing:0.18em;text-transform:uppercase;cursor:pointer;transition:all 0.2s}
  .sidebar-logout:hover{border-color:var(--gold);color:var(--gold)}

  /* Section head */
  .sec-head{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:28px;flex-wrap:wrap;gap:12px}
  .sec-head h2{font-size:1.4rem;font-weight:300;color:var(--cream);margin-bottom:4px}
  .sec-head p{font-size:0.74rem;font-weight:200;color:var(--muted)}

  /* Wedding list */
  .wed-list{display:flex;flex-direction:column;gap:8px}
  .wed-row{display:grid;grid-template-columns:64px 1fr auto auto;gap:14px;align-items:center;padding:14px 16px;background:var(--card);border:1px solid var(--border);transition:border-color 0.2s}
  .wed-row:hover{border-color:rgba(200,169,110,0.28)}
  .wed-thumb{width:64px;height:46px;object-fit:cover;display:block;border:1px solid var(--border)}
  .wed-thumb-empty{width:64px;height:46px;background:var(--surface);display:flex;align-items:center;justify-content:center;color:rgba(200,169,110,0.15);font-size:1.1rem;border:1px solid var(--border)}
  .wed-meta h4{font-family:'Fraunces',serif;font-size:0.9rem;font-weight:300;color:var(--cream);margin-bottom:3px}
  .wed-meta p{font-size:0.68rem;font-weight:200;color:var(--muted)}
  .pill{display:inline-block;padding:3px 10px;font-size:0.56rem;letter-spacing:0.18em;text-transform:uppercase;font-weight:300;border:1px solid;white-space:nowrap}
  .pill.pub{border-color:rgba(200,169,110,0.35);color:var(--gold)}.pill.draft{border-color:var(--border);color:var(--muted)}
  .wed-actions{display:flex;gap:6px}

  /* Buttons */
  .btn-gold{display:inline-flex;align-items:center;gap:8px;padding:12px 24px;background:var(--gold);border:none;color:var(--ink);font-size:0.68rem;letter-spacing:0.2em;text-transform:uppercase;font-weight:400;cursor:pointer;transition:background 0.22s;white-space:nowrap}
  .btn-gold:hover{background:var(--gold2)}.btn-gold:disabled{opacity:.65}
  .btn-outline{display:inline-flex;align-items:center;gap:8px;padding:11px 22px;background:transparent;border:1px solid var(--border);color:var(--muted);font-size:0.68rem;letter-spacing:0.2em;text-transform:uppercase;font-weight:200;cursor:pointer;transition:all 0.22s;white-space:nowrap}
  .btn-outline:hover{border-color:var(--gold);color:var(--gold)}
  .btn-danger{display:inline-flex;align-items:center;gap:8px;padding:11px 22px;background:transparent;border:1px solid rgba(192,57,43,0.35);color:var(--danger);font-size:0.68rem;letter-spacing:0.2em;text-transform:uppercase;font-weight:200;cursor:pointer;transition:all 0.22s;white-space:nowrap}
  .btn-danger:hover{background:rgba(192,57,43,0.08)}
  .ibtn{padding:7px 12px;border:1px solid var(--border);background:transparent;font-size:0.6rem;letter-spacing:0.14em;text-transform:uppercase;font-weight:200;transition:all 0.2s;color:var(--muted);cursor:pointer;white-space:nowrap}
  .ibtn:hover{border-color:var(--gold);color:var(--gold)}.ibtn.danger:hover{border-color:var(--danger);color:var(--danger)}
  .inp{width:100%;background:transparent;border:none;border-bottom:1px solid rgba(200,169,110,0.18);padding:12px 0;font-size:0.9rem;color:var(--cream);font-weight:200;outline:none;transition:border-color 0.25s}
  .inp:focus{border-color:var(--gold)}.inp::placeholder{color:rgba(244,239,230,0.2)}

  /* Form */
  .fcard{background:var(--card);border:1px solid var(--border);padding:28px;margin-bottom:16px}
  .fcard h3{font-family:'Fraunces',serif;font-size:0.96rem;font-weight:300;color:var(--gold);margin-bottom:22px;padding-bottom:12px;border-bottom:1px solid var(--border)}
  .frow{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-bottom:16px}
  .field{margin-bottom:18px}.field label{display:block;font-size:0.57rem;letter-spacing:0.25em;text-transform:uppercase;color:rgba(200,169,110,0.5);font-weight:300;margin-bottom:7px}
  .field input,.field select,.field textarea{width:100%;background:transparent;border:none;border-bottom:1px solid rgba(200,169,110,0.18);padding:11px 0;font-size:0.86rem;color:var(--cream);font-weight:200;outline:none;transition:border-color 0.25s}
  .field input:focus,.field select:focus,.field textarea:focus{border-color:var(--gold)}
  .field input::placeholder,.field textarea::placeholder{color:rgba(244,239,230,0.2)}
  .field select option{background:var(--surface);color:var(--cream)}
  .field textarea{resize:vertical;min-height:70px}
  .ferr{font-size:0.6rem;color:var(--danger);margin-top:5px;font-weight:200}

  /* Tab switch */
  .tabsw{display:flex;gap:1px;background:var(--surface);border:1px solid var(--border);margin-bottom:16px}
  .tsb{flex:1;padding:9px;background:transparent;border:none;font-size:0.62rem;letter-spacing:0.18em;text-transform:uppercase;font-weight:200;color:var(--muted);transition:all 0.2s;cursor:pointer}
  .tsb.on{background:rgba(200,169,110,0.1);color:var(--gold)}.tsb:hover:not(.on){background:rgba(200,169,110,0.04);color:var(--cream)}

  /* Upload */
  .upload-zone{display:block;border:1px dashed rgba(200,169,110,0.28);padding:32px;text-align:center;cursor:pointer;transition:all 0.25s;margin-bottom:14px}
  .upload-zone:hover,.upload-zone.loading{border-color:var(--gold);background:rgba(200,169,110,0.04)}
  .upload-icon{font-size:1.5rem;color:rgba(200,169,110,0.28);margin-bottom:10px}
  .upload-zone p{font-size:0.8rem;font-weight:200;color:var(--muted);margin-bottom:4px}
  .upload-zone p span{color:var(--gold)}
  .upload-zone small{font-size:0.62rem;font-weight:200;color:rgba(107,99,90,0.45)}
  .url-area{margin-bottom:14px}
  .url-hint{font-size:0.7rem;font-weight:200;color:var(--muted);margin-bottom:12px}
  .url-row{display:flex;gap:8px}
  .url-row input{flex:1;background:transparent;border-bottom:1px solid rgba(200,169,110,0.18);border-top:none;border-left:none;border-right:none;padding:10px 0;font-size:0.85rem;color:var(--cream);font-weight:200;outline:none;transition:border-color 0.25s}
  .url-row input:focus{border-color:var(--gold)}.url-row input::placeholder{color:rgba(244,239,230,0.2)}
  .url-row button{padding:10px 18px;background:transparent;border:1px solid var(--border);color:var(--gold);font-size:0.62rem;letter-spacing:0.18em;text-transform:uppercase;cursor:pointer;transition:all 0.2s;white-space:nowrap}
  .url-row button:hover{background:rgba(200,169,110,0.08);border-color:var(--gold)}

  /* Image preview grid */
  .img-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;margin-top:14px}
  .img-prev{position:relative;aspect-ratio:4/3;cursor:pointer;overflow:hidden;border:1px solid var(--border)}
  .img-prev img{width:100%;height:100%;object-fit:cover;display:block;transition:transform 0.4s ease}
  .img-prev:hover img{transform:scale(1.04)}
  .cover-badge{position:absolute;bottom:0;left:0;right:0;background:rgba(200,169,110,0.88);color:var(--ink);font-size:0.5rem;letter-spacing:0.18em;text-transform:uppercase;text-align:center;padding:4px;font-weight:500}
  .set-cover{position:absolute;inset:0;background:rgba(8,7,6,0.55);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 0.2s;font-size:0.58rem;letter-spacing:0.15em;text-transform:uppercase;color:#fff;font-weight:200}
  .img-prev:hover .set-cover{opacity:1}
  .rm-img{position:absolute;top:4px;right:4px;width:22px;height:22px;background:rgba(192,57,43,0.85);border:none;color:#fff;font-size:0.7rem;cursor:pointer;display:flex;align-items:center;justify-content:center;line-height:1;transition:background 0.2s}
  .rm-img:hover{background:var(--danger)}

  /* Form footer */
  .form-footer{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}

  /* Toast */
  .toast{position:fixed;bottom:28px;right:28px;background:var(--card);border:1px solid var(--gold);padding:14px 20px;font-size:0.8rem;font-weight:200;color:var(--cream);z-index:9999;max-width:300px;animation:slideUp 0.3s ease}
  @keyframes slideUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}

  /* Empty */
  .empty{padding:70px 40px;text-align:center}
  .empty-icon{font-size:2rem;color:rgba(200,169,110,0.15);margin-bottom:16px}
  .empty h3{font-family:'Fraunces',serif;font-size:1.15rem;font-weight:300;color:var(--muted);margin-bottom:8px}
  .empty p{font-size:0.8rem;font-weight:200;color:rgba(107,99,90,0.5)}

  @media(max-width:768px){
    .layout{grid-template-columns:1fr}
    .sidebar{min-height:auto}
    .main{padding:24px 20px}
    .frow{grid-template-columns:1fr}
    .wed-row{grid-template-columns:1fr auto;gap:10px}
    .wed-thumb,.wed-thumb-empty{display:none}
    .pill{display:none}
  }
`;
