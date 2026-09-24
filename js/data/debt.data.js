/*
  Debt & Payment Processing — data module, keyed by report number.

  IMPORTANT — this whole section is optional at the report level. It was
  introduced sometime after Report #36 (6th May 2026): the May edition of
  this report has no Debt Management, Payment Processing & Remittance,
  Doctor Disbursement or Payment Discrepancies content at all. Reports
  without an entry here (or with `available: false`) render an
  explanatory empty state rather than a blank or broken layout — see
  `renderDebt()` in js/app.js.

  Each tracker follows the shared tracker shape (see followup.data.js for
  the full field list): status is one of 'good' | 'average' | 'atrisk',
  history5 is the 5-week traffic-light strip printed on the report
  (oldest -> newest, ending last week), current/target/description are the
  report's own wording verbatim.

  The two groups can vary independently, too: Report #56 (22nd Sep 2026)
  carries Debt Management and Payment Processing & Remittance but drops
  Doctor Disbursement and Payment Discrepancies entirely — see that
  report's own `note` field.
*/
(function () {
  window.DASHBOARD_DATA = window.DASHBOARD_DATA || {};

  window.DASHBOARD_DATA.debt = {
    36: {
      available: false,
      note: 'Report #36 (6th May 2026) predates this section entirely — Debt Management, Payment Processing & Remittance, Doctor Disbursement and Payment Discrepancies do not appear anywhere in that edition.',
    },

    55: {
      available: true,
      asOf: 'Report #55 (16th September 2026)',
      note: 'Debt Management, Payment Processing & Remittance, Doctor Disbursement and Payment Discrepancies are a newer addition to this report — they do not appear in editions before Report #37 (13th May 2026); Report #36 (6th May 2026) has none of this section.',
      groups: [
        {
          id: 'debt-management',
          title: 'Debt Management (3rd Party Debt)',
          trackers: [
            {
              id: 'debt-90-trend',
              label: '90+ Day Debt Trend',
              status: 'good',
              current: 'Reduced',
              previous: null,
              target: 'Reduced',
              description: 'Tracks if 90+ day debt is growing or shrinking week on week. Rising debt means we need to collect harder.',
              history5: ['good', 'good', 'average', 'good', 'good'],
            },
            {
              id: 'debt-90-cleanup',
              label: '90+ Day Pending Practice Team Cleanup',
              status: 'atrisk',
              current: 'More than 50%',
              previous: null,
              target: 'Less than 20%',
              description: '90+ day invoices stuck waiting on other teams (docs or write-off approvals).',
              history5: ['atrisk', 'atrisk', 'atrisk', 'atrisk', 'atrisk'],
            },
            {
              id: 'debt-90-actioned',
              label: '90+ Day Invoices Actioned with last follow up not more than 1 month',
              status: 'good',
              current: '> 95%',
              previous: null,
              target: 'More than 95%.',
              description: "Checks every 90+ day invoice has been followed up in the last month. No recent contact = at risk of becoming unrecoverable.",
              history5: ['average', 'good', 'good', 'good', 'good'],
            },
          ],
        },
        {
          id: 'payment-processing',
          title: 'Payment Processing & Remittance',
          trackers: [
            {
              id: 'remittance-attend-to-time',
              label: 'All Remittance Attend-To Time',
              status: 'good',
              current: '< 2 Days',
              previous: null,
              target: 'Less than 2 Days',
              description: 'How fast remittances get actioned. Must start within 2 days, even if full resolution takes longer.',
              history5: ['good', 'good', 'good', 'good', 'good'],
            },
            {
              id: 'pending-investigation-remittances',
              label: 'Pending Investigation Remittances',
              status: 'good',
              current: '< 10',
              previous: null,
              target: 'Less than 10',
              description: 'Remittances still under investigation and not yet cleared.',
              history5: ['good', 'good', 'good', 'good', 'good'],
            },
            {
              id: 'payment-sources-actioned',
              label: 'All Payment sources actioned (Cloop, GP Xero, Tyro Health)',
              status: 'good',
              current: '100%',
              previous: null,
              target: '100%',
              description: 'Confirms all payment channels (Cloop, GP Xero, Tyro Health) were processed this period. Red means one was missed or is behind.',
              history5: ['good', 'good', 'good', 'good', 'good'],
            },
            {
              id: 'upstream-errors-rework',
              label: 'Upstream Errors – Rework Items',
              status: 'atrisk',
              current: '> 5',
              previous: null,
              target: '0-2',
              description: 'Errors from the source (duplicate billing, wrong invoices) causing extra rework. High numbers mean root cause needs fixing.',
              history5: ['atrisk', 'atrisk', 'atrisk', 'atrisk', 'atrisk'],
            },
          ],
        },
        {
          id: 'doctor-disbursement',
          title: 'Doctor Disbursement',
          trackers: [
            {
              id: 'doctor-payments-on-schedule',
              label: 'Doctor Payments Disbursed on Schedule with No Critical Issues',
              status: 'good',
              current: '100%',
              previous: null,
              target: '100%',
              description: 'Doctors get paid on time with no major issues. Small hiccups are fine if fixed after payment, but we still flag them to stop them recurring.',
              history5: ['good', 'good', 'good', 'good', 'good'],
            },
            {
              id: 'payment-errors-discovered',
              label: 'Payment Errors Discovered',
              status: 'atrisk',
              current: 'More than 15',
              previous: null,
              target: 'Less than 5',
              description: 'Payment mistakes found after money is sent (wrong amount/account). Even one needs fixing, so we keep this near zero.',
              history5: ['average', 'average', 'atrisk', 'atrisk', 'atrisk'],
            },
            {
              id: 'critical-payment-errors',
              label: 'Critical Payment Errors',
              status: 'atrisk',
              current: 'More than 5',
              previous: null,
              target: '0',
              description: "The worst mistakes: wrong account, missing details we can't trace, or double-charged patients. High risk to trust and finances.",
              history5: ['average', 'average', 'atrisk', 'atrisk', 'atrisk'],
            },
          ],
        },
        {
          id: 'payment-discrepancies',
          title: 'Payment Discrepancies',
          trackers: [
            {
              id: 'open-cases-outstanding',
              label: 'Open Cases Outstanding',
              status: 'atrisk',
              current: '> 20',
              previous: null,
              target: 'Less than 10',
              description: 'Number of unresolved payment issues. Too many = growing backlog, affecting cash records and doctor trust.',
              history5: ['average', 'average', 'atrisk', 'atrisk', 'atrisk'],
            },
            {
              id: 'average-age-open-cases',
              label: 'Average Age of Open Cases',
              status: 'atrisk',
              current: '>14 Days',
              previous: null,
              target: 'Less than 7 days',
              description: 'How long cases stay unresolved on average. Older cases = harder fixes, slower investigations.',
              history5: ['atrisk', 'atrisk', 'atrisk', 'atrisk', 'atrisk'],
            },
            {
              id: 'backlog-trend',
              label: 'Backlog Trend',
              status: 'atrisk',
              current: 'Increasing',
              previous: null,
              target: 'Reducing',
              description: 'Whether the backlog is growing or shrinking. Should always trend down.',
              history5: ['good', 'good', 'good', 'atrisk', 'atrisk'],
            },
          ],
        },
      ],
    },

    54: {
      available: true,
      asOf: 'Report #54 (8th September 2026)',
      note: 'Debt Management, Payment Processing & Remittance, Doctor Disbursement and Payment Discrepancies are a newer addition to this report — they do not appear in editions before Report #37 (13th May 2026); Report #36 (6th May 2026) has none of this section.',
      groups: [
        {
          id: 'debt-management',
          title: 'Debt Management (3rd Party Debt)',
          trackers: [
            {
              id: 'debt-90-trend',
              label: '90+ Day Debt Trend',
              status: 'good',
              current: 'Reduced',
              previous: null,
              target: 'Reduced',
              description: 'Tracks if 90+ day debt is growing or shrinking week on week. Rising debt means we need to collect harder.',
              history5: ['good', 'good', 'good', 'average', 'good'],
            },
            {
              id: 'debt-90-cleanup',
              label: '90+ Day Pending Practice Team Cleanup',
              status: 'atrisk',
              current: 'More than 50%',
              previous: null,
              target: 'Less than 20%',
              description: '90+ day invoices stuck waiting on other teams (docs or write-off approvals).',
              history5: ['atrisk', 'atrisk', 'atrisk', 'atrisk', 'atrisk'],
            },
            {
              id: 'debt-90-actioned',
              label: '90+ Day Invoices Actioned with last follow up not more than 1 month',
              status: 'good',
              current: '> 95%',
              previous: null,
              target: 'More than 95%.',
              description: "Checks every 90+ day invoice has been followed up in the last month. No recent contact = at risk of becoming unrecoverable.",
              history5: ['average', 'average', 'good', 'good', 'good'],
            },
          ],
        },
        {
          id: 'payment-processing',
          title: 'Payment Processing & Remittance',
          trackers: [
            {
              id: 'remittance-attend-to-time',
              label: 'All Remittance Attend-To Time',
              status: 'good',
              current: '< 2 Days',
              previous: null,
              target: 'Less than 2 Days',
              description: 'How fast remittances get actioned. Must start within 2 days, even if full resolution takes longer.',
              history5: ['good', 'good', 'good', 'good', 'good'],
            },
            {
              id: 'pending-investigation-remittances',
              label: 'Pending Investigation Remittances',
              status: 'good',
              current: '< 10',
              previous: null,
              target: 'Less than 10',
              description: 'Remittances still under investigation and not yet cleared.',
              history5: ['good', 'good', 'good', 'good', 'good'],
            },
            {
              id: 'payment-sources-actioned',
              label: 'All Payment sources actioned (Cloop, GP Xero, Tyro Health)',
              status: 'good',
              current: '100%',
              previous: null,
              target: '100%',
              description: 'Confirms all payment channels (Cloop, GP Xero, Tyro Health) were processed this period. Red means one was missed or is behind.',
              history5: ['good', 'good', 'good', 'good', 'good'],
            },
            {
              id: 'upstream-errors-rework',
              label: 'Upstream Errors – Rework Items',
              status: 'atrisk',
              current: '> 5',
              previous: null,
              target: '0-2',
              description: 'Errors from the source (duplicate billing, wrong invoices) causing extra rework. High numbers mean root cause needs fixing.',
              history5: ['atrisk', 'atrisk', 'atrisk', 'atrisk', 'atrisk'],
            },
          ],
        },
        {
          id: 'doctor-disbursement',
          title: 'Doctor Disbursement',
          trackers: [
            {
              id: 'doctor-payments-on-schedule',
              label: 'Doctor Payments Disbursed on Schedule with No Critical Issues',
              status: 'good',
              current: '100%',
              previous: null,
              target: '100%',
              description: 'Doctors get paid on time with no major issues. Small hiccups are fine if fixed after payment, but we still flag them to stop them recurring.',
              history5: ['good', 'good', 'good', 'good', 'good'],
            },
            {
              id: 'payment-errors-discovered',
              label: 'Payment Errors Discovered',
              status: 'atrisk',
              current: 'More than 15',
              previous: null,
              target: 'Less than 5',
              description: 'Payment mistakes found after money is sent (wrong amount/account). Even one needs fixing, so we keep this near zero.',
              history5: ['average', 'average', 'average', 'atrisk', 'atrisk'],
            },
            {
              id: 'critical-payment-errors',
              label: 'Critical Payment Errors',
              status: 'atrisk',
              current: 'More than 5',
              previous: null,
              target: '0',
              description: "The worst mistakes: wrong account, missing details we can't trace, or double-charged patients. High risk to trust and finances.",
              history5: ['average', 'average', 'atrisk', 'atrisk', 'atrisk'],
            },
          ],
        },
        {
          id: 'payment-discrepancies',
          title: 'Payment Discrepancies',
          trackers: [
            {
              id: 'open-cases-outstanding',
              label: 'Open Cases Outstanding',
              status: 'atrisk',
              current: '> 20',
              previous: null,
              target: 'Less than 10',
              description: 'Number of unresolved payment issues. Too many = growing backlog, affecting cash records and doctor trust.',
              history5: ['average', 'average', 'average', 'atrisk', 'atrisk'],
            },
            {
              id: 'average-age-open-cases',
              label: 'Average Age of Open Cases',
              status: 'atrisk',
              current: '>14 Days',
              previous: null,
              target: 'Less than 7 days',
              description: 'How long cases stay unresolved on average. Older cases = harder fixes, slower investigations.',
              history5: ['atrisk', 'atrisk', 'atrisk', 'atrisk', 'atrisk'],
            },
            {
              id: 'backlog-trend',
              label: 'Backlog Trend',
              status: 'atrisk',
              current: 'Increasing',
              previous: null,
              target: 'Reducing',
              description: 'Whether the backlog is growing or shrinking. Should always trend down.',
              history5: ['good', 'good', 'good', 'good', 'atrisk'],
            },
          ],
        },
      ],
    },

    56: {
      available: true,
      asOf: 'Report #56 (22nd September 2026)',
      note: "Doctor Disbursement and Payment Discrepancies don't appear anywhere in this edition — the source report only carries Debt Management and Payment Processing & Remittance this week. Whether that's a one-off omission or a lasting change won't be clear until a later report either brings them back or confirms they're gone for good.",
      groups: [
        {
          id: 'debt-management',
          title: 'Debt Management (3rd Party Debt)',
          trackers: [
            {
              id: 'debt-90-trend',
              label: '90+ Day Debt Trend',
              status: 'atrisk',
              current: 'Increased',
              previous: null,
              target: 'Reduced',
              description: 'Tracks if 90+ day debt is growing or shrinking week on week. Rising debt means we need to collect harder.',
              history5: ['good', 'average', 'good', 'good', 'atrisk'],
            },
            {
              id: 'debt-90-cleanup',
              label: '90+ Day Pending Practice Team Cleanup',
              status: 'atrisk',
              current: 'More than 50%',
              previous: null,
              target: 'Less than 20%',
              description: '90+ day invoices stuck waiting on other teams (docs or write-off approvals).',
              history5: ['atrisk', 'atrisk', 'atrisk', 'atrisk', 'atrisk'],
            },
            {
              id: 'debt-90-actioned',
              label: '90+ Day Invoices Actioned with last follow up not more than 1 month',
              status: 'good',
              current: '> 95%',
              previous: null,
              target: 'More than 95%.',
              description: "Checks every 90+ day invoice has been followed up in the last month. No recent contact = at risk of becoming unrecoverable.",
              history5: ['good', 'good', 'good', 'good', 'good'],
            },
          ],
        },
        {
          id: 'payment-processing',
          title: 'Payment Processing & Remittance',
          trackers: [
            {
              id: 'remittance-attend-to-time',
              label: 'All Remittance Attend-To Time',
              status: 'good',
              current: '< 2 Days',
              previous: null,
              target: 'Less than 2 Days',
              description: 'How fast remittances get actioned. Must start within 2 days, even if full resolution takes longer.',
              history5: ['good', 'good', 'good', 'good', 'good'],
            },
            {
              id: 'pending-investigation-remittances',
              label: 'Pending Investigation Remittances',
              status: 'good',
              current: '< 10',
              previous: null,
              target: 'Less than 10',
              description: 'Remittances still under investigation and not yet cleared.',
              history5: ['good', 'good', 'good', 'good', 'good'],
            },
            {
              id: 'payment-sources-actioned',
              label: 'All Payment sources actioned (Cloop, GP Xero, Tyro Health)',
              status: 'good',
              current: '100%',
              previous: null,
              target: '100%',
              description: 'Confirms all payment channels (Cloop, GP Xero, Tyro Health) were processed this period. Red means one was missed or is behind.',
              history5: ['good', 'good', 'good', 'good', 'good'],
            },
            {
              id: 'upstream-errors-rework',
              label: 'Upstream Errors – Rework Items',
              status: 'atrisk',
              current: '> 5',
              previous: null,
              target: '0-2',
              description: 'Errors from the source (duplicate billing, wrong invoices) causing extra rework. High numbers mean root cause needs fixing.',
              history5: ['atrisk', 'atrisk', 'atrisk', 'atrisk', 'atrisk'],
            },
          ],
        },
      ],
    },
  };
})();
