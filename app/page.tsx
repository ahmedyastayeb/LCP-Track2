"use client";

import { useEffect, useMemo, useState } from "react";

const DEMO_USER = "Daniel Reed";

type Decision = "Approved" | "Returned for revision";

function readStoredRecord<T>(
  key: string,
  isValidValue: (value: unknown) => value is T,
): Record<string, T> {
  if (typeof window === "undefined") return {};
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(key) || "{}");
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(
        ([schemeId, value]) => schemes.some(({ id }) => id === schemeId) && isValidValue(value),
      ),
    );
  } catch {
    return {};
  }
}

type Scheme = {
  id: string;
  name: string;
  status: "Ready for review" | "Review overdue";
  priority: "High" | "Medium";
  funding: string;
  move: string;
  hedge: string;
  owner: string;
  reason: string;
  previousFunding: string;
  liabilities: string;
  liabilityImpact: string;
  recommendedTrigger: string;
  recipient: string;
};

const schemes: Scheme[] = [
  {
    id: "xyz",
    name: "XYZ Pension Scheme",
    status: "Ready for review",
    priority: "High",
    funding: "around 92%",
    move: "around −3pp",
    hedge: "61%",
    owner: "Sophie Bennett",
    reason: "Prioritised due to material estimated funding impact and low hedge coverage",
    previousFunding: "around 95%",
    liabilities: "£360m",
    liabilityImpact: "£24m",
    recommendedTrigger: "3pp estimated funding fall",
    recipient: "XYZ Trustee Board",
  },
  {
    id: "riverside",
    name: "Riverside Retirement Plan",
    status: "Ready for review",
    priority: "High",
    funding: "around 88%",
    move: "around −2pp",
    hedge: "72%",
    owner: "Daniel Reed",
    reason: "90% funding monitoring trigger met",
    previousFunding: "around 90%",
    liabilities: "£214m",
    liabilityImpact: "£14m",
    recommendedTrigger: "Below 90% funding",
    recipient: "Riverside Trustee Board",
  },
  {
    id: "northstar",
    name: "Northstar Pension Fund",
    status: "Ready for review",
    priority: "Medium",
    funding: "around 103%",
    move: "around −1pp",
    hedge: "86%",
    owner: "Helen Price",
    reason: "Approaching configured funding monitoring threshold",
    previousFunding: "around 104%",
    liabilities: "£485m",
    liabilityImpact: "£18m",
    recommendedTrigger: "Below 102% funding",
    recipient: "Northstar Trustee Board",
  },
  {
    id: "westbridge",
    name: "Westbridge DB Scheme",
    status: "Review overdue",
    priority: "Medium",
    funding: "around 98%",
    move: "around −1pp",
    hedge: "89%",
    owner: "James Cole",
    reason: "Client Care Leader review overdue · reminder sent",
    previousFunding: "around 99%",
    liabilities: "£172m",
    liabilityImpact: "£6m",
    recommendedTrigger: "1pp estimated funding fall",
    recipient: "Westbridge Trustee Board",
  },
];

function createEmailCopy(scheme: Scheme) {
return `Dear Trustees,

You may have seen that long-dated gilt yields fell by around 25 basis points this morning following lower-than-expected UK inflation data (source: Bloomberg, 4 August 2026 at 10:46am).

Visualise indicates that the ${scheme.name}'s funding level is estimated to have fallen from ${scheme.previousFunding} to ${scheme.funding}. Its liabilities are estimated to have increased by approximately ${scheme.liabilityImpact}. The scheme's interest-rate hedge is currently ${scheme.hedge}, so its liabilities are likely to have risen by more than the value of its matching assets.

This is an indicative Visualise estimate using scheme data as at 30 June 2026, rather than a formal actuarial funding update. We do not recommend any immediate action, but we suggest discussing whether the current hedging position remains appropriate at the next investment meeting.

Please let us know if you would like to arrange a call.

Kind regards,
${scheme.owner}
Client Care Leader`;
}

