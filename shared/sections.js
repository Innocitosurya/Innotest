/* Shared sections for both white variations. Load BEFORE motion.js (it injects markup at <!--#SHARED-->),
   then call SECTIONS_WIRE() after motion.js to hook the scroll animations. */
(function(){
const MARK=(fill='#017830',piece='#101513',w=26,h=30)=>`<svg width="${w}" height="${h}" viewBox="4 4 27 32"><path d="M10.6577 5L4.85938 8.52941L24.0383 20.3318C24.2562 20.4659 24.2503 20.7846 24.0276 20.9106L10.319 28.6658C10.0949 28.7926 9.81736 28.6307 9.81736 28.3732V20.042L4.85938 17.605V30.9664L11.6661 35L30.1501 23.6568C30.3088 23.5594 30.4056 23.3865 30.4056 23.2002V17.0168L10.6577 5Z" fill="${fill}"/><path d="M9.90139 13.6553L4.85938 10.6301V15.7562L9.90139 18.3612V13.6553Z" fill="${piece}"/></svg>`;
const ARROW='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const html=`
<section class="sec starts"><div class="wrap">
  <div class="sh"><div><span class="mono">How a test begins</span><h2 data-split>Four ways to give Innotest a test.</h2></div><p class="reveal">Start from what your team already has. Nothing needs to be scripted first.</p></div>
  <div class="ways" data-stagger>
    <div class="way"><span class="wn">01</span><h3>Describe it</h3><p>Write the objective in plain English, like “Verify a guest can check out with a saved card”.</p></div>
    <div class="way"><span class="wn">02</span><h3>Record it</h3><p>Click through your app in a live browser session and Innotest captures the steps.</p></div>
    <div class="way"><span class="wn">03</span><h3>Import it</h3><p>Pull from Jira, GitHub, Zephyr Scale or existing Azure DevOps test cases.</p></div>
    <div class="way"><span class="wn">04</span><h3>Upload documents</h3><p>Add requirement documents and Scout uses them as context for the plan.</p></div>
  </div>
</div></section>

<section id="mods" class="pin"><div class="stick">
  <div class="wrap sh"><div><span class="mono">What’s inside</span><h2 data-split>Six testing modules that share one workspace.</h2></div><p class="reveal">Each module works on its own. Together they cover a release end to end, from the first user flow to the last API call.</p></div>
  <div class="mtrack" id="mtrack">
    <article class="mcard"><div class="viz photo"><img src="stills/scout-card.jpg" alt="Scout AI" loading="lazy"><span class="vchip"><i style="background:var(--green2)"></i>16 test cases from one objective</span></div>
      <div class="bd"><span class="tag">AI</span><h3>Scout AI</h3><p>Describe a scenario in plain English. Scout generates, runs and analyses the test cases.</p><span class="try">Try now →</span></div></article>
    <article class="mcard"><div class="viz photo"><img src="https://images.unsplash.com/photo-1505209487757-5114235191e5?w=1200&q=80&auto=format&fit=crop" alt="UI Testing" loading="lazy"><span class="vchip"><i style="background:var(--green2)"></i>End-to-end flows across browsers</span></div>
      <div class="bd"><span class="tag">Functional</span><h3>UI Testing</h3><p>Author, inspect and automate end-to-end user flows across browsers.</p><span class="try">Try now →</span></div></article>
    <article class="mcard"><div class="viz photo"><img src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=80&auto=format&fit=crop" alt="API Testing" loading="lazy"><span class="vchip"><i style="background:var(--green2)"></i>REST and GraphQL</span></div>
      <div class="bd"><span class="tag">Functional</span><h3>API Testing</h3><p>Test REST and GraphQL endpoints, validate payloads and response schemas.</p><span class="try">Try now →</span></div></article>
    <article class="mcard"><div class="viz photo"><img src="stills/magnific/perf-charts.jpg" alt="Performance Testing" loading="lazy"><span class="vchip"><i style="background:var(--green2)"></i>Load, latency and limits</span></div>
      <div class="bd"><span class="tag">Non-functional</span><h3>Performance Testing</h3><p>Simulate high-traffic load to find latency, bottlenecks and limits.</p><span class="try">Try now →</span></div></article>
    <article class="mcard"><div class="viz photo"><img src="https://images.unsplash.com/photo-1537111261224-6fa49cecda2f?w=1200&q=80&auto=format&fit=crop" alt="Real Time" loading="lazy"><span class="vchip"><i style="background:var(--green2)"></i>Live browser sessions</span></div>
      <div class="bd"><span class="tag">Live</span><h3>Real Time</h3><p>Interactive browser sessions to record actions, inspect elements and debug.</p><span class="try">Open →</span></div></article>
    <article class="mcard"><div class="viz photo"><img src="https://images.unsplash.com/photo-1715866715756-40d1f973bf98?w=1200&q=80&auto=format&fit=crop" alt="Accessibility Testing" loading="lazy"><span class="vchip"><i style="background:var(--green2)"></i>WCAG audits</span></div>
      <div class="bd"><span class="tag">Compliance</span><h3>Accessibility Testing</h3><p>Audit against WCAG for contrast, keyboard navigation and screen reader issues.</p><span class="try">Open →</span></div></article>
    <div style="flex:0 0 18vw"></div>
  </div>
</div></section>

<section id="scout" class="pin walk"><div class="stick">
  <div class="wrap sh"><div><span class="mono">How Scout AI works</span><h2 data-split>From one sentence to a full test run.</h2></div>
    <div class="wrail" id="wrail"><span><b>01</b>Describe</span><span><b>02</b>Plan</span><span><b>03</b>Run</span><span><b>04</b>Evidence</span><span><b>05</b>Analyse</span><span><b>06</b>Resolve</span><i id="wbar"></i></div></div>
  <div class="track wtrack" id="track">
    <article class="wstep" data-i="0">
      <div class="wtext"><span class="wn">01<em>/ 06</em></span><h3>Describe the objective</h3><p>Say what should work in plain English, the way you would tell a teammate.</p><ul><li>Type it, speak it, or switch to Record and click through the flow</li><li>Pick the project, the app URL and the browser</li><li>Pull context from Jira, GitHub, Zephyr Scale or Azure DevOps, or upload documents</li></ul><span class="real">Real screens · Innotest testing its own sign-in page</span></div>
      <div class="wvis"><div class="frame"><div class="fbar"><i></i><i></i><i></i><span>app.innotest.ai</span></div><div class="fbody"><div class="shot"><img src="shots/scout-crop.jpg" alt="Scout AI objective screen with the sign-in objective typed" style="object-position:50% 50%;--z:1"></div><span class="call" style="left:23%;top:22.5%"><i></i>Project · Innotest</span><span class="call" style="left:77.5%;top:22.5%"><i></i>Describe or Record</span><span class="call" style="left:32%;top:53%"><i></i>Plain-English objective</span><span class="call" style="left:63%;top:72.5%"><i></i>Jira · GitHub · Zephyr Scale · Azure DevOps</span></div></div></div>
    </article>
    <article class="wstep" data-i="1">
      <div class="wtext"><span class="wn">02<em>/ 06</em></span><h3>Scout explores, then plans</h3><p>Before writing anything, Scout opens the page and explores it like a tester would.</p><ul><li>It typed an invalid email, cleared fields and opened Forgot password on its own</li><li>One sentence became 6 scenarios and 16 test cases</li><li>You approve the scenarios; every case gets steps, expected results, priority and type</li></ul><span class="real">Real screens · Innotest testing its own sign-in page</span></div>
      <div class="wvis"><div class="frame"><div class="fbar"><i></i><i></i><i></i><span>app.innotest.ai</span></div><div class="fbody"><div class="layers"><img class="ly p1" src="shots/explore-crop.jpg" alt="Scout exploring the Innotest sign-in page in a live browser"><img class="ly p2" src="shots/testcases-crop.jpg" alt="6 scenarios and 16 test cases written by Scout"></div><span class="call" style="left:62%;top:22%"><i></i>Scout explores the live page</span><span class="call" style="left:36%;top:41%"><i></i>6 scenarios · 16 test cases</span><span class="call" style="left:72%;top:94%"><i></i>Expected result for every step</span></div></div></div>
    </article>
    <article class="wstep" data-i="2">
      <div class="wtext"><span class="wn">03<em>/ 06</em></span><h3>It runs in a real browser</h3><p>Scout drives Chromium like a real visitor and records the whole run on video.</p><ul><li>Headless Chromium at 1280 × 720</li><li>16 test cases in 2m 49s</li><li>Results update live as each case finishes</li></ul><span class="real">Real screens · Innotest testing its own sign-in page</span></div>
      <div class="wvis"><div class="frame"><div class="fbar"><i></i><i></i><i></i><span>app.innotest.ai</span></div><div class="fbody"><div class="shot"><img src="shots/run-crop.jpg" alt="The run: Scout typing an invalid email and the form showing an error" style="object-position:50% 50%;--z:1"></div><span class="call" style="left:50%;top:27%"><i></i>Every run is recorded on video</span><span class="call" style="left:81%;top:64%"><i></i>Scout typed an invalid email</span><span class="call" style="left:81%;top:77%"><i></i>Caught: “Enter a valid email address”</span></div></div></div>
    </article>
    <article class="wstep" data-i="3">
      <div class="wtext"><span class="wn">04<em>/ 06</em></span><h3>It keeps the evidence</h3><p>Every run stores what happened, so a result is never just pass or fail.</p><ul><li>59 timestamped log lines for this run</li><li>Performance per page: FCP, LCP, TBT, CLS</li><li>29 screenshots in the gallery, one per step</li></ul><span class="real">Real screens · Innotest testing its own sign-in page</span></div>
      <div class="wvis"><div class="frame"><div class="fbar"><i></i><i></i><i></i><span>app.innotest.ai</span></div><div class="fbody"><div class="layers"><img class="ly l1" src="shots/logs.jpg" alt="Run logs"><img class="ly l2" src="shots/perf.jpg" alt="Performance metrics"><img class="ly l3" src="shots/gallery.jpg" alt="Screenshot gallery"></div><span class="call" style="left:62%;top:14%"><i></i>Every step, timestamped</span><span class="call" style="left:66%;top:46%"><i></i>Sign-in page · LCP 436 ms · Good</span><span class="call" style="left:36%;top:90%"><i></i>29 screenshots</span></div></div></div>
    </article>
    <article class="wstep" data-i="4">
      <div class="wtext"><span class="wn">05<em>/ 06</em></span><h3>It explains what failed</h3><p>Scout analyses the run and gives each failure a category, a root cause and a confidence score.</p><ul><li>Totals, pass rate, timing and the slowest scenario at a glance</li><li>Each failure classified, with the evidence behind it</li><li>Here Scout traced the failure to test data: no sign-in persona was assigned, not a product bug</li></ul><span class="real">Real screens · Innotest testing its own sign-in page</span></div>
      <div class="wvis"><div class="frame"><div class="fbar"><i></i><i></i><i></i><span>app.innotest.ai</span></div><div class="fbody"><div class="layers"><img class="ly m1" src="shots/analysis-crop.jpg" alt="Run analysis"><img class="ly m2" src="shots/rca-crop.jpg" alt="Root cause analysis"></div><span class="call" style="left:50%;top:17%"><i></i>16 run · 10 passed · 6 failed</span><span class="call" style="left:62%;top:67%"><i></i>Category: Test Data · confidence 95%</span></div></div></div>
    </article>
    <article class="wstep" data-i="5">
      <div class="wtext"><span class="wn">06<em>/ 06</em></span><h3>Resolve and keep track</h3><p>Turn the finding into action, then watch quality over time.</p><ul><li>Code fix reads your linked repositories and proposes a change on a new branch, reviewed before anything is pushed</li><li>Send results to Azure DevOps, or run again</li><li>Flaky tests and self-healed steps are flagged in Results</li></ul><span class="real">Real screens · Innotest testing its own sign-in page</span></div>
      <div class="wvis"><div class="frame"><div class="fbar"><i></i><i></i><i></i><span>app.innotest.ai</span></div><div class="fbody"><div class="layers"><img class="ly n1" src="shots/scenario-crop.jpg" alt="Scenario results"><img class="ly n2" src="shots/run-actions.jpg" alt="Run actions: Run again, Send to Azure DevOps, Analyse"><img class="ly n3" src="shots/codefix.jpg" alt="Code fix"></div><span class="call" style="left:24%;top:16%"><i></i>Every scenario, with duration</span><span class="call" style="left:74%;top:21%"><i></i>Run again · Send to Azure DevOps</span><span class="call" style="left:40%;top:82%"><i></i>Code fix on a new branch</span></div></div></div>
    </article>
    <div style="flex:0 0 12vw"></div>
  </div>
</div></section>


<section class="sec"><div class="wrap">
  <div class="sh"><div><span class="mono">Around every test</span><h2 data-split>Everything a QA team needs around the tests.</h2></div><p class="reveal">The parts that usually live in separate tools are built into the same platform.</p></div>
  <div class="caps" data-stagger>
    <div class="cap"><div class="ci"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#017830" stroke-width="1.6" stroke-linecap="round"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/></svg></div><h3>Test data management</h3><p>Create, manage and reuse datasets so every run starts from known data.</p></div>
    <div class="cap"><div class="ci"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#017830" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></div><h3>Planning &amp; scheduling</h3><p>Plan test runs and schedule them to run automatically.</p></div>
    <div class="cap"><div class="ci"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#017830" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/><path d="M8 5v4M14 10v4M11 15v4"/></svg></div><h3>Parallel execution</h3><p>Run independent tests at the same time for faster feedback.</p></div>
    <div class="cap"><div class="ci"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#017830" stroke-width="1.6" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></div><h3>Reporting &amp; analytics</h3><p>Results, flaky tests, self-healed steps and root-cause analysis in one view.</p></div>
  </div>
</div></section>

<section class="sec ints"><div class="wrap cgrid">
  <div>
    <span class="mono">Integrations</span>
    <h2 data-split>Starts where your work already lives.</h2>
    <div data-stagger><div class="irow"><b>Jira</b><span>A story’s summary, description, acceptance criteria and comments become the test plan.</span></div>
    <div class="irow"><b>GitHub</b><span>Bring objectives in from your repository.</span></div>
    <div class="irow"><b>Zephyr Scale</b><span>Bring in existing test cases as context for Scout.</span></div>
    <div class="irow"><b>Azure DevOps</b><span>Generate from existing test cases and push reviewed ones to Azure Test Plans.</span></div></div>
  </div>
  <div class="iso"><div class="plat">
    <div class="blk core" style="left:146px;top:146px"><div class="s1"></div><div class="s2"></div><div class="top">${MARK('#fff','#cfead9',44,50)}</div></div>
    <div class="blk" style="left:0;top:0"><div class="s1"></div><div class="s2"></div><div class="top"><span>Jira</span></div><div class="led"></div></div>
    <div class="blk" style="left:292px;top:0"><div class="s1"></div><div class="s2"></div><div class="top"><span>GitHub</span></div><div class="led"></div></div>
    <div class="blk" style="left:0;top:292px"><div class="s1"></div><div class="s2"></div><div class="top"><span>Azure<br>DevOps</span></div><div class="led"></div></div>
    <div class="blk" style="left:292px;top:292px"><div class="s1"></div><div class="s2"></div><div class="top"><span>Your<br>documents</span></div><div class="led"></div></div>
  </div></div>
</div></section>

<section class="sec who"><div class="wrap wgrid">
  <div class="wphoto reveal"><img src="stills/magnific/workflow-team.jpg" alt="A product team reviewing results together" loading="lazy"></div>
  <div>
    <span class="mono">Who it’s for</span>
    <h2 data-split class="H" style="font-size:clamp(38px,4.2vw,60px);line-height:1.04;margin:18px 0 26px">Built for the whole product team.</h2>
    <div data-stagger><div class="role"><b>QA engineers</b><span>Spend less time writing and maintaining scripts, and more time on coverage.</span></div>
    <div class="role"><b>Developers</b><span>Get failures with steps, logs, a root cause and a suggested fix.</span></div>
    <div class="role"><b>Engineering leads</b><span>See results, flaky tests and trends for every project in one place.</span></div></div>
  </div>
</div></section>

<section class="sec faq"><div class="wrap fqgrid">
  <div><span class="mono">FAQ</span><h2 data-split class="H" style="font-size:clamp(38px,4.2vw,60px);line-height:1.04;margin-top:18px">Questions teams ask first.</h2></div>
  <div class="qs" id="qs">
    <details open><summary>What is Innotest?</summary><p>An AI-powered testing platform that brings UI, API, performance, accessibility and real-time testing into one workspace, with Scout AI to plan, run and analyse tests.</p></details>
    <details><summary>Do we need to write test scripts?</summary><p>No. Describe the objective, record it in a live browser, or import it from Jira, GitHub or Azure DevOps. Scout writes the test cases for you to review.</p></details>
    <details><summary>Can we review what Scout generates?</summary><p>Yes. Test cases and steps are shown in plain English and can be edited before anything runs.</p></details>
    <details><summary>Where do tests run?</summary><p>In real browsers, with live preview, logs, network capture, performance metrics and a screenshot gallery for each run.</p></details>
    <details><summary>Which tools does it connect to?</summary><p>Jira, GitHub, Zephyr Scale and Azure DevOps. Results can be sent to Azure DevOps and reviewed tests pushed to Azure Test Plans.</p></details>
  </div>
</div></section>

<section class="cta"><div class="wrap"><div class="ctab">
  <span class="eyebrow"><i></i>Get started</span>
  <h2 data-split>Test everything from one place.</h2>
  <p class="reveal">UI, API, performance, accessibility and real-time testing, with Scout AI doing the heavy lifting.</p>
  <div class="ctas reveal"><a class="btn g" href="#">Start a Project</a><a class="btn o" href="#mods">Explore modules</a></div>
</div></div></section>

<footer><div class="wrap">
  <div class="fgrid">
    <div><a class="logo" href="#">${MARK()}Innotest</a><p style="max-width:290px;font-size:14.5px">AI-powered UI, API and performance testing, from test creation to confident releases.</p></div>
    <div><h4 class="mono">Testing</h4><a href="#">UI Testing</a><a href="#">API Testing</a><a href="#">Performance Testing</a><a href="#">Scout AI</a></div>
    <div><h4 class="mono">Capabilities</h4><a href="#">Test Data Management</a><a href="#">Planning &amp; Scheduling</a><a href="#">Parallel Execution</a><a href="#">Reporting</a></div>
    <div><h4 class="mono">Company</h4><a href="#">About Us</a><a href="#">Contact</a><a href="#">Documentation</a><a href="#">FAQs</a></div>
  </div>
  <div class="legal mono"><span>Innotest is a product of Innocito</span><span>© 2026 InnoTest</span></div>
</div></footer>`;
// inject at the marker comment
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_COMMENT);
let n; while((n=walker.nextNode())){ if(n.nodeValue.trim()==='#SHARED'){ const t=document.createElement('template'); t.innerHTML=html; n.parentNode.replaceChild(t.content,n); break; } }

window.SECTIONS_WIRE=function(opt){
  opt=opt||{}; const {seg,ease,easeIO,pin}=M;
  const mtrack=document.getElementById('mtrack');
  pin(document.getElementById('mods'), p=>{ const max=mtrack.scrollWidth-innerWidth; mtrack.style.transform=`translate3d(${-easeIO(p)*max}px,0,0)`;
    [...mtrack.querySelectorAll('.viz img')].forEach((v,i)=>{  }); });
  const tb=[...document.querySelectorAll('#rtabs button')], tp=[...document.querySelectorAll('#rpanes .tp')];
  tb.forEach((b,i)=>b.addEventListener('click',()=>{tb.forEach(x=>x.classList.remove('on'));tp.forEach(x=>x.classList.remove('on'));b.classList.add('on');tp[i].classList.add('on');}));
  document.querySelectorAll('.wphoto img').forEach(im=>{ addEventListener('scroll',()=>{const r=im.parentElement.getBoundingClientRect(); },{passive:true}); });
  const track=document.getElementById('track'), wsteps=[...track.querySelectorAll('.wstep')], rail=[...document.querySelectorAll('#wrail span')], wbar=document.getElementById('wbar');
  pin(document.getElementById('scout'), p=>{
    const max=track.scrollWidth-innerWidth; const x=p*max; track.style.transform=`translate3d(${-x}px,0,0)`;
    wbar.style.transform=`scaleX(${p})`; const N=wsteps.length;
    wsteps.forEach((st,i)=>{ const r=st.getBoundingClientRect(); const c=(r.left+r.width/2-innerWidth/2)/innerWidth; const act=Math.max(0,1-Math.abs(c)*2.2);
      st.style.setProperty('--a',act.toFixed(3)); st.classList.toggle('on',act>.55);
      const v=st.querySelector('.fbody'); v.style.setProperty('--px',(c*-70).toFixed(1)+'px');
      [...st.querySelectorAll('.call')].forEach((cl,j)=>cl.classList.toggle('in',act>.5+j*.1));
      rail[i].classList.toggle('on',act>.55); });
    opt.onScout && opt.onScout(p);
  });
};
})();
