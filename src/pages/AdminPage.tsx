import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { AdminSession, Credit, HomeFrame, parseCredits, parseHome, parseStills, readContent, saveContent, signIn, signOut, uploadStill } from "apis/portfolioAdmin";
import { getVimeoDataList } from "apis/vimeo";
import { defaultCommercialStills, defaultHomeFrames } from "pages/portfolioDefaults";
import { getFilmData } from "pages/Film/data";
import { SAMSUNG_BUDS_TITLE, SAMSUNG_FILTER_LIST, SAMSUNG_MAIN_ID } from "pages/Commercial/CommercialListPage";

type Work = { id: string; title: string; category: "commercial" | "film"; cover?: string };
const filmWorks: Work[] = Array.from({ length: 5 }, (_, i) => ({
  id: String(i + 1), title: getFilmData(i + 1).title, category: "film",
}));
const fallbackWorks: Work[] = [...defaultHomeFrames.map((f): Work => ({ id: f.id, title: f.title, category: "commercial", cover: f.src })), ...filmWorks];
const workKey = (work: Work) => work.category + ":" + work.id;
const defaultImages = (category: Work["category"], id: string) => category === "commercial" ? defaultCommercialStills[id] || [] :
  getFilmData(Number(id)).sceenImageSrcList.map(path => require(`images/film${path}`) as string);
