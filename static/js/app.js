/**
 * XBI-Gov Master Dashboard Application Controller
 * Manages state, filters, section transitions, drilldowns, and interactive dossiers.
 */

const App = (function () {
  const state = {
    activeView: "overview",
    selectedState: "ALL",
    selectedScheme: "ALL",
    selectedStatus: "ALL",
    insightCategory: "ALL",
    
    // Cached datasets
    overview: null,
    kpis: null,
    regional: null,
    lowReach: null,
    schemes: null,
    financial: null,
    verification: null,
    fairness: null,
    trends: null,
    insights: null,
    reviewQueue: null,
    eda: null,
    quality: null
  };

  // Helper formatting shortcuts
  const fmtINR = GovCharts.formatINR;
  const fmtNum = GovCharts.formatNumber;

  function showLoading(containerId) {
    const el = document.getElementById(containerId);
    if (el) {
      el.innerHTML = `
        <div class="state-box">
          <div class="spinner"></div>
          <div>Loading intelligence data from XBI-Gov API...</div>
        </div>
      `;
    }
  }

  function showError(containerId, error) {
    const el = document.getElementById(containerId);
    if (el) {
      el.innerHTML = `
        <div class="state-box">
          <div class="error-box">
            <strong>API Communication Error:</strong> ${error.message || error}
            <div style="margin-top:8px;">Ensure local Flask server is running at <code>http://127.0.0.1:5000</code>.</div>
          </div>
        </div>
      `;
    }
  }

  // ============================================================================
  // NAVIGATION & VIEW SWITCHING
  // ============================================================================
  function switchView(viewName) {
    state.activeView = viewName;

    // Update Sidebar Active Class
    document.querySelectorAll(".nav-item").forEach(item => {
      if (item.getAttribute("data-view") === viewName) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // Update View Containers
    document.querySelectorAll(".view-section").forEach(sec => {
      sec.classList.remove("active-view");
    });
    const targetSection = document.getElementById(`view-${viewName}`);
    if (targetSection) {
      targetSection.classList.add("active-view");
    }

    // Update Header Title
    const viewTitles = {
      overview: "Government Overview",
      regional: "Regional Intelligence",
      schemes: "Scheme Intelligence",
      financial: "Financial Intelligence",
      verification: "Verification Intelligence",
      trends: "Trend Analysis",
      insights: "Explainable Insights",
      "data-quality": "Data Quality & Governance",
      "review-queue": "Case Triage Review",
      "citizen-submissions": "Live Citizen Applications",
      "governor-escalations": "Governor-Level Escalation Queue"
    };
    const titleEl = document.getElementById("header-view-title");
    if (titleEl) {
      titleEl.textContent = viewTitles[viewName] || "Government Analytics";
    }

    // Trigger data loader for section
    loadCurrentSection();

    // Trigger ECharts resize
    GovCharts.resizeAll();
  }

  async function loadCurrentSection() {
    try {
      switch (state.activeView) {
        case "overview":
          await loadOverview();
          break;
        case "regional":
          await loadRegional();
          break;
        case "schemes":
          await loadSchemes();
          break;
        case "financial":
          await loadFinancial();
          break;
        case "verification":
          await loadVerification();
          break;
        case "trends":
          await loadTrends();
          break;
        case "insights":
          await loadInsights();
          break;
        case "data-quality":
          await loadDataQuality();
          break;
        case "review-queue":
          await loadReviewQueue();
          break;
        case "citizen-submissions":
          await loadCitizenSubmissions();
          break;
        case "governor-escalations":
          await loadGovernorEscalations();
          break;
      }
    } catch (err) {
      console.error(`[App] Error loading section ${state.activeView}:`, err);
    }
  }

  // Helper to ensure EDA indicators are loaded
  async function ensureEDA() {
    if (!state.eda) {
      state.eda = await APIClient.getEDA();
    }
    return state.eda;
  }

  // ============================================================================
  // 1. GOVERNMENT OVERVIEW
  // ============================================================================
  async function loadOverview() {
    if (!state.overview) {
      state.overview = await APIClient.getOverview();
    }
    if (!state.verification) {
      state.verification = await APIClient.getVerification();
    }
    if (!state.schemes) {
      state.schemes = await APIClient.getSchemes();
    }
    if (!state.financial) {
      state.financial = await APIClient.getFinancial();
    }

    const ov = state.overview;

    // Populate minimal, high-value KPI strip
    document.getElementById("kpi-total-apps").textContent = fmtNum(ov.total_applications);
    document.getElementById("kpi-total-outlay").textContent = fmtINR(ov.total_benefit_amount);
    document.getElementById("kpi-clearance-rate").textContent = (ov.straight_through_clearance_rate * 100).toFixed(1) + "%";
    document.getElementById("kpi-high-priority").textContent = fmtNum(ov.high_priority_cases);
    document.getElementById("kpi-low-reach").textContent = ov.low_reach_districts_identified + " Districts";

    // Chart 1: Funnel
    GovCharts.renderOverviewFunnel("chart-overview-funnel", state.verification.verification_funnel);

    // Chart 2: Scheme Demand vs Outlay
    GovCharts.renderOverviewSchemeDemandOutlay(
      "chart-overview-schemes",
      state.schemes.schemes,
      state.financial.benefit_by_scheme
    );

    // Chart 3: Benefit Bands
    GovCharts.renderOverviewBenefitBands(
      "chart-overview-bands",
      state.financial.benefit_distribution_bands
    );
  }

  // ============================================================================
  // 2. REGIONAL INTELLIGENCE
  // ============================================================================
  async function loadRegional() {
    state.regional = await APIClient.getRegional(state.selectedState, state.selectedStatus);
    if (!state.lowReach) {
      state.lowReach = await APIClient.getLowReach();
    }
    const eda = await ensureEDA();

    const districts = state.regional.districts || [];

    // Filter districts by selected state/status if applied
    let filteredDistricts = districts;
    if (state.selectedState !== "ALL") {
      filteredDistricts = filteredDistricts.filter(d => d.state.toLowerCase() === state.selectedState.toLowerCase());
    }
    if (state.selectedStatus !== "ALL") {
      filteredDistricts = filteredDistricts.filter(d => d.intelligence_status === state.selectedStatus);
    }

    // Chart 1: Ranked District Bar Chart
    GovCharts.renderRegionalRankings("chart-regional-rankings", filteredDistricts, showDistrictDossier);

    // Chart 2: Low-Reach Mega-Districts
    GovCharts.renderLowReachComparison("chart-low-reach", state.lowReach.regions, showDistrictDossier);

    // Chart 3: Demographic Correlation Scatter
    GovCharts.renderDemographicScatter("chart-demographic-scatter", filteredDistricts, showDistrictDossier);

    // Chart 4: State Performance vs MGNREGA Baseline (Recreated EDA Plot 01 & 08)
    if (eda && eda.state_mgnrega_performance) {
      GovCharts.renderStatePerformanceMGNREGA("chart-regional-mgnrega-state", eda.state_mgnrega_performance);
    }

    // Populate District Table
    renderDistrictTable(filteredDistricts);
  }

  function renderDistrictTable(districts) {
    const tbody = document.getElementById("regional-table-body");
    if (!tbody) return;

    if (districts.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:24px;color:#8494b2;">No districts match active filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = districts.map(d => {
      let badgeClass = "normal-reach";
      if (d.intelligence_status === "HIGH_REACH") badgeClass = "high-reach";
      if (d.intelligence_status === "POTENTIAL_LOW_REACH") badgeClass = "low-reach";

      return `
        <tr onclick='App.showDistrictDossierByName("${d.state}", "${d.district}")'>
          <td><b>${d.district}</b></td>
          <td>${d.state}</td>
          <td class="mono">${fmtNum(d.application_count)}</td>
          <td class="mono">${fmtNum(d.population_2011)}</td>
          <td class="mono"><b>${d.applications_per_10000_population.toFixed(2)}</b></td>
          <td class="mono">${d.literacy_rate.toFixed(1)}%</td>
          <td class="mono">${d.verification_issue_rate.toFixed(1)}%</td>
          <td><span class="status-badge ${badgeClass}">${d.intelligence_status}</span></td>
        </tr>
      `;
    }).join("");
  }

  // ============================================================================
  // 3. SCHEME INTELLIGENCE
  // ============================================================================
  async function loadSchemes() {
    if (!state.schemes) {
      state.schemes = await APIClient.getSchemes();
    }
    const eda = await ensureEDA();

    let schemesList = state.schemes.schemes || [];
    if (state.selectedScheme !== "ALL") {
      schemesList = schemesList.filter(s => s.scheme_id === state.selectedScheme);
    }

    // Chart 1: Scheme Demand Rankings
    GovCharts.renderSchemeDemandRankings("chart-scheme-demand", schemesList, showSchemeDossier);

    // Chart 2: Benefit Magnitude
    GovCharts.renderSchemeBenefitMagnitude("chart-scheme-benefit", schemesList);

    // Chart 3: Integrity & Risk Profile
    GovCharts.renderSchemeIntegrityProfile("chart-scheme-integrity", schemesList);

    // Chart 4: Gender Parity
    GovCharts.renderSchemeGenderParity("chart-scheme-gender", schemesList);

    // Chart 5: Applicant Age Cohort Distribution (Recreated EDA Plot 03)
    if (eda && eda.age_distribution) {
      GovCharts.renderAgeCohortDistribution("chart-scheme-demographics", eda.age_distribution);
    }

    // Populate Scheme Summary Cards/Table
    renderSchemeTable(schemesList);
  }

  function renderSchemeTable(schemes) {
    const tbody = document.getElementById("scheme-table-body");
    if (!tbody) return;

    tbody.innerHTML = schemes.map(s => `
      <tr onclick='App.showSchemeDossierById("${s.scheme_id}")'>
        <td><b>${s.scheme_name}</b> <span style="color:#64748b;">(${s.scheme_id})</span></td>
        <td class="mono">${fmtNum(s.application_count)}</td>
        <td class="mono">${fmtNum(s.unique_applicants)}</td>
        <td class="mono">${fmtINR(s.average_benefit_amount, false)}</td>
        <td class="mono">${s.female_share}% / ${s.male_share}%</td>
        <td class="mono"><b style="color:#fbbf24;">${s.duplicate_rate}%</b></td>
        <td class="mono"><b style="color:#f87171;">${s.verification_issue_rate}%</b></td>
        <td><button class="btn btn-secondary" style="padding:2px 8px;font-size:11px;">View Rules</button></td>
      </tr>
    `).join("");
  }

  // ============================================================================
  // 4. FINANCIAL INTELLIGENCE
  // ============================================================================
  async function loadFinancial() {
    if (!state.financial) {
      state.financial = await APIClient.getFinancial();
    }
    const fin = state.financial;
    const eda = await ensureEDA();

    // Financial KPI cards
    document.getElementById("fin-kpi-total").textContent = fmtINR(fin.fiscal_summary.total_benefit_amount);
    document.getElementById("fin-kpi-avg").textContent = fmtINR(fin.fiscal_summary.average_benefit, false);
    document.getElementById("fin-kpi-median").textContent = fmtINR(fin.fiscal_summary.median_benefit, false);

    // Chart 1: Entitlement Band Disparity
    GovCharts.renderOverviewBenefitBands("chart-fin-bands", fin.benefit_distribution_bands);

    // Chart 2: State Outlay
    GovCharts.renderFinancialStateOutlay("chart-fin-states", fin.benefit_by_state);

    // Chart 3: Top Districts Outlay
    GovCharts.renderTopDistrictsFinancial("chart-fin-districts", fin.top_districts_by_benefit, showDistrictDossier);

    // Chart 4: Income Divergence across Livelihoods (Recreated EDA Plot 04)
    if (eda && eda.income_by_employment) {
      GovCharts.renderIncomeDivergenceByEmployment("chart-fin-income-divergence", eda.income_by_employment);
    }
  }

  // ============================================================================
  // 5. VERIFICATION INTELLIGENCE
  // ============================================================================
  async function loadVerification() {
    if (!state.verification) {
      state.verification = await APIClient.getVerification();
    }
    if (!state.kpis) {
      state.kpis = await APIClient.getKpis();
    }
    const ver = state.verification;
    const eda = await ensureEDA();

    // Verification Rates
    document.getElementById("ver-kpi-straight").textContent = (ver.verification_rates.all_verifications_passed_rate * 100).toFixed(1) + "%";
    document.getElementById("ver-kpi-issues").textContent = (ver.verification_rates.verification_issue_rate * 100).toFixed(1) + "%";
    document.getElementById("ver-kpi-identity").textContent = (ver.verification_rates.identity_verification_rate * 100).toFixed(1) + "%";
    document.getElementById("ver-kpi-bank").textContent = (ver.verification_rates.bank_verification_rate * 100).toFixed(1) + "%";

    // Chart 1: Verification Stages
    GovCharts.renderVerificationStages("chart-ver-stages", ver.verification_rates);

    // Chart 2: Anomaly Triage Bands
    GovCharts.renderAnomalyDistribution("chart-anomaly-dist", state.kpis.anomaly_metrics);

    // Chart 3: Highest Verification Challenges by District
    GovCharts.renderDistrictVerificationChallenges("chart-ver-districts", ver.verification_by_district, showDistrictDossier);

    // Chart 4: Prevalence of Verification & Anomaly Risk Indicators (Recreated EDA Plot 06)
    if (eda && eda.verification_indicator_rates) {
      GovCharts.renderVerificationIndicators("chart-ver-indicators", eda.verification_indicator_rates);
    }
  }

  // ============================================================================
  // 6. TREND ANALYSIS
  // ============================================================================
  async function loadTrends() {
    if (!state.trends) {
      state.trends = await APIClient.getTrends();
    }
    const tr = state.trends;

    // Chart 1: Monthly Intake
    GovCharts.renderMonthlyIntakeTrend("chart-trend-intake", tr.monthly_intake_trends);

    // Chart 2: Monthly Financial Outlay
    GovCharts.renderMonthlyFinancialTrend("chart-trend-finance", tr.monthly_intake_trends);

    // Chart 3: Monthly Verification Clearance Rate
    GovCharts.renderMonthlyVerificationIntegrity("chart-trend-integrity", tr.monthly_intake_trends);

    // Chart 4: Quarterly Scheme Demand Trends
    GovCharts.renderQuarterlySchemeTrends("chart-trend-schemes", tr.scheme_quarterly_trends, tr.quarters);
  }

  // ============================================================================
  // 7. EXPLAINABLE INSIGHTS (5-QUESTION DOSSIERS)
  // ============================================================================
  async function loadInsights() {
    state.insights = await APIClient.getInsights(state.insightCategory);
    const container = document.getElementById("insights-grid-container");
    if (!container) return;

    const insightsList = state.insights.insights || [];
    if (insightsList.length === 0) {
      container.innerHTML = `<div class="state-box" style="grid-column:1/-1;">No insights match active category.</div>`;
      return;
    }

    container.innerHTML = insightsList.map(item => `
      <div class="insight-card">
        <div class="insight-card-header">
          <div class="insight-title-group">
            <span class="insight-category-pill">${item.category} INTELLIGENCE</span>
            <div class="insight-headline">${item.title}</div>
          </div>
          <span class="confidence-pill ${item.confidence.toLowerCase()}">${item.confidence} Confidence</span>
        </div>

        <div class="insight-section">
          <div class="insight-section-label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            1. What Was Observed?
          </div>
          <div class="insight-observation">${item.observation}</div>
        </div>

        <div class="insight-metric-box">
          <span>Metric: <strong>${item.metric}</strong></span>
          <span>${item.evidence}</span>
        </div>

        <div class="insight-section">
          <div class="insight-section-label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            2. Why Might It Matter?
          </div>
          <div class="insight-interpretation">${item.interpretation}</div>
        </div>

        <div class="insight-action-box">
          <strong>Recommended Action:</strong> ${item.recommended_action}
        </div>

        <div class="insight-governance-box">
          <strong>Governance & Limitations:</strong> ${item.governance_note || "Analytical correlation; requires caseworker validation."}
        </div>
      </div>
    `).join("");
  }

  // ============================================================================
  // 8. DATA QUALITY & GOVERNANCE (SEPARATE DEDICATED SECTION)
  // ============================================================================
  async function loadDataQuality() {
    if (!state.quality) {
      state.quality = await APIClient.getQuality();
    }
    const eda = await ensureEDA();
    const q = state.quality;

    // Render Correlation Matrix Heatmap (Recreated EDA Plot 12)
    if (eda && eda.correlation_heatmap) {
      GovCharts.renderCorrelationHeatmap("chart-quality-correlation", eda.correlation_heatmap);
    }

    // Render Dataset Validation Scorecard
    const scBody = document.getElementById("quality-scorecard-body");
    if (scBody && q.validation_scorecard) {
      scBody.innerHTML = q.validation_scorecard.map(item => `
        <tr>
          <td><b>${item.dataset_name}</b></td>
          <td class="mono"><code>${item.clean_file}</code></td>
          <td class="mono">${fmtNum(item.clean_rows)} &times; ${item.clean_cols}</td>
          <td class="mono" style="color:${item.missing_after === 0 ? '#34d399' : '#fbbf24'};">${item.missing_after} nulls (${item.missing_before} before)</td>
          <td class="mono" style="color:#34d399;">${item.duplicates_after} (${item.duplicates_before} before)</td>
          <td style="font-size:12px;color:#cbd5e1;">${item.cleaning_actions}</td>
        </tr>
      `).join("");
    }

    // Render Cleaning Log Sample Table
    const clBody = document.getElementById("quality-cleaning-body");
    if (clBody && q.cleaning_log_sample) {
      clBody.innerHTML = q.cleaning_log_sample.map(log => `
        <tr>
          <td class="mono"><code>${log.dataset}</code></td>
          <td class="mono"><code>${log.column || 'ALL'}</code></td>
          <td><span class="badge-tag badge-census">${log.action}</span></td>
          <td class="mono">${log.rows_affected}</td>
          <td style="font-size:12px;color:#cbd5e1;">${log.notes}</td>
        </tr>
      `).join("");
    }
  }

  // ============================================================================
  // 9. CASE REVIEW QUEUE (SECONDARY WORKFLOW)
  // ============================================================================
  async function loadReviewQueue(page = 1) {
    const priority = document.getElementById("review-priority-filter")?.value || "";
    const params = { limit: 25, page: page };
    if (priority) params.priority = priority;

    const data = await APIClient.getReviewQueue(params);
    const tbody = document.getElementById("review-table-body");
    if (!tbody) return;

    const apps = data.applications || [];
    tbody.innerHTML = apps.map(a => `
      <tr onclick='App.showCaseDossier("${a.application_id}")'>
        <td><span class="priority-badge ${a.priority_tier}">${a.priority_tier.replace("_", " ")}</span></td>
        <td class="mono"><b>${a.application_id}</b></td>
        <td class="mono">${a.applicant_id}</td>
        <td>${a.scheme_name}</td>
        <td>${a.district}, ${a.state}</td>
        <td class="mono">${fmtINR(a.benefit_amount, false)}</td>
        <td class="mono">${(a.anomaly_score * 100).toFixed(1)}%</td>
        <td><button class="btn btn-secondary" style="padding:2px 8px;font-size:11px;">Examine</button></td>
      </tr>
    `).join("");
  }

  // ============================================================================
  // LIVE CITIZEN APPLICATIONS & GOVERNOR ESCALATION QUEUE (REQUIREMENT 5 & 7)
  // ============================================================================
  async function loadCitizenSubmissions() {
    const tbody = document.getElementById("citizen-apps-table-body");
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:1.5rem;color:var(--text-muted);">Fetching live citizen application intake...</td></tr>`;

    try {
      const data = await APIClient.getLiveCitizenApplications();
      const apps = data.applications || [];

      // Update sidebar badge
      const badge = document.getElementById("badge-live-submissions");
      if (badge) badge.textContent = `${apps.length} Real Apps`;

      if (apps.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:2rem;color:var(--text-muted);">No citizen applications submitted yet. Citizens can submit applications via the Citizen Portal at <code>http://localhost:5173/login</code>.</td></tr>`;
        return;
      }

      tbody.innerHTML = apps.map(a => {
        const vStages = a.verification_stages || {};
        const s1 = vStages.stage1_initial_validation || {};
        const s2 = vStages.stage2_consistency_verification || {};
        const s3 = vStages.stage3_final_verification || {};

        const s1Badge = s1.status === "PASSED"
          ? `<span class="badge-tag" style="background:rgba(16,185,129,0.2);color:#34d399;border:1px solid rgba(16,185,129,0.4);">✓ Pass</span>`
          : `<span class="badge-tag" style="background:rgba(239,68,68,0.2);color:#f87171;border:1px solid rgba(239,68,68,0.4);">⚠ Incomplete</span>`;

        const s2Badge = s2.status === "PASSED"
          ? `<span class="badge-tag" style="background:rgba(16,185,129,0.2);color:#34d399;border:1px solid rgba(16,185,129,0.4);">✓ Consistent</span>`
          : (s2.status === "FLAGGED_INCONSISTENCY"
              ? `<span class="badge-tag" style="background:rgba(245,158,11,0.2);color:#fbbf24;border:1px solid rgba(245,158,11,0.4);">⚠ Discrepancy</span>`
              : `<span class="badge-tag" style="background:rgba(148,163,184,0.2);color:#cbd5e1;">Pending</span>`);

        const isEscalated = a.status === "Governor-Level Review Required";
        const statusBadge = isEscalated
          ? `<span class="priority-badge CRITICAL_REVIEW" style="font-weight:700;">Governor Escalated</span>`
          : (a.status === "approved" || a.status === "documents_verified"
              ? `<span class="priority-badge NORMAL">Cleared</span>`
              : `<span class="priority-badge STANDARD_REVIEW">${a.status}</span>`);

        const subDate = a.submission_date ? new Date(a.submission_date).toLocaleString() : "Just now";

        return `
          <tr>
            <td class="mono"><strong>${a.application_number}</strong></td>
            <td><strong>${a.citizen_name}</strong></td>
            <td>${a.citizen_district}, ${a.citizen_state}</td>
            <td>${a.scheme_name}</td>
            <td style="font-size:11.5px;color:var(--text-muted);">${subDate}</td>
            <td>${s1Badge}</td>
            <td>${s2Badge}</td>
            <td>${statusBadge}</td>
            <td>
              <button class="btn btn-secondary" onclick='App.showLiveApplicationDossier(${JSON.stringify(a).replace(/'/g, "&apos;")})' style="padding:3px 8px;font-size:11px;">
                Inspect Case
              </button>
            </td>
          </tr>
        `;
      }).join("");
    } catch (err) {
      console.error("Error loading citizen applications:", err);
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:1.5rem;color:#f87171;">Failed connecting to citizen intake backend: ${err.message}</td></tr>`;
    }
  }

  async function loadGovernorEscalations() {
    const tbody = document.getElementById("escalations-table-body");
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:1.5rem;color:var(--text-muted);">Loading Governor-Level Review queue...</td></tr>`;

    try {
      const data = await APIClient.getGovernorEscalations();
      const escalations = data.escalations || [];

      // Update KPI counters
      const total = escalations.length;
      const pending = escalations.filter(e => e.status.includes("Governor-Level Review Required")).length;
      const approved = escalations.filter(e => e.status.includes("Approved")).length;
      const rectified = escalations.filter(e => e.status.includes("Rectification") || e.status.includes("Clarification")).length;

      document.getElementById("stat-total-escalations").textContent = total;
      document.getElementById("stat-pending-escalations").textContent = pending;
      document.getElementById("stat-approved-escalations").textContent = approved;
      document.getElementById("stat-rectified-escalations").textContent = rectified;

      // Update sidebar badge
      const badge = document.getElementById("badge-governor-escalations");
      if (badge) {
        badge.textContent = `${pending} Escalated`;
        badge.className = pending > 0 ? "nav-badge danger" : "nav-badge";
      }

      if (escalations.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:2rem;color:var(--text-muted);">No unresolved verification cases currently escalated. Qualifying discrepancies automatically trigger this queue.</td></tr>`;
        return;
      }

      tbody.innerHTML = escalations.map(e => {
        const isPending = e.status.includes("Governor-Level Review Required");
        const statusBadge = isPending
          ? `<span class="priority-badge CRITICAL_REVIEW" style="font-weight:700;">Review Required</span>`
          : (e.status.includes("Approved")
              ? `<span class="priority-badge NORMAL">Resolved (Approved)</span>`
              : `<span class="priority-badge HIGH_REVIEW">${e.status}</span>`);

        return `
          <tr>
            <td class="mono"><strong>ESC-${e.id}</strong></td>
            <td class="mono"><strong>${e.application_number}</strong></td>
            <td><strong>${e.citizen_name}</strong><div style="font-size:11px;color:var(--text-muted);">${e.district}, ${e.state}</div></td>
            <td>${e.scheme_name}</td>
            <td style="max-width:320px;font-size:12px;color:#fcd34d;">${e.escalation_reason}</td>
            <td>${statusBadge}</td>
            <td><span class="badge-tag badge-hitl">${e.audit_trail_count || 1} Audit Logs</span></td>
            <td>
              <button class="btn btn-primary" onclick="App.showGovernorEscalationActionModal(${e.id})" style="padding:4px 10px;font-size:11px;cursor:pointer;">
                Review & Decide
              </button>
            </td>
          </tr>
        `;
      }).join("");
    } catch (err) {
      console.error("Error loading governor escalations:", err);
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:1.5rem;color:#f87171;">Failed connecting to escalation queue: ${err.message}</td></tr>`;
    }
  }

  function showLiveApplicationDossier(app) {
    const modal = document.getElementById("dossier-modal");
    const title = document.getElementById("modal-dossier-title");
    const body = document.getElementById("modal-dossier-body");
    if (!modal || !title || !body) return;

    title.innerHTML = `Live Application File: <strong>${app.application_number}</strong>`;

    const vStages = app.verification_stages || {};
    const s1 = vStages.stage1_initial_validation || {};
    const s2 = vStages.stage2_consistency_verification || {};
    const s3 = vStages.stage3_final_verification || {};

    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:1.25rem;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;background:var(--bg-card);padding:1rem;border-radius:6px;border:1px solid var(--border-subtle);">
          <div>
            <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;">Applicant Details</div>
            <div style="font-size:1.1rem;font-weight:700;color:#f1f5f9;margin-top:2px;">${app.citizen_name}</div>
            <div style="color:var(--text-secondary);font-size:12px;margin-top:2px;">Location: ${app.citizen_district}, ${app.citizen_state}</div>
          </div>
          <div>
            <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;">Scheme & Status</div>
            <div style="font-size:1.1rem;font-weight:700;color:#60a5fa;margin-top:2px;">${app.scheme_name}</div>
            <div style="color:var(--text-secondary);font-size:12px;margin-top:2px;">Current Status: <strong>${app.status}</strong></div>
          </div>
        </div>

        <div style="background:var(--bg-card);padding:1rem;border-radius:6px;border:1px solid var(--border-subtle);">
          <div style="font-size:13px;font-weight:700;color:#f1f5f9;margin-bottom:8px;">Traceable Three-Stage Verification Audit</div>
          
          <div style="display:flex;flex-direction:column;gap:8px;font-size:12px;">
            <div style="padding:8px 12px;background:rgba(255,255,255,0.03);border-radius:4px;border-left:3px solid ${s1.status === 'PASSED' ? '#10b981' : '#ef4444'};">
              <strong>Stage 1 — Initial Validation:</strong> ${s1.status || 'PENDING'} 
              <div style="color:var(--text-muted);margin-top:2px;">${s1.summary || 'Required attributes and scheme documents verified.'} (Timestamp: ${s1.timestamp || 'N/A'})</div>
            </div>

            <div style="padding:8px 12px;background:rgba(255,255,255,0.03);border-radius:4px;border-left:3px solid ${s2.status === 'PASSED' ? '#10b981' : '#f59e0b'};">
              <strong>Stage 2 — Consistency Verification:</strong> ${s2.status || 'PENDING'}
              <div style="color:var(--text-muted);margin-top:2px;">${s2.summary || 'Cross-attribute consistency evaluated against document proofs.'} (Timestamp: ${s2.timestamp || 'N/A'})</div>
            </div>

            <div style="padding:8px 12px;background:rgba(255,255,255,0.03);border-radius:4px;border-left:3px solid ${s3.governor_escalation_required ? '#ef4444' : '#10b981'};">
              <strong>Stage 3 — Final Verification & Escalation:</strong> ${s3.final_outcome || 'CLEARED'}
              <div style="color:var(--text-muted);margin-top:2px;">${s3.recommended_action || 'Approved for welfare entitlement processing.'}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    modal.classList.add("open");
  }

  async function showGovernorEscalationActionModal(escId) {
    const modal = document.getElementById("dossier-modal");
    const title = document.getElementById("modal-dossier-title");
    const body = document.getElementById("modal-dossier-body");
    if (!modal || !title || !body) return;

    title.innerHTML = `Loading Escalation Case ESC-${escId}...`;
    modal.classList.add("open");

    try {
      const data = await APIClient.getGovernorEscalationDetail(escId);
      const e = data.escalation;

      title.innerHTML = `Governor-Level Case File: <strong>ESC-${e.id} (${e.application_number})</strong>`;

      const history = e.verification_history || {};
      const auditTrail = e.audit_trail || [];

      const auditRows = auditTrail.map(a => `
        <div style="padding:6px 10px;background:rgba(255,255,255,0.02);border-radius:4px;margin-bottom:4px;font-size:11.5px;">
          <div style="display:flex;justify-content:space-between;color:var(--text-muted);">
            <span><strong>${a.action}</strong> by <em>${a.actor || a.officer || 'System'}</em></span>
            <span>${new Date(a.timestamp).toLocaleString()}</span>
          </div>
          <div style="color:#cbd5e1;margin-top:2px;">${a.notes || a.outcome || ''}</div>
        </div>
      `).join("");

      body.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:1.25rem;">
          <!-- Discrepancy Alert Banner -->
          <div style="padding:1rem;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.3);border-radius:6px;">
            <div style="color:#fbbf24;font-weight:700;font-size:13px;display:flex;align-items:center;gap:6px;">
              <span>⚠ Unresolved Consistency Indicator Detected</span>
            </div>
            <div style="color:#fef3c7;font-size:12.5px;margin-top:4px;">
              ${e.escalation_reason}
            </div>
          </div>

          <!-- Case Details Grid -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;background:var(--bg-card);padding:1rem;border-radius:6px;border:1px solid var(--border-subtle);font-size:12px;">
            <div>
              <div style="color:var(--text-muted);">Citizen Applicant:</div>
              <div style="font-weight:700;font-size:13px;color:#f1f5f9;">${e.citizen_name}</div>
              <div style="color:var(--text-secondary);margin-top:2px;">District: ${e.district}, State: ${e.state}</div>
            </div>
            <div>
              <div style="color:var(--text-muted);">Target Welfare Scheme:</div>
              <div style="font-weight:700;font-size:13px;color:#60a5fa;">${e.scheme_name}</div>
              <div style="color:var(--text-secondary);margin-top:2px;">Current Status: <strong>${e.status}</strong></div>
            </div>
          </div>

          <!-- Audit Trail Log -->
          <div style="background:var(--bg-card);padding:1rem;border-radius:6px;border:1px solid var(--border-subtle);">
            <div style="font-size:12px;font-weight:700;color:#f1f5f9;margin-bottom:6px;">Audit Trail & Status History</div>
            <div style="max-height:120px;overflow-y:auto;">
              ${auditRows || '<div style="color:var(--text-muted);font-size:11px;">Initial escalation event recorded.</div>'}
            </div>
          </div>

          <!-- Official Officer Review Decision Form -->
          <div style="background:rgba(30,46,79,0.5);border:1px solid rgba(59,130,246,0.3);padding:1.25rem;border-radius:6px;">
            <div style="font-size:13px;font-weight:700;color:#93c5fd;margin-bottom:8px;">Authorized Government Officer Determination</div>
            <div style="font-size:11px;color:var(--text-muted);margin-bottom:12px;">
              Record authoritative finding. Outcome updates both the Governor Demonstration Escalation record and the live citizen application.
            </div>

            <div style="margin-bottom:10px;">
              <label style="display:block;font-size:11.5px;color:var(--text-secondary);margin-bottom:4px;font-weight:600;">Official Outcome Decision:</label>
              <select id="officer-decision-action" class="filter-select" style="width:100%;padding:8px;background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:4px;color:#fff;">
                <option value="Approve with Waiver">Approve with Official Waiver (Discrepancy Verified & Cleared)</option>
                <option value="Request Rectification">Request Citizen Rectification (Notify applicant to upload revised certificate)</option>
                <option value="Reject">Reject Benefit Claim (Ineligible under scheme criteria)</option>
              </select>
            </div>

            <div style="margin-bottom:12px;">
              <label style="display:block;font-size:11.5px;color:var(--text-secondary);margin-bottom:4px;font-weight:600;">Officer Review Notes & Evidence Justification:</label>
              <textarea id="officer-decision-notes" rows="3" style="width:100%;padding:8px;background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:4px;color:#fff;font-family:inherit;font-size:12px;" placeholder="Enter specific audit remarks and justification for official record..."></textarea>
            </div>

            <div style="display:flex;justify-content:flex-end;gap:10px;">
              <button class="btn btn-secondary" onclick="App.closeModal()" style="padding:6px 14px;">Cancel</button>
              <button class="btn btn-primary" id="btn-submit-officer-decision" onclick="App.submitOfficerEscalationDecision(${escId})" style="padding:6px 16px;background:#2563eb;color:#fff;font-weight:600;">
                Submit Determination & Log Audit
              </button>
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      console.error("Error fetching escalation case:", err);
      body.innerHTML = `<div style="color:#ef4444;padding:1rem;">Error fetching escalation case details: ${err.message}</div>`;
    }
  }

  async function submitOfficerEscalationDecision(escId) {
    const actionSelect = document.getElementById("officer-decision-action");
    const notesText = document.getElementById("officer-decision-notes");
    const submitBtn = document.getElementById("btn-submit-officer-decision");

    const action = actionSelect?.value || "Approve with Waiver";
    const notes = notesText?.value?.trim() || `Officer verified case and recorded outcome: ${action}.`;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Recording Decision...";
    }

    try {
      const officerName = localStorage.getItem("xbi_gov_officer_name") || "Senior Evaluation Officer";
      const result = await APIClient.submitGovernorEscalationAction(escId, action, notes, officerName);

      alert(`Official determination recorded: ${action}. Underlying application status updated.`);
      closeModal();
      await loadGovernorEscalations();
      await loadCitizenSubmissions();
    } catch (err) {
      alert(`Failed recording officer determination: ${err.message}`);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Determination & Log Audit";
      }
    }
  }

  // ============================================================================
  // DOSSIER MODALS
  // ============================================================================
  async function showDistrictDossier(districtItem) {
    let d = districtItem;
    if (!d.mgnrega_context) {
      try {
        const full = await APIClient.getDistrictDetail(d.state, d.district);
        d = full.district_profile || d;
      } catch (e) {
        console.warn("Could not fetch full dossier:", e);
      }
    }

    const modal = document.getElementById("dossier-modal");
    const title = document.getElementById("modal-dossier-title");
    const body = document.getElementById("modal-dossier-body");

    title.textContent = `District Intelligence Dossier: ${d.district}, ${d.state}`;

    body.innerHTML = `
      <div class="lineage-banner">
        <div>Demographic Denominator: <strong>Census 2011 Decennial Record</strong> | Rural Benchmark: <strong>MGNREGA Baseline</strong></div>
        <span class="status-badge ${d.intelligence_status === 'POTENTIAL_LOW_REACH' ? 'low-reach' : 'high-reach'}">${d.intelligence_status}</span>
      </div>

      <div class="dossier-grid">
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Applications per 10,000 Population</span>
          <span class="dossier-metric-val" style="color:#60a5fa;">${d.applications_per_10000_population.toFixed(2)} / 10k</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Total Applications Intake</span>
          <span class="dossier-metric-val">${fmtNum(d.application_count)} apps (${fmtNum(d.unique_applicants)} unique)</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Census 2011 Baseline Population</span>
          <span class="dossier-metric-val">${fmtNum(d.population_2011)}</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Census Literacy Rate</span>
          <span class="dossier-metric-val">${d.literacy_rate.toFixed(1)}%</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Workforce / Agri-Workforce Indicator</span>
          <span class="dossier-metric-val">${d.workforce_indicator.toFixed(1)}% / ${d.agriculture_workforce_indicator.toFixed(1)}%</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Verification Issue Rate</span>
          <span class="dossier-metric-val" style="color:#f87171;">${d.verification_issue_rate.toFixed(1)}%</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Duplicate Application Rate</span>
          <span class="dossier-metric-val" style="color:#fbbf24;">${d.duplicate_rate.toFixed(1)}%</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Average Benefit Entitlement</span>
          <span class="dossier-metric-val" style="color:#34d399;">${fmtINR(d.average_benefit_amount, false)}</span>
        </div>
      </div>

      <div style="font-weight:700;font-size:13px;color:#fff;margin-top:6px;">MGNREGA Rural Labor Benchmark Context:</div>
      <div class="dossier-grid">
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Generated Person Days</span>
          <span class="dossier-metric-val">${fmtNum(d.mgnrega_context?.mgnrega_person_days || 0)} days</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Public Works Expenditure</span>
          <span class="dossier-metric-val">₹${fmtNum(d.mgnrega_context?.mgnrega_expenditure || 0)} Lakhs</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Registered Active Workers</span>
          <span class="dossier-metric-val">${fmtNum(d.mgnrega_context?.mgnrega_workers || 0)}</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Women Worker Participation</span>
          <span class="dossier-metric-val" style="color:#c084fc;">${(d.mgnrega_context?.mgnrega_women_participation || 0).toFixed(1)}%</span>
        </div>
      </div>
    `;

    modal.classList.add("active");
  }

  async function showSchemeDossier(scheme) {
    const modal = document.getElementById("dossier-modal");
    const title = document.getElementById("modal-dossier-title");
    const body = document.getElementById("modal-dossier-body");

    title.textContent = `Scheme Policy & Reach Dossier: ${scheme.scheme_name} (${scheme.scheme_id})`;

    body.innerHTML = `
      <div class="lineage-banner">
        <div>Welfare Architecture: <strong>National Public Program</strong> | Code: <code>${scheme.scheme_id}</code></div>
      </div>

      <div class="dossier-grid">
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Application Intake Volume</span>
          <span class="dossier-metric-val" style="color:#60a5fa;">${fmtNum(scheme.application_count)} (${scheme.application_share}% share)</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Unique Beneficiaries</span>
          <span class="dossier-metric-val">${fmtNum(scheme.unique_applicants)} citizens</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Mean Benefit Entitlement</span>
          <span class="dossier-metric-val" style="color:#34d399;">${fmtINR(scheme.average_benefit_amount, false)}</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Median Benefit Entitlement</span>
          <span class="dossier-metric-val">${fmtINR(scheme.median_benefit_amount, false)}</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Gender Distribution</span>
          <span class="dossier-metric-val">${scheme.female_share}% Female / ${scheme.male_share}% Male</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Duplicate Application Rate</span>
          <span class="dossier-metric-val" style="color:#fbbf24;">${scheme.duplicate_rate}%</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Verification Issue Rate</span>
          <span class="dossier-metric-val" style="color:#f87171;">${scheme.verification_issue_rate}%</span>
        </div>
        <div class="dossier-metric-item">
          <span class="dossier-metric-label">Caseworker Review Signal Rate</span>
          <span class="dossier-metric-val">${scheme.review_signal_rate}%</span>
        </div>
      </div>

      <div style="font-weight:700;font-size:13px;color:#fff;margin-top:6px;">Statutory Eligibility Criteria Matrix:</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <span class="badge-tag ${scheme.eligibility_income_flag ? 'badge-census' : 'badge-synthetic'}">Income Limit Enforced: ${scheme.eligibility_income_flag ? 'YES' : 'NO'}</span>
        <span class="badge-tag ${scheme.eligibility_age_flag ? 'badge-census' : 'badge-synthetic'}">Age Cutoff Mandated: ${scheme.eligibility_age_flag ? 'YES' : 'NO'}</span>
        <span class="badge-tag ${scheme.eligibility_social_category_flag ? 'badge-census' : 'badge-synthetic'}">Social Category Targeting: ${scheme.eligibility_social_category_flag ? 'YES' : 'NO'}</span>
        <span class="badge-tag ${scheme.eligibility_landholding_flag ? 'badge-census' : 'badge-synthetic'}">Landholding Criterion: ${scheme.eligibility_landholding_flag ? 'YES' : 'NO'}</span>
      </div>
    `;

    modal.classList.add("active");
  }

  async function showCaseDossier(applicationId) {
    const modal = document.getElementById("dossier-modal");
    const title = document.getElementById("modal-dossier-title");
    const body = document.getElementById("modal-dossier-body");

    title.textContent = `Caseworker Review Dossier: Application ${applicationId}`;

    showLoading("modal-dossier-body");
    modal.classList.add("active");

    try {
      const data = await APIClient.getReviewDetail(applicationId);
      const app = data.application || {};

      body.innerHTML = `
        <div class="lineage-banner warning-mode">
          <div>Human-in-the-Loop Mandate: <strong>Responsible AI Caseworker Review Required</strong>. Automated adverse action prohibited.</div>
          <span class="priority-badge ${app.priority_tier}">${app.priority_tier}</span>
        </div>

        <div class="dossier-grid">
          <div class="dossier-metric-item">
            <span class="dossier-metric-label">Applicant ID</span>
            <span class="dossier-metric-val">${app.applicant_id}</span>
          </div>
          <div class="dossier-metric-item">
            <span class="dossier-metric-label">Scheme</span>
            <span class="dossier-metric-val">${app.scheme_name} (${app.scheme_id})</span>
          </div>
          <div class="dossier-metric-item">
            <span class="dossier-metric-label">Location</span>
            <span class="dossier-metric-val">${app.district}, ${app.state}</span>
          </div>
          <div class="dossier-metric-item">
            <span class="dossier-metric-label">Entitlement Claim Amount</span>
            <span class="dossier-metric-val" style="color:#34d399;">${fmtINR(app.benefit_amount, false)}</span>
          </div>
          <div class="dossier-metric-item">
            <span class="dossier-metric-label">Declared vs Verified Income</span>
            <span class="dossier-metric-val">₹${fmtNum(app.declared_income)} / ₹${fmtNum(app.verified_income)}</span>
          </div>
          <div class="dossier-metric-item">
            <span class="dossier-metric-label">Anomaly Score</span>
            <span class="dossier-metric-val" style="color:#fbbf24;">${(app.anomaly_score * 100).toFixed(1)}%</span>
          </div>
        </div>

        <div style="font-weight:700;font-size:13px;color:#fff;margin-top:6px;">Empirical Trigger Reason Codes:</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${(app.reason_codes || ["Verification discrepancy noted"]).map(r => `<span class="badge-tag badge-synthetic">${r}</span>`).join("")}
        </div>
      `;
    } catch (err) {
      showError("modal-dossier-body", err);
    }
  }

  function closeModal() {
    document.getElementById("dossier-modal").classList.remove("active");
  }

  // ============================================================================
  // GLOBAL FILTER EVENT LISTENERS
  // ============================================================================
  function initFilters() {
    // State Filter
    const stateSelect = document.getElementById("filter-state");
    if (stateSelect) {
      stateSelect.addEventListener("change", e => {
        state.selectedState = e.target.value;
        updateActiveFilterBadge();
        loadCurrentSection();
      });
    }

    // Scheme Filter
    const schemeSelect = document.getElementById("filter-scheme");
    if (schemeSelect) {
      schemeSelect.addEventListener("change", e => {
        state.selectedScheme = e.target.value;
        updateActiveFilterBadge();
        loadCurrentSection();
      });
    }

    // Status Filter
    const statusSelect = document.getElementById("filter-status");
    if (statusSelect) {
      statusSelect.addEventListener("change", e => {
        state.selectedStatus = e.target.value;
        updateActiveFilterBadge();
        loadCurrentSection();
      });
    }

    // Reset Filters Button
    const resetBtn = document.getElementById("btn-reset-filters");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.selectedState = "ALL";
        state.selectedScheme = "ALL";
        state.selectedStatus = "ALL";
        state.insightCategory = "ALL";

        if (stateSelect) stateSelect.value = "ALL";
        if (schemeSelect) schemeSelect.value = "ALL";
        if (statusSelect) statusSelect.value = "ALL";

        updateActiveFilterBadge();
        loadCurrentSection();
      });
    }

    // Insights Category Filter Buttons
    document.querySelectorAll(".insight-cat-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".insight-cat-btn").forEach(b => b.classList.remove("btn-primary"));
        btn.classList.add("btn-primary");
        state.insightCategory = btn.getAttribute("data-cat");
        loadInsights();
      });
    });

    // Review Queue Priority Filter
    const reviewFilter = document.getElementById("review-priority-filter");
    if (reviewFilter) {
      reviewFilter.addEventListener("change", () => loadReviewQueue(1));
    }
  }

  function updateActiveFilterBadge() {
    let count = 0;
    if (state.selectedState !== "ALL") count++;
    if (state.selectedScheme !== "ALL") count++;
    if (state.selectedStatus !== "ALL") count++;

    const badge = document.getElementById("active-filter-badge");
    if (badge) {
      if (count > 0) {
        badge.style.display = "inline-flex";
        badge.textContent = `${count} Active Filter${count > 1 ? 's' : ''}`;
      } else {
        badge.style.display = "none";
      }
    }
  }

  // ============================================================================
  // APP INITIALIZATION
  // ============================================================================
  async function init() {
    console.log("[XBI-Gov BI Platform] Initializing...");

    // Wire up sidebar navigation
    document.querySelectorAll(".nav-item").forEach(item => {
      item.addEventListener("click", e => {
        e.preventDefault();
        const view = item.getAttribute("data-view");
        if (view) switchView(view);
      });
    });

    // Wire up modal close handlers
    document.getElementById("btn-close-modal")?.addEventListener("click", closeModal);
    document.getElementById("dossier-modal")?.addEventListener("click", e => {
      if (e.target.id === "dossier-modal") closeModal();
    });

    // Wire up refresh buttons for citizen intake & governor escalation queue
    document.getElementById("btn-refresh-citizen-apps")?.addEventListener("click", loadCitizenSubmissions);
    document.getElementById("btn-refresh-escalations")?.addEventListener("click", loadGovernorEscalations);

    // Read Officer Identity from URL parameters or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const tokenParam = urlParams.get("officer_token");
    const nameParam = urlParams.get("officer_name");
    const deptParam = urlParams.get("officer_dept");

    if (tokenParam) localStorage.setItem("xbi_gov_officer_token", tokenParam);
    if (nameParam) localStorage.setItem("xbi_gov_officer_name", nameParam);
    if (deptParam) localStorage.setItem("xbi_gov_officer_dept", deptParam);

    const activeOfficerName = localStorage.getItem("xbi_gov_officer_name") || "Senior Reviewer";
    const officerDisplayEl = document.getElementById("officer-name-display");
    if (officerDisplayEl) {
      officerDisplayEl.textContent = `Gov Officer: ${activeOfficerName}`;
    }

    // Wire up filters
    initFilters();

    // Check API Health
    try {
      const healthRes = await fetch("http://127.0.0.1:5000/health");
      if (healthRes.ok) {
        document.getElementById("api-status-dot")?.classList.remove("offline");
        const statusText = document.getElementById("api-status-text");
        if (statusText) statusText.textContent = "Online | 127.0.0.1:5000";
      }
    } catch (e) {
      console.warn("API health check failed:", e);
      document.getElementById("api-status-dot")?.classList.add("offline");
      const statusText = document.getElementById("api-status-text");
      if (statusText) statusText.textContent = "API Server Connecting...";
    }

    // Load initial section based on URL hash if provided
    const hash = window.location.hash.replace("#", "");
    if (hash && ["citizen-submissions", "governor-escalations", "overview", "regional", "schemes", "financial", "verification", "trends", "insights", "data-quality", "review-queue"].includes(hash)) {
      switchView(hash);
    } else {
      switchView("overview");
    }
  }

  return {
    init,
    switchView,
    showDistrictDossier,
    showDistrictDossierByName(stateName, distName) {
      const item = state.regional?.districts?.find(d => d.district === distName && d.state === stateName);
      if (item) showDistrictDossier(item);
      else showDistrictDossier({ state: stateName, district: distName, applications_per_10000_population: 0, application_count: 0, population_2011: 0, literacy_rate: 0, workforce_indicator: 0, agriculture_workforce_indicator: 0, verification_issue_rate: 0, duplicate_rate: 0, average_benefit_amount: 0, intelligence_status: "NORMAL_REACH" });
    },
    showSchemeDossier,
    showSchemeDossierById(schId) {
      const sch = state.schemes?.schemes?.find(s => s.scheme_id === schId);
      if (sch) showSchemeDossier(sch);
    },
    showCaseDossier,
    showLiveApplicationDossier,
    showGovernorEscalationActionModal,
    submitOfficerEscalationDecision,
    closeModal
  };
})();

document.addEventListener("DOMContentLoaded", App.init);
