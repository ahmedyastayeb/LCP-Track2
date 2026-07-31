"use client";

import { useEffect, useMemo, useState } from "react";

const REVIEWER = "Alex Morgan";

function readStoredRecord<T>(key: string): Record<string, T> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}

type Scheme = {
  id: string;
  name: string;
  status: "Ready for review" | "Drafting" | "Awaiting review";
  priority: "High" | "Medium";
  funding: string;
  move: string;
  hedge: string;
  owner: string;
  reason: string;
  previousFunding: string;
  liabilities: string;
  hedgeRule: string;
  recipient: string;
};

const schemes: Scheme[] = [
  {
    id: "xyz",
    name: "XYZ Pension Scheme",
    status: "Ready for review",
    priority: "High",
    funding: "92.4%",
    move: "−2.1pp",
    hedge: "61%",
    owner: "Sophie Bennett",
    reason: "Low hedge ratio and material estimated funding impact",
    previousFunding: "94.5%",
    liabilities: "£360m",
    hedgeRule: "Interest-rate hedge",
    recipient: "XYZ Trustee Board",
  },
  {
    id: "riverside",
    name: "Riverside Retirement Plan",
    status: "Ready for review",
    priority: "High",
    funding: "88.7%",
    move: "−1.6pp",
    hedge: "72%",
    owner: "Daniel Reed",
    reason: "Funding level fell below 90% trigger",
    previousFunding: "90.3%",
    liabilities: "£214m",
    hedgeRule: "Interest-rate hedge",
    recipient: "Riverside Trustee Board",
  },
  {
    id: "northstar",
    name: "Northstar Pension Fund",
    status: "Ready for review",
    priority: "Medium",
    funding: "103.2%",
    move: "−0.8pp",
    hedge: "86%",
    owner: "Helen Price",
    reason: "Moderate impact; close to client monitoring threshold",
    previousFunding: "104.0%",
    liabilities: "£485m",
    hedgeRule: "Interest-rate hedge",
    recipient: "Northstar Trustee Board",
  },
  {
    id: "westbridge",
    name: "Westbridge DB Scheme",
    status: "Awaiting review",
    priority: "Medium",
    funding: "97.8%",
    move: "−0.7pp",
    hedge: "89%",
    owner: "James Cole",
    reason: "Draft awaiting consultant review",
    previousFunding: "98.5%",
    liabilities: "£172m",
    hedgeRule: "Interest-rate hedge",
    recipient: "Westbridge Trustee Board",
  },
];

