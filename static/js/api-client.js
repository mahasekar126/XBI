/**
 * XBI-Gov Government Intelligence API Client
 * Centralized, cached, contract-compliant data consumer for Step 8 & Step 10 endpoints.
 */

const APIClient = (function () {
  const BASE_URL = window.location.origin.includes("5000") 
    ? "" 
    : "http://127.0.0.1:5000";

  const cache = new Map();

  function getActiveOfficerToken() {
    const urlParams = new URLSearchParams(window.location.search);
    const fromUrl = urlParams.get("officer_token");
    if (fromUrl) {
      localStorage.setItem("xbi_gov_officer_token", fromUrl);
      return fromUrl;
    }
    return localStorage.getItem("xbi_gov_officer_token") || "";
  }

  async function request(endpoint, params = {}, useCache = true) {
    const url = new URL(BASE_URL + endpoint, window.location.origin);
    Object.keys(params).forEach(k => {
      if (params[k] !== undefined && params[k] !== null && params[k] !== "") {
        url.searchParams.append(k, params[k]);
      }
    });

    const cacheKey = url.toString();
    if (useCache && cache.has(cacheKey)) {
      return cache.get(cacheKey);
    }

    try {
      const token = getActiveOfficerToken();
      const headers = { "Accept": "application/json" };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(url.toString(), {
        method: "GET",
        headers: headers
      });

      if (!response.ok) {
        throw new Error(`API returned HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      if (useCache) {
        cache.set(cacheKey, data);
      }
      return data;
    } catch (err) {
      console.error(`[APIClient Error] Failed fetching ${endpoint}:`, err);
      throw err;
    }
  }

  return {
    clearCache() {
      cache.clear();
      console.log("[APIClient] Cache invalidated.");
    },

    // 1. Executive
    async getOverview() {
      const res = await request("/api/government/overview");
      return res.data || res;
    },

    async getKpis() {
      return await request("/api/government/kpis");
    },

    // 2. Regional
    async getRegional(state = "", status = "") {
      const params = {};
      if (state && state !== "ALL") params.state = state;
      if (status && status !== "ALL") params.status = status;
      return await request("/api/government/regional", params, false);
    },

    async getDistrictDetail(state, district) {
      return await request(`/api/government/regional/${encodeURIComponent(state)}/${encodeURIComponent(district)}`);
    },

    async getLowReach() {
      return await request("/api/government/low-reach");
    },

    // 3. Schemes
    async getSchemes() {
      return await request("/api/government/schemes");
    },

    async getSchemeDetail(schemeId) {
      return await request(`/api/government/schemes/${encodeURIComponent(schemeId)}`);
    },

    // 4. Verification
    async getVerification() {
      return await request("/api/government/verification");
    },

    // 5. Financial
    async getFinancial() {
      return await request("/api/government/financial");
    },

    // 6. Insights
    async getInsights(category = "") {
      const params = {};
      if (category && category !== "ALL") params.category = category;
      return await request("/api/government/insights", params, false);
    },

    // 7. Fairness & Governance
    async getFairness() {
      return await request("/api/government/fairness");
    },

    async getGovernance() {
      return await request("/api/government/governance");
    },

    // 8. Trends
    async getTrends() {
      const res = await request("/api/government/trends");
      return res.data || res;
    },

    // 9. Review Queue
    async getReviewQueue(params = {}) {
      return await request("/api/government/review-queue", params, false);
    },

    async getReviewDetail(applicationId) {
      return await request(`/api/government/review-queue/${encodeURIComponent(applicationId)}`);
    },

    // 10. Anomalies
    async getAnomalies(params = {}) {
      return await request("/api/government/anomalies", params, false);
    },

    async getAnomalyDetail(applicationId) {
      return await request(`/api/government/anomalies/${encodeURIComponent(applicationId)}`);
    },

    // 11. EDA Visualizations & Data Quality
    async getEDA() {
      const res = await request("/api/government/eda");
      return res.data || res;
    },

    async getQuality() {
      const res = await request("/api/government/quality");
      return res.data || res;
    },

    // 12. Real-Time Citizen Ingestion & Governor Escalations
    async getLiveCitizenApplications() {
      return await request("/api/government/citizen-applications", {}, false);
    },

    async getGovernorEscalations() {
      return await request("/api/government/escalations", {}, false);
    },

    async getGovernorEscalationDetail(id) {
      return await request(`/api/government/escalations/${id}`, {}, false);
    },

    async submitGovernorEscalationAction(id, action, notes, officerName) {
      const token = getActiveOfficerToken();
      const headers = { 
        "Content-Type": "application/json",
        "Accept": "application/json" 
      };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${BASE_URL}/api/government/escalations/${id}/action`, {
        method: "POST",
        headers: headers,
        body: JSON.stringify({
          action: action,
          officer_notes: notes,
          reviewed_by: officerName || "Senior Evaluation Officer"
        })
      });
      return await res.json();
    },

    getActiveOfficerToken
  };
})();

