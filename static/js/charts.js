/**
 * XBI-Gov High-Performance Business Intelligence Chart Orchestrator
 * Built on Apache ECharts with Indian Rupee formatting, responsive listeners, and drilldown hooks.
 */

const GovCharts = (function () {
  const chartInstances = {};

  // Custom Color Palette for Senior Government BI
  const PALETTE = {
    govBlue: "#2563eb",
    blueLight: "#3b82f6",
    emerald: "#10b981",
    emeraldLight: "#34d399",
    amber: "#f59e0b",
    amberLight: "#fbbf24",
    rose: "#ef4444",
    roseLight: "#f87171",
    cyan: "#06b6d4",
    purple: "#8b5cf6",
    indigo: "#6366f1",
    textPrimary: "#f8fafc",
    textMuted: "#8494b2",
    textDim: "#546482",
    gridBorder: "#1e2e4f",
    cardBg: "#121e36",
    tooltipBg: "#0f172a"
  };

  // State Color Map for consistency across charts
  const STATE_COLORS = {
    "Andhra Pradesh": "#3b82f6",
    "Bihar": "#f59e0b",
    "Gujarat": "#10b981",
    "Karnataka": "#8b5cf6",
    "Madhya Pradesh": "#ef4444",
    "Maharashtra": "#06b6d4",
    "Odisha": "#ec4899",
    "Rajasthan": "#f97316",
    "Tamil Nadu": "#14b8a6",
    "Uttar Pradesh": "#6366f1"
  };

  // Indian Rupee & Number Formatting Helpers
  function formatINR(val, compact = true) {
    if (val === null || val === undefined || isNaN(val)) return "₹0";
    const num = Number(val);
    if (!compact) {
      return "₹" + num.toLocaleString("en-IN", { maximumFractionDigits: 2 });
    }
    if (Math.abs(num) >= 10000000) {
      return "₹" + (num / 10000000).toFixed(2) + " Cr";
    }
    if (Math.abs(num) >= 100000) {
      return "₹" + (num / 100000).toFixed(2) + " Lakh";
    }
    if (Math.abs(num) >= 1000) {
      return "₹" + (num / 1000).toFixed(1) + " K";
    }
    return "₹" + num.toFixed(0);
  }

  function formatNumber(num) {
    if (num === null || num === undefined || isNaN(num)) return "0";
    return Number(num).toLocaleString("en-IN");
  }

  function getBaseOptions() {
    return {
      textStyle: { fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" },
      tooltip: {
        backgroundColor: PALETTE.tooltipBg,
        borderColor: PALETTE.gridBorder,
        borderWidth: 1,
        textStyle: { color: PALETTE.textPrimary, fontSize: 12 },
        padding: [10, 14],
        confine: true
      },
      grid: {
        top: 45,
        left: 55,
        right: 25,
        bottom: 45,
        containLabel: true
      }
    };
  }

  function initChart(domId) {
    const el = document.getElementById(domId);
    if (!el) {
      console.warn(`[GovCharts] DOM Element #${domId} not found.`);
      return null;
    }
    if (chartInstances[domId]) {
      chartInstances[domId].dispose();
    }
    const chart = echarts.init(el);
    chartInstances[domId] = chart;
    return chart;
  }

  // Handle auto-resize on all chart instances
  window.addEventListener("resize", () => {
    Object.values(chartInstances).forEach(c => {
      if (c && !c.isDisposed()) c.resize();
    });
  });

  return {
    formatINR,
    formatNumber,
    PALETTE,
    STATE_COLORS,

    resizeAll() {
      setTimeout(() => {
        Object.values(chartInstances).forEach(c => {
          if (c && !c.isDisposed()) c.resize();
        });
      }, 100);
    },

    dispose(domId) {
      if (chartInstances[domId]) {
        chartInstances[domId].dispose();
        delete chartInstances[domId];
      }
    },

    // ==========================================================================
    // SECTION A: GOVERNMENT OVERVIEW CHARTS
    // ==========================================================================

    renderOverviewFunnel(domId, funnelData) {
      const chart = initChart(domId);
      if (!chart || !funnelData) return;

      const data = funnelData.map((item) => {
        let color = PALETTE.blueLight;
        if (item.stage === "ALL_VERIFICATIONS_PASSED") color = PALETTE.emerald;
        if (item.stage === "REVIEW_QUEUE") color = PALETTE.amber;
        return {
          value: item.percentage,
          count: item.count,
          name: item.stage.replace(/_/g, " "),
          itemStyle: { color: color }
        };
      });

      const option = {
        ...getBaseOptions(),
        tooltip: {
          trigger: "item",
          formatter: params => `
            <div style="font-weight:700; margin-bottom:4px;">${params.name}</div>
            <div>Volume: <b style="color:#60a5fa">${formatNumber(params.data.count)}</b> applications</div>
            <div>Stage Conversion: <b style="color:#34d399">${params.value.toFixed(1)}%</b></div>
          `
        },
        series: [{
          type: "funnel",
          left: "8%",
          top: 25,
          bottom: 25,
          width: "84%",
          min: 0,
          max: 100,
          minSize: "15%",
          maxSize: "100%",
          sort: "descending",
          gap: 4,
          label: {
            show: true,
            position: "inside",
            formatter: "{b}: {c}%",
            color: "#ffffff",
            fontWeight: 600,
            fontSize: 12
          },
          itemStyle: {
            borderColor: PALETTE.cardBg,
            borderWidth: 2
          },
          emphasis: {
            label: { fontSize: 13, fontWeight: 700 }
          },
          data: data
        }]
      };
      chart.setOption(option);
    },

    renderOverviewSchemeDemandOutlay(domId, schemes, finSchemes) {
      const chart = initChart(domId);
      if (!chart || !schemes) return;

      const finMap = {};
      if (finSchemes) {
        finSchemes.forEach(f => { finMap[f.scheme_id] = f.total; });
      }

      const names = schemes.map(s => s.scheme_name);
      const apps = schemes.map(s => s.application_count);
      const outlays = schemes.map(s => ((finMap[s.scheme_id] || 0) / 10000000).toFixed(2)); // in Cr

      const option = {
        ...getBaseOptions(),
        legend: {
          data: ["Applications (Intake)", "Total Entitlement Outlay (₹ Cr)"],
          textStyle: { color: PALETTE.textSecondary },
          top: 0
        },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            let res = `<div style="font-weight:700;margin-bottom:4px;">${params[0].axisValue}</div>`;
            params.forEach(p => {
              const val = p.seriesName.includes("₹") ? `₹${p.value} Cr` : `${formatNumber(p.value)} apps`;
              res += `<div style="display:flex;justify-content:space-between;gap:12px;">
                <span>${p.marker} ${p.seriesName}:</span>
                <b style="color:${p.color}">${val}</b>
              </div>`;
            });
            return res;
          }
        },
        xAxis: [{
          type: "category",
          data: names,
          axisLabel: {
            color: PALETTE.textMuted,
            rotate: 28,
            interval: 0,
            fontSize: 11
          },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        }],
        yAxis: [
          {
            type: "value",
            name: "Applications",
            nameTextStyle: { color: PALETTE.textMuted },
            axisLabel: { color: PALETTE.textMuted },
            splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
          },
          {
            type: "value",
            name: "Outlay (₹ Cr)",
            nameTextStyle: { color: PALETTE.textMuted },
            axisLabel: { color: PALETTE.textMuted, formatter: "₹{value} Cr" },
            splitLine: { show: false }
          }
        ],
        series: [
          {
            name: "Applications (Intake)",
            type: "bar",
            data: apps,
            itemStyle: { color: PALETTE.govBlue, borderRadius: [4, 4, 0, 0] }
          },
          {
            name: "Total Entitlement Outlay (₹ Cr)",
            type: "line",
            yAxisIndex: 1,
            data: outlays,
            symbolSize: 8,
            lineStyle: { width: 3, color: PALETTE.emeraldLight },
            itemStyle: { color: PALETTE.emeraldLight }
          }
        ]
      };
      chart.setOption(option);
    },

    renderOverviewBenefitBands(domId, bands) {
      const chart = initChart(domId);
      if (!chart || !bands) return;

      const bandNames = bands.map(b => b.band);
      const appShare = bands.map(b => b.share_percentage);
      const totalAmount = bands.map(b => ((b.total_benefit_amount) / 10000000).toFixed(2));

      const option = {
        ...getBaseOptions(),
        legend: {
          data: ["Applicant Share (%)", "Total Outlay (₹ Cr)"],
          textStyle: { color: PALETTE.textSecondary },
          top: 0
        },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            let res = `<div style="font-weight:700;margin-bottom:4px;">${params[0].axisValue}</div>`;
            params.forEach(p => {
              const val = p.seriesName.includes("₹") ? `₹${p.value} Cr` : `${p.value}%`;
              res += `<div>${p.marker} ${p.seriesName}: <b>${val}</b></div>`;
            });
            return res;
          }
        },
        xAxis: {
          type: "category",
          data: bandNames,
          axisLabel: { color: PALETTE.textSecondary, fontSize: 12 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        yAxis: [
          {
            type: "value",
            name: "Share (%)",
            max: 100,
            axisLabel: { color: PALETTE.textMuted, formatter: "{value}%" },
            splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
          },
          {
            type: "value",
            name: "Fiscal Outlay (₹ Cr)",
            axisLabel: { color: PALETTE.textMuted, formatter: "₹{value} Cr" },
            splitLine: { show: false }
          }
        ],
        series: [
          {
            name: "Applicant Share (%)",
            type: "bar",
            data: appShare,
            itemStyle: { color: PALETTE.blueLight, borderRadius: [4, 4, 0, 0] }
          },
          {
            name: "Total Outlay (₹ Cr)",
            type: "bar",
            yAxisIndex: 1,
            data: totalAmount,
            itemStyle: { color: PALETTE.cyan, borderRadius: [4, 4, 0, 0] }
          }
        ]
      };
      chart.setOption(option);
    },

    // ==========================================================================
    // SECTION B: REGIONAL INTELLIGENCE CHARTS
    // ==========================================================================

    renderRegionalRankings(domId, districts, onDistrictClick) {
      const chart = initChart(domId);
      if (!chart || !districts) return;

      const sorted = [...districts].sort((a, b) => a.applications_per_10000_population - b.applications_per_10000_population);
      const districtLabels = sorted.map(d => `${d.district} (${d.state})`);
      const reachValues = sorted.map(d => d.applications_per_10000_population);
      const colors = sorted.map(d => {
        if (d.intelligence_status === "HIGH_REACH") return PALETTE.emerald;
        if (d.intelligence_status === "POTENTIAL_LOW_REACH") return PALETTE.rose;
        return PALETTE.govBlue;
      });

      const option = {
        ...getBaseOptions(),
        grid: { top: 30, left: 160, right: 40, bottom: 25 },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            const idx = params[0].dataIndex;
            const item = sorted[idx];
            return `
              <div style="font-weight:700;margin-bottom:4px;">${item.district}, ${item.state}</div>
              <div>Reach Intensity: <b style="color:#60a5fa">${item.applications_per_10000_population} / 10k</b></div>
              <div>Intake Applications: <b>${formatNumber(item.application_count)}</b></div>
              <div>Census 2011 Population: <b>${formatNumber(item.population_2011)}</b></div>
              <div>Status: <b style="color:${item.intelligence_status === 'POTENTIAL_LOW_REACH' ? '#f87171' : '#34d399'}">${item.intelligence_status}</b></div>
              <div style="margin-top:4px;font-size:11px;color:#94a3b8;">Click bar to view full District Dossier</div>
            `;
          }
        },
        xAxis: {
          type: "value",
          name: "Applications per 10k Population",
          axisLabel: { color: PALETTE.textMuted },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        yAxis: {
          type: "category",
          data: districtLabels,
          axisLabel: { color: PALETTE.textSecondary, fontSize: 11 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        series: [{
          type: "bar",
          data: reachValues.map((v, i) => ({
            value: v,
            itemStyle: { color: colors[i], borderRadius: [0, 4, 4, 0] }
          })),
          label: {
            show: true,
            position: "right",
            formatter: "{c}",
            color: PALETTE.textMuted,
            fontSize: 10
          }
        }]
      };

      chart.setOption(option);
      if (onDistrictClick) {
        chart.off("click");
        chart.on("click", params => {
          const item = sorted[params.dataIndex];
          if (item) onDistrictClick(item);
        });
      }
    },

    renderLowReachComparison(domId, lowReachRegions, onDistrictClick) {
      const chart = initChart(domId);
      if (!chart || !lowReachRegions) return;

      const districts = lowReachRegions.map(r => `${r.district} (${r.state})`);
      const pops = lowReachRegions.map(r => (r.population_2011 / 1000000).toFixed(2));
      const apps = lowReachRegions.map(r => r.applications);

      const option = {
        ...getBaseOptions(),
        legend: {
          data: ["Census 2011 Population (Millions)", "Application Intake (Volume)"],
          textStyle: { color: PALETTE.textSecondary },
          top: 0
        },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            const idx = params[0].dataIndex;
            const r = lowReachRegions[idx];
            return `
              <div style="font-weight:700;margin-bottom:4px;">${r.district}, ${r.state} [LOW-REACH FLAG]</div>
              <div>Census 2011 Population: <b>${formatNumber(r.population_2011)}</b> (${pops[idx]} M)</div>
              <div>Total Applications: <b style="color:#f87171">${formatNumber(r.applications)}</b></div>
              <div>Reach Intensity: <b style="color:#fbbf24">${r.applications_per_10000_population} / 10k</b></div>
              <div style="margin-top:4px;font-size:11px;color:#94a3b8;">Threshold: Pop >= 5M & Reach < 0.50 per 10k</div>
            `;
          }
        },
        xAxis: {
          type: "category",
          data: districts,
          axisLabel: { color: PALETTE.textSecondary, rotate: 20, fontSize: 11 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        yAxis: [
          {
            type: "value",
            name: "Population (M)",
            axisLabel: { color: PALETTE.textMuted, formatter: "{value} M" },
            splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
          },
          {
            type: "value",
            name: "Applications",
            max: 400,
            axisLabel: { color: PALETTE.textMuted },
            splitLine: { show: false }
          }
        ],
        series: [
          {
            name: "Census 2011 Population (Millions)",
            type: "bar",
            data: pops,
            itemStyle: { color: PALETTE.cyan, borderRadius: [4, 4, 0, 0] }
          },
          {
            name: "Application Intake (Volume)",
            type: "line",
            yAxisIndex: 1,
            data: apps,
            symbolSize: 10,
            lineStyle: { width: 3, color: PALETTE.roseLight },
            itemStyle: { color: PALETTE.roseLight }
          }
        ]
      };

      chart.setOption(option);
      if (onDistrictClick) {
        chart.off("click");
        chart.on("click", params => {
          const item = lowReachRegions[params.dataIndex];
          if (item) onDistrictClick(item);
        });
      }
    },

    renderDemographicScatter(domId, districts, onDistrictClick) {
      const chart = initChart(domId);
      if (!chart || !districts) return;

      const scatterData = districts.map(d => [
        d.literacy_rate,
        d.applications_per_10000_population,
        d.mgnrega_context?.mgnrega_expenditure || 1000,
        d.district,
        d.state,
        d.population_2011,
        d.intelligence_status
      ]);

      const option = {
        ...getBaseOptions(),
        tooltip: {
          trigger: "item",
          formatter: params => {
            const [lit, reach, mgnExp, dist, st, pop, status] = params.value;
            return `
              <div style="font-weight:700;margin-bottom:4px;">${dist} (${st})</div>
              <div>Literacy Rate: <b>${lit.toFixed(1)}%</b></div>
              <div>Reach per 10k: <b style="color:#60a5fa">${reach.toFixed(2)}</b></div>
              <div>MGNREGA Expenditure: <b>₹${formatNumber(mgnExp)} Lakhs</b></div>
              <div>Census Population: <b>${formatNumber(pop)}</b></div>
              <div>Status: <b style="color:${status === 'POTENTIAL_LOW_REACH' ? '#f87171' : '#34d399'}">${status}</b></div>
              <div style="font-size:11px;color:#94a3b8;margin-top:4px;">Click bubble to open District Dossier</div>
            `;
          }
        },
        xAxis: {
          type: "value",
          name: "Census 2011 Literacy Rate (%)",
          min: 40,
          max: 95,
          axisLabel: { color: PALETTE.textMuted, formatter: "{value}%" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        yAxis: {
          type: "value",
          name: "Applications per 10k Pop",
          axisLabel: { color: PALETTE.textMuted },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        series: [{
          type: "scatter",
          symbolSize: data => Math.max(10, Math.min(36, Math.sqrt(data[2]) * 0.4)),
          data: scatterData,
          itemStyle: {
            color: params => STATE_COLORS[params.value[4]] || PALETTE.govBlue,
            opacity: 0.82,
            borderColor: "#ffffff",
            borderWidth: 1
          }
        }]
      };

      chart.setOption(option);
      if (onDistrictClick) {
        chart.off("click");
        chart.on("click", params => {
          const distName = params.value[3];
          const stName = params.value[4];
          const item = districts.find(d => d.district === distName && d.state === stName);
          if (item) onDistrictClick(item);
        });
      }
    },

    renderStatePerformanceMGNREGA(domId, statePerfData) {
      const chart = initChart(domId);
      if (!chart || !statePerfData) return;

      const states = statePerfData.map(s => s.state);
      const apps = statePerfData.map(s => s.applications);
      const expLakhs = statePerfData.map(s => s.mgnrega_expenditure_lakhs);

      const option = {
        ...getBaseOptions(),
        legend: {
          data: ["Applications Intake", "MGNREGA Public Works Exp (₹ Lakhs)"],
          textStyle: { color: PALETTE.textSecondary },
          top: 0
        },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            const idx = params[0].dataIndex;
            const item = statePerfData[idx];
            return `
              <div style="font-weight:700;margin-bottom:4px;">${item.state}</div>
              <div>Welfare Applications: <b style="color:#60a5fa">${formatNumber(item.applications)}</b></div>
              <div>MGNREGA Expenditure: <b style="color:#34d399">₹${formatNumber(item.mgnrega_expenditure_lakhs)} Lakhs</b></div>
              <div>Persondays Generated: <b>${formatNumber(item.mgnrega_persondays)} days</b></div>
            `;
          }
        },
        xAxis: {
          type: "category",
          data: states,
          axisLabel: { color: PALETTE.textSecondary, rotate: 22, fontSize: 11 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        yAxis: [
          {
            type: "value",
            name: "Applications",
            axisLabel: { color: PALETTE.textMuted },
            splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
          },
          {
            type: "value",
            name: "MGNREGA Exp (₹ Lakhs)",
            axisLabel: { color: PALETTE.textMuted, formatter: "₹{value}" },
            splitLine: { show: false }
          }
        ],
        series: [
          {
            name: "Applications Intake",
            type: "bar",
            data: apps,
            itemStyle: { color: PALETTE.govBlue, borderRadius: [4, 4, 0, 0] }
          },
          {
            name: "MGNREGA Public Works Exp (₹ Lakhs)",
            type: "line",
            yAxisIndex: 1,
            data: expLakhs,
            symbolSize: 8,
            lineStyle: { width: 3, color: PALETTE.emeraldLight },
            itemStyle: { color: PALETTE.emeraldLight }
          }
        ]
      };
      chart.setOption(option);
    },

    // ==========================================================================
    // SECTION C: SCHEME INTELLIGENCE CHARTS
    // ==========================================================================

    renderSchemeDemandRankings(domId, schemes, onSchemeClick) {
      const chart = initChart(domId);
      if (!chart || !schemes) return;

      const sorted = [...schemes].sort((a, b) => a.application_count - b.application_count);
      const names = sorted.map(s => s.scheme_name);
      const apps = sorted.map(s => s.application_count);
      const uniques = sorted.map(s => s.unique_applicants);

      const option = {
        ...getBaseOptions(),
        grid: { top: 35, left: 190, right: 35, bottom: 25 },
        legend: {
          data: ["Total Applications", "Unique Applicants"],
          textStyle: { color: PALETTE.textSecondary },
          top: 0
        },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            const idx = params[0].dataIndex;
            const sch = sorted[idx];
            return `
              <div style="font-weight:700;margin-bottom:4px;">${sch.scheme_name} (${sch.scheme_id})</div>
              <div>Total Applications: <b style="color:#60a5fa">${formatNumber(sch.application_count)}</b></div>
              <div>Unique Applicants: <b>${formatNumber(sch.unique_applicants)}</b></div>
              <div>Female Share: <b>${sch.female_share}%</b> | Male: <b>${sch.male_share}%</b></div>
              <div>Duplicate Rate: <b style="color:#fbbf24">${sch.duplicate_rate}%</b></div>
              <div style="font-size:11px;color:#94a3b8;margin-top:4px;">Click to view Scheme Policy Rules</div>
            `;
          }
        },
        xAxis: {
          type: "value",
          name: "Applications",
          axisLabel: { color: PALETTE.textMuted },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        yAxis: {
          type: "category",
          data: names,
          axisLabel: { color: PALETTE.textSecondary, fontSize: 11.5 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        series: [
          {
            name: "Total Applications",
            type: "bar",
            data: apps,
            itemStyle: { color: PALETTE.govBlue, borderRadius: [0, 4, 4, 0] }
          },
          {
            name: "Unique Applicants",
            type: "bar",
            data: uniques,
            itemStyle: { color: PALETTE.indigo, borderRadius: [0, 4, 4, 0] }
          }
        ]
      };

      chart.setOption(option);
      if (onSchemeClick) {
        chart.off("click");
        chart.on("click", params => {
          const sch = sorted[params.dataIndex];
          if (sch) onSchemeClick(sch);
        });
      }
    },

    renderSchemeBenefitMagnitude(domId, schemes) {
      const chart = initChart(domId);
      if (!chart || !schemes) return;

      const sorted = [...schemes].sort((a, b) => a.average_benefit_amount - b.average_benefit_amount);
      const names = sorted.map(s => s.scheme_name);
      const means = sorted.map(s => s.average_benefit_amount);
      const medians = sorted.map(s => s.median_benefit_amount);

      const option = {
        ...getBaseOptions(),
        grid: { top: 35, left: 190, right: 55, bottom: 25 },
        legend: {
          data: ["Mean Benefit Amount", "Median Benefit Amount"],
          textStyle: { color: PALETTE.textSecondary },
          top: 0
        },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            const idx = params[0].dataIndex;
            const sch = sorted[idx];
            return `
              <div style="font-weight:700;margin-bottom:4px;">${sch.scheme_name}</div>
              <div>Mean Benefit: <b style="color:#34d399">${formatINR(sch.average_benefit_amount, false)}</b></div>
              <div>Median Benefit: <b style="color:#60a5fa">${formatINR(sch.median_benefit_amount, false)}</b></div>
            `;
          }
        },
        xAxis: {
          type: "log",
          name: "Benefit Amount (₹ Log Scale)",
          axisLabel: {
            color: PALETTE.textMuted,
            formatter: val => formatINR(val, true)
          },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        yAxis: {
          type: "category",
          data: names,
          axisLabel: { color: PALETTE.textSecondary, fontSize: 11.5 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        series: [
          {
            name: "Mean Benefit Amount",
            type: "bar",
            data: means,
            itemStyle: { color: PALETTE.emerald, borderRadius: [0, 4, 4, 0] }
          },
          {
            name: "Median Benefit Amount",
            type: "bar",
            data: medians,
            itemStyle: { color: PALETTE.cyan, borderRadius: [0, 4, 4, 0] }
          }
        ]
      };
      chart.setOption(option);
    },

    renderSchemeIntegrityProfile(domId, schemes) {
      const chart = initChart(domId);
      if (!chart || !schemes) return;

      const names = schemes.map(s => s.scheme_name);
      const dupRates = schemes.map(s => s.duplicate_rate);
      const issueRates = schemes.map(s => s.verification_issue_rate);

      const option = {
        ...getBaseOptions(),
        legend: {
          data: ["Duplicate Rate (%)", "Verification Issue Rate (%)"],
          textStyle: { color: PALETTE.textSecondary },
          top: 0
        },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            let res = `<div style="font-weight:700;margin-bottom:4px;">${params[0].axisValue}</div>`;
            params.forEach(p => {
              res += `<div>${p.marker} ${p.seriesName}: <b>${p.value}%</b></div>`;
            });
            return res;
          }
        },
        xAxis: {
          type: "category",
          data: names,
          axisLabel: { color: PALETTE.textSecondary, rotate: 28, fontSize: 11 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        yAxis: {
          type: "value",
          name: "Rate (%)",
          max: 35,
          axisLabel: { color: PALETTE.textMuted, formatter: "{value}%" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        series: [
          {
            name: "Duplicate Rate (%)",
            type: "bar",
            data: dupRates,
            itemStyle: { color: PALETTE.amber, borderRadius: [4, 4, 0, 0] }
          },
          {
            name: "Verification Issue Rate (%)",
            type: "bar",
            data: issueRates,
            itemStyle: { color: PALETTE.rose, borderRadius: [4, 4, 0, 0] }
          }
        ]
      };
      chart.setOption(option);
    },

    renderSchemeGenderParity(domId, schemes) {
      const chart = initChart(domId);
      if (!chart || !schemes) return;

      const names = schemes.map(s => s.scheme_name);
      const female = schemes.map(s => s.female_share);
      const male = schemes.map(s => s.male_share);

      const option = {
        ...getBaseOptions(),
        grid: { top: 35, left: 190, right: 35, bottom: 25 },
        legend: {
          data: ["Female Share (%)", "Male Share (%)"],
          textStyle: { color: PALETTE.textSecondary },
          top: 0
        },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            let res = `<div style="font-weight:700;margin-bottom:4px;">${params[0].axisValue}</div>`;
            params.forEach(p => {
              res += `<div>${p.marker} ${p.seriesName}: <b>${p.value}%</b></div>`;
            });
            return res;
          }
        },
        xAxis: {
          type: "value",
          name: "Gender Proportion (%)",
          max: 100,
          axisLabel: { color: PALETTE.textMuted, formatter: "{value}%" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        yAxis: {
          type: "category",
          data: names,
          axisLabel: { color: PALETTE.textSecondary, fontSize: 11.5 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        series: [
          {
            name: "Female Share (%)",
            type: "bar",
            stack: "total",
            data: female,
            itemStyle: { color: PALETTE.purple }
          },
          {
            name: "Male Share (%)",
            type: "bar",
            stack: "total",
            data: male,
            itemStyle: { color: PALETTE.govBlue }
          }
        ]
      };
      chart.setOption(option);
    },

    renderAgeCohortDistribution(domId, ageData) {
      const chart = initChart(domId);
      if (!chart || !ageData) return;

      const cohorts = ageData.cohorts.map(c => c.cohort);
      const counts = ageData.cohorts.map(c => c.count);

      const option = {
        ...getBaseOptions(),
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            const idx = params[0].dataIndex;
            const item = ageData.cohorts[idx];
            return `
              <div style="font-weight:700;margin-bottom:4px;">${item.cohort}</div>
              <div>Beneficiary Intake: <b style="color:#60a5fa">${formatNumber(item.count)}</b> citizens</div>
              <div>Demographic Proportion: <b style="color:#34d399">${item.share_pct}%</b> of total applicants</div>
              <div style="font-size:11px;color:#94a3b8;margin-top:4px;">Median Age Baseline: 47.0 years (Mean: 46.7)</div>
            `;
          }
        },
        xAxis: {
          type: "category",
          data: cohorts,
          axisLabel: { color: PALETTE.textSecondary, fontSize: 11.5 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        yAxis: {
          type: "value",
          name: "Applicants",
          axisLabel: { color: PALETTE.textMuted },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        series: [{
          name: "Applicants",
          type: "bar",
          data: counts,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: PALETTE.purple },
              { offset: 1, color: "rgba(139,92,246,0.3)" }
            ]),
            borderRadius: [4, 4, 0, 0]
          },
          label: {
            show: true,
            position: "top",
            formatter: "{c} apps",
            color: PALETTE.textMuted,
            fontSize: 10.5
          }
        }]
      };
      chart.setOption(option);
    },

    // ==========================================================================
    // SECTION D: FINANCIAL INTELLIGENCE CHARTS
    // ==========================================================================

    renderFinancialStateOutlay(domId, stateData) {
      const chart = initChart(domId);
      if (!chart || !stateData) return;

      const sorted = [...stateData].sort((a, b) => a.total - b.total);
      const states = sorted.map(s => s.state);
      const totals = sorted.map(s => (s.total / 10000000).toFixed(2));

      const option = {
        ...getBaseOptions(),
        grid: { top: 35, left: 140, right: 35, bottom: 25 },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            const idx = params[0].dataIndex;
            const item = sorted[idx];
            return `
              <div style="font-weight:700;margin-bottom:4px;">${item.state}</div>
              <div>Total Entitlement Outlay: <b style="color:#34d399">${formatINR(item.total)}</b></div>
              <div>Average Benefit per Beneficiary: <b>${formatINR(item.average, false)}</b></div>
              <div>Total Beneficiaries: <b>${formatNumber(item.count)}</b></div>
            `;
          }
        },
        xAxis: {
          type: "value",
          name: "Total Outlay (₹ Cr)",
          axisLabel: { color: PALETTE.textMuted, formatter: "₹{value} Cr" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        yAxis: {
          type: "category",
          data: states,
          axisLabel: { color: PALETTE.textSecondary, fontSize: 12 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        series: [{
          type: "bar",
          data: totals,
          itemStyle: {
            color: params => STATE_COLORS[sorted[params.dataIndex].state] || PALETTE.govBlue,
            borderRadius: [0, 4, 4, 0]
          },
          label: {
            show: true,
            position: "right",
            formatter: "₹{c} Cr",
            color: PALETTE.textMuted,
            fontSize: 11
          }
        }]
      };
      chart.setOption(option);
    },

    renderTopDistrictsFinancial(domId, topDistricts, onDistrictClick) {
      const chart = initChart(domId);
      if (!chart || !topDistricts) return;

      const sorted = [...topDistricts].reverse();
      const labels = sorted.map(d => `${d.district} (${d.state})`);
      const totals = sorted.map(d => (d.total / 10000000).toFixed(2));

      const option = {
        ...getBaseOptions(),
        grid: { top: 25, left: 160, right: 40, bottom: 25 },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            const idx = params[0].dataIndex;
            const d = sorted[idx];
            return `
              <div style="font-weight:700;margin-bottom:4px;">${d.district}, ${d.state}</div>
              <div>Total Benefit Outlay: <b style="color:#34d399">${formatINR(d.total)}</b></div>
              <div>Mean Benefit Amount: <b>${formatINR(d.average, false)}</b></div>
              <div>Applications: <b>${formatNumber(d.count)}</b></div>
            `;
          }
        },
        xAxis: {
          type: "value",
          name: "Outlay (₹ Cr)",
          axisLabel: { color: PALETTE.textMuted, formatter: "₹{value} Cr" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        yAxis: {
          type: "category",
          data: labels,
          axisLabel: { color: PALETTE.textSecondary, fontSize: 11.5 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        series: [{
          type: "bar",
          data: totals,
          itemStyle: { color: PALETTE.cyan, borderRadius: [0, 4, 4, 0] },
          label: {
            show: true,
            position: "right",
            formatter: "₹{c} Cr",
            color: PALETTE.textMuted,
            fontSize: 11
          }
        }]
      };
      chart.setOption(option);
      if (onDistrictClick) {
        chart.off("click");
        chart.on("click", params => {
          const d = sorted[params.dataIndex];
          if (d) onDistrictClick(d);
        });
      }
    },

    renderIncomeDivergenceByEmployment(domId, empIncomeData) {
      const chart = initChart(domId);
      if (!chart || !empIncomeData) return;

      const categories = empIncomeData.map(e => e.employment_status);
      const declared = empIncomeData.map(e => e.mean_declared);
      const verified = empIncomeData.map(e => e.mean_verified);

      const option = {
        ...getBaseOptions(),
        legend: {
          data: ["Self-Reported Declared Income", "Verified Tax/Bank Income"],
          textStyle: { color: PALETTE.textSecondary },
          top: 0
        },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            const idx = params[0].dataIndex;
            const item = empIncomeData[idx];
            return `
              <div style="font-weight:700;margin-bottom:4px;">${item.employment_status} (${formatNumber(item.count)} applicants)</div>
              <div>Declared Mean: <b>${formatINR(item.mean_declared, false)}</b></div>
              <div>Verified Mean: <b style="color:#34d399">${formatINR(item.mean_verified, false)}</b></div>
              <div>Average Discrepancy Gap: <b style="color:#f87171">+${formatINR(item.mean_gap, false)}</b></div>
            `;
          }
        },
        xAxis: {
          type: "category",
          data: categories,
          axisLabel: { color: PALETTE.textSecondary, rotate: 20, fontSize: 11 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        yAxis: {
          type: "value",
          name: "Annual Income (₹)",
          axisLabel: { color: PALETTE.textMuted, formatter: val => formatINR(val, true) },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        series: [
          {
            name: "Self-Reported Declared Income",
            type: "bar",
            data: declared,
            itemStyle: { color: PALETTE.govBlue, borderRadius: [4, 4, 0, 0] }
          },
          {
            name: "Verified Tax/Bank Income",
            type: "bar",
            data: verified,
            itemStyle: { color: PALETTE.cyan, borderRadius: [4, 4, 0, 0] }
          }
        ]
      };
      chart.setOption(option);
    },

    // ==========================================================================
    // SECTION E: VERIFICATION INTELLIGENCE CHARTS
    // ==========================================================================

    renderVerificationStages(domId, verRates) {
      const chart = initChart(domId);
      if (!chart || !verRates) return;

      const stages = [
        { name: "Identity Check", rate: verRates.identity_verification_rate * 100 },
        { name: "Income Validation", rate: verRates.income_verification_rate * 100 },
        { name: "Bank Account Match", rate: verRates.bank_verification_rate * 100 },
        { name: "Document Authenticity", rate: verRates.document_verification_rate * 100 },
        { name: "Straight-Through Passed", rate: verRates.all_verifications_passed_rate * 100 }
      ];

      const option = {
        ...getBaseOptions(),
        grid: { top: 25, left: 160, right: 40, bottom: 25 },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            const idx = params[0].dataIndex;
            const s = stages[idx];
            return `
              <div style="font-weight:700;">${s.name}</div>
              <div>Pass Rate: <b style="color:#34d399">${s.rate.toFixed(2)}%</b></div>
              <div>Failure / Discrepancy Rate: <b style="color:#f87171">${(100 - s.rate).toFixed(2)}%</b></div>
            `;
          }
        },
        xAxis: {
          type: "value",
          max: 100,
          axisLabel: { color: PALETTE.textMuted, formatter: "{value}%" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        yAxis: {
          type: "category",
          data: stages.map(s => s.name),
          axisLabel: { color: PALETTE.textSecondary, fontSize: 12 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        series: [{
          type: "bar",
          data: stages.map((s, idx) => ({
            value: s.rate.toFixed(1),
            itemStyle: {
              color: idx === 4 ? PALETTE.emerald : PALETTE.govBlue,
              borderRadius: [0, 4, 4, 0]
            }
          })),
          label: {
            show: true,
            position: "right",
            formatter: "{c}%",
            color: PALETTE.textPrimary,
            fontSize: 11
          }
        }]
      };
      chart.setOption(option);
    },

    renderAnomalyDistribution(domId, anomMetrics) {
      const chart = initChart(domId);
      if (!chart || !anomMetrics) return;

      const option = {
        ...getBaseOptions(),
        tooltip: {
          trigger: "item",
          formatter: "{b}: <b>{c}</b> cases ({d}%)"
        },
        legend: {
          orient: "vertical",
          left: 10,
          top: "center",
          textStyle: { color: PALETTE.textSecondary }
        },
        series: [{
          name: "Anomaly Triage",
          type: "pie",
          radius: ["45%", "75%"],
          center: ["60%", "50%"],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 6,
            borderColor: PALETTE.cardBg,
            borderWidth: 2
          },
          label: { show: false },
          emphasis: {
            label: {
              show: true,
              fontSize: 13,
              fontWeight: "bold",
              formatter: "{b}\n{c} ({d}%)"
            }
          },
          data: [
            { value: anomMetrics.normal, name: "Normal Intake (<=90th Pct)", itemStyle: { color: PALETTE.govBlue } },
            { value: anomMetrics.watch, name: "Watch Band (90-95th Pct)", itemStyle: { color: PALETTE.amber } },
            { value: anomMetrics.high_anomaly, name: "High Anomaly (>95th Pct)", itemStyle: { color: PALETTE.rose } }
          ]
        }]
      };
      chart.setOption(option);
    },

    renderDistrictVerificationChallenges(domId, verDistricts, onDistrictClick) {
      const chart = initChart(domId);
      if (!chart || !verDistricts) return;

      const sorted = [...verDistricts].sort((a, b) => b.verification_issue_rate - a.verification_issue_rate).slice(0, 10).reverse();
      const labels = sorted.map(d => `${d.district} (${d.state})`);
      const rates = sorted.map(d => d.verification_issue_rate);

      const option = {
        ...getBaseOptions(),
        grid: { top: 25, left: 160, right: 40, bottom: 25 },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            const idx = params[0].dataIndex;
            const d = sorted[idx];
            return `
              <div style="font-weight:700;margin-bottom:4px;">${d.district}, ${d.state}</div>
              <div>Verification Issue Rate: <b style="color:#f87171">${d.verification_issue_rate}%</b></div>
              <div>Applications Analyzed: <b>${formatNumber(d.application_count)}</b></div>
              <div style="font-size:11px;color:#94a3b8;margin-top:4px;">Discrepancies in document/income verification requiring review</div>
            `;
          }
        },
        xAxis: {
          type: "value",
          name: "Issue Rate (%)",
          max: 45,
          axisLabel: { color: PALETTE.textMuted, formatter: "{value}%" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        yAxis: {
          type: "category",
          data: labels,
          axisLabel: { color: PALETTE.textSecondary, fontSize: 11.5 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        series: [{
          type: "bar",
          data: rates,
          itemStyle: { color: PALETTE.rose, borderRadius: [0, 4, 4, 0] },
          label: {
            show: true,
            position: "right",
            formatter: "{c}%",
            color: PALETTE.textMuted,
            fontSize: 11
          }
        }]
      };
      chart.setOption(option);
      if (onDistrictClick) {
        chart.off("click");
        chart.on("click", params => {
          const d = sorted[params.dataIndex];
          if (d) onDistrictClick(d);
        });
      }
    },

    renderVerificationIndicators(domId, indicatorData) {
      const chart = initChart(domId);
      if (!chart || !indicatorData) return;

      const sorted = [...indicatorData].reverse();
      const labels = sorted.map(i => i.label);
      const rates = sorted.map(i => i.rate_pct);

      const option = {
        ...getBaseOptions(),
        grid: { top: 25, left: 180, right: 45, bottom: 25 },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: params => {
            const idx = params[0].dataIndex;
            const item = sorted[idx];
            return `
              <div style="font-weight:700;margin-bottom:4px;">${item.label}</div>
              <div>Frequency: <b style="color:#60a5fa">${formatNumber(item.count)}</b> applications</div>
              <div>Prevalence Rate: <b style="color:#fbbf24">${item.rate_pct}%</b> of total intake</div>
              <div style="font-size:11px;color:#94a3b8;margin-top:4px;">Empirical verification discrepancy indicator</div>
            `;
          }
        },
        xAxis: {
          type: "value",
          name: "Prevalence Rate (%)",
          max: 20,
          axisLabel: { color: PALETTE.textMuted, formatter: "{value}%" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        yAxis: {
          type: "category",
          data: labels,
          axisLabel: { color: PALETTE.textSecondary, fontSize: 11.5 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        series: [{
          type: "bar",
          data: rates.map((r, idx) => ({
            value: r,
            itemStyle: {
              color: idx >= 5 ? PALETTE.amber : PALETTE.govBlue,
              borderRadius: [0, 4, 4, 0]
            }
          })),
          label: {
            show: true,
            position: "right",
            formatter: "{c}%",
            color: PALETTE.textPrimary,
            fontSize: 11
          }
        }]
      };
      chart.setOption(option);
    },

    // ==========================================================================
    // SECTION F: TREND ANALYSIS CHARTS
    // ==========================================================================

    renderMonthlyIntakeTrend(domId, monthlyData) {
      const chart = initChart(domId);
      if (!chart || !monthlyData) return;

      const empirical = monthlyData.filter(m => !m.is_simulation);
      const periods = empirical.map(m => m.period);
      const apps = empirical.map(m => m.application_count);
      const ma = empirical.map(m => m.moving_avg_3m_applications);

      const option = {
        ...getBaseOptions(),
        legend: {
          data: ["Monthly Applications", "3-Month Moving Average"],
          textStyle: { color: PALETTE.textSecondary },
          top: 0
        },
        tooltip: {
          trigger: "axis",
          formatter: params => {
            let res = `<div style="font-weight:700;margin-bottom:4px;">${params[0].axisValue}</div>`;
            params.forEach(p => {
              res += `<div>${p.marker} ${p.seriesName}: <b>${p.value}</b> applications</div>`;
            });
            return res;
          }
        },
        xAxis: {
          type: "category",
          data: periods,
          axisLabel: { color: PALETTE.textMuted, rotate: 30, fontSize: 11 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        yAxis: {
          type: "value",
          name: "Intake Volume",
          axisLabel: { color: PALETTE.textMuted },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        series: [
          {
            name: "Monthly Applications",
            type: "line",
            data: apps,
            symbolSize: 6,
            lineStyle: { width: 3, color: PALETTE.govBlue },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "rgba(37,99,235,0.4)" },
                { offset: 1, color: "rgba(37,99,235,0.02)" }
              ])
            },
            itemStyle: { color: PALETTE.govBlue }
          },
          {
            name: "3-Month Moving Average",
            type: "line",
            data: ma,
            lineStyle: { width: 2, type: "dashed", color: PALETTE.amberLight },
            itemStyle: { color: PALETTE.amberLight }
          }
        ]
      };
      chart.setOption(option);
    },

    renderMonthlyFinancialTrend(domId, monthlyData) {
      const chart = initChart(domId);
      if (!chart || !monthlyData) return;

      const empirical = monthlyData.filter(m => !m.is_simulation);
      const periods = empirical.map(m => m.period);
      const outlays = empirical.map(m => (m.total_benefit_amount / 10000000).toFixed(2));

      const option = {
        ...getBaseOptions(),
        tooltip: {
          trigger: "axis",
          formatter: params => `
            <div style="font-weight:700;">${params[0].axisValue}</div>
            <div>Monthly Entitlement Outlay: <b style="color:#34d399">₹${params[0].value} Cr</b></div>
          `
        },
        xAxis: {
          type: "category",
          data: periods,
          axisLabel: { color: PALETTE.textMuted, rotate: 30, fontSize: 11 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        yAxis: {
          type: "value",
          name: "Outlay (₹ Cr)",
          axisLabel: { color: PALETTE.textMuted, formatter: "₹{value} Cr" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        series: [{
          name: "Monthly Fiscal Outlay",
          type: "line",
          data: outlays,
          symbolSize: 6,
          lineStyle: { width: 3, color: PALETTE.emerald },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(16,185,129,0.35)" },
              { offset: 1, color: "rgba(16,185,129,0.02)" }
            ])
          },
          itemStyle: { color: PALETTE.emerald }
        }]
      };
      chart.setOption(option);
    },

    renderMonthlyVerificationIntegrity(domId, monthlyData) {
      const chart = initChart(domId);
      if (!chart || !monthlyData) return;

      const empirical = monthlyData.filter(m => !m.is_simulation);
      const periods = empirical.map(m => m.period);
      const passRates = empirical.map(m => m.straight_through_rate);
      const issueRates = empirical.map(m => m.verification_issue_rate);

      const option = {
        ...getBaseOptions(),
        legend: {
          data: ["Straight-Through Clearance Rate (%)", "Verification Issue Rate (%)"],
          textStyle: { color: PALETTE.textSecondary },
          top: 0
        },
        tooltip: {
          trigger: "axis",
          formatter: params => {
            let res = `<div style="font-weight:700;margin-bottom:4px;">${params[0].axisValue}</div>`;
            params.forEach(p => {
              res += `<div>${p.marker} ${p.seriesName}: <b>${p.value}%</b></div>`;
            });
            return res;
          }
        },
        xAxis: {
          type: "category",
          data: periods,
          axisLabel: { color: PALETTE.textMuted, rotate: 30, fontSize: 11 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        yAxis: {
          type: "value",
          name: "Rate (%)",
          max: 100,
          axisLabel: { color: PALETTE.textMuted, formatter: "{value}%" },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        series: [
          {
            name: "Straight-Through Clearance Rate (%)",
            type: "line",
            data: passRates,
            symbolSize: 6,
            lineStyle: { width: 2.5, color: PALETTE.emerald },
            itemStyle: { color: PALETTE.emerald }
          },
          {
            name: "Verification Issue Rate (%)",
            type: "line",
            data: issueRates,
            symbolSize: 6,
            lineStyle: { width: 2.5, color: PALETTE.rose },
            itemStyle: { color: PALETTE.rose }
          }
        ]
      };
      chart.setOption(option);
    },

    renderQuarterlySchemeTrends(domId, schemeQuarterly, quarters) {
      const chart = initChart(domId);
      if (!chart || !schemeQuarterly || !quarters) return;

      const schemeNames = Object.keys(schemeQuarterly).slice(0, 5);
      const seriesList = schemeNames.map((schName, idx) => {
        const qData = schemeQuarterly[schName].map(item => item.applications);
        const colors = [PALETTE.govBlue, PALETTE.emerald, PALETTE.amber, PALETTE.purple, PALETTE.cyan];
        return {
          name: schName,
          type: "line",
          data: qData,
          symbolSize: 6,
          lineStyle: { width: 2.5, color: colors[idx % colors.length] },
          itemStyle: { color: colors[idx % colors.length] }
        };
      });

      const option = {
        ...getBaseOptions(),
        legend: {
          data: schemeNames,
          textStyle: { color: PALETTE.textSecondary, fontSize: 11 },
          top: 0
        },
        tooltip: {
          trigger: "axis",
          formatter: params => {
            let res = `<div style="font-weight:700;margin-bottom:4px;">Quarter: ${params[0].axisValue}</div>`;
            params.forEach(p => {
              res += `<div>${p.marker} ${p.seriesName}: <b>${p.value}</b> apps</div>`;
            });
            return res;
          }
        },
        xAxis: {
          type: "category",
          data: quarters,
          axisLabel: { color: PALETTE.textMuted, fontSize: 11 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        yAxis: {
          type: "value",
          name: "Quarterly Volume",
          axisLabel: { color: PALETTE.textMuted },
          splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } }
        },
        series: seriesList
      };
      chart.setOption(option);
    },

    // ==========================================================================
    // SECTION H: CORRELATION HEATMAP (DATA QUALITY & GOVERNANCE)
    // ==========================================================================

    renderCorrelationHeatmap(domId, heatmapData) {
      const chart = initChart(domId);
      if (!chart || !heatmapData) return;

      const vars = heatmapData.variables;
      const data = heatmapData.matrix;

      const option = {
        ...getBaseOptions(),
        grid: { top: 25, left: 140, right: 60, bottom: 90 },
        tooltip: {
          position: "top",
          formatter: params => {
            const xVar = vars[params.value[0]];
            const yVar = vars[params.value[1]];
            const r = params.value[2];
            let interp = "Neutral / Independent";
            if (r >= 0.6) interp = "Strong Positive Correlation";
            else if (r >= 0.3) interp = "Moderate Positive Correlation";
            else if (r <= -0.1) interp = "Negative Correlation";
            return `
              <div style="font-weight:700;margin-bottom:4px;">${yVar} &harr; ${xVar}</div>
              <div>Pearson r: <b style="color:${r >= 0.4 ? '#34d399' : '#60a5fa'}">${r.toFixed(3)}</b></div>
              <div style="font-size:11px;color:#94a3b8;margin-top:2px;">${interp}</div>
            `;
          }
        },
        xAxis: {
          type: "category",
          data: vars,
          splitArea: { show: true },
          axisLabel: { color: PALETTE.textSecondary, rotate: 30, fontSize: 11 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        yAxis: {
          type: "category",
          data: vars,
          splitArea: { show: true },
          axisLabel: { color: PALETTE.textSecondary, fontSize: 11 },
          axisLine: { lineStyle: { color: PALETTE.gridBorder } }
        },
        visualMap: {
          min: -0.2,
          max: 1.0,
          calculable: true,
          orient: "horizontal",
          left: "center",
          bottom: 10,
          inRange: {
            color: ["#1e293b", "#0f3460", "#2563eb", "#06b6d4", "#10b981"]
          },
          textStyle: { color: PALETTE.textMuted, fontSize: 11 }
        },
        series: [{
          name: "Correlation",
          type: "heatmap",
          data: data,
          label: {
            show: true,
            formatter: params => params.value[2].toFixed(2),
            color: "#ffffff",
            fontSize: 10.5
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: "rgba(0, 0, 0, 0.5)"
            }
          }
        }]
      };
      chart.setOption(option);
    }
  };
})();