const move = <T,>(items: T[], from: number, to: number) => {
  if (from < 0 || to < 0 || from >= items.length || to >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};
const message = (error: unknown) => error instanceof Error ? error.message : "처리 중 오류가 발생했어요.";

export default function AdminPage() {
  const [session, setSession] = useState<AdminSession>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  if (session) return <Workspace session={session} onLogout={async () => {
    try { await signOut(session); } catch { /* clear the local session even if offline */ }
    setSession(undefined);
  }} />;
  return <Shell>
    <Top><Link to="/">Byeonghwi Min</Link><span>Portfolio admin</span></Top>
    <Login>
      <h1>관리자 로그인</h1>
      <p>작품 스틸과 첫 화면을 관리하세요.</p>
      <form onSubmit={async event => {
        event.preventDefault(); setBusy(true); setStatus("");
        try {
          const next = await signIn(email.trim(), password);
          setPassword(""); setSession(next);
        } catch (error) { setStatus(message(error)); } finally { setBusy(false); }
      }}>
        <label>이메일<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>비밀번호<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
        <button className="primary" type="submit" disabled={busy}>{busy ? "처리 중…" : "로그인"}</button>
      </form>
      <p className="hint">처음 사용한다면 <a href="https://supabase.com/dashboard/project/ibvlzdgdbslpnhabidzu/auth/users" target="_blank" rel="noreferrer">관리자 계정 설정 ↗</a>에서 승인된 이메일로 등록하세요.</p>
      {status && <p role="status">{status}</p>}
    </Login>
  </Shell>;
}

function Workspace({ session, onLogout }: { session: AdminSession; onLogout: () => void }) {
  const [works, setWorks] = useState<Work[]>(fallbackWorks);
  const [workStatus, setWorkStatus] = useState("비메오 작품 불러오는 중…");
  const [mode, setMode] = useState<"images" | "credits" | "home">("images");
  const [selected, setSelected] = useState("commercial:1129473552");
  const [search, setSearch] = useState("");
  const [dirty, setDirty] = useState(false);
  const [editing, setEditing] = useState(false);
  const selectedWork = works.find(work => workKey(work) === selected) || works[0];

  useEffect(() => {
    let live = true;
    (async () => {
      const result: Work[] = [];
      for (let page = 1; page <= 20; page++) {
        const { data } = await getVimeoDataList({ page, per_page: 50 });
        const records = data.data as { uri: string; name: string; pictures?: { sizes?: { link: string; width: number }[] } }[];
        for (const record of records) {
          const id = record.uri.replace("/videos/", "");
          if (!/^\d+$/.test(id) || SAMSUNG_FILTER_LIST.includes(id)) continue;
          const sizes = record.pictures?.sizes || [];
          const thumbnail = sizes.find(s => s.width >= 960) || sizes[sizes.length - 1];
          const base = thumbnail?.link.match(/^(https:\/\/i\.vimeocdn\.com\/video\/[^/?]+)_\d+(?:x\d+)?(?:\?.*)?$/)?.[1];
          result.push({ id, title: id === SAMSUNG_MAIN_ID ? SAMSUNG_BUDS_TITLE : record.name, category: "commercial", cover: base ? base + "_1920" : thumbnail?.link });
        }
        if (records.length < 50 || page * 50 >= data.total) break;
      }
      if (live) {
        const all = [...result, ...fallbackWorks.filter(w => w.category === "commercial" && !result.some(r => r.id === w.id)), ...filmWorks];
        setWorks(all); setWorkStatus("");
      }
    })().catch(() => { if (live) setWorkStatus("비메오 연결 실패 — 기본 작품만 표시합니다. 새로고침하여 재시도하세요."); });
    return () => { live = false; };
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const change = (action: () => void) => {
    if (editing) return;
    if (dirty && !window.confirm("저장하지 않은 변경사항을 버리고 이동할까요?")) return;
    setDirty(false); action();
  };
  return <Shell>
    <Top><Link to="/">Byeonghwi Min</Link><nav><a href="/" target="_blank" rel="noreferrer">홈페이지 보기 ↗</a><button onClick={() => change(onLogout)} disabled={editing}>로그아웃</button></nav></Top>
    <h1>포트폴리오 관리</h1>
    <Tabs>
      <button className={mode === "images" ? "selected" : ""} onClick={() => change(() => setMode("images"))} disabled={editing}>작품 스틸</button>
      <button className={mode === "credits" ? "selected" : ""} onClick={() => change(() => setMode("credits"))} disabled={editing}>작품 크레딧</button>
      <button className={mode === "home" ? "selected" : ""} onClick={() => change(() => setMode("home"))} disabled={editing}>Selected Work</button>
    </Tabs>
    {mode !== "home" ? <Layout>
      <Sidebar>
        <label>작품 검색<input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="작품명" /></label>
        {workStatus && <p role="status" className="hint">{workStatus}</p>}
        <WorkList>{works.filter(w => w.title.toLowerCase().includes(search.toLowerCase())).map(w =>
          <button className={workKey(w) === selected ? "selected" : ""} key={workKey(w)} disabled={editing} onClick={() => change(() => setSelected(workKey(w)))}>
            {w.cover && <img src={w.cover} alt="" loading="lazy" />}<span><small>{w.category}</small>{w.title}</span>
          </button>
        )}</WorkList>
      </Sidebar>
      {mode === "images" ? <StillEditor key={workKey(selectedWork)} work={selectedWork} session={session} onDirty={setDirty} onBusy={setEditing} /> : <CreditsEditor key={workKey(selectedWork)} work={selectedWork} session={session} onDirty={setDirty} onBusy={setEditing} />}
    </Layout> : <HomeEditor key="home" works={works} workStatus={workStatus} session={session} onDirty={setDirty} onBusy={setEditing} />}
  </Shell>;
}

type EditorProps = { session: AdminSession; onDirty: (dirty: boolean) => void; onBusy: (busy: boolean) => void };
function StillEditor({ work, session, onDirty, onBusy }: EditorProps & { work: Work }) {
  const { category, id } = work;
  const [images, setImages] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("불러오는 중…");
  const [drag, setDrag] = useState<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    readContent(category + ":" + id).then(value => {
      if (!live) return;
      const parsed = parseStills(value);
      if (value !== null && parsed === null) throw new Error("등록된 사진 형식을 확인할 수 없습니다.");
      setImages(parsed ?? defaultImages(category, id)); setReady(true); setStatus("");
    }).catch(error => { if (live) setStatus(message(error)); });
    return () => { live = false; };
  }, [category, id]);
  const update = (next: string[]) => { setImages(next); onDirty(true); setStatus("저장하지 않은 변경사항"); setPreview(null); };
  const add = async (files: File[]) => {
    if (!files.length) return;
    if (files.length + images.length > 40) { setStatus("작품당 최대 40장까지 등록할 수 있어요."); return; }
    setBusy(true); onBusy(true); const next = [...images];
    try {
      for (const file of files) {
        setStatus("업로드 중… " + (next.length - images.length + 1) + " / " + files.length);
        next.push(await uploadStill(file, session)); setImages([...next]); onDirty(true);
      }
      setStatus("업로드 완료. 저장하면 홈페이지에 반영됩니다.");
    } catch (error) { setStatus(message(error)); } finally { setBusy(false); onBusy(false); }
  };
  return <Editor>
    <EditorTop><div><h2>{work.title}</h2><a href={"/" + work.category + "/" + work.id} target="_blank" rel="noreferrer">현재 작품 페이지 ↗</a></div>
      <button className="primary" disabled={!ready || busy || (work.category === "film" && images.length === 0)} onClick={async () => {
        setBusy(true); onBusy(true); setStatus("저장 중…");
        try { await saveContent(workKey(work), images, session); onDirty(false); setStatus("저장 완료. 홈페이지에 반영됐어요."); }
        catch (error) { setStatus(message(error)); } finally { setBusy(false); onBusy(false); }
      }}>저장하고 반영</button></EditorTop>
    <p className="hint">사진을 드래그하거나 화살표로 순서를 변경하고, 이미지를 눌러 크게 확인하세요.</p>
    <label className="upload">+ 사진 여러 장 추가<input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={!ready || busy} onChange={e => { const files = Array.from(e.target.files || []); e.target.value = ""; void add(files); }} /><small>JPG · PNG · WEBP / 장당 6MB 이하</small></label>
    {preview !== null && images[preview] && <Preview><img src={images[preview]} alt={"스틸 " + (preview + 1)} /><button onClick={() => setPreview(null)}>미리보기 닫기</button></Preview>}
    <ImageGrid>{images.map((src, i) => <li key={src + i} draggable={!busy} onDragStart={e => { setDrag(i); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(i)); }} onDragEnd={() => setDrag(null)} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (!busy && drag !== null) update(move(images, drag, i)); setDrag(null); }}>
      <button className="picture" onClick={() => setPreview(i)} disabled={busy}><img src={src} alt={"스틸 " + (i + 1)} loading="lazy" /></button>
      <div className="actions"><span>{i + 1}</span><button aria-label="앞으로" disabled={busy || i === 0} onClick={() => update(move(images, i, i - 1))}>←</button><button aria-label="뒤로" disabled={busy || i === images.length - 1} onClick={() => update(move(images, i, i + 1))}>→</button><button disabled={busy} onClick={() => update(images.filter((_, n) => n !== i))}>제거</button></div>
    </li>)}</ImageGrid>
    {ready && !images.length && <p className="hint">아직 등록된 스틸이 없어요. 사진을 추가하세요.</p>}
    <p className="status" role="status">{status}</p>
  </Editor>;
}