function createEmailCopy(scheme: Scheme) {
return `Dear Trustees,

You may have seen that long-dated gilt yields fell by around 25 basis points this morning following lower-than-expected UK inflation data (source: Bloomberg, 30 July 2026 at 11:46).

Based on the latest information available in Visualise, we estimate that the ${scheme.name}'s funding level may have reduced from ${scheme.previousFunding} to around ${scheme.funding}. The scheme's interest-rate hedge is currently estimated at ${scheme.hedge}, so its liabilities are likely to have risen by more than the value of its matching assets.

This remains an estimate based on data as at 30 June 2026. We do not recommend any immediate action, but we suggest discussing whether the current hedging position remains appropriate at the next investment meeting.

Please let us know if you would like to arrange a call.

Kind regards,
${scheme.owner}
Investment Consultant`;
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? "compact" : ""}`}>
      <div className="lcp-wordmark" aria-label="LCP">
        <span>LCP</span>
        <i className="lcp-cross" aria-hidden="true"><b /><b /></i>
      </div>
      <div className="brand-lockup">
        <span className="brand-divider" />
        <div>
          <div className="brand-product">Track</div>
          <small>Scheme monitoring &amp; communications</small>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [selected, setSelected] = useState<Scheme | null>(null);
  const [email, setEmail] = useState(createEmailCopy(schemes[0]));
  const [editing, setEditing] = useState(false);
  const [approved, setApproved] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [query, setQuery] = useState("");
  const [auditOpen, setAuditOpen] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resolved, setResolved] = useState<Record<string, "Approved" | "Returned for revision">>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setResolved(readStoredRecord("lcp-track-decisions"));
      setDrafts(readStoredRecord("lcp-track-drafts"));
      setStorageReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [selected, approved]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setAuditOpen(false);
      setSourceOpen(false);
      setNoticeOpen(false);
      setConfirmingReset(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!storageReady) return;
    window.localStorage.setItem("lcp-track-decisions", JSON.stringify(resolved));
    window.localStorage.setItem("lcp-track-drafts", JSON.stringify(drafts));
  }, [resolved, drafts, storageReady]);

  const openScheme = (scheme: Scheme) => {
    setSelected(scheme);
    setEmail(drafts[scheme.id] || createEmailCopy(scheme));
    setEditing(false);
    setApproved(false);
    setToast("");
  };

  const rejectDraft = () => {
    if (!selected) return;
    setResolved((current) => ({ ...current, [selected.id]: "Returned for revision" }));
    setSelected(null);
    setToast("Draft returned for revision.");
  };

  const approveDraft = () => {
    if (!selected) return;
    setResolved((current) => ({ ...current, [selected.id]: "Approved" }));
    setApproved(true);
  };

  const readyCount = schemes.filter((scheme) => !resolved[scheme.id]).length;
  const nextScheme = schemes.find((scheme) => !resolved[scheme.id]);
  const currentDecision = selected ? resolved[selected.id] : undefined;
  const validationChecks = selected
    ? [
        ["Correct client and scheme", email.includes(selected.name)],
        ["Figures traced to source", email.includes(selected.previousFunding) && email.includes(selected.funding) && email.includes(selected.hedge)],
        ["Data dates included", email.includes("30 June 2026")],
        ["Estimate clearly labelled", /estimate/i.test(email)],
        ["Required caveats retained", /estimate/i.test(email) && /do not recommend any immediate action/i.test(email)],
        ["Approval required", true],
        ["Recipients validated", Boolean(selected.recipient)],
      ] as const
    : [];
  const passedChecks = validationChecks.filter(([, passed]) => passed).length;

  const saveDraft = () => {
    if (!selected) return;
    setDrafts((current) => ({ ...current, [selected.id]: email }));
    if (resolved[selected.id] === "Returned for revision") {
      setResolved((current) => {
        const updated = { ...current };
        delete updated[selected.id];
        return updated;
      });
    }
    setEditing(false);
  };

  const resetDemo = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    setResolved({});
    setDrafts({});
    setEmail(createEmailCopy(schemes[0]));
    setSelected(null);
    setApproved(false);
    setEditing(false);
    setAuditOpen(false);
    setConfirmingReset(false);
    setToast("Demo reset. All four schemes are ready for review.");
  };

  const visibleSchemes = useMemo(() => {
    const filtered = schemes.filter((scheme) =>
      scheme.name.toLowerCase().includes(query.toLowerCase())
    );
    return showAll ? filtered : filtered.slice(0, 3);
  }, [query, showAll]);

  if (approved && selected) {
    return (
      <main className="app-shell">
        <Header reviewCount={readyCount} notificationsOpen={noticeOpen} onNotifications={() => setNoticeOpen(!noticeOpen)} onDashboard={() => { setApproved(false); setSelected(null); }} />
        {noticeOpen && <Notification openReviews={readyCount} nextScheme={nextScheme} onClose={() => setNoticeOpen(false)} onSelect={openScheme} />}
        <section className="success-screen">
          <div className="success-icon">✓</div>
          <p className="eyebrow">Approval recorded</p>
          <h1>The client update has been approved</h1>
          <p className="success-copy">
            Approved by {REVIEWER} just now. The full source pack, validation
            results and edit history have been recorded.
          </p>
          <div className="delivery-card">
            <div>
              <span className="label">Client</span>
              <strong>{selected.name}</strong>
            </div>
            <div>
              <span className="label">Next step</span>
              <strong>Queued for Outlook delivery</strong>
            </div>
            <div>
              <span className="label">Consultants copied</span>
              <strong>{selected.owner} · LCP client team</strong>
            </div>
          </div>
          <div className="success-actions">
            <button className="button secondary" onClick={() => setApproved(false)}>
              Back to review
            </button>
            <button
              className="button primary"
              onClick={() => {
                setApproved(false);
                setSelected(null);
              }}
            >
              Return to dashboard
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (selected) {
    return (
      <main className="app-shell">
        <Header reviewCount={readyCount} notificationsOpen={noticeOpen} onNotifications={() => setNoticeOpen(!noticeOpen)} onDashboard={() => setSelected(null)} />
        {noticeOpen && <Notification openReviews={readyCount} nextScheme={nextScheme} onClose={() => setNoticeOpen(false)} onSelect={openScheme} />}
        <div className="review-page">
          <button className="back-link" onClick={() => setSelected(null)}>
            ← Back to dashboard
          </button>
          <div className="review-heading">
            <div>
              <div className="review-meta">
                <span className={`pill ${selected.priority.toLowerCase()}`}>{selected.priority} priority</span>
                <span>{currentDecision || (selected.status === "Drafting" ? "Draft generation in progress" : "Draft generated 8 minutes ago")}</span>
              </div>
              <h1>Review client update</h1>
              <p>{selected.name} · Significant gilt market movement</p>
            </div>
            <div className="review-actions">
              <button className="button secondary" onClick={rejectDraft} disabled={Boolean(currentDecision)}>
                {currentDecision === "Returned for revision" ? "Returned for revision" : "Return for revision"}
              </button>
              <button className="button primary" onClick={approveDraft} disabled={passedChecks !== 7 || Boolean(currentDecision)} title={passedChecks !== 7 ? "All 7 automated checks must pass before approval" : undefined}>
                {currentDecision === "Approved" ? "Approved" : "Approve update"}
              </button>
            </div>
          </div>

          <div className="review-grid">
            <div className="review-main">
              <section className="panel event-panel">
                <div className="panel-title-row">
                  <div>
                    <p className="eyebrow">Detected event</p>
                    <h2>Long-dated gilt yields fall 25 bps</h2>
                  </div>
                  <span className="verified">✓ Verified market data</span>
                </div>
                <p>
                  Lower-than-expected UK inflation data prompted a sharp fall
                  in gilt yields. Rules flagged schemes with lower hedge ratios
                  and a material estimated funding impact.
                </p>
                <div className="source-row">
                  <span>Source: Bloomberg</span>
                  <span>30 Jul 2026 · 11:46</span>
                </div>
              </section>

              <section className="panel">
                <div className="panel-title-row">
                  <div>
                    <p className="eyebrow">Scheme impact</p>
                    <h2>Why {selected.name} was flagged</h2>
                  </div>
                  <span className="data-date">Data at 30 Jun 2026</span>
                </div>
                <div className="metrics">
                  <div>
                    <span>Latest funding</span>
                    <strong className="funding-movement">{selected.previousFunding} → {selected.funding}</strong>
                    <em>{selected.move} estimated</em>
                  </div>
                  <div>
                    <span>Interest-rate hedge</span>
                    <strong>{selected.hedge}</strong>
                    <em>{selected.hedgeRule}</em>
                  </div>
                  <div>
                    <span>Liabilities</span>
                    <strong>{selected.liabilities}</strong>
                    <em>Latest confirmed</em>
                  </div>
                </div>
                <div className="scheme-source-row">
                  <span>Source: LCP / Visualise</span>
                  <span>Data at 30 Jun 2026</span>
                </div>
                <div className="method-note" role="note">
                  <strong>How to read this estimate</strong>
                  <span>Illustrative funding impacts use scheme-specific sensitivities held in LCP Visualise. They support consultant prioritisation and are not formal actuarial calculations. This pilot shows the interest-rate channel; inflation hedging is held constant.</span>
                </div>
                <div className="impact-explainer">
                  <div className="impact-icon" aria-hidden="true">↘</div>
                  <div>
                    <strong>Why the funding level is estimated to have fallen</strong>
                    <p>
                      With {selected.hedge} interest-rate hedging, matching assets are
                      estimated to have risen by less than liabilities following the
                      fall in yields.
                    </p>
                  </div>
                  <span>Illustrative estimate</span>
                </div>
                <button className="source-pack-button" onClick={() => setSourceOpen(true)}>
                  <span><b>Source pack</b><small>3 current evidence inputs · Bloomberg and LCP Visualise · no conflicts detected</small></span>
                  <span>Review evidence →</span>
                </button>
              </section>

              <section className="decision-brief" aria-label="Decision brief">
                <div className="decision-brief-title">
                  <span className="decision-symbol">D</span>
                  <div>
                    <p className="eyebrow">Decision brief</p>
                    <h2>What the reviewer needs to decide</h2>
                  </div>
                </div>
                <div className="decision-points">
                  <div><span>01</span><p><strong>Is the impact credible?</strong><small>Check the {selected.move} estimated funding move against the hedge position.</small></p></div>
                  <div><span>02</span><p><strong>Is the wording proportionate?</strong><small>No immediate action is recommended in the draft.</small></p></div>
                  <div><span>03</span><p><strong>Is this ready for the client?</strong><small>Approve, edit, or return with consultant judgement.</small></p></div>
                </div>
              </section>

              <section className="panel email-panel">
                <div className="panel-title-row">
                  <div>
                    <p className="eyebrow">Client email</p>
                    <h2>AI-assisted first draft</h2>
                  </div>
                  {currentDecision === "Approved" ? (
                    <span className="locked-note">Approved · draft locked</span>
                  ) : (
                    <button className="text-button" onClick={() => editing ? saveDraft() : setEditing(true)}>
                      {editing ? "Save changes" : "Edit draft"}
                    </button>
                  )}
                </div>
                <div className="email-fields">
                  <div><span>To</span><strong>{selected.recipient}</strong></div>
                  <div><span>Cc</span><strong>clientteam@lcp.com</strong></div>
                  <div><span>Subject</span><strong>Market update: gilt yield movement and your scheme</strong></div>
                </div>
                {editing ? (
                  <textarea
                    aria-label="Edit client email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                ) : (
                  <div className="email-body">
                    {email.split("\n").map((line, index) => (
                      <p key={index}>{line || "\u00a0"}</p>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <aside className="review-side">
              <section className="panel checks-panel">
                <p className="eyebrow">Automated checks</p>
                <h2>{passedChecks} of 7 passed</h2>
                {validationChecks.map(([check, passed]) => (
                  <div className={`check ${passed ? "" : "failed"}`} key={check}>
                    <span>{passed ? "✓" : "!"}</span>{check}
                  </div>
                ))}
              </section>
              <section className="panel ownership-panel">
                <p className="eyebrow">Ownership</p>
                <div className="person">
                  <div className="avatar">{selected.owner.split(" ").map((part) => part[0]).join("")}</div>
                  <div><strong>{selected.owner}</strong><span>Draft owner</span></div>
                </div>
                <div className="person">
                  <div className="avatar light">AM</div>
                  <div><strong>{REVIEWER}</strong><span>Authorised reviewer</span></div>
                </div>
                <div className="deadline">
                  <span>Review due</span>
                  <strong>Today, 16:00</strong>
                </div>
              </section>
              <section className="panel confidence-panel">
                <div className="confidence-heading">
                  <div>
                    <p className="eyebrow">Decision confidence</p>
                    <strong>Evidence complete</strong>
                  </div>
                  <span>High</span>
                </div>
                <div className="confidence-meter"><i /></div>
                <dl>
                  <div><dt>Market data</dt><dd>Verified</dd></div>
                  <div><dt>Scheme data</dt><dd>Current</dd></div>
                  <div><dt>Impact</dt><dd>Illustrative estimate</dd></div>
                </dl>
                <p className="confidence-helper">Illustrative estimate: a modelled approximation of the funding effect, not a confirmed actuarial figure.</p>
              </section>
              <section className="panel audit-panel">
                <p className="eyebrow">Audit trail</p>
                <div><span>11:46</span><p>Market rule triggered</p></div>
                <div><span>11:47</span><p>4 schemes identified</p></div>
                <div><span>11:49</span><p>Source pack validated</p></div>
                <div><span>11:51</span><p>Draft assigned to {selected.owner.split(" ")[0]}</p></div>
              </section>
            </aside>
          </div>
        </div>
        {sourceOpen && selected && (
          <SourcePack scheme={selected} onClose={() => setSourceOpen(false)} />
        )}
      </main>
    );
  }

  return (
    <main className="app-shell">
      <Header reviewCount={readyCount} notificationsOpen={noticeOpen} onNotifications={() => setNoticeOpen(!noticeOpen)} />
      <div className="dashboard" id="dashboard">
        {toast && <div className="toast" role="status"><span>✓</span>{toast}<button onClick={() => setToast("")} aria-label="Dismiss">×</button></div>}
        {noticeOpen && <Notification openReviews={readyCount} nextScheme={nextScheme} onClose={() => setNoticeOpen(false)} onSelect={openScheme} />}
        <div className="welcome-row">
          <div>
            <p className="eyebrow">Thursday, 30 July</p>
            <h1>Market intelligence overview</h1>
            <p>{readyCount === 0 ? "One material event has been fully reviewed." : "One material event requires consultant review."}</p>
          </div>
          <button className="button secondary" onClick={() => setAuditOpen(true)}>View audit log</button>
        </div>

        <section className="event-hero" id="active-event">
          <div className="event-copy">
            <div className="live-tag"><span /> Active event · detected 11:46</div>
            <h2>Long-dated gilt yields fall 25 bps</h2>
            <p>
              Lower-than-expected UK inflation data has affected schemes
              differently depending on their hedge position.
            </p>
            <div className="event-stats">
              <div><strong>4</strong><span>Schemes flagged</span></div>
              <div><strong>2</strong><span>High priority</span></div>
              <div><strong>{readyCount}</strong><span>Open reviews</span></div>
            </div>
            <div className="event-market-source">Source: Bloomberg · 30 Jul 2026 · 11:46</div>
          </div>
          <div className="yield-card" aria-label="30-year UK gilt yield fell from 4.93% at 09:00 to 4.68% at 11:46">
            <div className="yield-header">
              <span>30-year UK gilt yield</span>
              <strong>4.68% <em>−25 bps</em></strong>
            </div>
            <div className="chart" role="img" aria-label="Intraday yield line: 4.93% at 09:00, falling to 4.68% when the 25 basis-point movement trigger was met at 11:46">
              <svg viewBox="0 0 390 142" preserveAspectRatio="none" aria-hidden="true">
                <g className="chart-grid-lines">
                  <line x1="46" y1="18" x2="374" y2="18" />
                  <line x1="46" y1="57" x2="374" y2="57" />
                  <line x1="46" y1="96" x2="374" y2="96" />
                </g>
                <g className="chart-axis-labels">
                  <text x="0" y="22">4.95%</text>
                  <text x="0" y="61">4.80%</text>
                  <text x="0" y="100">4.65%</text>
                  <text x="46" y="132">09:00</text>
                  <text x="342" y="132">11:46</text>
                </g>
                <path className="yield-line" d="M46 23 L88 27 L128 25 L168 37 L210 42 L250 61 L292 69 L330 88 L374 92" />
                <line className="trigger-line" x1="374" y1="14" x2="374" y2="108" />
                <circle className="start-point" cx="46" cy="23" r="4" />
                <circle className="end-point" cx="374" cy="92" r="5" />
                <g className="chart-callouts">
                  <text x="55" y="16">4.93%</text>
                  <text x="319" y="84">4.68%</text>
                  <text x="262" y="12">25bp trigger met</text>
                </g>
              </svg>
            </div>
            <div className="market-source-label">Source: Bloomberg · 30 Jul 2026 · 11:46</div>
          </div>
        </section>

        <section className="control-layer" aria-label="Workflow controls">
          <div>
            <span className="control-icon">R</span>
            <p><strong>Rule-led detection</strong><small>25 bp yield-movement threshold met</small></p>
            <em>Triggered</em>
          </div>
          <div>
            <span className="control-icon">D</span>
            <p><strong>Approved data only</strong><small>4 of 4 source packs current</small></p>
            <em>Validated</em>
          </div>
          <div>
            <span className="control-icon">H</span>
            <p><strong>Human approval</strong><small>No client communication auto-sends</small></p>
            <em>Required</em>
          </div>
        </section>

        <section className="executive-strip" aria-label="Event summary">
          <div className="summary-intro">
            <p className="eyebrow">Event readiness</p>
            <strong>All affected schemes accounted for</strong>
            <small>Prioritised using funding impact, hedge position and client thresholds.</small>
          </div>
          <div className="summary-metric">
            <span>Coverage</span>
            <strong>4 / 4</strong>
            <small>Schemes assessed</small>
          </div>
          <div className="summary-metric">
            <span>Priority</span>
            <strong>2</strong>
            <small>High-priority reviews</small>
          </div>
          <div className="summary-metric">
            <span>Evidence</span>
            <strong>100%</strong>
            <small>Inputs traceable</small>
          </div>
          <div className="summary-metric">
            <span>Draft speed</span>
            <strong>3 min</strong>
            <small>Event to first drafts</small>
          </div>
        </section>

        <section className="queue-section" id="review-queue">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Consultant review queue</p>
              <h2>Affected schemes</h2>
            </div>
            <div className="search-wrap">
              <span>⌕</span>
              <input
                aria-label="Search schemes"
                placeholder="Search schemes"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          </div>
          <div className="scheme-table">
            <div className="table-row table-head">
              <span>Scheme</span><span>Estimated impact</span><span>Hedge</span>
              <span>Owner</span><span>Status</span><span />
            </div>
            {visibleSchemes.length === 0 && (
              <div className="table-empty">No schemes match &ldquo;{query}&rdquo;. Clear the search to see the full queue.</div>
            )}
            {visibleSchemes.map((scheme) => (
              <button className="table-row scheme-row" key={scheme.name} onClick={() => openScheme(scheme)}>
                <span className="scheme-name">
                  <i className={scheme.priority === "High" ? "priority high-dot" : "priority"} />
                  <span><strong>{scheme.name}</strong><small>{scheme.reason}</small></span>
                </span>
                <span><strong>{scheme.move}</strong><small>Funding move</small></span>
                <span><strong>{scheme.hedge}</strong><small>Interest rate</small></span>
                <span><strong>{scheme.owner}</strong><small>Consultant</small></span>
                <span><em className={`status ${(resolved[scheme.id] || scheme.status).toLowerCase().replaceAll(" ", "-")}`}>{resolved[scheme.id] || scheme.status}</em></span>
                <span className="arrow">→</span>
              </button>
            ))}
          </div>
          <div className="queue-source">Scheme figures source: LCP / Visualise · Data at 30 Jun 2026</div>
          {schemes.length > 3 && !query && (
            <button className="show-all" onClick={() => setShowAll(!showAll)}>
              {showAll ? "Show fewer schemes" : "Show all 4 affected schemes"}
            </button>
          )}
        </section>

        <div className="principle-strip">
          <div><span className="number">1</span><p><strong>Rules identify</strong> where attention is needed</p></div>
          <div><span className="number">2</span><p><strong>AI explains</strong> the potential impact</p></div>
          <div><span className="number">3</span><p><strong>Consultants decide</strong> what reaches the client</p></div>
        </div>
        <section className="pilot-panel">
          <div>
            <p className="eyebrow">Controlled pilot</p>
            <h2>Prove value before expanding coverage</h2>
            <p>Start with significant gilt movements and internal drafts for a small scheme group.</p>
          </div>
          <div className="pilot-measures">
            <span><b>01</b><i><strong>&lt;5 min</strong>Time to first draft</i></span>
            <span><b>02</b><i><strong>Measure</strong>Consultant edit rate</i></span>
            <span><b>03</b><i><strong>100%</strong>Affected-scheme coverage</i></span>
            <span><b>04</b><i><strong>Track</strong>Accuracy and acceptance</i></span>
          </div>
        </section>
      </div>
      {auditOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => { setAuditOpen(false); setConfirmingReset(false); }}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="audit-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div><p className="eyebrow">Activity</p><h2 id="audit-title">Event audit log</h2></div>
              <button onClick={() => { setAuditOpen(false); setConfirmingReset(false); }} aria-label="Close audit log">×</button>
            </div>
            <div className="modal-event"><strong>Long-dated gilt yields fall 25 bps</strong><span>Event ID · GILT-300726-01</span></div>
            {[
              ["11:46", "Market rule triggered", "Verified Bloomberg market data"],
              ["11:47", "Four schemes identified", "Two marked high priority"],
              ["11:49", "Source packs validated", "Data dates and client mapping checked"],
              ["11:51", "Drafts assigned", "Consultants and client teams notified"],
            ].map(([time, title, detail]) => (
              <div className="modal-row" key={time}><time>{time}</time><span><strong>{title}</strong><small>{detail}</small></span><i>Complete</i></div>
            ))}
            <div className="audit-footer">
              <p><strong>Presentation control</strong><span>{confirmingReset ? "This clears all recorded decisions and edited drafts. Confirm to continue." : "Clear local demo decisions and restore the full review queue."}</span></p>
              <button className={confirmingReset ? "button primary" : "button secondary"} onClick={resetDemo}>
                {confirmingReset ? "Confirm reset" : "Reset demonstration"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function SourcePack({ scheme, onClose }: { scheme: Scheme; onClose: () => void }) {
  const sources = [
    ["Market movement", "Bloomberg", "30 Jul 2026 · 11:46", "Verified"],
    ["Funding & liabilities", "LCP / Visualise", "30 Jun 2026", "Current"],
    ["Hedge position", "LCP / Visualise", "30 Jun 2026", "Current"],
  ];
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="modal source-modal" role="dialog" aria-modal="true" aria-labelledby="source-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div><p className="eyebrow">Evidence</p><h2 id="source-title">Source pack</h2></div>
          <button onClick={onClose} aria-label="Close source pack">×</button>
        </div>
        <p className="modal-intro">Evidence used to prepare the {scheme.name} draft. Estimates remain subject to consultant review.</p>
        <div className="source-table">
          <div className="source-table-head"><span>Evidence</span><span>System</span><span>As at</span><span>Status</span></div>
          {sources.map(([evidence, system, date, status]) => (
            <div className="source-table-row" key={evidence}>
              <span><strong>{evidence}</strong><small>{evidence === "Funding & liabilities" ? `${scheme.funding} · ${scheme.liabilities}` : evidence === "Hedge position" ? `${scheme.hedge} interest-rate hedge` : "30-year gilt yield −25 bps"}</small></span>
              <span>{system}</span><span>{date}</span><em>✓ {status}</em>
            </div>
          ))}
        </div>
        <div className="source-summary"><span>✓</span><p><strong>No stale or conflicting data detected</strong><small>All required inputs are present and traceable.</small></p></div>
        <div className="modal-actions"><button className="button primary" onClick={onClose}>Return to review</button></div>
      </section>
    </div>
  );
}

function Notification({ onClose, openReviews, nextScheme, onSelect }: { onClose: () => void; openReviews: number; nextScheme?: Scheme; onSelect: (scheme: Scheme) => void }) {
  return (
    <>
      <div className="popover-backdrop" role="presentation" onMouseDown={onClose} />
      <div className="notification-popover" role="dialog" aria-label="Notifications">
        <div className="notification-head"><strong>Notifications</strong><span>{openReviews} open</span></div>
        <div className="notification-list">
          {nextScheme ? (
            <button onClick={() => { onClose(); onSelect(nextScheme); }}><strong>{nextScheme.priority === "High" ? "High-priority draft" : "Draft"} awaiting review: {nextScheme.name}</strong><span>Open scheme review →</span></button>
          ) : (
            <button onClick={onClose}><strong>All drafts reviewed</strong><span>Every flagged scheme has a recorded decision</span></button>
          )}
          <button onClick={onClose}><strong>Source pack validated for Riverside</strong><span>Bloomberg and LCP Visualise checks complete</span></button>
          <button onClick={onClose}><strong>Review due today 16:00</strong><span>{openReviews} client {openReviews === 1 ? "update remains" : "updates remain"} open</span></button>
        </div>
      </div>
    </>
  );
}

function Header({ onNotifications, onDashboard, notificationsOpen = false, reviewCount = 4 }: { onNotifications: () => void; onDashboard?: () => void; notificationsOpen?: boolean; reviewCount?: number }) {
  const goTo = (target: "dashboard" | "review-queue") => {
    onDashboard?.();
    window.setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  };
  return (
    <header className="topbar">
      <Logo />
      <nav aria-label="Primary navigation">
        <button className="active" onClick={() => goTo("dashboard")}>Dashboard</button>
        <button onClick={() => goTo("review-queue")}>Review queue <span className="nav-count">{reviewCount}</span></button>
      </nav>
      <div className="header-right">
        <button aria-label={`Notifications, ${reviewCount} open reviews`} aria-haspopup="dialog" aria-expanded={notificationsOpen} className="icon-button" onClick={onNotifications}>
          <svg className="bell-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
          </svg>
          <span className="notification-badge">{reviewCount}</span>
        </button>
        <div className="user"><span>AM</span><div><strong>{REVIEWER}</strong><small>Authorised consultant</small></div></div>
      </div>
    </header>
  );
}
