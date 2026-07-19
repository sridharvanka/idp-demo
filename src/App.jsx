import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle, CirclesThreePlus, Code, FileText,
  Fingerprint, Gauge, Key, Laptop, LockKey, ShieldCheck, Sparkle, Stack, UserCircle, X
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
  const [simulator,setSimulator]=useState(false);
  useEffect(()=>{window.scrollTo(0,0)},[simulator]);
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

  const next=()=>{ if(active<4){setActive(active+1);setMaxReached(Math.max(maxReached,active+1))}else setSimulator(true) };
  const previous=()=> active>0&&setActive(active-1);
  const StageIcon=stages[active].icon;

  return <div className="app-shell"><div className="grid-bg"/>
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Sparkle weight="fill"/></span><span>Northstar <b>Identity</b></span></a><div className="demo-label"><span className="status-dot"/>{simulator?"Cause-and-effect simulator":"Identity transaction explorer"}</div></header>
    <main className="page">
      {!started?<section className="launch-card">
        <div className="launch-mark"><Fingerprint weight="duotone"/></div>
        <p className="eyebrow">Interactive explainer · 5 steps · about 3 minutes</p>
        <h1>See what happens when you sign in.</h1>
        <p className="lead">Follow how a company identity system checks an appâ€™s request, recognizes the person signing in, applies security rules, limits the profile data it shares, and creates a trusted session.</p>
        <div className="scope-note"><ShieldCheck weight="duotone"/><div><strong>The identity provider is the decision-maker behind the sign-in.</strong><span>In this demo, Northstar plays that role. Youâ€™ll see what it checks, decides, creates, and continues to govern.</span></div></div>
        <div className="journey-preview" aria-label="Five stages in this walkthrough">
          {["Check the app","Find the session","Apply security policy","Choose data to share","Govern the session"].map((label,index)=><div key={label}><span>{index+1}</span><strong>{label}</strong></div>)}
        </div>
        <button className="primary launch-button" onClick={()=>{setStarted(true);setActive(0);setMaxReached(0)}}>Walk through the sign-in <ArrowRight/></button>
        <p className="launch-reassurance">No identity expertise needed · Nothing leaves your browser</p>
      </section>:simulator?<ScenarioSimulator onExit={()=>{setSimulator(false);setStarted(false)}}/>:<section className="explorer">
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


function ScenarioSimulator({onExit}){
  const [app,setApp]=useState("privileged");
  const [device,setDevice]=useState("unknown");
  const [challenge,setChallenge]=useState("idle");
  const requiresStepUp=app==="privileged"||device==="unknown";
  const completed=!requiresStepUp||challenge==="success";
  const assurance=completed&&requiresStepUp?"AAL2":"AAL1";
  const resetScenario=(nextApp=app,nextDevice=device)=>{setApp(nextApp);setDevice(nextDevice);setChallenge("idle")};
  return <section className="explorer simulator">
    <div className="sim-hero">
      <button className="back-link inline" onClick={onExit}><ArrowLeft/> Back to chapter 1</button>
      <p className="eyebrow">Chapter 2 · Cause-and-effect simulator</p>
      <h1>See how context drives the decision</h1>
      <p className="lead">Change the scenario to see why Northstar accepts a session—or asks for stronger proof.</p>
    </div>
    <div className="sim-workbench"><div className="sim-main">
      <div className="scenario-heading"><div><p className="eyebrow">Scenario configuration</p><p>Adjust the context to see how the outcome changes.</p></div><button className="secondary compact" onClick={()=>resetScenario("standard","known")}>Try safe defaults</button></div>
      <div className="scenario-controls">
        <fieldset><legend>Application policy</legend><div className="select-control"><UserCircle/><select value={app} onChange={e=>resetScenario(e.target.value,device)} aria-label="Application policy"><option value="standard">Standard workforce</option><option value="privileged">Privileged admin</option></select></div></fieldset>
        <fieldset><legend>Device context</legend><div className="select-control"><Laptop/><select value={device} onChange={e=>resetScenario(app,e.target.value)} aria-label="Device context"><option value="known">Known device</option><option value="unknown">Unknown device</option></select></div></fieldset>
      </div>
      <div className="reasoning-heading"><p className="eyebrow">Why {requiresStepUp?"step-up is required":"the session is accepted"}</p><p>Follow the reasoning chain from request to decision.</p></div>
      <div className="reasoning-chain">
        <ReasonCard number="1" eyebrow="Incoming request" title={app==="privileged"?"Privileged admin":"Standard workforce"} copy={app==="privileged"?"Access to sensitive administrative actions":"Routine workforce access"} tone="green" icon={<UserCircle/>}/><ArrowRight className="chain-arrow"/>
        <ReasonCard number="2" eyebrow="Current evidence" title="AAL1 · Basic" copy={device==="unknown"?"Password session on an unknown device":"Password session on a known device"} tone="blue" icon={<ShieldCheck/>}/><ArrowRight className="chain-arrow"/>
        <ReasonCard number="3" eyebrow="Policy requirement" title={requiresStepUp?"Policy requires AAL2":"AAL1 is sufficient"} copy={requiresStepUp?"Phishing-resistant authentication required":"Existing evidence satisfies policy"} tone={requiresStepUp?"amber":"green"} icon={<ShieldCheck/>}/>
      </div>
      <div className={"sim-decision "+(completed?"success":"warning")}><ShieldCheck/><div><strong>{completed?"Policy satisfied":"Step-up required"}</strong><p>{completed?`Assurance is ${assurance}; Northstar can issue identity data.`:"Current AAL1 evidence does not meet the AAL2 requirement."}</p></div><b>{completed?"ALLOW":"NEED AAL2"}</b></div>
      {requiresStepUp&&!completed&&<div className="passkey-action"><span className="passkey-icon"><Key/></span><div><strong>Complete passkey step-up</strong><p>Use your device passkey to provide phishing-resistant evidence.</p></div><button className="primary" onClick={()=>setChallenge("prompt")}>Complete passkey step-up <ArrowRight/></button></div>}
      {completed&&<div className="change-recap"><div><span>Before</span><strong>{requiresStepUp?"Access blocked":"Session accepted"}</strong><p>Assurance: AAL1</p></div><ArrowRight/><div><span>After</span><strong>Access allowed</strong><p>Assurance: {assurance} · Identity data released</p></div></div>}
    </div><SimulatorArtifacts completed={completed} requiresStepUp={requiresStepUp}/></div>
    {challenge==="prompt"&&<div className="modal-backdrop"><section className="passkey-modal" role="dialog" aria-modal="true" aria-labelledby="passkey-title"><span className="passkey-modal-icon"><Fingerprint weight="duotone"/></span><p className="eyebrow">Northstar verification</p><h2 id="passkey-title">Use your passkey</h2><p>Confirm with your device to raise this session from AAL1 to AAL2.</p><button className="primary" onClick={()=>setChallenge("success")}><Key/> Verify with passkey</button><button className="text-button" onClick={()=>setChallenge("cancelled")}>Cancel challenge</button></section></div>}
    {challenge==="cancelled"&&<div className="toast" role="status"><LockKey/><div><strong>Passkey cancelled</strong><span>No token was issued. You can try again when ready.</span></div><button onClick={()=>setChallenge("idle")} aria-label="Dismiss"><X/></button></div>}
  </section>
}

function ReasonCard({number,eyebrow,title,copy,tone,icon}){return <div className={"reason-card "+tone}><div className="reason-label"><span>{number}</span><p>{eyebrow}</p></div><div className="reason-content"><i>{icon}</i><div><strong>{title}</strong><p>{copy}</p></div></div></div>}

function SimulatorArtifacts({completed,requiresStepUp}){
 const rows=[["Authorization request",true,"Received"],["IdP session",true,"AAL1 established"],["Policy decision",true,requiresStepUp?"Step-up required":"Allow"],["Authentication evidence",completed&&requiresStepUp,completed&&requiresStepUp?"Passkey verified":"Locked until step-up"],["ID token",completed,completed?"Issued for Acme":"Locked until policy is satisfied"],["Audit event",completed,completed?"Outcome recorded":"Created after completion"]];
 return <aside className="artifact-rail sim-rail"><div className="rail-title"><Stack weight="duotone"/><div><p className="eyebrow">Transaction record</p><h2>Artifacts</h2></div></div><p className="rail-copy">Evidence and outputs unlock only when the transaction earns them.</p><div className="artifact-list">{rows.map(([name,available,meta])=><button key={name} className={available?"available":""} disabled={!available}><span>{available?<CheckCircle weight="fill"/>:<LockKey/>}</span><div><strong>{name}</strong><small>{meta}</small></div>{available&&<ArrowRight/>}</button>)}</div></aside>
}
function RequestStage(){
 const checks=[["Registered client","client_id resolves to Acme Analytics"],["Exact redirect match","Callback URI matches the client registration"],["Replay binding","state and nonce are present"],["Code interception defense","PKCE challenge uses S256"]];
 return <><SectionIntro eyebrow="Input" title="Can Northstar trust this request?" copy="Before asking who the user is, the IdP validates the application and the transaction itself."/><div className="request-code"><span>GET</span><code>/authorize?client_id=acme-analytics&amp;scope=openid+profile+emailâ€¦</code></div><div className="check-grid">{checks.map(([title,copy])=><div className="check-item" key={title}><CheckCircle weight="fill"/><div><strong>{title}</strong><p>{copy}</p></div><span>Passed</span></div>)}</div><Outcome label="Request accepted" copy="Northstar can safely continue to identity and session resolution."/></>;
}
function SessionStage(){
 return <><SectionIntro eyebrow="Context" title="What does Northstar already know?" copy="The IdP resolves the user, tenant, browser session, and the assurance attached to that session."/><div className="fact-grid"><Fact label="Subject" value="Jordan Taylor" meta="usr_jordan_taylor"/><Fact label="Tenant" value="Acme Workforce" meta="tenant_acme_01"/><Fact label="Session age" value="18 minutes" meta="within 8-hour maximum"/><Fact label="Current assurance" value="AAL1" meta={'amr: ["pwd"]'}/></div><div className="evidence-note"><CirclesThreePlus weight="duotone"/><div><strong>Authentication is evidence, not the destination.</strong><p>Northstar records how and when Jordan authenticated. The policy engine decides whether that evidence is sufficient for Acme.</p></div></div></>;
}
function PolicyStage({appTier,setAppTier,device,setDevice,decision}){
 return <><SectionIntro eyebrow="Decision" title="Does the evidence satisfy policy?" copy="Change the application and device context to see Northstar recalculate the required assurance."/><div className="control-grid"><Control label="Application policy" value={appTier} setValue={setAppTier} options={[["standard","Standard workforce"],["privileged","Privileged admin"]]}/><Control label="Device context" value={device} setValue={setDevice} options={[["known","Known device"],["unknown","Unknown device"]]}/></div><div className={"decision-card "+decision.tone}><div><span>Policy result</span><h3>{decision.label}</h3><p>{decision.reason}</p></div><div className="decision-score"><small>Required assurance</small><strong>{decision.acr.toUpperCase()}</strong></div></div><div className="policy-trace"><p className="eyebrow">Evaluation trace</p><code>application.requirement âˆ© tenant.policy âˆ© session.assurance âˆ© device.context</code></div></>;
}
function ClaimsStage({scopes,setScopes,claims}){
 return <><SectionIntro eyebrow="Output" title="Which identity data may Acme receive?" copy="Northstar applies scopes, consent, and claim-release policy before constructing the assertion."/><div className="claims-layout"><div className="scope-controls"><p className="eyebrow">Approved scopes</p>{Object.entries(scopes).map(([scope,on])=><label key={scope}><input type="checkbox" checked={on} onChange={()=>setScopes({...scopes,[scope]:!on})}/><span><strong>{scope}</strong><small>{scope==="groups"?"Requires elevated claim policy":"Requested and permitted"}</small></span></label>)}</div><pre className="claims-preview">{JSON.stringify(claims,null,2)}</pre></div><Outcome label="Minimized by policy" copy="Only claims justified by the approved scopes are released to Acme."/></>;
}
function GovernanceStage({decision}){
 const events=[["Authorization code","Issued once · 60 second lifetime"],["ID token","Signed · audience restricted to Acme"],["Acme session","Created after token validation"],["Northstar SSO session","Continues under tenant lifetime policy"],["Audit event","Recorded with policy and correlation IDs"]];
 return <><SectionIntro eyebrow="Lifecycle" title="Trust must remain governed." copy="Issuing a token completes the transaction, but the IdP still owns session policy, auditability, logout, and revocation."/><div className="event-list">{events.map(([title,meta],i)=><div key={title}><span>{i+1}</span><div><strong>{title}</strong><p>{meta}</p></div><Check weight="bold"/></div>)}</div><div className="governance-grid"><Fact label="Policy outcome" value="Allow" meta={decision.label}/><Fact label="Session lifetime" value="8 hours" meta="reauth after 1 hour inactivity"/><Fact label="Logout" value="Coordinated" meta="IdP + relying-party session"/><Fact label="Audit correlation" value="txn_01J4Nâ€¦" meta="searchable across services"/></div></>;
}
function SectionIntro({eyebrow,title,copy}){return <div className="section-intro"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p>{copy}</p></div>}
function Fact({label,value,meta}){return <div className="fact"><span>{label}</span><strong>{value}</strong><code>{meta}</code></div>}
function Outcome({label,copy}){return <div className="outcome"><ShieldCheck weight="duotone"/><div><strong>{label}</strong><p>{copy}</p></div></div>}
function Control({label,value,setValue,options}){return <fieldset><legend>{label}</legend>{options.map(([v,text])=><button type="button" key={v} className={value===v?"selected":""} onClick={()=>setValue(v)} aria-pressed={value===v}>{text}</button>)}</fieldset>}