function CreditsEditor({ work, session, onDirty, onBusy }: EditorProps & { work: Work }) {
  const { category, id } = work;
  const [credits, setCredits] = useState<Credit[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("불러오는 중…");
  useEffect(() => {
    let active = true;
    readContent("credits:" + category + ":" + id).then(value => {
      if (!active) return;
      const parsed = parseCredits(value);
      if (value !== null && parsed === null) throw new Error("저장된 크레딧을 확인할 수 없습니다.");
      setCredits(parsed ?? []); setReady(true);
      setStatus(parsed === null ? "크레딧을 직접 추가해 주세요. 저장 전까지는 기존 설명이 표시됩니다." : "");
    }).catch(error => { if (active) setStatus(message(error)); });
    return () => { active = false; };
  }, [category, id]);
  const update = (next: Credit[]) => { setCredits(next); onDirty(true); setStatus("저장하지 않은 변경사항"); };
  return <Editor>
    <EditorTop>
      <div><h2>{work.title}</h2><a href={"/" + category + "/" + id} target="_blank" rel="noreferrer">현재 작품 페이지 ↗</a></div>
      <button className="primary" disabled={!ready || busy} onClick={async () => {
        const clean = credits.map(row => ({ role: row.role.trim(), name: row.name.trim() }));
        if (!parseCredits(clean)) { setStatus("모든 행에 직책과 이름을 입력하거나 빈 행을 삭제해 주세요."); return; }
        setBusy(true); onBusy(true); setStatus("저장 중…");
        try {
          await saveContent("credits:" + category + ":" + id, clean, session);
          setCredits(clean); onDirty(false); setStatus("저장 완료. 프리뷰에 반영됐어요.");
        } catch (error) { setStatus(message(error)); }
        finally { setBusy(false); onBusy(false); }
      }}>크레딧 저장</button>
    </EditorTop>
    <p className="hint">Director, Creative Director 등 직책과 이름을 자유롭게 입력하세요. 저장하면 기존 비메오 설명 대신 크레딧이 표시돼요.</p>
    <CreditEditorList>
      {credits.map((row, i) => <li key={i}>
        <label>직책<input type="text" maxLength={120} placeholder="예: Director" value={row.role} disabled={busy} onChange={e => update(credits.map((item, n) => n === i ? { ...item, role: e.target.value } : item))} /></label>
        <label>이름<input type="text" maxLength={300} placeholder="이름 또는 회사명" value={row.name} disabled={busy} onChange={e => update(credits.map((item, n) => n === i ? { ...item, name: e.target.value } : item))} /></label>
        <div className="actions"><button type="button" aria-label={String(i + 1) + "번 위로"} disabled={busy || i === 0} onClick={() => update(move(credits, i, i - 1))}>↑</button><button type="button" aria-label={String(i + 1) + "번 아래로"} disabled={busy || i === credits.length - 1} onClick={() => update(move(credits, i, i + 1))}>↓</button><button type="button" disabled={busy} onClick={() => update(credits.filter((_, n) => n !== i))}>삭제</button></div>
      </li>)}
    </CreditEditorList>
    <button type="button" disabled={!ready || busy || credits.length >= 40} onClick={() => update([...credits, { role: "", name: "" }])}>+ 직책 추가</button>
    <p className="status" role="status">{status}</p>
  </Editor>;
}

function HomeEditor({ works, workStatus, session, onDirty, onBusy }: EditorProps & { works: Work[]; workStatus: string }) {
  const [frames, setFrames] = useState<HomeFrame[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("불러오는 중…");
  const [addId, setAddId] = useState("");
  const [drag, setDrag] = useState<number | null>(null);
  const [preview, setPreview] = useState(0);
  useEffect(() => {
    let live = true;
    readContent("home").then(value => {
      if (!live) return;
      const parsed = parseHome(value);
      if (value !== null && !parsed) throw new Error("저장된 첫 화면 설정을 확인할 수 없습니다.");
      setFrames(parsed || defaultHomeFrames); setReady(true); setStatus("");
    }).catch(error => { if (live) setStatus(message(error)); });
    return () => { live = false; };
  }, []);
  const update = (next: HomeFrame[]) => { setFrames(next); setPreview(p => Math.min(p, Math.max(0, next.length - 1))); onDirty(true); setStatus("저장하지 않은 변경사항"); };
  const edit = (index: number, patch: Partial<HomeFrame>) => update(frames.map((f, i) => i === index ? { ...f, ...patch } : f));
  const current = frames[preview];
  const candidates = works.filter(w => w.category === "commercial" && w.cover && !frames.some(f => f.id === w.id));
  const mobileDefault = (frame: HomeFrame) => frame.mobilePosition ?? (frame.defaultStyle ? (({ "1255082178": 35.86, "1070415839": 49, "1154202271": 34, "1129473552": 44 } as Record<string, number>)[frame.id] ?? frame.position) : frame.position);
  return <Editor>
    <EditorTop><div><h2>첫 화면 Selected Work</h2><p className="hint">순서, 대표 이미지, PC·모바일 크롭 위치 설정</p></div><button className="primary" disabled={!ready || busy || !frames.length} onClick={async () => {
      if (!parseHome(frames)) { setStatus("작품 제목과 이미지 설정을 확인해 주세요."); return; }
      setBusy(true); onBusy(true); setStatus("저장 중…");
      try { await saveContent("home", frames, session); onDirty(false); setStatus("저장 완료. 홈페이지에 반영됐어요."); }
      catch (error) { setStatus(message(error)); } finally { setBusy(false); onBusy(false); }
    }}>저장하고 반영</button></EditorTop>
    {current && <HomePreview>
      <div><small>PC</small><img src={current.src} alt="PC 크롭 미리보기" style={{ objectPosition: current.position + "% center" }} /></div>
      <div><small>모바일</small><img src={current.src} alt="모바일 크롭 미리보기" style={{ objectPosition: mobileDefault(current) + "% center" }} /></div>
    </HomePreview>}
    <AddRow><select aria-label="추가할 작품" value={addId} disabled={!ready || busy || frames.length >= 12} onChange={e => setAddId(e.target.value)}><option value="">작품 선택</option>{candidates.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}</select><button disabled={!ready || busy || !addId || frames.length >= 12} onClick={() => {
      const work = candidates.find(w => w.id === addId);
      if (work?.cover) { update([...frames, { id: work.id, title: work.title, src: work.cover, position: 50 }]); setAddId(""); }
    }}>+ 추가</button></AddRow>
    {workStatus && <p className="hint">{workStatus}</p>}
    <FrameList>{frames.map((frame, i) => <li key={frame.id} draggable={!busy} onDragStart={e => { setDrag(i); e.dataTransfer.setData("text/plain", String(i)); }} onDragEnd={() => setDrag(null)} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (!busy && drag !== null) update(move(frames, drag, i)); setDrag(null); }}>
      <button className="frame-image" onClick={() => setPreview(i)}><img src={frame.src} alt={frame.title} /></button>
      <div className="frame-fields">
        <label>작품 제목<input value={frame.title} disabled={busy} maxLength={300} onChange={e => edit(i, { title: e.target.value })} /></label>
        <label>PC 위치 {frame.position}%<input type="range" min="0" max="100" value={frame.position} disabled={busy} onChange={e => { edit(i, { position: Number(e.target.value) }); setPreview(i); }} /></label>
        <label>모바일 위치 {Math.round(mobileDefault(frame))}%<input type="range" min="0" max="100" value={mobileDefault(frame)} disabled={busy} onChange={e => { edit(i, { mobilePosition: Number(e.target.value) }); setPreview(i); }} /></label>
        <label className="upload compact">대표 이미지 교체<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async e => {
          const file = e.target.files?.[0]; e.target.value = ""; if (!file) return;
          setBusy(true); onBusy(true); setStatus("업로드 중…");
          try { const src = await uploadStill(file, session); edit(i, { src, defaultStyle: false }); setPreview(i); }
          catch (error) { setStatus(message(error)); } finally { setBusy(false); onBusy(false); }
        }} /></label>
        <div className="actions"><span>{i + 1}</span><button disabled={busy || i === 0} onClick={() => update(move(frames, i, i - 1))}>↑</button><button disabled={busy || i === frames.length - 1} onClick={() => update(move(frames, i, i + 1))}>↓</button><button disabled={busy || frames.length <= 1} onClick={() => update(frames.filter((_, n) => n !== i))}>제거</button></div>
      </div>
    </li>)}</FrameList>
    <p role="status" className="status">{status}</p>
  </Editor>;
}