function Logo() {
  return (
    <div className="brand">
      <div className="lcp-wordmark" aria-label="LCP">
        <span>LCP</span>
        <i className="lcp-cross" aria-hidden="true"><b /><b /></i>
      </div>
      <div className="brand-lockup">
        <span className="brand-divider" />
        <div>
          <div className="brand-product">Track</div>
          <small>Scheme monitoring</small>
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
  const [resolved, setResolved] = useState<Record<string, Decision>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setResolved(
        readStoredRecord<Decision>(
          "lcp-track-decisions",
          (value): value is Decision => value === "Approved" || value === "Returned for revision",
        ),
      );
      setDrafts(readStoredRecord<string>("lcp-track-drafts", (value): value is string => typeof value === "string"));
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
    if (!auditOpen && !sourceOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [auditOpen, sourceOpen]);

  useEffect(() => {
    if (!auditOpen && !sourceOpen && !noticeOpen) return;
    const closeOverlay = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setAuditOpen(false);
      setSourceOpen(false);
      setNoticeOpen(false);
    };
    window.addEventListener("keydown", closeOverlay);
    return () => window.removeEventListener("keydown", closeOverlay);
  }, [auditOpen, sourceOpen, noticeOpen]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem("lcp-track-decisions", JSON.stringify(resolved));
      window.localStorage.setItem("lcp-track-drafts", JSON.stringify(drafts));
    } catch {
      // The live state remains usable when storage is unavailable; it simply
      // will not survive a refresh in that browser session.
    }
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
    setDrafts((current) => ({ ...current, [selected.id]: email }));
    setEditing(false);
    setResolved((current) => ({ ...current, [selected.id]: "Approved" }));
    setApproved(true);
  };

  const openSchemes = schemes.filter((scheme) => resolved[scheme.id] !== "Approved");
  const readyCount = openSchemes.length;
  const overdueScheme = schemes.find((scheme) => scheme.id === "westbridge");
  const overdueCount = overdueScheme && resolved[overdueScheme.id] !== "Approved" ? 1 : 0;
  const currentDecision = selected ? resolved[selected.id] : undefined;
  const validationChecks = selected
    ? [
        ["Correct client and scheme", email.includes(selected.name)],
        ["Figures traced to source", email.includes(selected.previousFunding) && email.includes(selected.funding) && email.includes(selected.hedge) && email.includes(selected.liabilityImpact)],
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
    setResolved({});
    setDrafts({});
    setEmail(createEmailCopy(schemes[0]));
    setSelected(null);
    setApproved(false);
    setEditing(false);
    setAuditOpen(false);
    setSourceOpen(false);
    setNoticeOpen(false);
    setToast("Demo reset. All four schemes are ready for review.");
  };

  const visibleSchemes = useMemo(() => {
    const filtered = schemes.filter((scheme) =>
      scheme.name.toLowerCase().includes(query.toLowerCase())
    );
    return query.trim() || showAll ? filtered : filtered.slice(0, 3);
  }, [query, showAll]);

  if (approved && selected) {
    return (
      <main className="app-shell">
        <Header reviewCount={readyCount} notificationsOpen={noticeOpen} onNotifications={() => setNoticeOpen(!noticeOpen)} onDashboard={() => { setApproved(false); setSelected(null); }} />
        {noticeOpen && <Notification openSchemes={openSchemes} onOpenScheme={(scheme) => { setNoticeOpen(false); openScheme(scheme); }} onClose={() => setNoticeOpen(false)} />}
        <section className="success-screen">
          <div className="success-icon" aria-hidden="true">✓</div>
          <p className="eyebrow">Approval recorded</p>
          <h1>The client update has been approved</h1>
          <p className="success-copy">
            Approved by {selected.owner} just now. The full source pack, validation
            results and edit history have been recorded.
          </p>
          <div className="delivery-card">
            <div>
              <span className="label">Client</span>
              <strong>{selected.name}</strong>
            </div>
            <div>
              <span className="label">Next step</span>
              <strong>Ready for {selected.owner} to send in Outlook</strong>
            </div>
            <div>
              <span className="label">Sender</span>
              <strong>{selected.owner} · Client Care Leader</strong>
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
        {noticeOpen && <Notification openSchemes={openSchemes} onOpenScheme={(scheme) => { setNoticeOpen(false); openScheme(scheme); }} onClose={() => setNoticeOpen(false)} />}
        <div className="review-page">
          <button className="back-link" onClick={() => setSelected(null)}>
            ← Back to dashboard
          </button>
          <div className="review-heading">
            <div>
              <div className="review-meta">
                <span className={`pill ${selected.priority.toLowerCase()}`}>{selected.priority} priority</span>
                <span>{currentDecision || (selected.id === "westbridge" ? "Client Care Leader review overdue · reminder sent at 16:01" : "Draft generated at 10:51")}</span>
              </div>
              <h1>Review client update</h1>
              <p>{selected.name} · Significant gilt market movement</p>
            </div>
            <div className="review-actions">
              <button className="button secondary" onClick={rejectDraft} disabled={Boolean(currentDecision)}>
                {currentDecision === "Returned for revision" ? "Returned for revision" : "Return for revision"}
              </button>
              <button className="button primary" onClick={approveDraft} disabled={editing || passedChecks !== 7 || Boolean(currentDecision)}>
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
                  in gilt yields. Track used the latest Visualise estimates and
                  client monitoring rules to prioritise schemes for review.
                </p>
                <div className="source-row">
                  <span>Source: Bloomberg</span>
                  <span>4 Aug 2026 · 10:46am</span>
                </div>
              </section>

              <section className="panel">
                <div className="panel-title-row">
                  <div>
                    <p className="eyebrow">Scheme impact</p>
                    <h2>Why {selected.name} was flagged</h2>
                  </div>
                  <span className="data-date">Confirmed scheme data · 30 Jun 2026</span>
                </div>
                <div className="metrics metrics-six">
                  <div>
                    <span>Previous estimate</span>
                    <strong>{selected.previousFunding}</strong>
                    <em>At 30 Jun 2026</em>
                  </div>
                  <div>
                    <span>Current estimate</span>
                    <strong>{selected.funding}</strong>
                    <em>{selected.move} · 4 Aug, 10:46am</em>
                  </div>
                  <ReviewBasisMetric scheme={selected} />
                  <div>
                    <span>Interest-rate hedge</span>
                    <strong>{selected.hedge}</strong>
                    <em>At 30 Jun 2026</em>
                  </div>
                  <div>
                    <span>Liabilities</span>
                    <strong>{selected.liabilities}</strong>
                    <em>At 30 Jun 2026</em>
                  </div>
                  <div>
                    <span>Estimated liability impact</span>
                    <strong>+{selected.liabilityImpact}</strong>
                    <em>Approximate Visualise estimate</em>
                  </div>
                </div>
                <div className="scheme-source-row">
                  <span>Source: LCP Visualise</span>
                  <span>Visualise estimate at 4 Aug 2026 · underlying scheme data at 30 Jun 2026</span>
                </div>
                <div className="impact-explainer">
                  <div className="impact-icon" aria-hidden="true">↘</div>
                  <div>
                    <strong>How Visualise explains the estimated movement</strong>
                    <p>
                      With {selected.hedge} interest-rate hedging, matching assets are
                      estimated to have risen by less than liabilities following the
                      fall in yields. Visualise estimates liabilities increased by approximately {selected.liabilityImpact}.
                    </p>
                  </div>
                  <span>Visualise estimate</span>
                </div>
                <button className="source-pack-button" onClick={() => setSourceOpen(true)}>
                  <span><b>Source pack</b><small>6 traceable inputs covering market data, Visualise estimates and monitoring triggers</small></span>
                  <span>Review evidence →</span>
                </button>
              </section>

              <section className="decision-brief" aria-label="Decision brief">
                <div className="decision-brief-title">
                  <span className="decision-symbol">D</span>
                  <div>
                    <p className="eyebrow">Decision brief</p>
                    <h2>What the Client Care Leader needs to decide</h2>
                  </div>
                </div>
                <div className="decision-points">
                  <div><span>01</span><p><strong>Check the context</strong><small>Does the explanation accurately reflect Visualise’s <b>{selected.move}</b> estimate and the <b>{selected.hedge}</b> hedge?</small></p></div>
                  <div><span>02</span><p><strong>Review the communication</strong><small>Is the draft clear, proportionate and appropriately caveated?</small></p></div>
                  <div><span>03</span><p><strong>Decide and send</strong><small>Approve, edit or return the draft, then send it through Outlook. Nothing is sent automatically.</small></p></div>
                </div>
              </section>

              <section className="panel email-panel">
                <div className="panel-title-row">
                  <div>
                    <p className="eyebrow">Client email</p>
                    <h2>AI-assisted first draft</h2>
                  </div>
                  <button className="text-button" onClick={() => editing ? saveDraft() : setEditing(true)}>
                    {editing ? "Save changes" : "Edit draft"}
                  </button>
                </div>
                <div className="email-fields">
                  <div><span>To</span><strong>{selected.recipient}</strong></div>
                  <div><span>From</span><strong>{selected.owner} · Client Care Leader</strong></div>
                  <div><span>Cc</span><strong>All relevant LCP client-team members</strong></div>
                  <div><span>Subject</span><strong>Market update: gilt yields and the {selected.name}</strong></div>
                </div>
                {editing ? (
                  <textarea
                    aria-label="Edit client email"
                    maxLength={6000}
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
                <p className="eyebrow">Review ownership</p>
                <div className="person">
                  <div className={`avatar avatar-photo ${selected.owner.toLowerCase().replace(" ", "-")}`} aria-hidden="true" />
                  <div><strong>{selected.owner}</strong><span>Client Care Leader and reviewer · approves, sends and manages follow-up</span></div>
                </div>
                <div className={`ownership-status ${selected.id === "westbridge" ? "overdue" : ""}`}>{selected.id === "westbridge" ? `Review overdue · reminder sent to ${selected.owner}` : `Awaiting ${selected.owner}’s review`}</div>
                <div className="deadline">
                  <span>Review deadline</span>
                  <strong>{selected.id === "westbridge" ? "Overdue since 4:00pm" : "Today by 4:00pm"}</strong>
                </div>
              </section>
              <section className="panel confidence-panel">
                <div className="confidence-heading">
                  <div>
                    <p className="eyebrow">Evidence completeness</p>
                    <strong>Complete</strong>
                  </div>
                </div>
                <div className="confidence-meter"><i /></div>
                <dl>
                  <div><dt>Market data</dt><dd>Verified</dd></div>
                  <div><dt>Scheme data</dt><dd>Validated</dd></div>
                  <div><dt>Funding impact</dt><dd>Visualise estimate</dd></div>
                </dl>
                <p className="confidence-helper">Visualise estimate: an indicative funding update for monitoring, not a formal actuarial funding calculation.</p>
              </section>
              <section className="panel audit-panel">
                <h2 className="activity-title">Review activity</h2>
                <div><span>10:46</span><p>Market-movement threshold met</p></div>
                <div><span>10:47</span><p>4 schemes added to the review queue</p></div>
                <div><span>10:49</span><p>Market and scheme source data validated</p></div>
                <div><span>10:51</span><p>Draft created and assigned to {selected.owner}</p></div>
                {selected.id === "westbridge" && <><div><span>16:00</span><p>Client Care Leader review deadline passed</p></div><div><span>16:01</span><p>Automated reminder sent to James Cole</p></div></>}
                {currentDecision === "Approved" && <div><span>Now</span><p>Client communication approved by {selected.owner} and ready to send in Outlook</p></div>}
                {currentDecision === "Returned for revision" && <div><span>Now</span><p>Draft returned to {selected.owner} for revision</p></div>}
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
        {noticeOpen && <Notification openSchemes={openSchemes} onOpenScheme={(scheme) => { setNoticeOpen(false); openScheme(scheme); }} onClose={() => setNoticeOpen(false)} />}
        <div className="welcome-row">
          <div>
            <p className="eyebrow">Tuesday, 4 August 2026</p>
            <h1>Scheme monitoring dashboard</h1>
            <p>{readyCount === 0 ? "1 material market event detected · all scheme reviews complete" : `1 material market event detected · ${readyCount} ${readyCount === 1 ? "scheme requires" : "schemes require"} Client Care Leader review`}</p>
          </div>
          <div className="welcome-actions">
            {overdueCount > 0 && overdueScheme && (
              <button className="overdue-alert" onClick={() => openScheme(overdueScheme)} aria-label="Open the overdue Westbridge review">
                <span className="overdue-alert-icon" aria-hidden="true">!</span>
                <span><strong>1 overdue review</strong><small>Westbridge · reminder sent</small></span>
                <b aria-hidden="true">→</b>
              </button>
            )}
            <button className="button secondary" onClick={() => setAuditOpen(true)}>View audit log</button>
          </div>
        </div>

        <section className="event-hero" id="active-event">
          <div className="event-copy">
            <div className="live-tag"><span /> Material event · detected 10:46am</div>
            <h2>Long-dated gilt yields fall 25 bps</h2>
            <p>
              One live summary brings the market event, tailored client triggers,
              affected schemes and actions together for the Client Care Leader.
            </p>
            <div className="event-stats">
              <div><strong>4</strong><span>Schemes flagged</span></div>
              <div><strong>2</strong><span>High priority</span></div>
              <div><strong>{readyCount}</strong><span>Open reviews</span></div>
            </div>
            <div className="event-market-source">Source: Bloomberg · Tuesday, 4 August 2026 · 10:46am</div>
          </div>
          <div className="yield-card" aria-label="Illustrative gilt yield chart">
            <div className="yield-header">
              <div><span>30-year gilt yield</span><small>From market open to trigger</small></div>
              <strong><span>4.93% → 4.68%</span> <em>down 25 bps</em></strong>
            </div>
            <div className="chart">
              <div className="chart-grid" />
              <div className="chart-y-labels"><span>4.95%</span><span>4.80%</span><span>4.65%</span></div>
              <svg viewBox="0 0 360 92" preserveAspectRatio="none" aria-hidden="true">
                <path className="yield-area" d="M2 13 C38 14 67 19 100 20 C129 17 158 24 188 29 C218 35 248 43 278 52 C309 60 333 68 358 76 L358 92 L2 92 Z" />
                <path className="yield-line" d="M2 13 C38 14 67 19 100 20 C129 17 158 24 188 29 C218 35 248 43 278 52 C309 60 333 68 358 76" />
                <circle cx="2" cy="13" r="3" />
                <circle className="end-point" cx="358" cy="76" r="4" />
              </svg>
            </div>
            <div className="chart-labels"><span>09:00</span><span>09:30</span><span>10:00</span><span>10:30</span><span>10:46</span></div>
            <div className="chart-endpoints">
              <span className="chart-start-value"><i aria-hidden="true" /> Open 09:00 · 4.93%</span>
              <span className="chart-end-value"><i aria-hidden="true" /> Trigger 10:46 · 4.68%</span>
            </div>
            <div className="chart-trigger-note"><span aria-hidden="true">✓</span> 25 bp movement threshold met</div>
            <div className="market-source-label"><span>Total change: −0.25 percentage points (−25 bps)</span><span>Bloomberg · 4 Aug 2026 · 10:46am</span></div>
          </div>
        </section>

        <section className="control-layer" aria-label="Workflow controls">
          <div>
            <span className="control-icon" aria-hidden="true">R</span>
            <p><strong>Tailored triggers</strong><small>Client-specific rules identify relevant events</small></p>
            <em>Triggered</em>
          </div>
          <div>
            <span className="control-icon" aria-hidden="true">D</span>
            <p><strong>One consultant view</strong><small>Market, scheme and action data in one place</small></p>
            <em>Validated</em>
          </div>
          <div>
            <span className="control-icon" aria-hidden="true">H</span>
            <p><strong>CCL control</strong><small>Reviews, approves and sends the communication</small></p>
            <em>Required</em>
          </div>
        </section>

        <section className="executive-strip" aria-label="Event summary">
          <div className="summary-intro">
            <p className="eyebrow">Event readiness</p>
            <strong>Timely, tailored consultant awareness</strong>
            <small>Material market events are prioritised using each client’s approved monitoring thresholds.</small>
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
            <strong>5 min</strong>
            <small>Event to first drafts</small>
          </div>
        </section>

        <section className="queue-section" id="review-queue">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Client Care Leader review queue</p>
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
            {visibleSchemes.map((scheme) => (
              <button className="table-row scheme-row" key={scheme.name} onClick={() => openScheme(scheme)}>
                <span className="scheme-name">
                  <i aria-hidden="true" className={scheme.priority === "High" ? "priority high-dot" : "priority"} />
                  <span><strong>{scheme.name}</strong><small>{scheme.reason}</small></span>
                </span>
                <span><strong>{scheme.funding}</strong><small>{scheme.move} estimate</small></span>
                <span><strong>{scheme.hedge}</strong><small>Interest rate</small></span>
                <span><strong>{scheme.owner}</strong><small>Client Care Leader</small></span>
                <span><em className={`status ${(resolved[scheme.id] || scheme.status).toLowerCase().replaceAll(" ", "-")}`}>{scheme.id === "westbridge" && !resolved[scheme.id] ? "Review overdue · reminder sent" : resolved[scheme.id] || scheme.status}</em></span>
                <span className="arrow">→</span>
              </button>
            ))}
            {visibleSchemes.length === 0 && (
              <div className="empty-state" role="status">No schemes match “{query}”.</div>
            )}
          </div>
          <div className="queue-source">Scheme figures source: LCP / Visualise · Data at 30 Jun 2026</div>
          {schemes.length > 3 && !query && (
            <button className="show-all" onClick={() => setShowAll(!showAll)}>
              {showAll ? "Show fewer schemes" : "Show all 4 affected schemes"}
            </button>
          )}
        </section>

        <div className="principle-strip">
          <div><span className="number">1</span><p><strong>Tailored triggers identify</strong> where attention is needed</p></div>
          <div><span className="number">2</span><p><strong>One summary keeps CCLs informed</strong> without waiting for a scheduled market update</p></div>
          <div><span className="number">3</span><p><strong>Client Care Leaders decide</strong> what reaches each client</p></div>
        </div>
        <section className="proposition-gap" aria-label="How Track improves existing monitoring">
          <div>
            <p className="eyebrow">The monitoring gap</p>
            <strong>Existing alerts can identify a configured trigger for an individual scheme.</strong>
            <span>Consultants still need to connect the market event, affected clients, priorities and follow-up across separate information.</span>
          </div>
          <div>
            <p className="eyebrow">What Track adds</p>
            <strong>One continuously updated view for each Client Care Leader.</strong>
            <span>Tailored triggers identify relevant clients, evidence is brought together and tailored communication is prepared as an optional next step.</span>
          </div>
        </section>
        <section className="pilot-panel">
          <div>
            <p className="eyebrow">Controlled pilot</p>
            <h2>Prove value before expanding coverage</h2>
            <p>Start with significant gilt movements at no extra charge, then assess whether Track belongs in the core service or a premium monitoring tier.</p>
          </div>
          <div className="pilot-measures">
            <span><b>01</b><i><strong>No missed schemes</strong>Compare Track with the CCL’s manual event review</i></span>
            <span><b>02</b><i><strong>Useful alerts</strong>CCLs confirm each flag was worth reviewing</i></span>
            <span><b>03</b><i><strong>Low review effort</strong>Measure time and edits needed before a decision</i></span>
            <span><b>04</b><i><strong>Actionable outcomes</strong>Record whether a review leads to client contact or action</i></span>
          </div>
          <div className="future-scope">
            <strong>Future scope</strong>
            <span>Extend to defined, reliably sourced events such as manager departures, fund suspensions, credit changes and regulation.</span>
            <span>The macro team shares one verified market view; Track shows which client teams may need deeper analysis.</span>
          </div>
        </section>
      </div>
      {auditOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setAuditOpen(false)}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="audit-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div><p className="eyebrow">Activity</p><h2 id="audit-title">Event audit log</h2></div>
              <button autoFocus onClick={() => setAuditOpen(false)} aria-label="Close audit log">×</button>
            </div>
            <div className="modal-body">
            <div className="modal-event"><strong>Long-dated gilt yields fall 25 bps</strong><span>Event ID · GILT-040826-01 · Tuesday, 4 August 2026</span></div>
            {[
              ["10:46", "Market-movement threshold met", "Bloomberg observation captured and event rule satisfied"],
              ["10:47", "4 schemes added to the review queue", "Two prioritised for immediate Client Care Leader attention"],
              ["10:49", "Market and scheme source data validated", "Dates, permitted data age and scheme mapping checked"],
              ["10:51", "Drafts created and assigned", "Named Client Care Leaders and client teams notified"],
            ].map(([time, title, detail]) => (
              <div className="modal-row" key={time}><time>{time}</time><span><strong>{title}</strong><small>{detail}</small></span><i>Complete</i></div>
            ))}
            {Object.entries(resolved).map(([schemeId, decision]) => {
              const scheme = schemes.find(({ id }) => id === schemeId);
              if (!scheme) return null;
              return (
                <div className="modal-row" key={`decision-${schemeId}`}>
                  <time>Review</time>
                  <span>
                    <strong>{scheme.name}: {decision.toLowerCase()}</strong>
                    <small>{decision === "Approved" ? `Approved by ${scheme.owner} and ready to send in Outlook` : `Returned to ${scheme.owner} for revision`}</small>
                  </span>
                  <i>{decision === "Approved" ? "Complete" : "Open"}</i>
                </div>
              );
            })}
            </div>
            <div className="audit-footer">
              <p><strong>Presentation control</strong><span>Clear local demo decisions and restore the full review queue.</span></p>
              <button className="button secondary" onClick={resetDemo}>Reset demonstration</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function getReviewBasis(scheme: Scheme) {
  if (scheme.id === "riverside") return { label: "Recommended trigger", value: "Below 90%", status: "Triggered", className: "triggered" };
  if (scheme.id === "xyz") return { label: "Recommended trigger", value: "3pp fall", status: "Triggered", className: "triggered" };
  if (scheme.id === "northstar") return { label: "Recommended trigger", value: "Below 102%", status: "Near threshold", className: "" };
  return { label: "Review deadline", value: "4:00pm", status: "Overdue", className: "overdue" };
}

function ReviewBasisMetric({ scheme }: { scheme: Scheme }) {
  const basis = getReviewBasis(scheme);
  return (
    <div>
      <span>{basis.label}</span>
      <strong>{basis.value}</strong>
      <em className={basis.className}>{basis.status}</em>
    </div>
  );
}

function getReviewEvidence(scheme: Scheme): string[] {
  const status = scheme.id === "northstar" ? "Near threshold" : "Triggered";
  return ["Client-specific monitoring trigger", scheme.recommendedTrigger, "Modelling team recommendation", "Reviewed by Client Care Leader", "Tailored rule", status];
}

function SourcePack({ scheme, onClose }: { scheme: Scheme; onClose: () => void }) {
  const [selectedEvidence, setSelectedEvidence] = useState("Estimated funding position");
  const reviewEvidence = getReviewEvidence(scheme);
  const sources = [
    ["30-year gilt yield movement", "4.93% → 4.68% (−25bp)", "Bloomberg", "4 Aug 2026 · 10:46am", "Market data", "Verified"],
    ["Estimated funding position", `${scheme.previousFunding} → ${scheme.funding} (${scheme.move})`, "LCP Visualise", "Estimate: 4 Aug 2026 · 10:46am", "Approximate estimate", "Supplied by Visualise"],
    ["Liability value", scheme.liabilities, "LCP Visualise", "30 Jun 2026", "Scheme data", "Validated"],
    ["Estimated liability impact", `Approximately ${scheme.liabilityImpact} increase`, "LCP Visualise", "Estimate: 4 Aug 2026 · 10:46am", "Approximate estimate", "Supplied by Visualise"],
    ["Interest-rate hedge", scheme.hedge, "LCP Visualise", "30 Jun 2026", "Scheme data", "Validated"],
    reviewEvidence,
  ];
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="modal source-modal" role="dialog" aria-modal="true" aria-labelledby="source-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div><p className="eyebrow">Evidence</p><h2 id="source-title">Source pack</h2></div>
          <button autoFocus onClick={onClose} aria-label="Close source pack">×</button>
        </div>
        <div className="modal-body">
        <p className="modal-intro">Evidence supporting the {scheme.name} draft. Visualise supplies the estimated funding position; Track uses it to identify when a monitoring rule is met, prioritise the review and prepare the communication.</p>
        <div className="source-table">
          <div className="source-table-head"><span>Evidence</span><span>Source / system</span><span>As at</span><span>Data type</span><span>Validation</span></div>
          {sources.map(([evidence, value, system, date, dataType, status]) => (
            <button type="button" className={`source-table-row${selectedEvidence === evidence ? " selected" : ""}`} key={evidence} onClick={() => setSelectedEvidence(evidence)} aria-pressed={selectedEvidence === evidence}>
              <span><strong>{evidence}</strong><small>{value}</small></span>
              <span>{system}</span><span>{date}</span><span>{dataType}</span><em>{status}</em>
            </button>
          ))}
        </div>
        <div className="source-detail" aria-live="polite"><strong>{selectedEvidence}</strong><span>This input is traceable to the named source and date above. It is available for the Client Care Leader to inspect before deciding whether the draft is appropriate.</span></div>
        <div className="threshold-governance"><strong>Client-specific monitoring thresholds</strong><span>Recommended by the modelling team using the scheme’s funding position, objectives, hedge, liquidity and risk tolerance, then reviewed and approved by the Client Care Leader.</span></div>
        <div className="methodology-note"><strong>How Track uses this evidence</strong><span>Track does not recalculate or approve the funding level. It applies approved client-specific monitoring rules to the broad Visualise estimate, explains the relevant context and prepares a tailored draft for the Client Care Leader to review.</span></div>
        <div className="source-summary"><span>✓</span><p><strong>Source validation completed</strong><small>Required inputs are present, correctly dated and mapped to {scheme.name}. The Client Care Leader reviews and approves the client communication, not the Visualise estimate.</small></p></div>
        </div>
        <div className="modal-actions"><button className="button primary" onClick={onClose}>Return to review</button></div>
      </section>
    </div>
  );
}

function Notification({ onClose, openSchemes, onOpenScheme }: { onClose: () => void; openSchemes: Scheme[]; onOpenScheme: (scheme: Scheme) => void }) {
  const overdue = openSchemes.find((scheme) => scheme.status === "Review overdue");
  return (
    <>
    <div className="popover-backdrop" role="presentation" onMouseDown={onClose} />
    <div className="notification-popover" role="dialog" aria-label="Notifications">
      <div className="notification-head">
        <strong>Notifications</strong>
        <span>{openSchemes.length} open {openSchemes.length === 1 ? "review" : "reviews"}</span>
      </div>
      <div className="notification-list">
        {openSchemes.length === 0 && (
          <div className="notification-empty"><strong>All reviews complete</strong><span>Every flagged scheme has a recorded decision</span></div>
        )}
        {overdue && (
          <button autoFocus onClick={() => onOpenScheme(overdue)}>
            <strong>{overdue.name} review overdue</strong><span>Reminder sent to {overdue.owner}</span>
          </button>
        )}
        {openSchemes.filter((scheme) => scheme.status !== "Review overdue").map((scheme, index) => (
          <button key={scheme.id} autoFocus={!overdue && index === 0} onClick={() => onOpenScheme(scheme)}>
            <strong>{scheme.priority === "High" ? "High-priority draft" : "Draft"} awaiting review · {scheme.name}</strong>
            <span>{scheme.owner} · review due today by 4:00pm</span>
          </button>
        ))}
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
        <button aria-label={`Notifications, ${reviewCount} open ${reviewCount === 1 ? "review" : "reviews"}`} aria-haspopup="dialog" aria-expanded={notificationsOpen} className="icon-button" onClick={onNotifications}>
          <svg className="bell-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
          </svg>
          {reviewCount > 0 && <span className="notification-badge">{reviewCount}</span>}
        </button>
        <div className="user"><span className="avatar-photo daniel-reed" aria-hidden="true" /><div><strong>{DEMO_USER}</strong><small>Client Care Leader</small></div></div>
      </div>
    </header>
  );
}
