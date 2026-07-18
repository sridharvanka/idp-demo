import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle, CirclesThreePlus, Code, FileText,
  Fingerprint, Gauge, LockKey, Play, ShieldCheck, Sparkle, Stack, UserCircle, X
} from "@phosphor-icons/react";

const stages = [
  { title:"Request validated", short:"Validate the client and authorization request.", icon:FileText },
  { title:"Session resolved", short:"Find existing identity and assurance context.", icon:UserCircle },
  { title:"Policy evaluated", short:"Decide whether the evidence satisfies policy.", icon:Gauge },
  { title:"Claims constructed", short:"Release only the identity data Acme may receive.", icon:Code },
  { title:"Session governed", short:"Create, monitor, and eventually revoke the session.", icon:ShieldCheck },
];

const artifacts = [
  {name:"Authorization request",type:"request",body:`GET /authorize
client_id=acme-analytics
redirect_uri=https://acme.test/callback
scope=openid profile email
state=af91c2
nonce=77cd10
code_challenge=dBjft...`},
  {name:"IdP session",type:"session",body:`user: Jordan Taylor
session_age: 18 minutes
amr: ["pwd"]
acr: aal1
device: known-browser
tenant: acme-workforce`},
  {name:"Policy decision",type:"decision",body:`application: Acme Analytics
resource: workforce-dashboard
required_acr: aal2
current_acr: aal1
decision: STEP_UP
reason: insufficient_assurance`},
  {name:"Authentication evidence",type:"evidence",body:`method: passkey
verified_by: Northstar
amr: ["pwd", "hwk", "user"]
acr: aal2
auth_time: 2026-07-17T20:32:08Z`},
  {name:"ID token",type:"token",body:`{
  "iss": "https://northstar.test",
  "sub": "usr_jordan_taylor",
  "aud": "acme-analytics",
  "acr": "aal2",
  "amr": ["pwd", "hwk", "user"],
  "exp": 1784323928
}`},
  {name:"Audit event",type:"audit",body:`event: session.created
actor: usr_jordan_taylor
client: acme-analytics
policy: workforce-standard-v4
outcome: allow
correlation_id: txn_01J4N...`},
];