const Shell = styled.main`
  box-sizing: border-box; width: 100%; min-height: 100vh; max-width: 1440px; margin: auto;
  background: #0a0a0a; color: #f2f2f2; padding: clamp(16px, 3vw, 48px);
  font: 14px/1.5 "Helvetica Neue", Arial, sans-serif;
  h1 { font: 400 clamp(28px, 4vw, 46px)/1.2 Georgia, serif; margin: 28px 0 18px; }
  h2 { font-size: 19px; margin: 0 0 6px; }
  p { margin: 8px 0; }
  a { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
  button, input, select { font: inherit; box-sizing: border-box; }
  button { background: #222; color: #eee; border: 1px solid #444; padding: 9px 13px; cursor: pointer; }
  button:hover:not(:disabled), button.selected { border-color: #fff; background: #333; }
  button:disabled { opacity: .42; cursor: default; }
  button.primary { background: #eee; color: #111; border-color: #eee; font-weight: 600; }
  button.quiet { display: block; margin-top: 14px; background: transparent; }
  input:not([type="range"]):not([type="file"]), select { background: #171717; color: #eee; border: 1px solid #444; padding: 10px; width: 100%; min-width: 0; }
  input[type="range"] { width: 100%; accent-color: #ddd; }
  label { display: grid; gap: 5px; color: #ccc; }
  .hint { font-size: 12px; color: #a0a0a0; }
  .status { min-height: 24px; color: #ddd; overflow-wrap: anywhere; }
  .actions { display: flex; align-items: center; gap: 5px; }
  .actions > span { margin-right: auto; color: #aaa; }
  .actions > button { padding: 5px 8px; }
  .upload { position: relative; display: flex; align-items: center; flex-wrap: wrap; gap: 10px; padding: 14px; background: #171717; border: 1px dashed #777; margin: 16px 0; }
  .upload input { max-width: 100%; color: #ccc; }
  .upload small { color: #999; font-size: 11px; }
  .upload.compact { padding: 8px; margin: 4px 0; font-size: 12px; }
`;
const Top = styled.header`display:flex; justify-content:space-between; gap:12px; align-items:center; flex-wrap:wrap; padding-bottom:14px; border-bottom:1px solid #333; >a {font:27px Georgia,serif;text-decoration:none;} nav{display:flex;align-items:center;gap:14px;}`;
const Login = styled.section`max-width:390px;margin:60px auto;form{display:grid;gap:15px;margin-top:25px;}`;
const Tabs = styled.nav`display:flex;gap:8px;margin-bottom:24px;`;
const Layout = styled.div`display:grid;grid-template-columns:minmax(210px, 290px) minmax(0,1fr);gap:24px;@media(max-width:780px){grid-template-columns:minmax(0,1fr);}`;
const Sidebar = styled.aside`min-width:0;`;
const WorkList = styled.div`display:flex;flex-direction:column;gap:6px;margin-top:12px;max-height:65vh;overflow:auto;button{display:flex;align-items:center;text-align:left;gap:8px;padding:8px;min-width:0;}img{width:76px;aspect-ratio:16/9;object-fit:cover;flex-shrink:0;}span{overflow-wrap:anywhere;}small{display:block;font-size:10px;color:#aaa;text-transform:uppercase;}@media(max-width:780px){max-height:230px;}`;
const Editor = styled.section`min-width:0;padding:clamp(12px,2vw,24px);background:#111;border:1px solid #303030;`;
const EditorTop = styled.div`display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;>div{min-width:0;}h2{overflow-wrap:anywhere;}a{color:#aaa;font-size:12px;}`;
const ImageGrid = styled.ul`list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;li{min-width:0;background:#1b1b1b;padding:7px;border:1px solid #333;}.picture{width:100%;border:0;padding:0;display:block;background:none;}.picture img{width:100%;aspect-ratio:16/9;object-fit:contain;display:block;}.actions{margin-top:6px;}`;
const Preview = styled.div`display:grid;gap:8px;margin-bottom:16px;img{width:100%;max-height:62vh;object-fit:contain;background:#000;}`;
const HomePreview = styled.div`display:grid;grid-template-columns: minmax(0,3fr) minmax(0,1fr);gap:15px;margin:20px 0;small{display:block;color:#aaa;}img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#000;}div:nth-child(2) img{aspect-ratio:9/16;max-height:390px;}`;
const AddRow = styled.div`display:flex;gap:8px;margin:16px 0;select{flex:1;min-width:0;}`;
const FrameList = styled.ul`list-style:none;margin:0;padding:0;display:grid;gap:10px;li{display:grid;grid-template-columns:minmax(120px, 37%) minmax(0,1fr);gap:12px;padding:10px;background:#1a1a1a;border:1px solid #333;}.frame-image{padding:0;border:0;background:none;align-self:start;}.frame-image img{width:100%;aspect-ratio:16/9;object-fit:contain;display:block;}.frame-fields{display:grid;gap:5px;min-width:0;}@media(max-width:540px){li{grid-template-columns:minmax(0,1fr);}}`;

const CreditEditorList = styled.ol`
  list-style: none; padding: 0; margin: 20px 0; display: grid; gap: 12px;
  li { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto; gap: 12px; align-items: end; padding: 12px; background: #1a1a1a; border: 1px solid #333; }
  .actions { padding-bottom: 1px; }
  @media (max-width: 620px) { li { grid-template-columns: minmax(0, 1fr); } }
`;