export function App(){
  const [started,setStarted]=useState(false);
  const [active,setActive]=useState(0);
  const [maxReached,setMaxReached]=useState(0);
  const [selectedArtifact,setSelectedArtifact]=useState(null);
  const [appTier,setAppTier]=useState("standard");
  const [device,setDevice]=useState("known");
  const [scopes,setScopes]=useState({profile:true,email:true,groups:false});
  const decision=useMemo(()=>{
    if(appTier==="privileged") return {label:"Phishing-resistant step-up",tone:"warn",acr:"aal2",reason:"Privileged applications require hardware-backed evidence."};
    if(device==="unknown") return {label:"Additional verification",tone:"warn",acr:"aal2",reason:"The existing session is valid, but the device is not trusted."};
    return {label:"Existing session accepted",tone:"good",acr:"aal1",reason:"Current session assurance satisfies the application policy."};
  },[appTier,device]);
  const claims=useMemo(()=>({
    sub:"usr_jordan_taylor",
    ...(scopes.profile?{name:"Jordan Taylor"}:{}),
    ...(scopes.email?{email:"jordan@acme.test",email_verified:true}:{}),
    ...(scopes.groups?{groups:["engineering","acme-employees"]}:{}),
    acr:decision.acr,
    amr:decision.acr==="aal2"?["pwd","hwk","user"]:["pwd"]
  }),[scopes,decision]);

  const next=()=>{ if(active<4){setActive(active+1);setMaxReached(Math.max(maxReached,active+1))}else setStarted(false) };
  const previous=()=> active>0&&setActive(active-1);
  const StageIcon=stages[active].icon;

  return <div className="app-shell"><div className="grid-bg"/>
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Sparkle weight="fill"/></span><span>Northstar <b>Identity</b></span></a><div className="demo-label"><span className="status-dot"/>Identity transaction explorer</div></header>
    <main className="page">
      {!started?<section className="launch-card">
        <div className="launch-mark"><Fingerprint weight="duotone"/></div>
        <p className="eyebrow">Interactive explainer · 5 steps · about 3 minutes</p>
        <h1>See what happens when you sign in.</h1>
        <p className="lead">Follow how a company identity system checks an app’s request, recognizes the person signing in, applies security rules, limits the profile data it shares, and creates a trusted session.</p>
        <div className="scope-note"><ShieldCheck weight="duotone"/><div><strong>The identity provider is the decision-maker behind the sign-in.</strong><span>In this demo, Northstar plays that role. You’ll see what it checks, decides, creates, and continues to govern.</span></div></div>
        <div className="journey-preview" aria-label="Five stages in this walkthrough">
          {["Check the app","Find the session","Apply security policy","Choose data to share","Govern the session"].map((label,index)=><div key={label}><span>{index+1}</span><strong>{label}</strong></div>)}
        </div>
        <button className="primary launch-button" onClick={()=>{setStarted(true);setActive(0);setMaxReached(0)}}>Walk through the sign-in <ArrowRight/></button>
        <p className="launch-reassurance">No identity expertise needed · Nothing leaves your browser</p>
      </section>:<section className="explorer">
        <div className="explorer-hero">
          <button className="back-link inline" onClick={()=>setStarted(false)}><ArrowLeft/> Exit transaction</button>
          <div className="stage-symbol"><StageIcon weight="duotone"/></div>
          <p className="eyebrow">Transaction txn_01J4N · step {active+1} of 5</p>
          <h1>{stages[active].title}</h1>
          <p className="lead">{stages[active].short}</p>
        </div>
        <div className="stepper">{stages.map((stage,index)=><button key={stage.title} className={"step-button "+(index===active?"current ":"")+(index<active?"done":"")} disabled={index>maxReached} onClick={()=>setActive(index)} aria-current={index===active?"step":undefined}><span>{index<active?<Check weight="bold"/>:index+1}</span><strong>{stage.title}</strong></button>)}</div>
        <div className="workbench">
          <section className="stage-panel">
            {active===0&&<RequestStage/>}
            {active===1&&<SessionStage/>}
            {active===2&&<PolicyStage appTier={appTier} setAppTier={setAppTier} device={device} setDevice={setDevice} decision={decision}/>}
            {active===3&&<ClaimsStage scopes={scopes} setScopes={setScopes} claims={claims}/>}
            {active===4&&<GovernanceStage decision={decision}/>}
          </section>
          <aside className="artifact-rail">
            <div className="rail-title"><Stack weight="duotone"/><div><p className="eyebrow">Transaction record</p><h2>Artifacts</h2></div></div>
            <p className="rail-copy">The IdP accumulates evidence and outputs as the transaction advances.</p>
            <div className="artifact-list">{artifacts.map((artifact,index)=>{const unlock=[0,1,2,2,3,4][index];return <button key={artifact.name} className={unlock<=maxReached?"available":""} disabled={unlock>maxReached} onClick={()=>setSelectedArtifact(artifact)}><span>{unlock<=maxReached?<CheckCircle weight="fill"/>:<LockKey/>}</span><div><strong>{artifact.name}</strong><small>{unlock<=maxReached?"Inspect artifact":"Not created yet"}</small></div><ArrowRight/></button>})}</div>
          </aside>
        </div>
        <div className="explorer-actions"><button className="secondary" onClick={previous} disabled={active===0}><ArrowLeft/> Previous step</button><button className="primary" onClick={next}>{active<4?"Continue":"Complete transaction"} <ArrowRight/></button></div>
      </section>}
    </main>
    <footer><span>Northstar Identity · Educational demo</span><span>Nothing leaves your browser</span></footer>
    {selectedArtifact&&<div className="modal-backdrop" onMouseDown={()=>setSelectedArtifact(null)}><section className="artifact-modal" onMouseDown={e=>e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="artifact-title"><button className="modal-close" onClick={()=>setSelectedArtifact(null)} aria-label="Close"><X/></button><p className="eyebrow">Transaction artifact · {selectedArtifact.type}</p><h2 id="artifact-title">{selectedArtifact.name}</h2><pre>{selectedArtifact.body}</pre><button className="primary" onClick={()=>setSelectedArtifact(null)}>Done</button></section></div>}
  </div>;
}

function RequestStage(){
 const checks=[["Registered client","client_id resolves to Acme Analytics"],["Exact redirect match","Callback URI matches the client registration"],["Replay binding","state and nonce are present"],["Code interception defense","PKCE challenge uses S256"]];
 return <><SectionIntro eyebrow="Input" title="Can Northstar trust this request?" copy="Before asking who the user is, the IdP validates the application and the transaction itself."/><div className="request-code"><span>GET</span><code>/authorize?client_id=acme-analytics&amp;scope=openid+profile+email…</code></div><div className="check-grid">{checks.map(([title,copy])=><div className="check-item" key={title}><CheckCircle weight="fill"/><div><strong>{title}</strong><p>{copy}</p></div><span>Passed</span></div>)}</div><Outcome label="Request accepted" copy="Northstar can safely continue to identity and session resolution."/></>;
}
function SessionStage(){
 return <><SectionIntro eyebrow="Context" title="What does Northstar already know?" copy="The IdP resolves the user, tenant, browser session, and the assurance attached to that session."/><div className="fact-grid"><Fact label="Subject" value="Jordan Taylor" meta="usr_jordan_taylor"/><Fact label="Tenant" value="Acme Workforce" meta="tenant_acme_01"/><Fact label="Session age" value="18 minutes" meta="within 8-hour maximum"/><Fact label="Current assurance" value="AAL1" meta={'amr: ["pwd"]'}/></div><div className="evidence-note"><CirclesThreePlus weight="duotone"/><div><strong>Authentication is evidence, not the destination.</strong><p>Northstar records how and when Jordan authenticated. The policy engine decides whether that evidence is sufficient for Acme.</p></div></div></>;
}
function PolicyStage({appTier,setAppTier,device,setDevice,decision}){
 return <><SectionIntro eyebrow="Decision" title="Does the evidence satisfy policy?" copy="Change the application and device context to see Northstar recalculate the required assurance."/><div className="control-grid"><Control label="Application policy" value={appTier} setValue={setAppTier} options={[["standard","Standard workforce"],["privileged","Privileged admin"]]}/><Control label="Device context" value={device} setValue={setDevice} options={[["known","Known device"],["unknown","Unknown device"]]}/></div><div className={"decision-card "+decision.tone}><div><span>Policy result</span><h3>{decision.label}</h3><p>{decision.reason}</p></div><div className="decision-score"><small>Required assurance</small><strong>{decision.acr.toUpperCase()}</strong></div></div><div className="policy-trace"><p className="eyebrow">Evaluation trace</p><code>application.requirement ∩ tenant.policy ∩ session.assurance ∩ device.context</code></div></>;
}
function ClaimsStage({scopes,setScopes,claims}){
 return <><SectionIntro eyebrow="Output" title="Which identity data may Acme receive?" copy="Northstar applies scopes, consent, and claim-release policy before constructing the assertion."/><div className="claims-layout"><div className="scope-controls"><p className="eyebrow">Approved scopes</p>{Object.entries(scopes).map(([scope,on])=><label key={scope}><input type="checkbox" checked={on} onChange={()=>setScopes({...scopes,[scope]:!on})}/><span><strong>{scope}</strong><small>{scope==="groups"?"Requires elevated claim policy":"Requested and permitted"}</small></span></label>)}</div><pre className="claims-preview">{JSON.stringify(claims,null,2)}</pre></div><Outcome label="Minimized by policy" copy="Only claims justified by the approved scopes are released to Acme."/></>;
}
function GovernanceStage({decision}){
 const events=[["Authorization code","Issued once · 60 second lifetime"],["ID token","Signed · audience restricted to Acme"],["Acme session","Created after token validation"],["Northstar SSO session","Continues under tenant lifetime policy"],["Audit event","Recorded with policy and correlation IDs"]];
 return <><SectionIntro eyebrow="Lifecycle" title="Trust must remain governed." copy="Issuing a token completes the transaction, but the IdP still owns session policy, auditability, logout, and revocation."/><div className="event-list">{events.map(([title,meta],i)=><div key={title}><span>{i+1}</span><div><strong>{title}</strong><p>{meta}</p></div><Check weight="bold"/></div>)}</div><div className="governance-grid"><Fact label="Policy outcome" value="Allow" meta={decision.label}/><Fact label="Session lifetime" value="8 hours" meta="reauth after 1 hour inactivity"/><Fact label="Logout" value="Coordinated" meta="IdP + relying-party session"/><Fact label="Audit correlation" value="txn_01J4N…" meta="searchable across services"/></div></>;
}
function SectionIntro({eyebrow,title,copy}){return <div className="section-intro"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p>{copy}</p></div>}
function Fact({label,value,meta}){return <div className="fact"><span>{label}</span><strong>{value}</strong><code>{meta}</code></div>}
function Outcome({label,copy}){return <div className="outcome"><ShieldCheck weight="duotone"/><div><strong>{label}</strong><p>{copy}</p></div></div>}
function Control({label,value,setValue,options}){return <fieldset><legend>{label}</legend>{options.map(([v,text])=><button type="button" key={v} className={value===v?"selected":""} onClick={()=>setValue(v)} aria-pressed={value===v}>{text}</button>)}</fieldset>}




